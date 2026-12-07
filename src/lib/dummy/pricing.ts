export type Plan = {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
};

export const plans: Plan[] = [
  {
    name: "Starter",
    price: "Rp 0",
    period: "selamanya",
    description: "Untuk mencoba dan proyek pribadi kecil.",
    features: ["1 pengguna", "Analitik 30 hari", "Ekspor CSV"],
    cta: "Mulai gratis",
  },
  {
    name: "Studio",
    price: "Rp 249 rb",
    period: "per bulan",
    description: "Untuk tim kecil yang butuh riwayat dan kolaborasi.",
    features: [
      "5 pengguna",
      "Analitik 12 bulan",
      "Ekspor CSV & PDF",
      "Sesi tak terbatas",
    ],
    highlighted: true,
    cta: "Pilih Studio",
  },
  {
    name: "Atelier",
    price: "Hubungi kami",
    period: "sesuai kebutuhan",
    description: "Untuk organisasi dengan kebutuhan keamanan khusus.",
    features: [
      "Pengguna tanpa batas",
      "SSO dan audit log",
      "Dukungan prioritas",
    ],
    cta: "Bicara dengan tim",
  },
];

