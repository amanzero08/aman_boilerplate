import { createHash, timingSafeEqual } from "node:crypto";

function serverKey() {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) throw new Error("MIDTRANS_SERVER_KEY belum diisi");
  return key;
}

function baseUrl() {
  return process.env.MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com"
    : "https://app.sandbox.midtrans.com";
}

// Signature resmi Midtrans: SHA512(order_id + status_code + gross_amount + server_key)
export function midtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string
) {
  return createHash("sha512")
    .update(orderId + statusCode + grossAmount + serverKey())
    .digest("hex");
}

export function verifySignature(p: {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
}) {
  const expected = Buffer.from(
    midtransSignature(p.order_id, p.status_code, p.gross_amount)
  );
  const given = Buffer.from(p.signature_key);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function getTransactionStatus(orderId: string): Promise<{
  ok: boolean;
  status: number;
  transaction_status?: string;
  fraud_status?: string;
  gross_amount?: string;
}> {
  const apiBase =
    process.env.MIDTRANS_IS_PRODUCTION === "true"
      ? "https://api.midtrans.com"
      : "https://api.sandbox.midtrans.com";
  const auth = Buffer.from(`${serverKey()}:`).toString("base64");
  const res = await fetch(
    `${apiBase}/v2/${encodeURIComponent(orderId)}/status`,
    {
      headers: {
        Accept: "application/json",
        Authorization: `Basic ${auth}`,
      },
    }
  );
  if (!res.ok) {
    return { ok: false, status: res.status };
  }
  const data = (await res.json()) as {
    transaction_status?: string;
    fraud_status?: string;
    gross_amount?: string;
  };
  return { ok: true, status: res.status, ...data };
}

export async function createSnapTransaction(
  orderId: string,
  grossAmount: number
) {
  const res = await fetch(`${baseUrl()}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization:
        "Basic " + Buffer.from(serverKey() + ":").toString("base64"),
    },
    body: JSON.stringify({
      transaction_details: { order_id: orderId, gross_amount: grossAmount },
    }),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data.redirect_url) {
    throw new Error(`Midtrans menolak transaksi: ${JSON.stringify(data)}`);
  }
  return data.redirect_url as string;
}

