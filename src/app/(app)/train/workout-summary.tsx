"use client";

import { useState } from "react";
import { Share2, Trophy } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { formatShort } from "@/lib/dates";
import { counts, type Pr } from "@/lib/training";
import type { SetLog } from "@/lib/types";
import { formatWeight, fromKg, type Unit } from "@/lib/units";

export function WorkoutSummary({
  open,
  onClose,
  title,
  date,
  logs,
  lastWeekLogs,
  prs,
  unit,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  date: string;
  logs: SetLog[];
  lastWeekLogs: SetLog[];
  prs: Pr[];
  unit: Unit;
}) {
  const [shared, setShared] = useState<string | null>(null);
  const working = logs.filter(counts);
  const volume = working.reduce((v, l) => v + l.weight_kg * l.reps, 0);
  const lastVolume = lastWeekLogs.filter(counts).reduce((v, l) => v + l.weight_kg * l.reps, 0);
  const change = lastVolume > 0 ? ((volume - lastVolume) / lastVolume) * 100 : null;
  const exercises = [...new Set(working.map((l) => l.exercise_name))];

  const best = new Map<string, SetLog>();
  for (const l of working) {
    const b = best.get(l.exercise_name);
    if (!b || l.weight_kg * (1 + l.reps / 30) > b.weight_kg * (1 + b.reps / 30)) best.set(l.exercise_name, l);
  }

  async function share() {
    const lines = [
      `${title} · ${formatShort(date)}`,
      `${working.length} sets · ${Math.round(fromKg(volume, unit)).toLocaleString()} ${unit} volume`,
      ...exercises.map((name) => {
        const b = best.get(name)!;
        return `${name}: ${formatWeight(b.weight_kg, unit)} ${unit} × ${b.reps}`;
      }),
      ...(prs.length ? [`PRs: ${prs.map((p) => `${p.exercise} ${p.value}`).join(", ")}`] : []),
      "Logged with GymZ",
    ];
    const text = lines.join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ text });
        setShared(null);
      } else {
        await navigator.clipboard.writeText(text);
        setShared("Copied. Paste it in your group chat.");
      }
    } catch {
      // user cancelled the share sheet
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Workout complete">
      <p className="-mt-2 text-sm text-muted">
        {title} · {formatShort(date)}
      </p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat label="Sets" value={String(working.length)} />
        <Stat label={`Volume (${unit})`} value={Math.round(fromKg(volume, unit)).toLocaleString()} />
        <Stat
          label="vs last week"
          value={change === null ? "—" : `${change >= 0 ? "+" : ""}${change.toFixed(0)}%`}
          tone={change !== null && change >= 0 ? "good" : undefined}
        />
      </div>

      {prs.length ? (
        <section className="mt-4 rounded-2xl bg-primary-soft p-3.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-primary-strong">
            <Trophy size={16} /> {prs.length} personal record{prs.length === 1 ? "" : "s"}
          </h3>
          <ul className="num mt-2 space-y-1 text-[13px]">
            {prs.map((p, i) => (
              <li key={i}>
                <span className="font-semibold">{p.exercise}</span> · {p.value}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ul className="mt-4 divide-y divide-border rounded-2xl border border-border">
        {exercises.map((name) => {
          const b = best.get(name)!;
          const n = working.filter((l) => l.exercise_name === name).length;
          return (
            <li key={name} className="num flex items-center justify-between px-3.5 py-2.5 text-sm">
              <span className="truncate font-medium">{name}</span>
              <span className="shrink-0 text-muted">
                {n} × · best {formatWeight(b.weight_kg, unit)} {unit} × {b.reps}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button onClick={share} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface font-semibold">
          <Share2 size={17} /> Share
        </button>
        <button onClick={onClose} className="h-12 rounded-xl bg-primary font-semibold text-primary-fg">
          Done
        </button>
      </div>
      {shared ? <p className="mt-2 text-center text-[13px] text-muted">{shared}</p> : null}
    </Sheet>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-3">
      <p className="text-[11px] font-medium text-muted">{label}</p>
      <p className={`num mt-1 text-xl font-semibold ${tone === "good" ? "text-good" : ""}`}>{value}</p>
    </div>
  );
}
