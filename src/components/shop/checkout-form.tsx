"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { placeOrder } from "@/lib/actions/checkout";
import { cn } from "@/lib/utils";

type Method = { id: string; label: string; description: string };

const fieldClass =
  "h-12 rounded-none border-0 border-b border-foreground bg-transparent px-0 text-base shadow-none focus-visible:border-primary focus-visible:ring-0";

export function CheckoutForm({
  methods,
  blocked,
}: {
  methods: Method[];
  blocked: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || blocked) return;
    setError(null);

    const input = Object.fromEntries(new FormData(e.currentTarget));

    startTransition(async () => {
      const res = await placeOrder(input);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      if (res.redirectUrl) {
        window.location.href = res.redirectUrl;
        return;
      }
      router.push(`/checkout/sukses/${res.orderId}`);
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid content-start gap-8">
      <section className="grid gap-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          01 — Alamat
        </p>
        <div className="grid gap-5 md:grid-cols-2">
          <Field
            id="recipient"
            label="Nama penerima"
            placeholder="Nama lengkap"
          />
          <Field
            id="phone"
            label="Nomor telepon"
            placeholder="08xxxxxxxxxx"
            type="tel"
          />
        </div>
        <Field
          id="address"
          label="Alamat lengkap"
          placeholder="Jalan, nomor, RT/RW, kelurahan"
        />
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="city" label="Kota" placeholder="Jakarta Selatan" />
          <Field
            id="postalCode"
            label="Kode pos"
            placeholder="12345"
            inputMode="numeric"
          />
        </div>
        <div className="grid gap-1.5">
          <Label
            htmlFor="notes"
            className="text-[13px] font-normal text-muted-foreground"
          >
            Catatan (opsional)
          </Label>
          <textarea
            id="notes"
            name="notes"
            rows={2}
            maxLength={200}
            className="resize-none border-0 border-b border-foreground bg-transparent py-2 text-base outline-none focus-visible:border-primary"
          />
        </div>
      </section>

      <section className="grid gap-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          02 — Pembayaran
        </p>
        {methods.map((m, i) => (
          <label
            key={m.id}
            className="flex cursor-pointer items-start gap-4 border border-border p-4 has-[:checked]:border-primary"
          >
            <input
              type="radio"
              name="paymentMethod"
              value={m.id}
              defaultChecked={i === 0}
              className="mt-1 accent-[var(--primary)]"
            />
            <span className="grid gap-1">
              <span className="text-[15px]">{m.label}</span>
              <span className="text-sm text-muted-foreground">
                {m.description}
              </span>
            </span>
          </label>
        ))}
      </section>

      {error && (
        <p role="alert" className="text-[13px] text-destructive">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={pending || blocked}
        className={cn(
          "h-14 w-full rounded-none bg-primary text-[13px] uppercase tracking-[0.12em] text-primary-foreground",
          (pending || blocked) && "opacity-50"
        )}
      >
        {pending ? "Memproses…" : "Buat pesanan"}
      </Button>
    </form>
  );
}

function Field({
  id,
  label,
  placeholder,
  type = "text",
  inputMode,
}: {
  id: string;
  label: string;
  placeholder?: string;
  type?: string;
  inputMode?: "numeric" | "tel";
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
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        className={fieldClass}
      />
    </div>
  );
}

