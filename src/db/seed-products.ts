import { products as dummy } from "../lib/dummy/products";
import { client, db } from "./index";
import { products } from "./schema";

async function main() {
  const rows = dummy.map((p) => ({
    slug: p.slug,
    name: p.name,
    category: p.category,
    priceIdr: p.price,
    image: p.image,
    description: p.description,
    stock: p.stock,
  }));

  // Aman dijalankan berulang: slug yang sudah ada dilewati.
  await db
    .insert(products)
    .values(rows)
    .onConflictDoNothing({ target: products.slug });
  console.log(`Seed selesai: ${rows.length} produk diproses.`);
}

main()
  .then(async () => {
    await client.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error(err);
    await client.end();
    process.exit(1);
  });

