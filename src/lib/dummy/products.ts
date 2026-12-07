export type Product = {
  slug: string;
  name: string;
  category: string;
  price: number; // dalam rupiah, integer
  image: string;
  description: string;
  stock: number;
};

export const products: Product[] = [
  {
    slug: "cangkir-tanah-liat",
    name: "Cangkir Tanah Liat",
    category: "Keramik",
    price: 185000,
    image: "/shop/cangkir-tanah-liat.jpg",
    description:
      "Dibakar tangan dengan glasir matte. Setiap cangkir sedikit berbeda, dan itulah bagiannya.",
    stock: 12,
  },
  {
    slug: "kursi-kayu-jati",
    name: "Kursi Kayu Jati",
    category: "Furnitur",
    price: 2450000,
    image: "/shop/kursi-kayu-jati.jpg",
    description:
      "Kayu jati tua dengan sambungan tanpa paku. Dirapikan dengan minyak alami.",
    stock: 3,
  },
  {
    slug: "lampu-meja-kuningan",
    name: "Lampu Meja Kuningan",
    category: "Pencahayaan",
    price: 975000,
    image: "/shop/lampu-meja-kuningan.jpg",
    description:
      "Badan kuningan yang dibiarkan menua, dengan kabel kain dan saklar dua tahap.",
    stock: 7,
  },
  {
    slug: "selimut-linen",
    name: "Selimut Linen",
    category: "Tekstil",
    price: 640000,
    image: "/shop/selimut-linen.jpg",
    description:
      "Linen stonewashed yang melembut setiap kali dicuci. Tersedia dalam warna pasir dan arang.",
    stock: 20,
  },
  {
    slug: "vas-kaca-tiup",
    name: "Vas Kaca Tiup",
    category: "Dekorasi",
    price: 420000,
    image: "/shop/vas-kaca-tiup.jpg",
    description:
      "Kaca tiup mulut dengan dasar sedikit tebal, dibuat dalam jumlah terbatas.",
    stock: 5,
  },
  {
    slug: "buku-catatan-kulit",
    name: "Buku Catatan Kulit",
    category: "Alat tulis",
    price: 275000,
    image: "/shop/buku-catatan-kulit.jpg",
    description:
      "Kulit nabati dengan kertas 120 gsm. Sampul menggelap seiring pemakaian.",
    stock: 30,
  },
];

