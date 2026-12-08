"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { Notice } from "@/components/ui/field";
import { createClient } from "@/lib/supabase/client";

export function CheckEmail() {
  const email = useSearchParams().get("email") ?? "";
  const [info, setInfo] = useState<string | null>(null);

  async function resend() {
    const { error } = await createClient().auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${location.origin}/auth/confirm?next=/train` },
    });
    setInfo(error ? error.message : "Sent again. It can take a minute.");
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
          <MailCheck size={20} />
        </span>
        <p className="text-[15px] leading-relaxed">
          We sent a verification link to{" "}
          <strong className="font-semibold">{email || "your email"}</strong>. Open it on this phone to
          finish creating your account.
        </p>
      </div>
      {info ? <Notice tone="info">{info}</Notice> : null}
      <div className="flex items-center justify-between text-sm">
        {email ? (
          <button onClick={resend} className="font-semibold text-primary">Resend email</button>
        ) : <span />}
        <Link href="/login" className="font-semibold text-muted">Back to sign in</Link>
      </div>
    </div>
  );
}
