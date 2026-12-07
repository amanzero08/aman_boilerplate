import Link from "next/link";

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-theme="noir"
      className="relative isolate flex min-h-dvh flex-col bg-background font-sans text-foreground"
    >
      <header className="flex h-20 items-center justify-between px-[22px] md:px-14">
        <Link href="/portfolio" className="font-display text-2xl italic">
          {process.env.NEXT_PUBLIC_APP_NAME ?? "Studio"}
        </Link>
        <nav className="flex gap-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <Link href="/portfolio" className="hover:text-foreground">
            Karya
          </Link>
          <Link href="/portfolio/tentang" className="hover:text-foreground">
            Tentang
          </Link>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

