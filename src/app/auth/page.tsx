import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { SplitAuth } from "@/components/auth/split-auth";

async function AuthGate() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return <SplitAuth quote="Aplikasi yang terasa dirancang, bukan dirakit." />;
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">
          Memuat...
        </main>
      }
    >
      <AuthGate />
    </Suspense>
  );
}
