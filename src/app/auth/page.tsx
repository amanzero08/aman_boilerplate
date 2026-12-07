import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SplitAuth } from "@/components/auth/split-auth";
import { getSession } from "@/lib/session";

type SearchParams = Promise<{ mode?: string }>;

async function AuthGate({ searchParams }: { searchParams: SearchParams }) {
  const session = await getSession();
  if (session) redirect("/dashboard");

  const { mode } = await searchParams;

  return (
    <SplitAuth
      initialMode={mode === "register" ? "register" : "login"}
      quote="Aplikasi yang terasa dirancang, bukan dirakit."
    />
  );
}

export default function AuthPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">
          Memuat...
        </main>
      }
    >
      <AuthGate searchParams={searchParams} />
    </Suspense>
  );
}
