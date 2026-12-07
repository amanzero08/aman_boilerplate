import { client } from "../src/db";
import { expireUnpaidOrders } from "../src/lib/orders/expire";

expireUnpaidOrders()
  .then(async (result) => {
    console.log("Pembatalan selesai:", result);
    await client.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error(err);
    await client.end();
    process.exit(1);
  });

