import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, user } from "@/db/schema";
import { formatIDR } from "@/lib/format-idr";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Mengirim email konfirmasi pembayaran ke pembeli saat pesanan berubah ke `paid`.
 * Tidak melempar error agar kegagalan email tidak membuat webhook gagal.
 */
export async function sendOrderPaidEmail(orderId: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info("[email] RESEND_API_KEY belum diisi, email dilewati", {
      orderId,
    });
    return;
  }

  try {
    const [row] = await db
      .select({
        order: orders,
        buyerEmail: user.email,
        buyerName: user.name,
      })
      .from(orders)
      .innerJoin(user, eq(user.id, orders.userId))
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!row) return;

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId))
      .orderBy(asc(orderItems.productName));

    const code = orderId.slice(0, 8).toUpperCase();
    const from = process.env.EMAIL_FROM ?? "Atelier <onboarding@resend.dev>";

    const itemLines = items
      .map(
        (i) =>
          `- ${i.productName} × ${i.qty}: ${formatIDR(i.unitPriceIdr * i.qty)}`
      )
      .join("\n");

    const itemRowsHtml = items
      .map(
        (i) =>
          `<tr><td style="padding:6px 0">${escapeHtml(i.productName)} × ${i.qty}</td><td style="padding:6px 0;text-align:right">${escapeHtml(formatIDR(i.unitPriceIdr * i.qty))}</td></tr>`
      )
      .join("");

    const text = [
      `Halo ${row.buyerName},`,
      "",
      `Pembayaran untuk pesanan #${code} telah kami terima.`,
      "",
      "Rincian pesanan:",
      itemLines,
      `Ongkir: ${formatIDR(row.order.shippingIdr)}`,
      `Total: ${formatIDR(row.order.totalIdr)}`,
      "",
      `Dikirim ke: ${row.order.recipient}, ${row.order.address}, ${row.order.city} ${row.order.postalCode}.`,
    ].join("\n");

    const html = `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#1c1917;line-height:1.5">
        <p style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#78716c">Pesanan #${code}</p>
        <h1 style="font-size:24px;font-weight:500;margin:8px 0 16px">Pembayaran diterima</h1>
        <p>Halo ${escapeHtml(row.buyerName)}, pembayaran untuk pesanan Anda telah kami terima dan sedang disiapkan untuk pengiriman.</p>
        <table style="width:100%;border-collapse:collapse;margin:20px 0;border-top:1px solid #e7e5e4;border-bottom:1px solid #e7e5e4">
          ${itemRowsHtml}
          <tr><td style="padding:6px 0;color:#78716c">Ongkir</td><td style="padding:6px 0;text-align:right">${escapeHtml(formatIDR(row.order.shippingIdr))}</td></tr>
          <tr><td style="padding:10px 0;font-weight:600;border-top:1px solid #e7e5e4">Total</td><td style="padding:10px 0;text-align:right;font-weight:600;border-top:1px solid #e7e5e4">${escapeHtml(formatIDR(row.order.totalIdr))}</td></tr>
        </table>
        <p style="font-size:13px;color:#57534e">Dikirim ke: ${escapeHtml(row.order.recipient)}, ${escapeHtml(row.order.address)}, ${escapeHtml(row.order.city)} ${escapeHtml(row.order.postalCode)}.</p>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: row.buyerEmail,
        subject: `Pembayaran diterima — Pesanan #${code}`,
        text,
        html,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[email] gagal mengirim via Resend", {
        orderId,
        status: res.status,
        detail,
      });
    }
  } catch (err) {
    console.error("[email] error mengirim email pesanan", { orderId, err });
  }
}

