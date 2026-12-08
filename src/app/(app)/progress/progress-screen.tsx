"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Flame, LineChart } from "lucide-react";
import { useApp, useUnit } from "@/components/app-provider";
import { WEEKDAYS_SHORT, addDays, daysBetween, formatShort, startOfWeek, toISODate, weekDates } from "@/lib/dates";
import { createClient } from "@/lib/supabase/client";
import { MUSCLES, counts, guessMuscle, isStalled, sessionsByExercise, setsPerMuscle, type Session } from "@/lib/training";
import { exerciseKey, type SetLog } from "@/lib/types";
import { formatWeight, fromKg, type Unit } from "@/lib/units";
import { useMounted } from "@/lib/use-mounted";
import { TrendChart, type Point } from "./trend-chart";
import { Bone } from "@/components/ui/skeleton";

type PlanRef = { id: string; name: string; muscle: string | null };

export function ProgressScreen() {
  const mounted = useMounted();
  if (!mounted) return <ProgressSkeleton />;
  return <Progress today={toISODate(new Date())} />;
}

function Progress({ today }: { today: string }) {
  const unit = useUnit();
  const goal = useApp().profile?.weekly_goal ?? 3;
  const [rows, setRows] = useState<SetLog[] | null>(null);
  const [plan, setPlan] = useState<PlanRef[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const [logs, exs] = await Promise.all([
        supabase
          .from("set_logs")
          .select("id, plan_exercise_id, exercise_name, performed_on, set_number, set_type, weight_kg, reps, rpe")
          .gte("performed_on", addDays(today, -365))
          .order("performed_on")
          .limit(10000),
        supabase.from("plan_exercises").select("id, name, muscle"),
      ]);
      setRows(
        (logs.data ?? []).map((r) => ({
          ...r,
          set_type: r.set_type ?? "working",
          weight_kg: Number(r.weight_kg),
          rpe: r.rpe == null ? null : Number(r.rpe),
        })),
      );
      setPlan(exs.data ?? []);
    })();
  }, [today]);

  const working = useMemo(() => (rows ?? []).filter(counts), [rows]);
  const thisWeek = startOfWeek(today);
  const lastWeek = addDays(thisWeek, -7);
  const week = useMemo(() => summarize(working, thisWeek, addDays(thisWeek, 6)), [working, thisWeek]);
  const prevWeek = useMemo(() => summarize(working, lastWeek, addDays(lastWeek, 6)), [working, lastWeek]);
  const sessions = useMemo(() => sessionsByExercise(rows ?? []), [rows]);
  const streak = useMemo(() => weeklyStreak(working, thisWeek, goal), [working, thisWeek, goal]);

  const muscleOf = useMemo(() => {
    const byId = new Map(plan.map((p) => [p.id, p.muscle]));
    const byName = new Map(plan.filter((p) => p.muscle).map((p) => [exerciseKey(p.name), p.muscle]));
    return (l: SetLog) =>
      (l.plan_exercise_id ? byId.get(l.plan_exercise_id) : undefined) ??
      byName.get(exerciseKey(l.exercise_name)) ??
      guessMuscle(l.exercise_name);
  }, [plan]);
  const muscles = useMemo(
    () => setsPerMuscle(working.filter((l) => l.performed_on >= thisWeek), muscleOf),
    [working, thisWeek, muscleOf],
  );

  const exerciseList = [...sessions.entries()]
    .map(([key, s]) => ({ key, name: s[s.length - 1].top.exercise_name, sessions: s }))
    .sort((a, b) => b.sessions[b.sessions.length - 1].date.localeCompare(a.sessions[a.sessions.length - 1].date));

  return (
    <div>
      <p className="text-[13px] font-medium text-muted">Week of {formatShort(thisWeek)}</p>
      <h1 className="text-[26px] font-semibold tracking-tight">Progress</h1>

      {/* Weekly goal + streak */}
      <section className="mt-4 flex items-center gap-4 rounded-3xl border border-border bg-surface p-4">
        <GoalRing done={week.days} goal={goal} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {week.days >= goal ? "Weekly goal hit" : `${goal - week.days} more workout${goal - week.days === 1 ? "" : "s"} this week`}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted">
            <Flame size={15} className={streak > 0 ? "text-primary" : ""} />
            {streak > 0 ? `${streak}-week streak` : "Hit your goal this week to start a streak"}
          </p>
          <p className="mt-1 text-[11px] text-muted">Missed a log? Add it on its day and the streak counts it.</p>
        </div>
      </section>

      <div className="mt-2 grid grid-cols-3 gap-2">
        <Tile label="Workouts" value={String(week.days)} prev={prevWeek.days} current={week.days} />
        <Tile label="Sets" value={String(week.sets)} prev={prevWeek.sets} current={week.sets} />
        <Tile label={`Volume (${unit})`} value={compact(fromKg(week.volume, unit))} prev={prevWeek.volume} current={week.volume} />
      </div>

      {rows === null ? (
        <div className="mt-6 space-y-3" aria-busy="true">
          <Bone className="h-36 rounded-3xl" />
          <Bone className="h-48 rounded-3xl" />
        </div>
      ) : (
        <>
          <Heatmap logs={working} thisWeek={thisWeek} today={today} />
          <MuscleVolume muscles={muscles} />

          <h2 className="mt-7 text-[15px] font-semibold">Exercises</h2>
          <p className="text-[13px] text-muted">Estimated 1-rep max per session. Tap one to see the trend.</p>
          <div className="mt-3 space-y-2">
            {exerciseList.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border px-6 py-10 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                  <LineChart size={22} />
                </span>
                <p className="mt-3 font-semibold">No sets logged yet</p>
                <p className="mt-1 text-sm text-muted">Log a few sets on the Train tab and your trends show up here.</p>
              </div>
            ) : (
              exerciseList.map((ex) => (
                <ExerciseRow
                  key={ex.key}
                  name={ex.name}
                  sessions={ex.sessions}
                  unit={unit}
                  today={today}
                  open={open === ex.key}
                  onToggle={() => setOpen(open === ex.key ? null : ex.key)}
                />
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

function GoalRing({ done, goal }: { done: number; goal: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const frac = Math.min(1, done / goal);
  return (
    <div className="relative grid size-16 shrink-0 place-items-center">
      <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="6" />
        <circle
          cx="32" cy="32" r={r} fill="none" stroke="var(--primary)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={`${c * frac} ${c}`}
          className="transition-[stroke-dasharray] duration-500"
        />
      </svg>
      <span className="num absolute text-[15px] font-semibold" aria-label={`${done} of ${goal} workouts`}>
        {done}/{goal}
      </span>
    </div>
  );
}

function Heatmap({ logs, thisWeek, today }: { logs: SetLog[]; thisWeek: string; today: string }) {
  const WEEKS = 12;
  const perDay = new Map<string, number>();
  for (const l of logs) perDay.set(l.performed_on, (perDay.get(l.performed_on) ?? 0) + 1);
  const weeks = Array.from({ length: WEEKS }, (_, i) => weekDates(addDays(thisWeek, -7 * (WEEKS - 1 - i))));
  const level = (n: number) => (n === 0 ? 0 : n < 10 ? 1 : n < 20 ? 2 : 3);
  const fills = ["var(--surface-2)", "color-mix(in oklab, var(--primary) 35%, var(--surface))", "color-mix(in oklab, var(--primary) 65%, var(--surface))", "var(--primary)"];
  const trainedDays = [...perDay.keys()].filter((d) => d >= weeks[0][0]).length;

  return (
    <section className="mt-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[15px] font-semibold">Last 12 weeks</h2>
        <p className="num text-[13px] text-muted">{trainedDays} workouts</p>
      </div>
      <div className="mt-2 flex gap-2 rounded-3xl border border-border bg-surface p-3.5">
        <div className="grid grid-rows-7 gap-[3px] pr-0.5 text-[10px] leading-none text-muted">
          {WEEKDAYS_SHORT.map((d, i) => (
            <span key={i} className="grid h-full place-items-center">{i % 2 === 0 ? d : ""}</span>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-12 gap-[3px]">
          {weeks.map((days) => (
            <div key={days[0]} className="grid grid-rows-7 gap-[3px]">
              {days.map((d) => {
                const n = perDay.get(d) ?? 0;
                return (
                  <span
                    key={d}
                    title={`${formatShort(d)}: ${n ? `${n} sets` : "rest"}`}
                    className={`aspect-square rounded-[4px] ${d > today ? "opacity-30" : ""}`}
                    style={{ background: fills[level(n)] }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-end gap-1 text-[11px] text-muted">
        Fewer sets
        {fills.map((f) => (
          <span key={f} className="size-2.5 rounded-[3px]" style={{ background: f }} />
        ))}
        More
      </div>
    </section>
  );
}

function MuscleVolume({ muscles }: { muscles: Map<string, number> }) {
  const MAX = 24;
  const list = MUSCLES.filter((m) => muscles.has(m));
  return (
    <section className="mt-6">
      <h2 className="text-[15px] font-semibold">Sets per muscle this week</h2>
      <p className="text-[13px] text-muted">Hard sets only. Most lifters grow well on about 10–20 a week.</p>
      <div className="mt-3 space-y-2.5 rounded-3xl border border-border bg-surface p-4">
        {list.length === 0 ? (
          <p className="text-sm text-muted">Log working sets this week to see the split. Set each exercise&apos;s muscle in its settings.</p>
        ) : (
          list.map((m) => {
            const n = muscles.get(m)!;
            const status = n < 10 ? "under" : n > 20 ? "over" : "in";
            return (
              <div key={m} className="grid grid-cols-[5.5rem_1fr_3.25rem] items-center gap-2 text-[13px]">
                <span className="font-medium">{m}</span>
                <div className="relative h-2.5 rounded-full bg-surface-2">
                  {/* 10–20 target band */}
                  <div
                    className="absolute inset-y-0 rounded-full bg-good-soft"
                    style={{ left: `${(10 / MAX) * 100}%`, width: `${(10 / MAX) * 100}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-primary"
                    style={{ width: `${Math.min(100, (n / MAX) * 100)}%` }}
                  />
                </div>
                <span className={`num text-right font-semibold ${status === "in" ? "text-good" : "text-muted"}`}>
                  {n} set{n === 1 ? "" : "s"}
                </span>
              </div>
            );
          })
        )}
        {list.length ? (
          <p className="flex items-center gap-1.5 pt-1 text-[11px] text-muted">
            <span className="inline-block h-2 w-4 rounded-full bg-good-soft" /> 10–20 sets range
          </p>
        ) : null}
      </div>
    </section>
  );
}

function ExerciseRow({
  name,
  sessions,
  unit,
  today,
  open,
  onToggle,
}: {
  name: string;
  sessions: Session[];
  unit: Unit;
  today: string;
  open: boolean;
  onToggle: () => void;
}) {
  const last = sessions[sessions.length - 1];
  // Compare with the latest session from at least four weeks earlier (or the first one).
  const base = [...sessions].reverse().find((s) => daysBetween(s.date, last.date) >= 28) ?? sessions[0];
  const change = base !== last && base.best > 0 ? ((last.best - base.best) / base.best) * 100 : null;
  const stalled = isStalled(sessions);
  const points: Point[] = sessions.map((s) => ({
    date: s.date,
    value: fromKg(s.best, unit),
    label: `${formatWeight(s.top.weight_kg, unit)} × ${s.top.reps}`,
  }));
  const ago = daysBetween(last.date, today);

  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-surface">
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-2 font-semibold">
            <span className="truncate">{name}</span>
            {stalled ? (
              <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-warn">Stalled</span>
            ) : null}
          </h3>
          <p className="text-[13px] text-muted">
            {sessions.length} session{sessions.length === 1 ? "" : "s"} · last{" "}
            {ago === 0 ? "today" : ago === 1 ? "yesterday" : `${ago} days ago`}
          </p>
        </div>
        <div className="text-right">
          <p className="num text-[17px] font-semibold">
            {formatWeight(last.best, unit)} <span className="text-[13px] font-normal text-muted">{unit}</span>
          </p>
          {change !== null ? (
            <p className={`num text-[12px] font-semibold ${change >= 0 ? "text-good" : "text-muted"}`}>
              {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
            </p>
          ) : (
            <p className="text-[12px] text-muted">e1RM</p>
          )}
        </div>
        <ChevronDown size={18} className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <div className="border-t border-border px-3 pb-4 pt-3">
          <TrendChart points={points} unit={unit} />
          {stalled ? (
            <p className="mt-2 rounded-xl bg-surface-2 px-3 py-2 text-[13px] text-warn">
              No new best in the last 3 sessions. A lighter week (about −10%) usually gets it moving again.
            </p>
          ) : null}
          <table className="num mt-3 w-full text-[13px]">
            <caption className="sr-only">Recent sessions of {name}</caption>
            <thead>
              <tr className="text-left text-[11px] uppercase text-muted">
                <th className="px-1 py-1 font-medium">Date</th>
                <th className="px-1 py-1 font-medium">Top set</th>
                <th className="px-1 py-1 text-right font-medium">Sets</th>
                <th className="px-1 py-1 text-right font-medium">e1RM</th>
              </tr>
            </thead>
            <tbody>
              {[...sessions].reverse().slice(0, 6).map((s) => (
                <tr key={s.date} className="border-t border-border">
                  <td className="px-1 py-2">{formatShort(s.date)}</td>
                  <td className="px-1 py-2">
                    {formatWeight(s.top.weight_kg, unit)} {unit} × {s.top.reps}
                  </td>
                  <td className="px-1 py-2 text-right">{s.sets.length}</td>
                  <td className="px-1 py-2 text-right font-semibold">{formatWeight(s.best, unit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </article>
  );
}

function Tile({ label, value, prev, current }: { label: string; value: string; prev: number; current: number }) {
  const diff = current - prev;
  return (
    <div className="rounded-2xl border border-border bg-surface p-3">
      <p className="text-[11px] font-medium text-muted">{label}</p>
      <p className="num mt-1 text-[22px] font-semibold leading-none">{value}</p>
      <p className={`num mt-1.5 text-[11px] font-medium ${diff > 0 ? "text-good" : "text-muted"}`}>
        {prev === 0 && current === 0 ? "—" : diff === 0 ? "same as last wk" : `${diff > 0 ? "▲" : "▼"} vs last wk`}
      </p>
    </div>
  );
}

function summarize(rows: SetLog[], from: string, to: string) {
  const inRange = rows.filter((r) => r.performed_on >= from && r.performed_on <= to);
  return {
    days: new Set(inRange.map((r) => r.performed_on)).size,
    sets: inRange.length,
    volume: inRange.reduce((v, r) => v + r.weight_kg * r.reps, 0),
  };
}

/** Consecutive weeks meeting the goal. The current week only adds once it's met, and never breaks it. */
function weeklyStreak(rows: SetLog[], thisWeek: string, goal: number) {
  const daysPerWeek = new Map<string, Set<string>>();
  for (const r of rows) {
    const w = startOfWeek(r.performed_on);
    daysPerWeek.set(w, (daysPerWeek.get(w) ?? new Set()).add(r.performed_on));
  }
  const met = (w: string) => (daysPerWeek.get(w)?.size ?? 0) >= goal;
  let streak = met(thisWeek) ? 1 : 0;
  for (let w = addDays(thisWeek, -7); met(w); w = addDays(w, -7)) streak++;
  return streak;
}

function compact(n: number) {
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

function ProgressSkeleton() {
  return (
    <div aria-busy="true">
      <Bone className="h-7 w-32" />
      <Bone className="mt-4 h-40 rounded-3xl" />
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Bone className="h-20 rounded-2xl" />
        <Bone className="h-20 rounded-2xl" />
        <Bone className="h-20 rounded-2xl" />
      </div>
      <Bone className="mt-6 h-36 rounded-3xl" />
    </div>
  );
}
