import "server-only";
import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

export const RANGES = {
  month: { label: "Bulan ini", days: 0 },
  "30d": { label: "30 hari", days: 30 },
  "90d": { label: "90 hari", days: 90 },
  "6m": { label: "6 bulan", days: 183 },
} as const;

export const STATUSES = [
  "all",
  "paid",
  "pending_payment",
  "cancelled",
  "refund_required",
] as const;

export type Range = keyof typeof RANGES;
export type StatusFilter = (typeof STATUSES)[number];

export async function getAnalytics(
  userId: string,
  range: Range,
  status: StatusFilter
) {
  const now = new Date();
  const since =
    range === "month"
      ? new Date(now.getFullYear(), now.getMonth(), 1)
      : new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - RANGES[range].days
        );

  const base = [eq(orders.userId, userId), gte(orders.createdAt, since)];
  const filtered =
    status === "all"
      ? [...base, eq(orders.status, "paid")]
      : [...base, eq(orders.status, status)];

  const [totals] = await db
    .select({
      count: sql<number>`count(*)::int`,
      revenue: sql<number>`coalesce(sum(${orders.totalIdr}), 0)::int`,
      average: sql<number>`coalesce(round(avg(${orders.totalIdr})), 0)::int`,
    })
    .from(orders)
    .where(and(...filtered));

  // Rincian status selalu memakai rentang waktu, tanpa filter status,
  // supaya user bisa melihat perbandingan antar status.
  const byStatus = await db
    .select({
      status: orders.status,
      count: sql<number>`count(*)::int`,
    })
    .from(orders)
    .where(and(...base))
    .groupBy(orders.status);

  const day = sql`date_trunc('day', ${orders.createdAt})`;
  const daily = await db
    .select({
      day: sql<string>`to_char(${day}, 'YYYY-MM-DD')`,
      revenue: sql<number>`sum(${orders.totalIdr})::int`,
    })
    .from(orders)
    .where(and(...filtered))
    .groupBy(day)
    .orderBy(day);

  return { totals, byStatus, daily };
}
