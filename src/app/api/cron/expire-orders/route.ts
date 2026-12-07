import { NextResponse } from "next/server";
import { cancelExpiredOrders } from "@/lib/checkout/expire";

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const result = await cancelExpiredOrders();
  return NextResponse.json(result);
}
