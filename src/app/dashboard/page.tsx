import { Suspense } from "react";
import { RecentOrders } from "@/components/dashboard/recent-orders";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { getDashboardData } from "@/lib/queries/dashboard";
import { requireUser } from "@/lib/session";

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="px-[22px] py-10 md:px-14" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const user = await requireUser();
  const { stats, revenueSeries, recentOrders } = await getDashboardData(user.id);

  return (
    <div className="grid gap-6 px-[22px] py-8 md:px-14 md:py-10">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          Beranda
        </p>
        <h1 className="mt-2 font-display text-[40px] leading-none tracking-[-0.025em] md:text-[48px]">
          Halo, {user.name.split(" ")[0]}
        </h1>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <RevenueChart data={revenueSeries} />
        <RecentOrders rows={recentOrders} />
      </section>
    </div>
  );
}
