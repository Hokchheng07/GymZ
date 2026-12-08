"use client";

import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { MUSCLES, guessMuscle } from "@/lib/training";
import type { PlanExercise } from "@/lib/types";

const REST_PRESETS = [60, 90, 120, 180, 240];

export type ExerciseDraft = {
  name: string;
  target_sets: number;
  rep_min: number;
  rep_max: number;
  target_rpe: number | null;
  notes: string | null;
  rest_seconds: number;
  muscle: string | null;
};

const COMMON = [
  "Bench Press", "Incline Dumbbell Press", "Overhead Press", "Lateral Raise", "Triceps Pushdown",
  "Pull-up", "Lat Pulldown", "Barbell Row", "Seated Cable Row", "Face Pull", "Biceps Curl",
  "Hammer Curl", "Back Squat", "Front Squat", "Leg Press", "Romanian Deadlift", "Deadlift",
  "Leg Curl", "Leg Extension", "Hip Thrust", "Bulgarian Split Squat", "Calf Raise", "Cable Crunch",
];

export function ExerciseSheet({
  open,
  exercise,
  weekdayLabel,
  suggestions,
  onClose,
  onSave,
  onDelete,
}: {
  open: boolean;
  exercise?: PlanExercise;
  weekdayLabel: string;
  suggestions: string[];
  onClose: () => void;
  onSave: (draft: ExerciseDraft) => Promise<void> | void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState(exercise?.name ?? "");
  const [sets, setSets] = useState(exercise?.target_sets ?? 3);
  const [repMin, setRepMin] = useState(exercise?.rep_min ?? 8);
  const [repMax, setRepMax] = useState(exercise?.rep_max ?? 12);
  const [rpe, setRpe] = useState(exercise?.target_rpe != null ? String(exercise.target_rpe) : "");
  const [notes, setNotes] = useState(exercise?.notes ?? "");
  const [rest, setRest] = useState(exercise?.rest_seconds ?? 120);
  const [pickedMuscle, setPickedMuscle] = useState<string | null | undefined>(exercise ? exercise.muscle : undefined);
  // Until the user picks one, the muscle follows the name.
  const muscle = pickedMuscle === undefined ? guessMuscle(name) : pickedMuscle;
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const allNames = [...new Set([...suggestions, ...COMMON])];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const rpeNum = parseFloat(rpe.replace(",", "."));
    await onSave({
      name: name.trim(),
      target_sets: sets,
      rep_min: Math.min(repMin, repMax),
      rep_max: Math.max(repMin, repMax),
      target_rpe: Number.isFinite(rpeNum) && rpeNum >= 1 && rpeNum <= 10 ? rpeNum : null,
      notes: notes.trim() || null,
      rest_seconds: rest,
      muscle,
    });
    setSaving(false);
  }

  return (
    <Sheet open={open} onClose={onClose} title={exercise ? "Edit exercise" : `Add to ${weekdayLabel}`}>
      <form onSubmit={submit} className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Exercise</span>
          <input
            list="exercise-names"
            required
            autoFocus={!exercise}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Bench Press"
            className="h-12 w-full rounded-xl border border-border bg-surface-2 px-3.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
          />
          <datalist id="exercise-names">
            {allNames.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </label>

        {!exercise && suggestions.length && !name ? (
          <div>
            <span className="mb-1.5 block text-sm font-medium text-muted">Recent</span>
            <div className="flex flex-wrap gap-1.5">
              {suggestions.slice(0, 8).map((s) => (
                <button key={s} type="button" onClick={() => setName(s)} className="h-9 rounded-full bg-surface-2 px-3.5 text-sm font-medium">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div>
          <span className="mb-1.5 block text-sm font-medium">Main muscle</span>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Main muscle">
            {MUSCLES.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={muscle === m}
                onClick={() => setPickedMuscle(muscle === m ? null : m)}
                className={`h-9 rounded-full px-3.5 text-sm font-medium transition-colors ${
                  muscle === m ? "bg-primary text-primary-fg" : "bg-surface-2 text-fg"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Stepper label="Sets" value={sets} min={1} max={20} onChange={setSets} />
          <Stepper label="Min reps" value={repMin} min={1} max={100} onChange={setRepMin} />
          <Stepper label="Max reps" value={repMax} min={1} max={100} onChange={setRepMax} />
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium">Rest between sets</span>
          <div className="grid grid-cols-5 gap-1.5 rounded-xl bg-surface-2 p-1" role="radiogroup" aria-label="Rest between sets">
            {REST_PRESETS.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={rest === r}
                onClick={() => setRest(r)}
                className={`num h-10 rounded-lg text-sm font-semibold ${rest === r ? "bg-surface text-primary shadow-sm" : "text-muted"}`}
              >
                {r < 60 ? `${r}s` : r % 60 ? `${Math.floor(r / 60)}:${r % 60}` : `${r / 60}m`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-[6rem_1fr] gap-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Target RPE</span>
            <input
              inputMode="decimal"
              value={rpe}
              onChange={(e) => setRpe(e.target.value)}
              placeholder="8"
              className="num h-12 w-full rounded-xl border border-border bg-surface-2 px-3 text-center text-base outline-none focus:border-primary"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Notes</span>
            <input
              value={notes}
              maxLength={140}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pause at the bottom, seat 4…"
              className="h-12 w-full rounded-xl border border-border bg-surface-2 px-3.5 text-base outline-none focus:border-primary"
            />
          </label>
        </div>
        <p className="-mt-2 text-xs text-muted">
          RPE 10 = nothing left in the tank, 8 = two reps left. Optional.
        </p>

        <button
          type="submit"
          disabled={saving || !name.trim()}
          className="h-12 w-full rounded-xl bg-primary font-semibold text-primary-fg transition-transform active:scale-[0.98] disabled:opacity-50"
        >
          {saving ? "Saving…" : exercise ? "Save changes" : `Add to every ${weekdayLabel}`}
        </button>

        {onDelete ? (
          confirmDelete ? (
            <div className="rounded-xl bg-primary-soft p-3 text-sm">
              <p className="text-primary-strong">
                Remove it from your plan? Sets you already logged stay in Progress.
              </p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={onDelete} className="h-10 flex-1 rounded-lg bg-primary font-semibold text-primary-fg">
                  Remove
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="h-10 flex-1 rounded-lg bg-surface font-semibold">
                  Keep
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-primary"
            >
              <Trash2 size={16} /> Remove from plan
            </button>
          )
        ) : null}
      </form>
    </Sheet>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <div className="flex h-12 items-center justify-between rounded-xl bg-surface-2 px-1">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="grid size-9 place-items-center rounded-lg text-muted active:scale-90"
        >
          <Minus size={16} />
        </button>
        <span className="num text-base font-semibold">{value}</span>
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid size-9 place-items-center rounded-lg text-muted active:scale-90"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
