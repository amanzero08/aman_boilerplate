import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/dummy/portfolio";

export default function PortfolioIndex() {
  return (
    <div className="px-[22px] pb-24 pt-10 md:px-14">
      <h1 className="font-display text-[56px] font-light leading-[0.95] tracking-[-0.02em] md:text-[120px]">
        Karya pilihan
      </h1>

      <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-2">
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/portfolio/${p.slug}`}
            className={i % 2 === 1 ? "group md:mt-24" : "group"}
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
              <Image
                src={p.cover}
                alt={p.title}
                fill
                unoptimized
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-[800ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.015]"
              />
            </div>
            <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-border pt-4">
              <p className="font-display text-3xl font-light">{p.title}</p>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                {p.year}
              </p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{p.category}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
