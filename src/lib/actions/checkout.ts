"use server";

import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, orderItems, orders, products } from "@/db/schema";
import { SHIPPING_IDR } from "@/lib/checkout/config";
import { checkoutSchema } from "@/lib/checkout/schema";
import { getProvider } from "@/lib/payments";
import { expireUnpaidOrders } from "@/lib/orders/expire";
import { getSession } from "@/lib/session";

class CheckoutError extends Error {}

export type PlaceOrderResult =
  | { ok: true; orderId: string; redirectUrl: string | null }
  | { ok: false; error: string };

export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Silakan masuk terlebih dahulu." };
  const userId = session.user.id;

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const v = parsed.data;

  const provider = getProvider(v.paymentMethod);
  if (!provider)
    return { ok: false, error: "Metode pembayaran tidak tersedia." };

  await expireUnpaidOrders().catch((err) =>
    console.error("[checkout] gagal membersihkan pesanan kedaluwarsa", err)
  );

  let orderId: string;
  let totalIdr: number;

  try {
    const created = await db.transaction(async (tx) => {
      // Kunci baris produk agar dua checkout bersamaan tidak sama-sama lolos cek stok.
      const lines = await tx
        .select({
          productId: products.id,
          name: products.name,
          price: products.priceIdr,
          stock: products.stock,
          active: products.active,
          qty: cartItems.qty,
        })
        .from(cartItems)
        .innerJoin(products, eq(products.id, cartItems.productId))
        .where(eq(cartItems.userId, userId))
        .for("update");

      if (lines.length === 0) throw new CheckoutError("Keranjang kosong.");

      const blocked = lines.find((l) => !l.active || l.stock < l.qty);
      if (blocked) {
        throw new CheckoutError(
          `${blocked.name} tidak cukup stok. Perbarui keranjang Anda.`
        );
      }

      const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
      const total = subtotal + SHIPPING_IDR;

      const [order] = await tx
        .insert(orders)
        .values({
          userId,
          subtotalIdr: subtotal,
          shippingIdr: SHIPPING_IDR,
          totalIdr: total,
          paymentMethod: v.paymentMethod,
          recipient: v.recipient,
          phone: v.phone,
          address: v.address,
          city: v.city,
          postalCode: v.postalCode,
          notes: v.notes,
        })
        .returning({ id: orders.id });

      await tx.insert(orderItems).values(
        lines.map((l) => ({
          orderId: order.id,
          productId: l.productId,
          productName: l.name,
          unitPriceIdr: l.price,
          qty: l.qty,
        }))
      );

      for (const l of lines) {
        await tx
          .update(products)
          .set({
            stock: sql`${products.stock} - ${l.qty}`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, l.productId));
      }

      await tx.delete(cartItems).where(eq(cartItems.userId, userId));

      return { id: order.id, total };
    });

    orderId = created.id;
    totalIdr = created.total;
  } catch (err) {
    if (err instanceof CheckoutError) return { ok: false, error: err.message };
    throw err;
  }

  // Di luar transaksi: pesanan sudah tersimpan walaupun langkah pembayaran gagal.
  try {
    const start = await provider.start({ id: orderId, totalIdr });
    const redirectUrl = start.kind === "redirect" ? start.url : null;

    await db
      .update(orders)
      .set({
        paymentInstructions: start.kind === "instructions" ? start.text : null,
        paymentRedirectUrl: redirectUrl,
      })
      .where(eq(orders.id, orderId));

    return { ok: true, orderId, redirectUrl };
  } catch (err) {
    console.error("[checkout] gagal memulai pembayaran", { orderId, err });
    await db.transaction(async (tx) => {
      await tx
        .update(orders)
        .set({ status: "cancelled" })
        .where(eq(orders.id, orderId));

      const items = await tx
        .select({ productId: orderItems.productId, qty: orderItems.qty })
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      for (const item of items) {
        if (!item.productId) continue;
        await tx
          .update(products)
          .set({
            stock: sql`${products.stock} + ${item.qty}`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, item.productId));
      }
    });
    return { ok: true, orderId, redirectUrl: null };
  }
}

