import { Suspense } from "react";
import { AnalyticsFilters } from "@/components/dashboard/analytics-filters";
import { DailyBars } from "@/components/dashboard/daily-bars";
import { StatCard } from "@/components/dashboard/stat-card";
import { formatIDR } from "@/lib/format-idr";
import {
  getAnalytics,
  RANGES,
  STATUSES,
  type Range,
  type StatusFilter,
} from "@/lib/queries/analytics";
import { requireUser } from "@/lib/session";

type SearchParams = Promise<{ range?: string; status?: string }>;

const STATUS_LABEL: Record<StatusFilter, string> = {
  all: "Semua (lunas)",
  paid: "Lunas",
  pending_payment: "Menunggu",
  cancelled: "Dibatalkan",
  refund_required: "Perlu refund",
};

export default function AnalitikPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<div className="px-[22px] py-10 md:px-14" />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const sp = await searchParams;

  const range: Range =
    sp.range && sp.range in RANGES ? (sp.range as Range) : "month";
  const status: StatusFilter = STATUSES.includes(sp.status as StatusFilter)
    ? (sp.status as StatusFilter)
    : "all";

  const { totals, byStatus, daily } = await getAnalytics(user.id, range, status);

  const total = byStatus.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="grid gap-6 px-[22px] py-8 md:px-14 md:py-10">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          Analitik
        </p>
        <h1 className="mt-2 font-display text-[40px] leading-none tracking-[-0.025em] md:text-[48px]">
          Performa penjualan
        </h1>
      </header>

      <AnalyticsFilters
        range={range}
        status={status}
        rangeOptions={Object.entries(RANGES).map(([value, r]) => ({
          value,
          label: r.label,
        }))}
        statusOptions={STATUSES.map((s) => ({
          value: s,
          label: STATUS_LABEL[s],
        }))}
      />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Pendapatan"
          value={formatIDR(totals.revenue)}
          delta={`${totals.count} pesanan`}
          up
        />
        <StatCard
          label="Jumlah pesanan"
          value={String(totals.count)}
          delta={STATUS_LABEL[status]}
          up
        />
        <StatCard
          label="Rata-rata"
          value={formatIDR(totals.average)}
          delta="per pesanan"
          up
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {daily.length > 0 ? (
          <DailyBars data={daily} />
        ) : (
          <div className="glass-panel grid h-64 place-items-center p-5 text-sm text-muted-foreground">
            Tidak ada pesanan pada filter ini.
          </div>
        )}

        <div className="glass-panel grid content-start gap-4 p-5">
          <p className="font-display text-xl">Rincian status</p>
          {byStatus.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Belum ada pesanan pada rentang ini.
            </p>
          )}
          {byStatus.map((s) => {
            const pct = total ? Math.round((s.count / total) * 100) : 0;
            return (
              <div key={s.status} className="grid gap-1.5">
                <div className="flex justify-between font-mono text-xs">
                  <span>{STATUS_LABEL[s.status as StatusFilter] ?? s.status}</span>
                  <span className="text-muted-foreground">
                    {s.count} · {pct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
