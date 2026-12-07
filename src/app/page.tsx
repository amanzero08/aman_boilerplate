import Link from "next/link";
import { AUTH_LAYOUT, DEFAULT_THEME } from "../../theme.config";

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col justify-between px-6 py-12 md:px-16 md:py-16">
      <header className="flex items-center justify-between border-b border-border pb-6">
        <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Boilerplate PWA
        </span>
        <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Theme: {DEFAULT_THEME} / Auth: {AUTH_LAYOUT}
        </span>
      </header>

      <section className="my-auto max-w-2xl py-16">
        <p className="mb-4 text-xs uppercase tracking-[0.18em] text-muted-foreground">
          01 / Fondasi
        </p>
        <h1 className="font-display text-4xl leading-[1.1] tracking-[-0.025em] md:text-6xl">
          Satu inti, banyak preset. Siap dipakai sebagai template project baru.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
          Kerangka Next.js App Router dengan Tailwind CSS v4, shadcn/ui, Serwist PWA,
          Drizzle ORM, dan Better Auth.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/auth"
            className="inline-flex h-12 items-center bg-primary px-6 text-xs uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90"
          >
            Buka Halaman Auth
          </Link>
        </div>
      </section>

      <footer className="border-t border-border pt-6 text-xs text-muted-foreground">
        Lihat panduan lengkap di{" "}
        <code className="text-foreground">docs/Dokumentasi Boilerplate PWA.md</code>.
      </footer>
    </main>
  );
}
