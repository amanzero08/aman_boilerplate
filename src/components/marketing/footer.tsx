export async function Footer() {
  "use cache";
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border px-[22px] py-10 md:px-14">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p className="font-display text-lg text-foreground">
          {process.env.NEXT_PUBLIC_APP_NAME ?? "App"}
        </p>
        <p className="font-mono text-xs">© {year} · Semua hak dilindungi</p>
      </div>
    </footer>
  );
}

