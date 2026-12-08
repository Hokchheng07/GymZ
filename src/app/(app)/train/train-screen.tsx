"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, CloudOff, Dumbbell, Flag, Pencil, Plus, Trophy } from "lucide-react";
import { useUnit } from "@/components/app-provider";
import { useRestTimer, useWakeLock } from "@/components/rest-timer";
import { createClient } from "@/lib/supabase/client";
import {
  WEEKDAYS,
  WEEKDAYS_SHORT,
  addDays,
  dayOfMonth,
  formatShort,
  startOfWeek,
  toISODate,
  weekDates,
  weekdayOf,
} from "@/lib/dates";
import { enqueue, pendingCount, pendingRows, subscribe } from "@/lib/outbox";
import { counts, detectPrs, sessionsByExercise, type Pr } from "@/lib/training";
import { exerciseKey, type PlanDay, type PlanExercise, type SetLog, type SetType } from "@/lib/types";
import { useMounted } from "@/lib/use-mounted";
import { ExerciseCard } from "./exercise-card";
import { ExerciseSheet, type ExerciseDraft } from "./exercise-sheet";
import { WorkoutSummary } from "./workout-summary";
import { Bone, ExerciseCardSkeleton } from "@/components/ui/skeleton";

const LOG_COLUMNS = "id, plan_exercise_id, exercise_name, performed_on, set_number, set_type, weight_kg, reps, rpe";

function normalizeLog(row: SetLog): SetLog {
  return {
    ...row,
    set_type: row.set_type ?? "working",
    weight_kg: Number(row.weight_kg),
    rpe: row.rpe == null ? null : Number(row.rpe),
  };
}

/** Server rows plus anything still waiting in the offline queue. */
function withPending(rows: SetLog[], inRange: (l: SetLog) => boolean): SetLog[] {
  const { upserts, deletes } = pendingRows();
  const byId = new Map(rows.filter((r) => !deletes.has(r.id)).map((r) => [r.id, r]));
  for (const u of upserts) if (inRange(u as SetLog)) byId.set(u.id, normalizeLog(u as SetLog));
  return [...byId.values()];
}

export function TrainScreen() {
  const mounted = useMounted();
  if (!mounted) return <TrainSkeleton />;
  return <Train today={toISODate(new Date())} />;
}

function Train({ today }: { today: string }) {
  const unit = useUnit();
  const supabase = createClient();
  const rest = useRestTimer();
  const [selected, setSelected] = useState(today);
  const weekStart = startOfWeek(selected);
  const dates = useMemo(() => weekDates(weekStart), [weekStart]);
  const weekday = weekdayOf(selected);

  const [planDays, setPlanDays] = useState<PlanDay[]>([]);
  const [exercises, setExercises] = useState<PlanExercise[] | null>(null);
  const [weekLogs, setWeekLogs] = useState<SetLog[]>([]);
  const [pastLogs, setPastLogs] = useState<SetLog[]>([]);
  const [sheet, setSheet] = useState<{ mode: "add" } | { mode: "edit"; exercise: PlanExercise } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<Pr[] | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const waiting = useSyncExternalStore(subscribe, pendingCount, () => 0);

  // Plan (all seven days) – loaded once.
  useEffect(() => {
    (async () => {
      const [days, exs] = await Promise.all([
        supabase.from("plan_days").select("weekday, title"),
        supabase.from("plan_exercises").select("*").order("position"),
      ]);
      if (exs.error) setError(exs.error.message);
      setPlanDays(days.data ?? []);
      setExercises(
        (exs.data ?? []).map((e) => ({
          ...e,
          target_rpe: e.target_rpe == null ? null : Number(e.target_rpe),
          rest_seconds: e.rest_seconds ?? 120,
          muscle: e.muscle ?? null,
        })),
      );
    })();
  }, [supabase]);

  // Logged sets for the visible week.
  useEffect(() => {
    const end = addDays(weekStart, 6);
    (async () => {
      const { data, error } = await supabase
        .from("set_logs")
        .select(LOG_COLUMNS)
        .gte("performed_on", weekStart)
        .lte("performed_on", end)
        .order("set_number");
      if (error) setError(error.message);
      setWeekLogs(withPending((data ?? []).map(normalizeLog), (l) => l.performed_on >= weekStart && l.performed_on <= end));
    })();
  }, [supabase, weekStart]);

  // Every earlier session, for "previous", progression hints, stalls and PRs.
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("set_logs")
        .select(LOG_COLUMNS)
        .lt("performed_on", selected)
        .order("performed_on", { ascending: false })
        .limit(5000);
      setPastLogs(withPending((data ?? []).map(normalizeLog), (l) => l.performed_on < selected));
    })();
  }, [supabase, selected]);

  const sessions = useMemo(() => sessionsByExercise(pastLogs), [pastLogs]);
  const knownNames = useMemo(() => [...new Set(pastLogs.map((l) => l.exercise_name))], [pastLogs]);
  const dayExercises = useMemo(
    () => (exercises ?? []).filter((e) => e.weekday === weekday).sort((a, b) => a.position - b.position),
    [exercises, weekday],
  );
  const dayLogs = useMemo(() => weekLogs.filter((l) => l.performed_on === selected), [weekLogs, selected]);
  const dayTitle = planDays.find((d) => d.weekday === weekday)?.title ?? "";

  const logsFor = useCallback(
    (ex: PlanExercise) =>
      dayLogs.filter((l) => l.plan_exercise_id === ex.id || exerciseKey(l.exercise_name) === exerciseKey(ex.name)),
    [dayLogs],
  );

  // PRs set today, worked out from the data so they survive a reload.
  const prsByLog = useMemo(() => {
    const map = new Map<string, Pr[]>();
    const seen: SetLog[] = [...pastLogs];
    for (const l of dayLogs) {
      const prs = detectPrs(l, seen, unit);
      if (prs.length) map.set(l.id, prs);
      seen.push(l);
    }
    return map;
  }, [pastLogs, dayLogs, unit]);

  // Keep the screen on while a workout is in progress today.
  useWakeLock(selected === today && dayLogs.length > 0);

  const doneSets = dayExercises.reduce((n, ex) => n + logsFor(ex).filter(counts).length, 0);
  const plannedSets = dayExercises.reduce((n, ex) => n + ex.target_sets, 0);

  // ── plan mutations ──
  async function saveTitle(title: string) {
    setPlanDays((prev) => [...prev.filter((d) => d.weekday !== weekday), { weekday, title }]);
    const { error } = await supabase.from("plan_days").upsert({ weekday, title });
    if (error) setError(error.message);
  }

  async function saveExercise(draft: ExerciseDraft, existing?: PlanExercise) {
    if (existing) {
      const { data, error } = await supabase.from("plan_exercises").update(draft).eq("id", existing.id).select().single();
      if (error) return setError(error.message);
      setExercises((prev) => (prev ?? []).map((e) => (e.id === existing.id ? { ...e, ...data } : e)));
    } else {
      const position = dayExercises.length ? Math.max(...dayExercises.map((e) => e.position)) + 1 : 0;
      const { data, error } = await supabase
        .from("plan_exercises")
        .insert({ ...draft, weekday, position })
        .select()
        .single();
      if (error) return setError(error.message);
      setExercises((prev) => [...(prev ?? []), data]);
    }
    setSheet(null);
  }

  async function deleteExercise(ex: PlanExercise) {
    setExercises((prev) => (prev ?? []).filter((e) => e.id !== ex.id));
    setSheet(null);
    const { error } = await supabase.from("plan_exercises").delete().eq("id", ex.id);
    if (error) setError(error.message);
  }

  async function moveExercise(ex: PlanExercise, dir: -1 | 1) {
    const list = [...dayExercises];
    const i = list.findIndex((e) => e.id === ex.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    const updates = list.map((e, idx) => ({ ...e, position: idx }));
    setExercises((prev) => (prev ?? []).map((e) => updates.find((u) => u.id === e.id) ?? e));
    await Promise.all(
      updates.map((u) => supabase.from("plan_exercises").update({ position: u.position }).eq("id", u.id)),
    );
  }

  // ── set logging (optimistic, queued for offline) ──
  function showPrs(prs: Pr[]) {
    setToast(prs);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }

  function logSet(ex: PlanExercise, setNumber: number, setType: SetType, weightKg: number, reps: number, rpe: number | null) {
    const row: SetLog = {
      id: crypto.randomUUID(),
      plan_exercise_id: ex.id,
      exercise_name: ex.name,
      performed_on: selected,
      set_number: setNumber,
      set_type: setType,
      weight_kg: weightKg,
      reps,
      rpe,
    };
    const prs = detectPrs(row, [...pastLogs, ...dayLogs], unit);
    setWeekLogs((prev) => [...prev, row]);
    enqueue({ kind: "upsert", row });
    if (prs.length) {
      showPrs(prs);
      navigator.vibrate?.(60);
    }
    rest.start(setType === "warmup" ? Math.min(60, ex.rest_seconds) : ex.rest_seconds, ex.name);

    // Last planned set done: show the summary.
    if (counts(row) && plannedSets > 0 && doneSets + 1 === plannedSets) {
      setTimeout(() => setSummaryOpen(true), 600);
    }
  }

  function updateSet(log: SetLog, patch: Partial<Pick<SetLog, "weight_kg" | "reps" | "rpe" | "set_type">>) {
    const row = { ...log, ...patch };
    setWeekLogs((prev) => prev.map((l) => (l.id === log.id ? row : l)));
    enqueue({ kind: "upsert", row });
  }

  function removeSet(log: SetLog) {
    setWeekLogs((prev) => prev.filter((l) => l.id !== log.id));
    enqueue({ kind: "delete", id: log.id });
  }

  const isCurrentWeek = weekStart === startOfWeek(today);
  const dayPrs = dayLogs.flatMap((l) => prsByLog.get(l.id) ?? []);

  return (
    <div>
      {/* Week header */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-[13px] font-medium text-muted">Week of {formatShort(weekStart)}</p>
          <h1 className="text-[26px] font-semibold tracking-tight">
            {selected === today ? "Today" : WEEKDAYS[weekday]}
          </h1>
        </div>
        <div className="flex items-center gap-1.5">
          {!isCurrentWeek || selected !== today ? (
            <button
              onClick={() => setSelected(today)}
              className="h-9 rounded-full bg-primary-soft px-3.5 text-sm font-semibold text-primary"
            >
              Today
            </button>
          ) : null}
          <IconButton label="Previous week" onClick={() => setSelected(addDays(selected, -7))}>
            <ChevronLeft size={20} />
          </IconButton>
          <IconButton label="Next week" onClick={() => setSelected(addDays(selected, 7))}>
            <ChevronRight size={20} />
          </IconButton>
        </div>
      </header>

      {waiting > 0 ? (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 text-[13px] text-muted" role="status">
          <CloudOff size={15} /> {waiting} change{waiting === 1 ? "" : "s"} saved on this phone, syncing when you&apos;re online.
        </p>
      ) : null}

      {/* Week strip */}
      <ol className="mt-4 grid grid-cols-7 gap-1.5">
        {dates.map((d, i) => {
          const isSel = d === selected;
          const isToday = d === today;
          const trained = weekLogs.some((l) => l.performed_on === d);
          const planned = (exercises ?? []).some((e) => e.weekday === i);
          return (
            <li key={d}>
              <button
                onClick={() => setSelected(d)}
                aria-label={`${WEEKDAYS[i]} ${formatShort(d)}`}
                aria-pressed={isSel}
                className={`flex h-[68px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl border transition-colors ${
                  isSel
                    ? "border-primary bg-primary text-primary-fg"
                    : isToday
                      ? "border-primary/50 bg-surface"
                      : "border-border bg-surface"
                }`}
              >
                <span className={`text-[11px] font-medium ${isSel ? "text-primary-fg/80" : "text-muted"}`}>
                  {WEEKDAYS_SHORT[i]}
                </span>
                <span className="num text-[17px] font-semibold">{dayOfMonth(d)}</span>
                <span
                  className={`size-1.5 rounded-full ${
                    trained
                      ? isSel ? "bg-primary-fg" : "bg-good"
                      : planned
                        ? isSel ? "bg-primary-fg/40" : "bg-border"
                        : "bg-transparent"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ol>

      {/* Day header */}
      <section className="mt-6">
        <DayTitle key={weekday} value={dayTitle} weekday={weekday} onSave={saveTitle} />
        <p className="num mt-0.5 text-sm text-muted">
          {formatShort(selected)} · {dayExercises.length} exercise{dayExercises.length === 1 ? "" : "s"}
          {plannedSets ? ` · ${doneSets}/${plannedSets} sets` : ""}
        </p>
        {plannedSets ? (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-good transition-[width] duration-300"
              style={{ width: `${Math.min(100, (doneSets / plannedSets) * 100)}%` }}
            />
          </div>
        ) : null}
      </section>

      {error ? (
        <p role="alert" className="mt-4 rounded-xl bg-primary-soft px-3.5 py-3 text-sm text-primary-strong">
          {error}{" "}
          <button className="font-semibold underline" onClick={() => setError(null)}>Dismiss</button>
        </p>
      ) : null}

      {/* Exercises */}
      <div className="mt-5 space-y-3">
        {exercises === null ? (
          <>
            <ExerciseCardSkeleton />
            <ExerciseCardSkeleton />
          </>
        ) : dayExercises.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border px-6 py-10 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
              <Dumbbell size={22} />
            </span>
            <p className="mt-3 font-semibold">Nothing planned for {WEEKDAYS[weekday]}s</p>
            <p className="mt-1 text-sm text-muted">
              Add exercises once. They repeat every {WEEKDAYS[weekday]}, so you can beat last week.
            </p>
          </div>
        ) : (
          dayExercises.map((ex, idx) => (
            <ExerciseCard
              key={`${ex.id}-${selected}`}
              exercise={ex}
              logs={logsFor(ex)}
              sessions={sessions.get(exerciseKey(ex.name)) ?? []}
              prIds={prsByLog}
              unit={unit}
              isFirst={idx === 0}
              isLast={idx === dayExercises.length - 1}
              onEdit={() => setSheet({ mode: "edit", exercise: ex })}
              onMove={(dir) => moveExercise(ex, dir)}
              onLog={(n, type, w, r, rpe) => logSet(ex, n, type, w, r, rpe)}
              onUpdate={updateSet}
              onRemove={removeSet}
            />
          ))
        )}

        <button
          onClick={() => setSheet({ mode: "add" })}
          className={`flex h-13 w-full items-center justify-center gap-2 rounded-2xl font-semibold transition-transform active:scale-[0.98] ${
            dayExercises.length ? "border border-border bg-surface text-fg" : "bg-primary text-primary-fg"
          }`}
        >
          <Plus size={20} /> Add exercise
        </button>

        {dayLogs.some(counts) ? (
          <button
            onClick={() => setSummaryOpen(true)}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-primary-fg transition-transform active:scale-[0.98]"
          >
            <Flag size={18} /> Finish workout
          </button>
        ) : null}
      </div>

      {/* PR toast */}
      {toast ? (
        <div className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-50 px-4" role="status" aria-live="polite">
          <div className="sheet-in mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-primary-fg shadow-lg">
            <Trophy size={22} className="pop shrink-0" />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold opacity-90">New PR · {toast[0].exercise}</p>
              <p className="num truncate text-[15px] font-semibold">{toast.map((p) => p.value).join(" · ")}</p>
            </div>
          </div>
        </div>
      ) : null}

      <ExerciseSheet
        open={sheet !== null}
        key={sheet?.mode === "edit" ? sheet.exercise.id : "new"}
        exercise={sheet?.mode === "edit" ? sheet.exercise : undefined}
        weekdayLabel={WEEKDAYS[weekday]}
        suggestions={knownNames}
        onClose={() => setSheet(null)}
        onSave={(draft) => saveExercise(draft, sheet?.mode === "edit" ? sheet.exercise : undefined)}
        onDelete={sheet?.mode === "edit" ? () => deleteExercise(sheet.exercise) : undefined}
      />

      <WorkoutSummary
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        title={dayTitle || WEEKDAYS[weekday]}
        date={selected}
        logs={dayLogs}
        lastWeekLogs={pastLogs.filter((l) => l.performed_on === addDays(selected, -7))}
        prs={dayPrs}
        unit={unit}
      />
    </div>
  );
}

function DayTitle({ value, weekday, onSave }: { value: string; weekday: number; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  if (editing) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setEditing(false);
          if (draft.trim() !== value) onSave(draft.trim());
        }}
      >
        <input
          autoFocus
          value={draft}
          maxLength={40}
          placeholder="e.g. Push, Legs, Upper"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => e.currentTarget.form?.requestSubmit()}
          className="h-10 w-full rounded-xl border border-primary bg-surface px-3 text-xl font-semibold outline-none ring-2 ring-primary/25"
        />
      </form>
    );
  }
  return (
    <button onClick={() => { setDraft(value); setEditing(true); }} className="group flex items-center gap-2 text-left">
      <h2 className={`text-xl font-semibold ${value ? "" : "text-muted"}`}>
        {value || `Name ${WEEKDAYS[weekday]}'s session`}
      </h2>
      <Pencil size={15} className="text-muted" />
    </button>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-full border border-border bg-surface text-fg active:scale-95"
    >
      {children}
    </button>
  );
}


export function TrainSkeleton() {
  return (
    <div aria-busy="true">
      <Bone className="h-4 w-28" />
      <Bone className="mt-2 h-7 w-24" />
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {Array.from({ length: 7 }, (_, i) => (
          <Bone key={i} className="h-[68px] rounded-2xl" />
        ))}
      </div>
      <div className="mt-6">
        <ExerciseCardSkeleton />
      </div>
    </div>
  );
}
