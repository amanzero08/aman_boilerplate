import { cn } from "@/lib/utils";

type Order = { id: string; pelanggan: string; status: string; total: string };

const statusStyle: Record<string, string> = {
  Lunas: "text-primary",
  Menunggu: "text-muted-foreground",
  Dikirim: "text-foreground",
};

export function RecentOrders({ rows }: { rows: Order[] }) {
  return (
    <div className="glass-panel min-w-0 overflow-hidden">
      <div className="border-b border-border px-5 py-4">
        <p className="font-display text-xl">Pesanan terbaru</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-5 py-3 font-normal">ID</th>
              <th className="px-5 py-3 font-normal">Pelanggan</th>
              <th className="px-5 py-3 font-normal">Status</th>
              <th className="px-5 py-3 text-right font-normal">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr className="border-t border-border">
                <td colSpan={4} className="px-5 py-8 text-center text-sm text-muted-foreground">
                  Belum ada pesanan.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="px-5 py-3 font-mono text-xs">{r.id}</td>
                  <td className="px-5 py-3">{r.pelanggan}</td>
                  <td className={cn("px-5 py-3 font-mono text-xs", statusStyle[r.status])}>
                    {r.status}
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-xs">{r.total}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

