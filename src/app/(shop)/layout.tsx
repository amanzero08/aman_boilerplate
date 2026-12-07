import { Suspense } from "react";
import Link from "next/link";
import { CartLink } from "@/components/shop/cart-link";
import { loadCart } from "@/lib/actions/cart";
import { CartProvider } from "@/lib/cart";
import { getSession } from "@/lib/session";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={<div data-theme="noir" className="min-h-dvh bg-background" />}
    >
      <ShopShell>{children}</ShopShell>
    </Suspense>
  );
}

async function ShopShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const initialItems = session ? await loadCart() : null;

  return (
    <CartProvider authed={!!session} initialItems={initialItems}>
      <div
        data-theme="noir"
        className="relative isolate flex min-h-dvh flex-col bg-background font-sans text-foreground"
      >
        <header className="flex h-20 items-center justify-between px-[22px] md:px-14">
          <Link href="/shop" className="font-display text-2xl italic">
            {process.env.NEXT_PUBLIC_APP_NAME ?? "Atelier"}
          </Link>
          <nav className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            <Link href="/shop" className="hover:text-foreground">
              Koleksi
            </Link>
            <CartLink />
          </nav>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </CartProvider>
  );
}
