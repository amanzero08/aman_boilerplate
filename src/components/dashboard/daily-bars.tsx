"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatIDR } from "@/lib/format-idr";

type Point = { day: string; revenue: number };

export function DailyBars({ data }: { data: Point[] }) {
  return (
    <div className="glass-panel p-5">
      <p className="mb-4 font-display text-xl">Pendapatan harian</p>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              stroke="var(--muted-fg)"
              fontSize={11}
              tickFormatter={(d: string) => d.slice(5)}
              minTickGap={24}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              stroke="var(--muted-fg)"
              fontSize={11}
              width={64}
              tickFormatter={(v: number) => `${Math.round(v / 1000)} rb`}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              formatter={(v) => formatIDR(Number(v))}
              labelFormatter={(d) => String(d)}
              contentStyle={{
                background: "var(--background)",
                border: "1px solid var(--border)",
                borderRadius: 8,
              }}
            />
            <Bar dataKey="revenue" fill="var(--primary)" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

