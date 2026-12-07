"use client";

import { ArrowDownRight, ArrowUpRight } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type Props = { label: string; value: string; delta: string; up: boolean };

export function StatCard({ label, value, delta, up }: Props) {
  return (
    <div className="glass-panel p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-3 font-display text-[30px] leading-none">{value}</p>
      <p
        className={cn(
          "mt-3 flex items-center gap-1 font-mono text-xs",
          up ? "text-primary" : "text-destructive"
        )}
      >
        {up ? (
          <ArrowUpRight size={14} weight="bold" />
        ) : (
          <ArrowDownRight size={14} weight="bold" />
        )}
        {delta}
      </p>
    </div>
  );
}

