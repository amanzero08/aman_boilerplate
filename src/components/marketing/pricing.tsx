import Link from "next/link";
import { Check } from "@phosphor-icons/react/dist/ssr";
import { plans } from "@/lib/dummy/pricing";
import { cn } from "@/lib/utils";
import { SectionHead } from "./section-head";

export function Pricing() {
  return (
    <section
      id="harga"
      className="scroll-mt-20 border-t border-border px-[22px] py-20 md:px-14 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead
          index="03"
          label="Harga"
          title="Tiga pilihan, tanpa biaya tersembunyi."
        />

        <div className="mt-14 grid gap-px bg-border md:grid-cols-3">
          {plans.map((p) => (
            <article
              key={p.name}
              className={cn(
                "relative flex flex-col bg-background p-7",
                p.highlighted &&
                  "before:absolute before:inset-x-0 before:-top-px before:h-[3px] before:bg-primary"
              )}
            >
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-2xl">{p.name}</h3>
                {p.highlighted && (
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-primary">
                    Dipilih banyak
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                {p.description}
              </p>

              <p className="mt-8 font-display text-[44px] leading-none tracking-[-0.02em]">
                {p.price}
              </p>
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                {p.period}
              </p>

              <ul className="mt-8 grid gap-3 border-t border-border pb-8 pt-6 text-[15px]">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check
                      size={16}
                      className="mt-1 shrink-0 text-primary"
                      weight="bold"
                    />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href="/auth?mode=register"
                className={cn(
                  "mt-auto inline-flex min-h-12 items-center justify-center text-[13px] uppercase tracking-[0.12em]",
                  p.highlighted
                    ? "bg-primary text-primary-foreground"
                    : "border border-border text-foreground"
                )}
              >
                {p.cta}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

