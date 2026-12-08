import type { InputHTMLAttributes } from "react";

export function Field({
  label,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-fg">{label}</span>
      <input
        {...props}
        className="h-12 w-full rounded-xl border border-border bg-surface px-3.5 text-base text-fg outline-none transition-colors placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/25"
      />
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function PrimaryButton({
  children,
  pending,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { pending?: boolean }) {
  return (
    <button
      {...props}
      disabled={pending || props.disabled}
      className={`flex h-12 w-full items-center justify-center rounded-xl bg-primary px-4 text-base font-semibold text-primary-fg transition-[transform,background-color] active:scale-[0.98] disabled:opacity-60 ${props.className ?? ""}`}
    >
      {pending ? "Please wait…" : children}
    </button>
  );
}

export function Notice({ tone, children }: { tone: "error" | "info"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl px-3.5 py-3 text-sm ${
        tone === "error" ? "bg-primary-soft text-primary-strong" : "bg-surface-2 text-fg"
      }`}
    >
      {children}
    </p>
  );
}
