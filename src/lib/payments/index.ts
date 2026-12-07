import "server-only";
import { formatIDR } from "@/lib/format-idr";

export type PaymentStart =
  | { kind: "redirect"; url: string }
  | { kind: "instructions"; text: string };

export type PaymentProvider = {
  id: string;
  label: string;
  description: string;
  start: (order: { id: string; totalIdr: number }) => Promise<PaymentStart>;
};

const transfer: PaymentProvider = {
  id: "transfer",
  label: "Transfer bank",
  description:
    "Transfer manual. Pesanan diproses setelah pembayaran dikonfirmasi.",
  async start(order) {
    const bank = process.env.BANK_NAME ?? "BCA";
    const account = process.env.BANK_ACCOUNT_NUMBER ?? "-";
    const holder = process.env.BANK_ACCOUNT_NAME ?? "-";
    const ref = order.id.slice(0, 8).toUpperCase();
    return {
      kind: "instructions",
      text: [
        `Transfer ${formatIDR(order.totalIdr)} ke ${bank} ${account} a.n. ${holder}.`,
        `Cantumkan kode ${ref} di berita transfer.`,
      ].join("\n"),
    };
  },
};

// Gateway seperti Midtrans atau Xendit ditambahkan di sini.
// Implementasinya membuat transaksi di server dan mengembalikan { kind: "redirect", url }.
const providers: PaymentProvider[] = [transfer];

export const paymentMethods = providers.map(({ id, label, description }) => ({
  id,
  label,
  description,
}));

export function getProvider(id: string) {
  return providers.find((p) => p.id === id) ?? null;
}

