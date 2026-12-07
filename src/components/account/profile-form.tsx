"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(60),
});

export function ProfileForm({
  defaultName,
  email,
}: {
  defaultName: string;
  email: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = schema.safeParse(
      Object.fromEntries(new FormData(e.currentTarget))
    );
    if (!parsed.success) {
      setMessage({ ok: false, text: parsed.error.issues[0].message });
      return;
    }
    startTransition(async () => {
      const res = await authClient.updateUser({ name: parsed.data.name });
      if (res.error) {
        setMessage({ ok: false, text: res.error.message ?? "Gagal menyimpan." });
        return;
      }
      setMessage({ ok: true, text: "Nama berhasil diperbarui." });
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="glass-panel grid content-start gap-4 p-5"
    >
      <p className="font-display text-xl">Profil</p>

      <div className="grid gap-1.5">
        <Label
          htmlFor="name"
          className="text-[13px] font-normal text-muted-foreground"
        >
          Nama lengkap
        </Label>
        <Input
          id="name"
          name="name"
          defaultValue={defaultName}
          className="h-12 rounded-none border-0 border-b border-foreground bg-transparent px-0 shadow-none focus-visible:border-primary focus-visible:ring-0"
        />
      </div>

      <div className="grid gap-1.5">
        <Label className="text-[13px] font-normal text-muted-foreground">
          Email
        </Label>
        <p className="font-mono text-sm text-muted-foreground">{email}</p>
      </div>

      {message && (
        <p
          role="status"
          className={
            message.ok
              ? "text-[13px] text-primary"
              : "text-[13px] text-destructive"
          }
        >
          {message.text}
        </p>
      )}

      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-fit rounded-none bg-primary px-6 text-[13px] uppercase tracking-[0.12em] text-primary-foreground"
      >
        Simpan
      </Button>
    </form>
  );
}

