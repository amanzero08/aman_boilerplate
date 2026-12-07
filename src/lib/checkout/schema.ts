import { z } from "zod";

export const checkoutSchema = z.object({
  recipient: z
    .string()
    .trim()
    .min(2, "Nama penerima minimal 2 karakter")
    .max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|0)\d{8,13}$/, "Nomor telepon tidak valid"),
  address: z.string().trim().min(10, "Alamat terlalu singkat").max(200),
  city: z.string().trim().min(2, "Kota wajib diisi").max(60),
  postalCode: z.string().trim().regex(/^\d{5}$/, "Kode pos harus 5 digit"),
  notes: z.string().trim().max(200).default(""),
  paymentMethod: z.string().min(1, "Pilih metode pembayaran"),
});

