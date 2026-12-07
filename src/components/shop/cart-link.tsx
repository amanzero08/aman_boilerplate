"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export function CartLink() {
  const { count, ready } = useCart();
  return (
    <Link href="/keranjang" className="hover:text-foreground">
      Keranjang{" "}
      {ready && count > 0 && <span className="text-primary">({count})</span>}
    </Link>
  );
}

