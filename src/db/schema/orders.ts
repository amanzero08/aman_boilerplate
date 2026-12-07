import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { products } from "./products";

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("pending_payment"),
    subtotalIdr: integer("subtotal_idr").notNull(),
    shippingIdr: integer("shipping_idr").notNull(),
    totalIdr: integer("total_idr").notNull(),
    paymentMethod: text("payment_method").notNull(),
    paymentInstructions: text("payment_instructions"),
    paymentRedirectUrl: text("payment_redirect_url"),
    recipient: text("recipient").notNull(),
    phone: text("phone").notNull(),
    address: text("address").notNull(),
    city: text("city").notNull(),
    postalCode: text("postal_code").notNull(),
    notes: text("notes").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    paidAt: timestamp("paid_at"),
  },
  (t) => [
    index("orders_user_idx").on(t.userId),
    index("orders_status_created_idx").on(t.status, t.createdAt),
    check(
      "orders_status_valid",
      sql`${t.status} in ('pending_payment','paid','cancelled','refund_required')`
    ),
    check("orders_total_nonneg", sql`${t.totalIdr} >= 0`),
  ]
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    // Nama dan harga disalin saat checkout, supaya riwayat tidak berubah ketika katalog diubah.
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    productName: text("product_name").notNull(),
    unitPriceIdr: integer("unit_price_idr").notNull(),
    qty: integer("qty").notNull(),
  },
  (t) => [
    index("order_items_order_idx").on(t.orderId),
    check("order_items_qty_positive", sql`${t.qty} > 0`),
  ]
);

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
