import { and, eq, lt, sql } from "drizzle-orm";
import { db } from "../../db";
import { orderItems, orders, products } from "../../db/schema";

export const PAYMENT_WINDOW_HOURS = 24;

export async function expireUnpaidOrders(batchSize = 100) {
  const cutoff = new Date(
    Date.now() - PAYMENT_WINDOW_HOURS * 60 * 60 * 1000
  );

  const stale = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(eq(orders.status, "pending_payment"), lt(orders.createdAt, cutoff))
    )
    .limit(batchSize);

  let cancelled = 0;

  for (const { id } of stale) {
    const didCancel = await db.transaction(async (tx) => {
      // Hanya berhasil jika pesanan masih pending. Kalau webhook pembayaran
      // sudah menandainya paid, baris ini tidak terkena dan stok tidak dikembalikan.
      const [row] = await tx
        .update(orders)
        .set({ status: "cancelled" })
        .where(and(eq(orders.id, id), eq(orders.status, "pending_payment")))
        .returning({ id: orders.id });

      if (!row) return false;

      const items = await tx
        .select({ productId: orderItems.productId, qty: orderItems.qty })
        .from(orderItems)
        .where(eq(orderItems.orderId, id));

      for (const item of items) {
        // Produk yang sudah dihapus tidak punya baris stok untuk dikembalikan.
        if (!item.productId) continue;

        await tx
          .update(products)
          .set({
            stock: sql`${products.stock} + ${item.qty}`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, item.productId));
      }

      return true;
    });

    if (didCancel) cancelled++;
  }

  return { checked: stale.length, cancelled };
}

