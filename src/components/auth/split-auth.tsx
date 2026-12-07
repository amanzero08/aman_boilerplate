"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
});

type Mode = "login" | "register";

const TITLES: Record<Mode, string> = {
  login: "Selamat datang kembali",
  register: "Buat akun baru",
};

export function SplitAuth({
  quote,
  initialMode = "login",
  callbackURL = "/dashboard",
  className,
}: {
  quote: string;
  initialMode?: Mode;
  callbackURL?: string;
  className?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const raw = Object.fromEntries(new FormData(e.currentTarget));

    if (mode === "login") {
      const parsed = loginSchema.safeParse(raw);
      if (!parsed.success) {
        setError(parsed.error.issues[0].message);
        return;
      }
      const values = parsed.data;
      startTransition(async () => {
        const res = await authClient.signIn.email({
          email: values.email,
          password: values.password,
        });
        if (res.error) {
          setError(res.error.message ?? "Terjadi kesalahan. Coba lagi.");
          return;
        }
        router.push(callbackURL);
      });
      return;
    }

    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    const values = parsed.data;
    startTransition(async () => {
      const res = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      if (res.error) {
        setError(res.error.message ?? "Terjadi kesalahan. Coba lagi.");
        return;
      }
      router.push(callbackURL);
    });
  }

  function googleSignIn() {
    startTransition(async () => {
      await authClient.signIn.social({ provider: "google", callbackURL });
    });
  }

  return (
    <div className={cn("grid min-h-dvh grid-rows-[auto_1fr] md:grid-cols-[1.1fr_1fr] md:grid-rows-none", className)}>
      {/* Panel kutipan: header di mobile, kolom kiri di desktop */}
      <aside className="flex flex-col justify-end gap-4 bg-primary px-[22px] pb-8 pt-10 text-primary-foreground md:p-14">
        <p className="text-[12px] uppercase tracking-[0.18em] opacity-65">Sejak 2026</p>
        <blockquote className="font-display text-[30px] leading-[1.15] md:text-[52px]">
          “{quote}”
        </blockquote>
        <p className="text-[12px] uppercase tracking-[0.18em] opacity-65">Tim Studio</p>
      </aside>

      <section className="px-[22px] pb-10 pt-7 md:grid md:place-items-center md:p-10">
        <div className="w-full max-w-[400px]">
          <div role="tablist" className="mb-6 flex gap-5 border-b border-border">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => { setMode(m); setError(null); }}
                className={cn(
                  "relative min-h-11 pb-2.5 text-[15px] text-muted-foreground",
                  mode === m && "text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-primary"
                )}
              >
                {m === "login" ? "Masuk" : "Daftar"}
              </button>
            ))}
          </div>

          <h1 className="mb-6 font-display text-[44px] font-normal leading-none tracking-[-0.025em]">
            {TITLES[mode]}
          </h1>

          <form onSubmit={onSubmit} noValidate className="grid gap-4">
            {mode === "register" && (
              <Field id="name" label="Nama lengkap" type="text" placeholder="Nama Anda" />
            )}
            <Field id="email" label="Email" type="email" placeholder="nama@email.com" />
            <Field
              id="password"
              label="Kata sandi"
              type="password"
              placeholder={mode === "login" ? "••••••••" : "Minimal 8 karakter"}
            />

            {error && <p role="alert" className="text-[13px] text-primary">{error}</p>}

            <Button
              type="submit"
              disabled={pending}
              className="mt-2 h-[50px] w-full rounded-none bg-primary text-[13px] uppercase tracking-[0.12em] text-primary-foreground hover:bg-primary/90"
            >
              {mode === "login" ? "Masuk" : "Buat akun"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[12px] text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
            atau
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={googleSignIn}
            disabled={pending}
            className="h-12 w-full rounded-none border-border bg-transparent text-[15px] text-foreground"
          >
            Lanjutkan dengan Google
          </Button>

          {mode === "register" && (
            <p className="mt-5 text-center text-[12px] leading-relaxed text-muted-foreground">
              Dengan mendaftar, Anda menyetujui <span className="text-foreground">syarat layanan</span> dan{" "}
              <span className="text-foreground">kebijakan privasi</span>.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function Field({
  id,
  label,
  type,
  placeholder,
}: {
  id: string;
  label: string;
  type: string;
  placeholder: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-[13px] font-normal text-muted-foreground">
        {label}
      </Label>
      <Input
        id={id}
        name={id}
        type={type}
        placeholder={placeholder}
        className="h-12 rounded-none border-0 border-b border-foreground bg-transparent px-0 text-base shadow-none focus-visible:border-primary focus-visible:ring-0"
      />
    </div>
  );
}
