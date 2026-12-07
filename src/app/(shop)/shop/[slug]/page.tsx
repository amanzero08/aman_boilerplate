import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AddToCart } from "@/components/shop/add-to-cart";
import { formatIDR } from "@/lib/format-idr";
import { getProductBySlug } from "@/lib/queries/products";

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="px-[22px] pb-24 pt-10 md:px-14" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <article className="px-[22px] pb-24 pt-10 md:px-14">
      <div className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col md:pt-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {product.category}
          </p>
          <h1 className="mt-4 font-display text-[48px] font-light leading-[1] tracking-[-0.02em] md:text-[72px]">
            {product.name}
          </h1>
          <p className="mt-6 font-display text-3xl font-light">
            {formatIDR(product.priceIdr)}
          </p>

          <span className="mt-8 h-px w-16 bg-primary" />
          <p className="mt-8 max-w-md text-[17px] leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          <p className="mt-6 font-mono text-xs text-muted-foreground">
            {product.stock === 0 ? "Stok habis" : `Stok tersisa ${product.stock}`}
          </p>

          <div className="mt-10">
            <AddToCart
              slug={product.slug}
              name={product.name}
              price={product.priceIdr}
              image={product.image}
              stock={product.stock}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
