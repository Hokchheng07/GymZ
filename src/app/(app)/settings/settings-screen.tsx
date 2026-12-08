"use client";

import { useState, useSyncExternalStore } from "react";
import { LogOut } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { LogoMark, Wordmark } from "@/components/logo";

type ThemePref = "system" | "light" | "dark";
const THEME_KEY = "gymz-theme";

function applyTheme(pref: ThemePref) {
  localStorage.setItem(THEME_KEY, pref);
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  window.dispatchEvent(new Event("gymz-theme"));
}

function useThemePref(): ThemePref {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("gymz-theme", cb);
      return () => window.removeEventListener("gymz-theme", cb);
    },
    () => (localStorage.getItem(THEME_KEY) as ThemePref | null) ?? "system",
    () => "system",
  );
}

export function SettingsScreen() {
  const { profile, email, updateProfile } = useApp();
  const theme = useThemePref();

  return (
    <div>
      <h1 className="text-[26px] font-semibold tracking-tight">Profile</h1>

      <section className="mt-4 flex items-center gap-3 rounded-3xl border border-border bg-surface p-4">
        <LogoMark size={44} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{profile?.display_name || "Lifter"}</p>
          <p className="truncate text-[13px] text-muted">{email ?? " "}</p>
        </div>
      </section>

      <Group title="Account">
        {profile ? <NameField key={profile.id} initial={profile.display_name ?? ""} onSave={(v) => updateProfile({ display_name: v })} /> : null}
      </Group>

      <Group title="Weekly goal">
        <Segmented
          label="Workouts per week"
          value={String(profile?.weekly_goal ?? 3)}
          options={[2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `${n}×` }))}
          onChange={(v) => updateProfile({ weekly_goal: Number(v) })}
        />
        <p className="mt-2 text-[12px] text-muted">
          Workouts per week. Your streak counts weeks you hit it, and friends are ranked by it.
        </p>
      </Group>

      <Group title="Units">
        <Segmented
          label="Weight unit"
          value={profile?.unit ?? "kg"}
          options={[
            { value: "kg", label: "Kilograms (kg)" },
            { value: "lb", label: "Pounds (lbs)" },
          ]}
          onChange={(v) => updateProfile({ unit: v as "kg" | "lb" })}
        />
        <p className="mt-2 text-[12px] text-muted">Changing this converts every logged weight. Nothing is lost.</p>
      </Group>

      <Group title="Appearance">
        <Segmented
          label="Theme"
          value={theme}
          options={[
            { value: "system", label: "Auto" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          onChange={(v) => applyTheme(v as ThemePref)}
        />
        <p className="mt-2 text-[12px] text-muted">Light mode is blue, dark mode is red. Auto follows your phone.</p>
      </Group>

      <form action="/auth/signout" method="post" className="mt-6">
        <button className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-surface font-semibold text-primary">
          <LogOut size={18} /> Sign out
        </button>
      </form>

      <p className="mt-8 flex items-center justify-center gap-1.5 text-[12px] text-muted">
        <Wordmark /> · train, log, overload
      </p>
    </div>
  );
}

function NameField({ initial, onSave }: { initial: string; onSave: (v: string) => void }) {
  const [name, setName] = useState(initial);
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">Display name</span>
      <input
        value={name}
        maxLength={40}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => name.trim() !== initial && onSave(name.trim())}
        className="h-12 w-full rounded-xl border border-border bg-surface-2 px-3.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
      />
    </label>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 px-1 text-[13px] font-semibold text-muted">{title}</h2>
      <div className="rounded-3xl border border-border bg-surface p-4">{children}</div>
    </section>
  );
}

function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-xl bg-surface-2 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-10 flex-1 rounded-lg text-sm font-semibold transition-colors ${
            value === o.value ? "bg-surface text-primary shadow-sm" : "text-muted"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
