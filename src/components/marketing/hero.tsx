import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

export function Hero() {
  return (
    <section className="px-[22px] pb-20 pt-16 md:px-14 md:pb-28 md:pt-28">
      <div className="mx-auto max-w-6xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          Edisi 01 — Untuk tim kecil
        </p>

        <h1 className="mt-6 max-w-4xl font-display text-[56px] leading-[0.95] tracking-[-0.035em] md:text-[112px]">
          Kerja yang tenang, hasil yang terlihat.
        </h1>

        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            Satu tempat untuk melacak pesanan, membaca performa, dan menjaga tim
            tetap sejalan, tanpa dashboard yang rumit.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/auth?mode=register"
              className="inline-flex min-h-12 items-center gap-2 bg-primary px-6 text-[13px] uppercase tracking-[0.12em] text-primary-foreground"
            >
              Mulai gratis <ArrowRight size={16} />
            </Link>
            <a
              href="#fitur"
              className="inline-flex min-h-12 items-center border border-border px-6 text-[13px] uppercase tracking-[0.12em] text-foreground"
            >
              Lihat fitur
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

