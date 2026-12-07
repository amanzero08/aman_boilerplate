import "server-only";
import { formatIDR } from "@/lib/format-idr";
import { createSnapTransaction } from "./midtrans";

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

const midtrans: PaymentProvider = {
  id: "midtrans",
  label: "Midtrans",
  description:
    "Virtual account, QRIS, dan e-wallet. Status pembayaran diperbarui otomatis.",
  async start(order) {
    const redirectUrl = await createSnapTransaction(order.id, order.totalIdr);
    return { kind: "redirect", url: redirectUrl };
  },
};

// Gateway seperti Xendit dapat ditambahkan di sini.
const providers: PaymentProvider[] = [transfer, midtrans];

export const paymentMethods = providers.map(({ id, label, description }) => ({
  id,
  label,
  description,
}));

export function getProvider(id: string) {
  return providers.find((p) => p.id === id) ?? null;
}
