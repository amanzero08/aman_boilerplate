import "server-only";
import { and, desc, eq, gte, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const STATUS_LABELS: Record<string, string> = {
  paid: "Lunas",
  pending_payment: "Menunggu",
  cancelled: "Dibatalkan",
  refund_required: "Perlu refund",
};

function formatRupiahShort(amount: number): string {
  if (amount >= 1_000_000) {
    const jt = (amount / 1_000_000).toFixed(1).replace(".", ",");
    return `Rp ${jt.endsWith(",0") ? jt.slice(0, -2) : jt} jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${Math.round(amount / 1_000)} rb`;
  }
  return `Rp ${amount}`;
}

function formatDelta(
  current: number,
  previous: number
): { delta: string; up: boolean } {
  if (previous === 0) {
    return current > 0
      ? { delta: "+100%", up: true }
      : { delta: "0%", up: true };
  }
  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.abs(pct).toFixed(1).replace(".", ",");
  return {
    delta: `${pct >= 0 ? "+" : "-"}${rounded}%`,
    up: pct >= 0,
  };
}

export async function getDashboardData(userId: string) {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [sixMonthRows, recentRows] = await Promise.all([
    db
      .select({
        status: orders.status,
        totalIdr: orders.totalIdr,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(
        and(
          eq(orders.userId, userId),
          gte(orders.createdAt, sixMonthsAgo),
          inArray(orders.status, ["paid", "pending_payment"])
        )
      ),
    db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt))
      .limit(5),
  ]);

  // Siapkan bucket 6 bulan terakhir (termasuk bulan yang 0)
  const buckets = new Map<
    string,
    { bulan: string; total: number; count: number; paid: number }
  >();
  for (let offset = 5; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    buckets.set(key, {
      bulan: MONTH_NAMES[d.getMonth()],
      total: 0,
      count: 0,
      paid: 0,
    });
  }

  for (const row of sixMonthRows) {
    const d = new Date(row.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket.count += 1;
    if (row.status === "paid") {
      bucket.paid += 1;
      bucket.total += row.totalIdr;
    }
  }

  const seriesBuckets = Array.from(buckets.values());
  const currentMonth = seriesBuckets[seriesBuckets.length - 1];
  const prevMonth = seriesBuckets[seriesBuckets.length - 2] ?? {
    total: 0,
    count: 0,
    paid: 0,
  };

  const currentPaidRate =
    currentMonth.count > 0 ? (currentMonth.paid / currentMonth.count) * 100 : 0;
  const prevPaidRate =
    prevMonth.count > 0 ? (prevMonth.paid / prevMonth.count) * 100 : 0;

  const currentAvg =
    currentMonth.paid > 0
      ? Math.round(currentMonth.total / currentMonth.paid)
      : 0;
  const prevAvg =
    prevMonth.paid > 0 ? Math.round(prevMonth.total / prevMonth.paid) : 0;

  const stats = [
    {
      label: "Pendapatan (lunas)",
      value: formatRupiahShort(currentMonth.total),
      ...formatDelta(currentMonth.total, prevMonth.total),
    },
    {
      label: "Pesanan bulan ini",
      value: currentMonth.count.toLocaleString("id-ID"),
      ...formatDelta(currentMonth.count, prevMonth.count),
    },
    {
      label: "Rasio lunas",
      value: `${currentPaidRate.toFixed(1).replace(".", ",")}%`,
      ...formatDelta(currentPaidRate, prevPaidRate),
    },
    {
      label: "Rata-rata order",
      value: formatRupiahShort(currentAvg),
      ...formatDelta(currentAvg, prevAvg),
    },
  ];

  const revenueSeries = seriesBuckets.map((b) => ({
    bulan: b.bulan,
    nilai: Number((b.total / 1_000_000).toFixed(1)),
  }));

  const recentOrders = recentRows.map((r) => ({
    id: `#${r.id.slice(0, 6).toUpperCase()}`,
    pelanggan: r.recipient,
    status: STATUS_LABELS[r.status] ?? r.status,
    total: formatRupiahShort(r.totalIdr),
  }));

  return { stats, revenueSeries, recentOrders };
}
