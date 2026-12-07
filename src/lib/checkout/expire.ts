import "server-only";
import { and, eq, inArray, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";

export const ORDER_EXPIRY_HOURS = 24;

/**
 * Membatalkan pesanan `pending_payment` yang melewati batas waktu
 * dan mengembalikan stok produk secara atomik dalam satu transaksi.
 */
export async function cancelExpiredOrders(hours = ORDER_EXPIRY_HOURS) {
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);

  return db.transaction(async (tx) => {
    const expired = await tx
      .update(orders)
      .set({ status: "cancelled" })
      .where(
        and(
          eq(orders.status, "pending_payment"),
          lt(orders.createdAt, cutoff)
        )
      )
      .returning({ id: orders.id });

    if (expired.length === 0) {
      return { cancelledCount: 0, restoredItems: 0 };
    }

    const orderIds = expired.map((o) => o.id);
    const items = await tx
      .select({
        productId: orderItems.productId,
        qty: orderItems.qty,
      })
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    let restoredItems = 0;
    for (const item of items) {
      if (!item.productId) continue;
      await tx
        .update(products)
        .set({
          stock: sql`${products.stock} + ${item.qty}`,
          updatedAt: new Date(),
        })
        .where(eq(products.id, item.productId));
      restoredItems += 1;
    }

    return { cancelledCount: expired.length, restoredItems };
  });
}
