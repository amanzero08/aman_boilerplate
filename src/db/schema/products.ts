import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    priceIdr: integer("price_idr").notNull(),
    image: text("image").notNull(),
    description: text("description").notNull(),
    stock: integer("stock").notNull().default(0),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("products_category_idx").on(t.category),
    index("products_active_idx").on(t.active),
    check("products_price_nonneg", sql`${t.priceIdr} >= 0`),
    check("products_stock_nonneg", sql`${t.stock} >= 0`),
  ]
);

export type Product = typeof products.$inferSelect;

