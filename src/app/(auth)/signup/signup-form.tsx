"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, Notice, PrimaryButton } from "@/components/ui/field";
import { createClient } from "@/lib/supabase/client";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    setPending(true);
    setError(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${location.origin}/auth/confirm?next=/train`,
        data: { display_name: name.trim() },
      },
    });
    if (error) {
      setPending(false);
      setError(error.message);
      return;
    }
    // Supabase hides whether an email is taken; an empty identities list means it is.
    if (data.user && data.user.identities?.length === 0) {
      setPending(false);
      setError("An account with this email already exists. Try signing in.");
      return;
    }
    if (data.session) {
      // Email confirmation is turned off in Supabase: go straight in.
      router.replace("/train");
      router.refresh();
      return;
    }
    router.push(`/check-email?email=${encodeURIComponent(email)}`);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Name" autoComplete="given-name" required value={name} onChange={(e) => setName(e.target.value)} />
      <Field label="Email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Password" type="password" autoComplete="new-password" required minLength={8} hint="At least 8 characters." value={password} onChange={(e) => setPassword(e.target.value)} />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <PrimaryButton type="submit" pending={pending}>Create account</PrimaryButton>
      <p className="pt-2 text-center text-sm text-muted">
        Already have one?{" "}
        <Link href="/login" className="font-semibold text-primary">Sign in</Link>
      </p>
    </form>
  );
}
