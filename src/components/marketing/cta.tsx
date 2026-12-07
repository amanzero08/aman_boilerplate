import Link from "next/link";
import { SectionHead } from "./section-head";

export function Cta() {
  return (
    <section className="border-t border-border px-[22px] py-20 md:px-14 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          index="04"
          label="Mulai"
          title="Siap mencoba tanpa biaya awal?"
        />
        <div className="mt-12 flex flex-wrap items-center gap-6">
          <Link
            href="/auth?mode=register"
            className="inline-flex min-h-14 items-center bg-primary px-8 text-[13px] uppercase tracking-[0.12em] text-primary-foreground"
          >
            Buat akun
          </Link>
          <p className="text-sm text-muted-foreground">
            Sudah punya akun? Masuk dari navbar.
          </p>
        </div>
      </div>
    </section>
  );
}

