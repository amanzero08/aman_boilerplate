import Link from "next/link";

const links = [
  { href: "#fitur", label: "Fitur" },
  { href: "#testimoni", label: "Testimoni" },
  { href: "#harga", label: "Harga" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-[22px] md:px-14">
        <Link href="/" className="font-display text-xl">
          {process.env.NEXT_PUBLIC_APP_NAME ?? "App"}
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/auth"
            className="inline-flex min-h-10 items-center px-3 text-sm text-muted-foreground hover:text-foreground"
          >
            Masuk
          </Link>
          <Link
            href="/auth?mode=register"
            className="inline-flex min-h-10 items-center bg-primary px-4 text-[13px] uppercase tracking-[0.12em] text-primary-foreground"
          >
            Daftar
          </Link>
        </div>
      </div>
    </header>
  );
}

