import { expireUnpaidOrders } from "../src/lib/orders/expire";

expireUnpaidOrders()
  .then((result) => {
    console.log("Pembatalan selesai:", result);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

