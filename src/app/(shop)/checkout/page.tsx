import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { loadCart } from "@/lib/actions/cart";
import { SHIPPING_IDR } from "@/lib/checkout/config";
import { formatIDR } from "@/lib/format-idr";
import { paymentMethods } from "@/lib/payments";
import { requireUser } from "@/lib/session";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="px-[22px] pb-24 pt-10 md:px-14" />}>
      <CheckoutContent />
    </Suspense>
  );
}

async function CheckoutContent() {
  await requireUser();
  const items = await loadCart();
  if (items.length === 0) redirect("/keranjang");

  const unavailable = items.filter((i) => i.stock < i.qty);
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);

  return (
    <div className="px-[22px] pb-24 pt-10 md:px-14">
      <h1 className="font-display text-[56px] font-light leading-[0.95] md:text-[96px]">
        Checkout
      </h1>

      {unavailable.length > 0 && (
        <div role="alert" className="mt-8 border border-destructive p-4 text-sm">
          Beberapa item tidak tersedia dalam jumlah yang dipilih:{" "}
          {unavailable.map((i) => i.name).join(", ")}. Perbarui keranjang untuk
          melanjutkan.
        </div>
      )}

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <CheckoutForm
          methods={paymentMethods}
          blocked={unavailable.length > 0}
        />

        <aside className="h-fit border border-border p-6 lg:sticky lg:top-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Ringkasan
          </p>

          <ul className="mt-6 grid gap-4 border-b border-border pb-6">
            {items.map((i) => (
              <li key={i.slug} className="flex justify-between gap-4 text-sm">
                <span>
                  {i.name}{" "}
                  <span className="text-muted-foreground">× {i.qty}</span>
                </span>
                <span className="font-mono">{formatIDR(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-6 grid gap-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-mono">{formatIDR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Ongkir</dt>
              <dd className="font-mono">{formatIDR(SHIPPING_IDR)}</dd>
            </div>
            <div className="mt-3 flex items-baseline justify-between border-t border-border pt-4">
              <dt className="text-muted-foreground">Total</dt>
              <dd className="font-display text-2xl font-light">
                {formatIDR(subtotal + SHIPPING_IDR)}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

