"use server";

import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { getSession } from "@/lib/session";

const MAX_QTY = 99;

async function requireUserId() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  return session.user.id;
}

async function activeProduct(slug: string) {
  const [p] = await db
    .select({ id: products.id, stock: products.stock })
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.active, true)))
    .limit(1);
  return p ?? null;
}

// Batas akhir jumlah: tidak lebih dari stok dan tidak lebih dari MAX_QTY.
const cap = (qty: number, stock: number) =>
  Math.max(0, Math.min(qty, stock, MAX_QTY));

export async function loadCart() {
  const userId = await requireUserId();

  return db
    .select({
      slug: products.slug,
      name: products.name,
      price: products.priceIdr,
      image: products.image,
      stock: products.stock,
      qty: cartItems.qty,
    })
    .from(cartItems)
    .innerJoin(products, eq(products.id, cartItems.productId))
    .where(and(eq(cartItems.userId, userId), eq(products.active, true)));
}

export async function addToCart(slug: string) {
  const userId = await requireUserId();
  const product = await activeProduct(slug);
  if (!product || product.stock === 0) return;

  await db
    .insert(cartItems)
    .values({ userId, productId: product.id, qty: cap(1, product.stock) })
    .onConflictDoUpdate({
      target: [cartItems.userId, cartItems.productId],
      set: {
        qty: sql`least(${cartItems.qty} + 1, ${product.stock}, ${MAX_QTY})`,
        updatedAt: new Date(),
      },
    });
}

export async function setCartQty(slug: string, qty: number) {
  const userId = await requireUserId();
  const product = await activeProduct(slug);
  if (!product) return;

  if (!Number.isInteger(qty) || qty <= 0 || product.stock <= 0) {
    await db
      .delete(cartItems)
      .where(
        and(eq(cartItems.userId, userId), eq(cartItems.productId, product.id))
      );
    return;
  }

  const value = cap(qty, product.stock);
  await db
    .insert(cartItems)
    .values({ userId, productId: product.id, qty: value })
    .onConflictDoUpdate({
      target: [cartItems.userId, cartItems.productId],
      set: { qty: value, updatedAt: new Date() },
    });
}

export async function removeFromCart(slug: string) {
  const userId = await requireUserId();
  const product = await activeProduct(slug);
  if (!product) return;

  await db
    .delete(cartItems)
    .where(
      and(eq(cartItems.userId, userId), eq(cartItems.productId, product.id))
    );
}

// Dipanggil sekali saat user login dan masih punya keranjang di localStorage.
export async function mergeCart(lines: { slug: string; qty: number }[]) {
  const userId = await requireUserId();

  for (const line of lines.slice(0, 50)) {
    if (!Number.isInteger(line.qty) || line.qty <= 0) continue;
    const product = await activeProduct(line.slug);
    if (!product || product.stock === 0) continue;

    await db
      .insert(cartItems)
      .values({
        userId,
        productId: product.id,
        qty: cap(line.qty, product.stock),
      })
      .onConflictDoUpdate({
        target: [cartItems.userId, cartItems.productId],
        set: {
          qty: sql`least(${cartItems.qty} + excluded.qty, ${product.stock}, ${MAX_QTY})`,
          updatedAt: new Date(),
        },
      });
  }
}

