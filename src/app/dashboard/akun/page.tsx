import { Suspense } from "react";
import { PasswordForm } from "@/components/account/password-form";
import { ProfileForm } from "@/components/account/profile-form";
import { SessionList } from "@/components/account/session-list";
import { requireUser } from "@/lib/session";

export default function AkunPage() {
  return (
    <Suspense fallback={<div className="px-[22px] py-10 md:px-14" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const user = await requireUser();

  return (
    <div className="grid gap-6 px-[22px] py-8 md:px-14 md:py-10">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          Akun
        </p>
        <h1 className="mt-2 font-display text-[40px] leading-none tracking-[-0.025em] md:text-[48px]">
          Pengaturan profil
        </h1>
      </header>

      <section className="grid gap-6 lg:grid-cols-2">
        <ProfileForm defaultName={user.name} email={user.email} />
        <PasswordForm />
      </section>

      <SessionList />
    </div>
  );
}
