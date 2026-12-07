import { eq } from "drizzle-orm";
import { client, db } from "./index";
import { orders, user } from "./schema";

const CUSTOMERS = [
  "Rina Sari",
  "Budi Hartono",
  "Dewi Lestari",
  "Arif Nugroho",
  "Siti Rahmawati",
  "Hendra Wijaya",
  "Putri Ayu",
  "Dimas Pratama",
  "Nadia Kusuma",
  "Fajar Santoso",
  "Lestari Putri",
  "Rizky Maulana",
  "Anisa Fitri",
  "Bagas Setiawan",
  "Maya Indah",
];

const STATUSES = ["paid", "paid", "paid", "paid", "pending_payment", "cancelled"] as const;

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  const targetEmail = process.argv[2];
  const users = targetEmail
    ? await db.select().from(user).where(eq(user.email, targetEmail))
    : await db.select().from(user);

  if (users.length === 0) {
    console.log(
      "Belum ada user di database. Daftar dulu di /auth lalu jalankan seed lagi."
    );
    process.exit(0);
  }

  const now = new Date();
  let totalInserted = 0;

  for (const u of users) {
    const existing = await db
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.userId, u.id))
      .limit(1);

    if (existing.length > 0) {
      console.log(`User ${u.email} sudah memiliki data orders, dilewati.`);
      continue;
    }

    const batch: (typeof orders.$inferInsert)[] = [];

    for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
      const ordersInMonth = 32 + (5 - monthOffset) * 4 + randomInt(0, 8);
      const baseMonth = new Date(
        now.getFullYear(),
        now.getMonth() - monthOffset,
        1
      );
      const maxDay =
        monthOffset === 0
          ? now.getDate()
          : new Date(
              baseMonth.getFullYear(),
              baseMonth.getMonth() + 1,
              0
            ).getDate();

      for (let i = 0; i < ordersInMonth; i++) {
        const day = randomInt(1, Math.max(1, maxDay));
        const createdAt = new Date(
          baseMonth.getFullYear(),
          baseMonth.getMonth(),
          day,
          randomInt(8, 21),
          randomInt(0, 59)
        );
        const subtotalIdr = randomInt(5, 85) * 50_000;
        const shippingIdr = 20_000;
        const status = STATUSES[randomInt(0, STATUSES.length - 1)];
        batch.push({
          userId: u.id,
          status,
          subtotalIdr,
          shippingIdr,
          totalIdr: subtotalIdr + shippingIdr,
          paymentMethod: "transfer",
          recipient: CUSTOMERS[randomInt(0, CUSTOMERS.length - 1)],
          phone: "081234567890",
          address: "Jl. Contoh No. 12, Kebayoran Baru",
          city: "Jakarta Selatan",
          postalCode: "12160",
          notes: "",
          createdAt,
          paidAt: status === "paid" ? createdAt : null,
        });
      }
    }

    await db.insert(orders).values(batch);
    totalInserted += batch.length;
    console.log(`Berhasil menambahkan ${batch.length} orders untuk ${u.email}.`);
  }

  console.log(`Selesai. Total orders ditambahkan: ${totalInserted}`);
}

main()
  .then(async () => {
    await client.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("Gagal menjalankan seed:", err);
    await client.end();
    process.exit(1);
  });
