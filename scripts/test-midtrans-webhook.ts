import { createHash } from "node:crypto";

const [orderId, amount, status = "settlement"] = process.argv.slice(2);
if (!orderId || !amount) {
  console.error(
    "Pakai: tsx --env-file=.env.local scripts/test-midtrans-webhook.ts <orderId> <totalIdr> [status]"
  );
  process.exit(1);
}

const serverKey = process.env.MIDTRANS_SERVER_KEY!;
const statusCode = "200";
const signature = createHash("sha512")
  .update(orderId + statusCode + amount + serverKey)
  .digest("hex");

async function main() {
  const res = await fetch("http://localhost:3000/api/payments/midtrans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      order_id: orderId,
      status_code: statusCode,
      gross_amount: amount,
      signature_key: signature,
      transaction_status: status,
      payment_type: "bank_transfer",
    }),
  });

  console.log(res.status, await res.text());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
