"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      await authClient.signOut();
      router.push("/auth");
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={signOut}
      disabled={pending}
      className="h-11 rounded-none border-border bg-transparent px-6 text-[13px] uppercase tracking-[0.12em] text-foreground"
    >
      {pending ? "Keluar..." : "Keluar"}
    </Button>
  );
}
