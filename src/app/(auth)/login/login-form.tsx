"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Field, Notice, PrimaryButton } from "@/components/ui/field";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error"));
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setInfo(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setPending(false);
      const notConfirmed = error.code === "email_not_confirmed";
      setUnconfirmed(notConfirmed);
      setError(
        notConfirmed
          ? "Your email isn't verified yet. Check your inbox for the link."
          : error.code === "invalid_credentials"
            ? "That email and password don't match."
            : error.message,
      );
      return;
    }
    router.replace("/train");
    router.refresh();
  }

  async function resend() {
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${location.origin}/auth/confirm?next=/train` },
    });
    setInfo(error ? error.message : "Sent. Check your inbox (and spam).");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      {error ? <Notice tone="error">{error}</Notice> : null}
      {unconfirmed ? (
        <button type="button" onClick={resend} className="text-sm font-medium text-primary">
          Resend verification email
        </button>
      ) : null}
      {info ? <Notice tone="info">{info}</Notice> : null}
      <PrimaryButton type="submit" pending={pending}>Sign in</PrimaryButton>
      <p className="pt-2 text-center text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-primary">Create an account</Link>
      </p>
    </form>
  );
}
