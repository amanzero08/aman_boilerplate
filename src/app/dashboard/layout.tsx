import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/session";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Authed>{children}</Authed>
    </Suspense>
  );
}

// Dibungkus Suspense karena requireUser membaca headers(), sama seperti di halaman dashboard.
async function Authed({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <AppShell user={{ name: user.name, email: user.email }}>{children}</AppShell>;
}

