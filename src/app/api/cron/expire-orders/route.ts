import { expireUnpaidOrders } from "@/lib/orders/expire";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const result = await expireUnpaidOrders();
  return Response.json(result);
}
