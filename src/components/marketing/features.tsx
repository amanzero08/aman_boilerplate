import {
  ChartLineUp,
  DeviceMobile,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";
import { SectionHead } from "./section-head";

const items = [
  {
    icon: ChartLineUp,
    title: "Analitik yang langsung dipahami",
    body: "Pendapatan harian, rincian status, dan rata-rata per pesanan dalam satu layar.",
  },
  {
    icon: ShieldCheck,
    title: "Data tetap milik Anda",
    body: "Setiap akun hanya melihat datanya sendiri. Sesi bisa dicabut kapan saja.",
  },
  {
    icon: DeviceMobile,
    title: "Nyaman di layar kecil",
    body: "Bisa dipasang sebagai aplikasi di ponsel, dengan navigasi yang mudah dijangkau.",
  },
];

export function Features() {
  return (
    <section
      id="fitur"
      className="border-t border-border px-[22px] py-20 md:px-14 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead
          index="01"
          label="Fitur"
          title="Tiga hal yang kami jaga tetap sederhana."
        />

        <div className="mt-14 grid gap-px bg-border md:grid-cols-3">
          {items.map(({ icon: Icon, title, body }) => (
            <article key={title} className="bg-background p-7">
              <Icon size={28} className="text-primary" />
              <h3 className="mt-8 font-display text-2xl leading-tight">
                {title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                {body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

