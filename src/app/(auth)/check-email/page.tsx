import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "../auth-shell";
import { CheckEmail } from "./check-email";

export const metadata: Metadata = { title: "Verify your email" };

export default function CheckEmailPage() {
  return (
    <AuthShell title="Check your email" subtitle="One tap on the link and you're in.">
      <Suspense>
        <CheckEmail />
      </Suspense>
    </AuthShell>
  );
}
