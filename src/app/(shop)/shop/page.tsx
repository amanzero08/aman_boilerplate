import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { formatIDR } from "@/lib/format-idr";
import { listProducts } from "@/lib/queries/products";

export default function ShopIndex() {
  return (
    <Suspense fallback={<div className="px-[22px] pb-24 pt-10 md:px-14" />}>
      <ShopContent />
    </Suspense>
  );
}

async function ShopContent() {
  await connection(); // katalog dibaca saat request, bukan saat build
  const items = await listProducts();

  return (
    <div className="px-[22px] pb-24 pt-10 md:px-14">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        {items.length} karya · edisi terbatas
      </p>
      <h1 className="mt-4 font-display text-[56px] font-light leading-[0.95] tracking-[-0.02em] md:text-[104px]">
        Koleksi
      </h1>

      <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8">
        {items.map((p) => (
          <Link key={p.slug} href={`/shop/${p.slug}`} className="group">
            <div className="relative aspect-[4/5] overflow-hidden bg-muted">
              <Image
                src={p.image}
                alt={p.name}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-[800ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.02]"
              />
              {p.stock > 0 && p.stock <= 3 && (
                <span className="absolute left-3 top-3 bg-background/80 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em]">
                  Sisa {p.stock}
                </span>
              )}
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-border pt-3">
              <p className="font-display text-xl font-light md:text-2xl">
                {p.name}
              </p>
              <p className="shrink-0 font-mono text-xs">
                {formatIDR(p.priceIdr)}
              </p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{p.category}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
