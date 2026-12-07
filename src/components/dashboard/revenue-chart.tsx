"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Point = { bulan: string; nilai: number };

export function RevenueChart({ data }: { data: Point[] }) {
  return (
    <div className="glass-panel p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <p className="font-display text-xl">Pendapatan 6 bulan</p>
        <p className="font-mono text-[11px] text-muted-foreground">Juta Rp</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="bulan"
              tickLine={false}
              axisLine={false}
              stroke="var(--muted-fg)"
              fontSize={12}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              stroke="var(--muted-fg)"
              fontSize={12}
            />
            <Tooltip
              cursor={{ stroke: "var(--border)" }}
              contentStyle={{
                background: "var(--background)",
                border: "1px solid var(--border)",
                borderRadius: 8,
              }}
              labelStyle={{ color: "var(--foreground)" }}
            />
            <Area
              type="monotone"
              dataKey="nilai"
              stroke="var(--primary)"
              strokeWidth={2}
              fill="url(#fill)"
              dot={false}
              activeDot={{
                r: 4,
                fill: "var(--primary)",
                stroke: "var(--background)",
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

