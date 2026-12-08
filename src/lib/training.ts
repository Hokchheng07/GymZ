import { exerciseKey, type SetLog, type SetType } from "./types";
import { e1rm, formatWeight, fromKg, type Unit } from "./units";

export const MUSCLES = [
  "Chest", "Back", "Shoulders", "Biceps", "Triceps",
  "Quads", "Hamstrings", "Glutes", "Calves", "Abs",
] as const;

const LOWER_BODY = new Set(["Quads", "Hamstrings", "Glutes"]);

/** Best guess of the main muscle from an exercise name; the user can change it. */
export function guessMuscle(name: string): string | null {
  const n = name.toLowerCase();
  const rules: [RegExp, string][] = [
    [/calf|calves/, "Calves"],
    [/crunch|plank|ab |abs|sit-?up|leg raise|core/, "Abs"],
    [/curl(?!.*leg)|bicep|chin/, "Biceps"],
    [/leg curl|hamstring|rdl|romanian|good morning|nordic/, "Hamstrings"],
    [/hip thrust|glute|kickback/, "Glutes"],
    [/squat|leg press|lunge|split|leg ext|hack|step-?up/, "Quads"],
    [/deadlift/, "Hamstrings"],
    [/tricep|pushdown|skull|dip|close-?grip|extension/, "Triceps"],
    [/lateral|overhead|ohp|shoulder|military|arnold|face pull|rear delt/, "Shoulders"],
    [/bench|chest|fly|flye|push-?up|pec/, "Chest"],
    [/row|pull|lat|pulldown|shrug|back/, "Back"],
  ];
  return rules.find(([re]) => re.test(n))?.[1] ?? null;
}

/** Load jump for progressive overload: bigger for lower-body lifts. */
export function loadStepFor(muscle: string | null, unit: Unit): number {
  const lower = muscle ? LOWER_BODY.has(muscle) : false;
  if (unit === "kg") return lower ? 5 : 2.5;
  return lower ? 10 : 5;
}

export const SET_TYPES: { type: SetType; short: string; label: string }[] = [
  { type: "working", short: "", label: "Working set" },
  { type: "warmup", short: "W", label: "Warm-up" },
  { type: "failure", short: "F", label: "To failure" },
  { type: "drop", short: "D", label: "Drop set" },
];

export function nextSetType(t: SetType): SetType {
  const i = SET_TYPES.findIndex((s) => s.type === t);
  return SET_TYPES[(i + 1) % SET_TYPES.length].type;
}

/** Warm-ups never count toward PRs, volume or progression. */
export const counts = (l: Pick<SetLog, "set_type">) => l.set_type !== "warmup";

export type Session = { date: string; sets: SetLog[]; best: number; top: SetLog };

/** Group logged sets into sessions per exercise, oldest first. Warm-ups excluded. */
export function sessionsByExercise(logs: SetLog[]): Map<string, Session[]> {
  const byKey = new Map<string, Map<string, SetLog[]>>();
  for (const l of logs) {
    if (!counts(l)) continue;
    const key = exerciseKey(l.exercise_name);
    const days = byKey.get(key) ?? new Map<string, SetLog[]>();
    days.set(l.performed_on, [...(days.get(l.performed_on) ?? []), l]);
    byKey.set(key, days);
  }
  const out = new Map<string, Session[]>();
  for (const [key, days] of byKey) {
    out.set(
      key,
      [...days.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, sets]) => {
          const top = sets.reduce((a, b) => (e1rm(b.weight_kg, b.reps) > e1rm(a.weight_kg, a.reps) ? b : a));
          return { date, sets: [...sets].sort((a, b) => a.set_number - b.set_number), best: e1rm(top.weight_kg, top.reps), top };
        }),
    );
  }
  return out;
}

/** True when none of the last three sessions beat the best estimated max from before them. */
export function isStalled(sessions: Session[]): boolean {
  if (sessions.length < 4) return false;
  const recent = sessions.slice(-3);
  const before = Math.max(...sessions.slice(0, -3).map((s) => s.best));
  return recent.every((s) => s.best <= before + 0.01);
}

export type Hint = { tone: "first" | "up" | "beat" | "deload"; text: string };

/** Double progression with a stall check, based on all earlier sessions of the exercise. */
export function nextSessionHint(
  ex: { rep_min: number; rep_max: number; muscle: string | null },
  sessions: Session[],
  unit: Unit,
): Hint {
  const last = sessions[sessions.length - 1];
  if (!last) {
    return { tone: "first", text: `First time logging. Pick a weight you can do for ${ex.rep_min}–${ex.rep_max} reps.` };
  }
  const top = Math.max(...last.sets.map((s) => s.weight_kg));
  const topSets = last.sets.filter((s) => s.weight_kg === top);

  if (isStalled(sessions)) {
    const step = loadStepFor(null, unit);
    const lighter = Math.round(fromKg(top * 0.9, unit) / step) * step;
    return {
      tone: "deload",
      text: `No progress in 3 sessions. Take a lighter week at about ${formatNumber(lighter)} ${unit} (−10%), then build back up.`,
    };
  }
  if (topSets.every((s) => s.reps >= ex.rep_max)) {
    const next = Math.round((fromKg(top, unit) + loadStepFor(ex.muscle, unit)) * 10) / 10;
    return { tone: "up", text: `You hit ${ex.rep_max} reps on every top set. Go up to ${formatNumber(next)} ${unit}.` };
  }
  const best = topSets.reduce((a, b) => (b.reps > a.reps ? b : a));
  return {
    tone: "beat",
    text: `Last time: ${formatWeight(best.weight_kg, unit)} ${unit} × ${best.reps}. Beat it by one rep.`,
  };
}

function formatNumber(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export type PrKind = "e1rm" | "weight" | "reps";
export type Pr = { kind: PrKind; exercise: string; value: string };

/**
 * PRs a new set sets against all earlier working sets of the same exercise.
 * No PRs on the very first session, so starting out isn't a flood of trophies.
 */
export function detectPrs(set: SetLog, earlier: SetLog[], unit: Unit): Pr[] {
  if (!counts(set) || set.reps <= 0) return [];
  const prior = earlier.filter((l) => counts(l) && l.id !== set.id && exerciseKey(l.exercise_name) === exerciseKey(set.exercise_name));
  if (!prior.some((l) => l.performed_on < set.performed_on)) return [];
  const prs: Pr[] = [];
  const est = e1rm(set.weight_kg, set.reps);
  if (est > Math.max(0, ...prior.map((l) => e1rm(l.weight_kg, l.reps))) + 0.01) {
    prs.push({ kind: "e1rm", exercise: set.exercise_name, value: `${formatWeight(est, unit)} ${unit} est. 1RM` });
  }
  if (set.weight_kg > Math.max(0, ...prior.map((l) => l.weight_kg)) + 0.001) {
    prs.push({ kind: "weight", exercise: set.exercise_name, value: `${formatWeight(set.weight_kg, unit)} ${unit} heaviest` });
  } else {
    const atWeight = prior.filter((l) => Math.abs(l.weight_kg - set.weight_kg) < 0.001);
    if (atWeight.length && set.reps > Math.max(...atWeight.map((l) => l.reps))) {
      prs.push({ kind: "reps", exercise: set.exercise_name, value: `${set.reps} reps at ${formatWeight(set.weight_kg, unit)} ${unit}` });
    }
  }
  return prs;
}

/** Hard sets per muscle (warm-ups excluded). */
export function setsPerMuscle(logs: SetLog[], muscleOf: (l: SetLog) => string | null) {
  const out = new Map<string, number>();
  for (const l of logs) {
    if (!counts(l)) continue;
    const m = muscleOf(l);
    if (m) out.set(m, (out.get(m) ?? 0) + 1);
  }
  return out;
}
