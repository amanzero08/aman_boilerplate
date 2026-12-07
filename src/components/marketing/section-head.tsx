export function SectionHead({
  index,
  label,
  title,
}: {
  index: string;
  label: string;
  title: string;
}) {
  return (
    <div className="grid gap-4 border-t border-foreground pt-4 md:grid-cols-[1fr_2fr] md:gap-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
        {index} — {label}
      </p>
      <h2 className="font-display text-[40px] leading-[1.05] tracking-[-0.025em] md:text-[56px]">
        {title}
      </h2>
    </div>
  );
}

