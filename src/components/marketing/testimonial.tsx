import { SectionHead } from "./section-head";

export function Testimonial() {
  return (
    <section
      id="testimoni"
      className="border-t border-border px-[22px] py-20 md:px-14 md:py-28"
    >
      <div className="mx-auto max-w-4xl">
        <SectionHead index="02" label="Testimoni" title="Kata mereka." />

        <figure className="mt-14">
          <blockquote className="font-display text-[28px] leading-[1.25] md:text-[40px]">
            “Laporan penjualan kami sekarang bisa dibaca dalam satu menit,
            tanpa membuka tiga spreadsheet berbeda.”
          </blockquote>
          <figcaption className="mt-8 flex flex-wrap items-center gap-3 text-sm">
            <span className="h-px w-10 bg-primary" />
            <span className="font-medium">Nama Pelanggan</span>
            <span className="text-muted-foreground">Jabatan, Perusahaan</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

