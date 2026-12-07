"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatIDR } from "@/lib/format-idr";

export default function CartPage() {
  const { items, ready, subtotal, setQty, remove } = useCart();

  if (!ready) {
    return (
      <div className="px-[22px] py-16 text-muted-foreground md:px-14">
        Memuat keranjang…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="px-[22px] py-16 md:px-14">
        <h1 className="font-display text-[56px] font-light leading-[0.95] md:text-[96px]">
          Keranjang kosong
        </h1>
        <Link
          href="/shop"
          className="mt-10 inline-block border-b border-foreground pb-1 text-sm"
        >
          Kembali ke koleksi
        </Link>
      </div>
    );
  }

  return (
    <div className="px-[22px] pb-24 pt-10 md:px-14">
      <h1 className="font-display text-[56px] font-light leading-[0.95] md:text-[96px]">
        Keranjang
      </h1>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ul className="grid gap-6">
          {items.map((i) => (
            <li
              key={i.slug}
              className="grid grid-cols-[88px_1fr_auto] gap-5 border-t border-border pt-6"
            >
              <div className="relative aspect-[4/5] w-[88px] overflow-hidden bg-muted">
                <Image
                  src={i.image}
                  alt={i.name}
                  fill
                  sizes="88px"
                  className="object-cover"
                />
              </div>

              <div className="grid content-start gap-2">
                <p className="font-display text-xl font-light">{i.name}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {formatIDR(i.price)}
                </p>
                <div className="mt-2 flex w-fit items-center border border-border">
                  <button
                    type="button"
                    aria-label="Kurangi"
                    onClick={() => setQty(i.slug, i.qty - 1)}
                    className="grid h-10 w-10 place-items-center text-lg"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-mono text-sm">
                    {i.qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Tambah"
                    onClick={() => setQty(i.slug, i.qty + 1)}
                    className="grid h-10 w-10 place-items-center text-lg"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between">
                <p className="font-mono text-sm">
                  {formatIDR(i.price * i.qty)}
                </p>
                <button
                  type="button"
                  onClick={() => remove(i.slug)}
                  className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground"
                >
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit border border-border p-6 lg:sticky lg:top-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Ringkasan
          </p>
          <div className="mt-6 flex items-baseline justify-between border-b border-border pb-6">
            <span className="text-sm text-muted-foreground">Subtotal</span>
            <span className="font-display text-2xl font-light">
              {formatIDR(subtotal)}
            </span>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Ongkos kirim dihitung saat pembayaran.
          </p>
          <button
            type="button"
            disabled
            className="mt-8 inline-flex min-h-14 w-full items-center justify-center bg-primary text-[13px] uppercase tracking-[0.12em] text-primary-foreground opacity-40"
          >
            Lanjut ke pembayaran
          </button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Pembayaran belum tersedia.
          </p>
        </aside>
      </div>
    </div>
  );
}

