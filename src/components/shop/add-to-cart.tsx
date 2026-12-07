"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";

type Props = {
  slug: string;
  name: string;
  price: number;
  image: string;
  stock: number;
};

export function AddToCart({ slug, name, price, image, stock }: Props) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function onClick() {
    add({ slug, name, price, image });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={stock === 0}
      className="inline-flex min-h-14 w-full items-center justify-center bg-primary px-8 text-[13px] uppercase tracking-[0.12em] text-primary-foreground transition-opacity disabled:opacity-40 md:w-fit"
    >
      {stock === 0 ? "Habis" : added ? "Ditambahkan" : "Tambahkan ke keranjang"}
    </button>
  );
}
