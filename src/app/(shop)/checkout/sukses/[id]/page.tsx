import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatIDR } from "@/lib/format-idr";
import { getOrderForUser } from "@/lib/queries/orders";
import { requireUser } from "@/lib/session";

const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Menunggu pembayaran",
  paid: "Dibayar",
  cancelled: "Dibatalkan",
  refund_required: "Perlu refund",
};

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="px-[22px] pb-24 pt-10 md:px-14" />}>
      <OrderSuccessContent params={params} />
    </Suspense>
  );
}

async function OrderSuccessContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const order = await getOrderForUser(user.id, id);
  if (!order) notFound();

  const instructions = order.paymentInstructions?.split("\n") ?? [];
  const isCancelled = order.status === "cancelled";
  const isPaid = order.status === "paid";

  return (
    <div className="px-[22px] pb-24 pt-10 md:px-14">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        Pesanan {order.id.slice(0, 8).toUpperCase()} ·{" "}
        {STATUS_LABEL[order.status] ?? order.status}
      </p>
      <h1 className="mt-4 font-display text-[56px] font-light leading-[0.95] md:text-[96px]">
        {isCancelled ? "Pesanan dibatalkan" : "Terima kasih"}
      </h1>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="grid content-start gap-6">
          {isCancelled ? (
            <div className="border-t border-destructive pt-6">
              <p className="font-display text-2xl font-light">
                Batas pembayaran berakhir
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                Pesanan ini dibatalkan karena pembayaran tidak selesai atau
                layanan pembayaran sedang tidak tersedia. Stok produk telah
                dikembalikan dan Anda dapat mencoba lagi dari koleksi.
              </p>
            </div>
          ) : isPaid ? (
            <div className="border-t border-primary pt-6">
              <p className="font-display text-2xl font-light">
                Pembayaran telah diterima
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                Pesanan Anda sedang kami siapkan untuk pengiriman.
              </p>
            </div>
          ) : (
            <>
              {instructions.length > 0 && (
                <div className="border-t border-primary pt-6">
                  <p className="font-display text-2xl font-light">
                    Selesaikan pembayaran
                  </p>
                  <div className="mt-4 grid gap-2 text-[15px] leading-relaxed">
                    {instructions.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </div>
              )}

              {order.paymentRedirectUrl && (
                <a
                  href={order.paymentRedirectUrl}
                  className="inline-flex min-h-14 w-fit items-center bg-primary px-8 text-[13px] uppercase tracking-[0.12em] text-primary-foreground"
                >
                  Bayar sekarang
                </a>
              )}

              {instructions.length === 0 && !order.paymentRedirectUrl && (
                <p className="text-sm text-muted-foreground">
                  Instruksi pembayaran belum tersedia. Hubungi kami dengan kode
                  pesanan di atas.
                </p>
              )}
            </>
          )}

          <Link
            href="/shop"
            className="w-fit border-b border-foreground pb-1 text-sm"
          >
            Kembali ke koleksi
          </Link>
        </section>

        <aside className="h-fit border border-border p-6">
          <ul className="grid gap-3 border-b border-border pb-6 text-sm">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4">
                <span>
                  {i.productName}{" "}
                  <span className="text-muted-foreground">× {i.qty}</span>
                </span>
                <span className="font-mono">
                  {formatIDR(i.unitPriceIdr * i.qty)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-baseline justify-between">
            <span className="text-muted-foreground">Total</span>
            <span className="font-display text-2xl font-light">
              {formatIDR(order.totalIdr)}
            </span>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Dikirim ke {order.recipient}, {order.address}, {order.city}{" "}
            {order.postalCode}.
          </p>
        </aside>
      </div>
    </div>
  );
}
