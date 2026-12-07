"use client";

import { useState, useTransition } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Kata sandi saat ini wajib diisi"),
    newPassword: z.string().min(8, "Kata sandi baru minimal 8 karakter"),
    confirm: z.string(),
  })
  .refine((d) => d.newPassword === d.confirm, {
    message: "Konfirmasi kata sandi tidak sama",
    path: ["confirm"],
  });

export function PasswordForm() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) {
      setMessage({ ok: false, text: parsed.error.issues[0].message });
      return;
    }

    startTransition(async () => {
      const res = await authClient.changePassword({
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: true,
      });
      if (res.error) {
        setMessage({
          ok: false,
          text: res.error.message ?? "Gagal mengganti kata sandi.",
        });
        return;
      }
      form.reset();
      setMessage({
        ok: true,
        text: "Kata sandi diganti. Sesi di perangkat lain sudah dicabut.",
      });
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="glass-panel grid content-start gap-4 p-5"
    >
      <p className="font-display text-xl">Ganti kata sandi</p>

      <Field id="currentPassword" label="Kata sandi saat ini" />
      <Field
        id="newPassword"
        label="Kata sandi baru"
        placeholder="Minimal 8 karakter"
      />
      <Field id="confirm" label="Ulangi kata sandi baru" />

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
        Ganti kata sandi
      </Button>
    </form>
  );
}

function Field({
  id,
  label,
  placeholder,
}: {
  id: string;
  label: string;
  placeholder?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label
        htmlFor={id}
        className="text-[13px] font-normal text-muted-foreground"
      >
        {label}
      </Label>
      <Input
        id={id}
        name={id}
        type="password"
        placeholder={placeholder}
        autoComplete={id === "currentPassword" ? "current-password" : "new-password"}
        className="h-12 rounded-none border-0 border-b border-foreground bg-transparent px-0 shadow-none focus-visible:border-primary focus-visible:ring-0"
      />
    </div>
  );
}

