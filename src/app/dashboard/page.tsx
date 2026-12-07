import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { SignOutButton } from "@/components/auth/sign-out-button";

async function DashboardContent() {
  const user = await requireUser();

  return (
    <main className="min-h-dvh px-[22px] py-10 md:px-14">
      <p className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground">
        Dashboard
      </p>
      <h1 className="mt-2 font-display text-[44px] leading-none tracking-[-0.025em]">
        Halo, {user.name}
      </h1>
      <p className="mt-3 text-muted-foreground">{user.email}</p>
      <div className="mt-8">
        <SignOutButton />
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">
          Memeriksa sesi...
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

