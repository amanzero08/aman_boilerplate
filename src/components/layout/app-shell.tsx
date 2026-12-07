"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { cn } from "@/lib/utils";
import { NAV } from "./nav";

type Props = {
  user: { name: string; email: string };
  children: React.ReactNode;
};

export function AppShell({ user, children }: Props) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <div className="flex min-h-dvh">
      {/* Sidebar: desktop */}
      <aside className="glass-panel sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 border-r border-border bg-background p-5 md:flex">
        <div>
          <p className="font-display text-xl leading-none">
            {process.env.NEXT_PUBLIC_APP_NAME}
          </p>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            Dashboard
          </p>
        </div>

        <nav className="flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-[var(--radius-token)] px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground",
                  active && "bg-muted text-foreground"
                )}
              >
                <Icon size={20} weight={active ? "fill" : "regular"} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto grid gap-3 border-t border-border pt-5">
          <div className="min-w-0">
            <p className="truncate text-sm">{user.name}</p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
          <SignOutButton />
        </div>
      </aside>

      <main className="min-w-0 flex-1 pb-24 md:pb-0">{children}</main>

      {/* Bottom navigation: mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-50 flex border-t border-border bg-background/85 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground",
                active && "text-primary"
              )}
            >
              <Icon size={22} weight={active ? "fill" : "regular"} />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

