import Link from "next/link";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

function FilterGroup({
  label,
  param,
  options,
  current,
  others,
}: {
  label: string;
  param: string;
  options: Option[];
  current: string;
  others: Record<string, string>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-16 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </span>
      {options.map((o) => {
        const params = new URLSearchParams({ ...others, [param]: o.value });
        const active = current === o.value;
        return (
          <Link
            key={o.value}
            href={`/dashboard/analitik?${params.toString()}`}
            aria-current={active ? "true" : undefined}
            className={cn(
              "min-h-9 rounded-[var(--radius-token)] border border-border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground",
              active && "border-primary text-foreground"
            )}
          >
            {o.label}
          </Link>
        );
      })}
    </div>
  );
}

export function AnalyticsFilters({
  range,
  status,
  rangeOptions,
  statusOptions,
}: {
  range: string;
  status: string;
  rangeOptions: Option[];
  statusOptions: Option[];
}) {
  return (
    <div className="grid gap-3">
      <FilterGroup
        label="Rentang"
        param="range"
        options={rangeOptions}
        current={range}
        others={{ status }}
      />
      <FilterGroup
        label="Status"
        param="status"
        options={statusOptions}
        current={status}
        others={{ range }}
      />
    </div>
  );
}
