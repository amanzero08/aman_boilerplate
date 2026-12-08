import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { sendOrderPaidEmail } from "@/lib/email/order-paid";
import {
  getTransactionStatus,
  verifySignature,
} from "@/lib/payments/midtrans";

type Notification = {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
};

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Notification | null;
  if (!body?.order_id || !body.signature_key) {
    return new Response("Bad request", { status: 400 });
  }

  // Notifikasi "Test" dari dashboard memakai order_id acak non-UUID. Cukup diakui tanpa menyentuh DB.
  if (!UUID.test(body.order_id)) {
    return Response.json({ ignored: true });
  }

  let status = body.transaction_status;
  let fraudStatus = body.fraud_status;
  let grossAmount = body.gross_amount;

  if (!verifySignature(body)) {
    const verified = await getTransactionStatus(body.order_id);
    if (!verified.ok || !verified.transaction_status || !verified.gross_amount) {
      console.error("[midtrans] Signature & status API verification failed", {
        order_id: body.order_id,
        apiStatus: verified.status,
      });
      return new Response("Invalid signature", { status: 403 });
    }
    status = verified.transaction_status;
    fraudStatus = verified.fraud_status;
    grossAmount = verified.gross_amount;
  }

  const amount = Number(grossAmount);

  const isPaid =
    status === "settlement" ||
    (status === "capture" && fraudStatus === "accept");
  const isFailed = ["deny", "cancel", "expire", "failure"].includes(status);

  if (isPaid) {
    const result = await markPaid(body.order_id, amount);
    if (result === "amount_mismatch")
      return new Response("Amount mismatch", { status: 400 });
    if (result === "paid" || result === "revived") {
      await sendOrderPaidEmail(body.order_id);
    }
    return Response.json({ result });
  }

  if (isFailed) {
    // Hanya membatalkan pesanan yang masih menunggu.
    await db
      .update(orders)
      .set({ status: "cancelled" })
      .where(
        sql`${orders.id} = ${body.order_id} and ${orders.status} = 'pending_payment'`
      );
  }

  // Status pending dan lainnya tidak mengubah apa pun.
  return Response.json({ ok: true });
}

async function markPaid(orderId: string, amount: number) {
  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1)
      .for("update");

    if (!order) return "not_found" as const;
    if (order.totalIdr !== amount) {
      console.error("[midtrans] nominal tidak cocok", {
        orderId,
        expected: order.totalIdr,
        got: amount,
      });
      return "amount_mismatch" as const;
    }
    if (order.status === "paid") return "already_paid" as const;

    if (order.status === "pending_payment") {
      await tx
        .update(orders)
        .set({ status: "paid", paidAt: new Date() })
        .where(eq(orders.id, orderId));
      return "paid" as const;
    }

    // Status cancelled (atau refund_required): pembayaran terlambat
    return reviveLatePayment(tx, orderId);
  });
}

async function reviveLatePayment(tx: Tx, orderId: string) {
  const items = await tx
    .select({ productId: orderItems.productId, qty: orderItems.qty })
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));

  // Periksa dan kunci semua produk dulu, baru ubah stok.
  for (const item of items) {
    if (!item.productId) return reject(tx, orderId);

    const [p] = await tx
      .select({ stock: products.stock, active: products.active })
      .from(products)
      .where(eq(products.id, item.productId))
      .limit(1)
      .for("update");

    if (!p || !p.active || p.stock < item.qty) return reject(tx, orderId);
  }

  for (const item of items) {
    await tx
      .update(products)
      .set({
        stock: sql`${products.stock} - ${item.qty}`,
        updatedAt: new Date(),
      })
      .where(eq(products.id, item.productId!));
  }

  await tx
    .update(orders)
    .set({ status: "paid", paidAt: new Date() })
    .where(eq(orders.id, orderId));
  return "revived" as const;
}

async function reject(tx: Tx, orderId: string) {
  await tx
    .update(orders)
    .set({ status: "refund_required" })
    .where(eq(orders.id, orderId));
  console.error("[midtrans] pembayaran terlambat tanpa stok, perlu refund", {
    orderId,
  });
  return "refund_required" as const;
}

