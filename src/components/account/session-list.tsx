"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type Session = {
  token: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  createdAt: Date | string;
};

export function SessionList() {
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [pending, startTransition] = useTransition();

  async function load() {
    const res = await authClient.listSessions();
    setSessions((res.data as Session[]) ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  function revoke(token: string) {
    startTransition(async () => {
      await authClient.revokeSession({ token });
      await load();
    });
  }

  return (
    <section className="glass-panel grid gap-4 p-5">
      <p className="font-display text-xl">Sesi aktif</p>

      {sessions === null && (
        <p className="text-sm text-muted-foreground">Memuat sesi…</p>
      )}

      {sessions?.map((s) => (
        <div
          key={s.token}
          className="flex items-center justify-between gap-4 border-t border-border pt-3"
        >
          <div className="min-w-0">
            <p className="truncate text-sm">
              {s.userAgent ?? "Perangkat tidak dikenal"}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {s.ipAddress ?? "IP tidak tersedia"} ·{" "}
              {new Date(s.createdAt).toLocaleString("id-ID")}
            </p>
          </div>
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => revoke(s.token)}
            className="h-9 shrink-0 rounded-none border-border bg-transparent text-[12px] text-foreground"
          >
            Cabut
          </Button>
        </div>
      ))}
    </section>
  );
}

