"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";
import type { Product } from "@/lib/dummy/products";

export function AddToCart({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function onClick() {
    add({
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.image,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={product.stock === 0}
      className="inline-flex min-h-14 w-full items-center justify-center bg-primary px-8 text-[13px] uppercase tracking-[0.12em] text-primary-foreground transition-opacity disabled:opacity-40 md:w-fit"
    >
      {product.stock === 0
        ? "Habis"
        : added
          ? "Ditambahkan"
          : "Tambahkan ke keranjang"}
    </button>
  );
}

