export type Unit = "kg" | "lb";

const LB_IN_KG = 0.45359237;

export function toKg(value: number, unit: Unit): number {
  return unit === "kg" ? value : value * LB_IN_KG;
}

export function fromKg(kg: number, unit: Unit): number {
  return unit === "kg" ? kg : kg / LB_IN_KG;
}

/** Weight for display: at most one decimal, no trailing ".0". */
export function formatWeight(kg: number, unit: Unit): string {
  const v = Math.round(fromKg(kg, unit) * 10) / 10;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

/** Smallest sensible jump in load for progressive overload. */
export function loadStep(unit: Unit): number {
  return unit === "kg" ? 2.5 : 5;
}

/** Estimated one-rep max (Epley). Reps above 12 are unreliable, so they are capped. */
export function e1rm(kg: number, reps: number): number {
  if (reps <= 0 || kg <= 0) return 0;
  if (reps === 1) return kg;
  return kg * (1 + Math.min(reps, 12) / 30);
}
