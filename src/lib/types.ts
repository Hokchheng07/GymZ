import type { Unit } from "./units";

export type Profile = {
  id: string;
  display_name: string | null;
  unit: Unit;
  weekly_goal: number;
  friend_code: string | null;
};

export type SetType = "working" | "warmup" | "failure" | "drop";

export type PlanDay = { weekday: number; title: string };

export type PlanExercise = {
  id: string;
  weekday: number;
  name: string;
  target_sets: number;
  rep_min: number;
  rep_max: number;
  target_rpe: number | null;
  notes: string | null;
  position: number;
  rest_seconds: number;
  muscle: string | null;
};

export type SetLog = {
  id: string;
  plan_exercise_id: string | null;
  exercise_name: string;
  performed_on: string;
  set_number: number;
  set_type: SetType;
  weight_kg: number;
  reps: number;
  rpe: number | null;
};

export const exerciseKey = (name: string) => name.trim().toLowerCase();
