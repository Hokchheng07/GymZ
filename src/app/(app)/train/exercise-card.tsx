"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Plus, Settings2, Timer, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import { SET_TYPES, counts, nextSessionHint, nextSetType, type Pr, type Session } from "@/lib/training";
import type { PlanExercise, SetLog, SetType } from "@/lib/types";
import { e1rm, formatWeight, toKg, type Unit } from "@/lib/units";

type Patch = Partial<Pick<SetLog, "weight_kg" | "reps" | "rpe" | "set_type">>;

type Props = {
  exercise: PlanExercise;
  logs: SetLog[];
  sessions: Session[];
  prIds: Map<string, Pr[]>;
  unit: Unit;
  isFirst: boolean;
  isLast: boolean;
  onEdit: () => void;
  onMove: (dir: -1 | 1) => void;
  onLog: (setNumber: number, type: SetType, weightKg: number, reps: number, rpe: number | null) => void;
  onUpdate: (log: SetLog, patch: Patch) => void;
  onRemove: (log: SetLog) => void;
};

const GRID = "grid grid-cols-[2.25rem_1fr_4.5rem_3.5rem_3rem_2.75rem] items-center gap-1.5";

export function ExerciseCard(props: Props) {
  const { exercise: ex, logs, sessions, unit } = props;
  const [extraRows, setExtraRows] = useState(0);
  const previous = sessions[sessions.length - 1]?.sets ?? [];

  const maxLogged = logs.reduce((m, l) => Math.max(m, l.set_number), 0);
  // Warm-ups are extra: they never use up one of the planned working sets.
  const warmups = logs.filter((l) => l.set_type === "warmup").length;
  const rowCount = Math.max(ex.target_sets + warmups, maxLogged) + extraRows;
  const repRange = ex.rep_min === ex.rep_max ? `${ex.rep_min}` : `${ex.rep_min}–${ex.rep_max}`;

  const working = logs.filter(counts);
  const bestToday = Math.max(0, ...working.map((l) => e1rm(l.weight_kg, l.reps)));
  const bestPrev = sessions.length ? sessions[sessions.length - 1].best : 0;
  const delta = bestToday && bestPrev ? ((bestToday - bestPrev) / bestPrev) * 100 : null;

  return (
    <article className="rounded-3xl border border-border bg-surface p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[17px] font-semibold">{ex.name}</h3>
          <p className="num mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted">
            <span>
              {ex.target_sets} × {repRange} reps{ex.target_rpe ? ` · RPE ${ex.target_rpe}` : ""}
            </span>
            <span className="inline-flex items-center gap-0.5">
              · <Timer size={12} /> {formatRest(ex.rest_seconds)}
            </span>
            {ex.muscle ? <span>· {ex.muscle}</span> : null}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {delta !== null ? (
            <span
              className={`num mr-1 rounded-full px-2 py-1 text-[11px] font-semibold ${
                delta >= 0 ? "bg-good-soft text-good" : "bg-surface-2 text-muted"
              }`}
              title="Estimated 1-rep max vs last session"
            >
              {delta >= 0 ? "+" : ""}
              {delta.toFixed(1)}%
            </span>
          ) : null}
          {!props.isFirst ? (
            <SmallButton label="Move up" onClick={() => props.onMove(-1)}><ArrowUp size={16} /></SmallButton>
          ) : null}
          {!props.isLast ? (
            <SmallButton label="Move down" onClick={() => props.onMove(1)}><ArrowDown size={16} /></SmallButton>
          ) : null}
          <SmallButton label={`Edit ${ex.name}`} onClick={props.onEdit}><Settings2 size={16} /></SmallButton>
        </div>
      </header>

      <HintLine hint={nextSessionHint(ex, sessions, unit)} />

      {ex.notes ? <p className="mt-2 text-[13px] italic text-muted">{ex.notes}</p> : null}

      <div className="mt-3">
        <div className={`${GRID} px-1 pb-1.5 text-[11px] font-medium uppercase text-muted`}>
          <span className="text-center">Set</span>
          <span>Previous</span>
          <span className="text-center">{unit}</span>
          <span className="text-center">Reps</span>
          <span className="text-center">RPE</span>
          <span />
        </div>
        <ul className="space-y-1.5">
          {Array.from({ length: rowCount }, (_, i) => {
            const n = i + 1;
            const log = logs.find((l) => l.set_number === n);
            const prev = previous.find((p) => p.set_number === n);
            // Unlogged rows suggest last session's matching set, else the set just done.
            const justDone = [...logs].filter((l) => l.set_number < n).sort((a, b) => b.set_number - a.set_number)[0];
            return (
              <SetRow
                key={`${n}-${log?.id ?? "new"}-${justDone?.id ?? ""}`}
                setNumber={n}
                workingIndex={countWorkingBefore(logs, n)}
                log={log}
                prev={prev}
                suggest={(justDone && counts(justDone) ? justDone : prev) ?? justDone ?? previous[previous.length - 1]}
                showPrev={Boolean(prev)}
                isPr={log ? props.prIds.has(log.id) : false}
                unit={unit}
                onLog={props.onLog}
                onUpdate={props.onUpdate}
                onRemove={props.onRemove}
              />
            );
          })}
        </ul>
        <div className="mt-2 flex items-center justify-between">
          <p className="text-[11px] text-muted">Tap a set number for warm-up / failure / drop.</p>
          <button
            onClick={() => setExtraRows((x) => x + 1)}
            className="flex h-9 items-center gap-1 rounded-lg bg-surface-2 px-3 text-sm font-semibold text-fg"
          >
            <Plus size={15} /> Set
          </button>
        </div>
      </div>
    </article>
  );
}

function countWorkingBefore(logs: SetLog[], n: number) {
  // Working sets are numbered 1, 2, 3… skipping warm-ups.
  let idx = 0;
  for (let k = 1; k <= n; k++) {
    const l = logs.find((x) => x.set_number === k);
    if (!l || l.set_type !== "warmup") idx++;
  }
  return idx;
}

function HintLine({ hint }: { hint: ReturnType<typeof nextSessionHint> }) {
  const deload = hint.tone === "deload";
  const Icon = deload ? TrendingDown : TrendingUp;
  return (
    <p
      className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-[13px] font-medium ${
        deload ? "bg-surface-2 text-warn" : "bg-primary-soft text-primary-strong"
      }`}
    >
      <Icon size={16} className="mt-px shrink-0" />
      <span>{hint.text}</span>
    </p>
  );
}

// When a set is ticked its row remounts (its key changes), so the moment of the
// tap is kept here and the freshly mounted row pops if it was just ticked.
let lastTickAt = 0;

function SetRow({
  setNumber,
  workingIndex,
  log,
  prev,
  suggest,
  showPrev,
  isPr,
  unit,
  onLog,
  onUpdate,
  onRemove,
}: {
  setNumber: number;
  workingIndex: number;
  log?: SetLog;
  prev?: SetLog;
  suggest?: SetLog;
  showPrev: boolean;
  isPr: boolean;
  unit: Unit;
  onLog: Props["onLog"];
  onUpdate: Props["onUpdate"];
  onRemove: Props["onRemove"];
}) {
  const [weight, setWeight] = useState(log ? formatWeight(log.weight_kg, unit) : "");
  const [reps, setReps] = useState(log ? String(log.reps) : "");
  const [rpe, setRpe] = useState(log?.rpe != null ? String(log.rpe) : "");
  const [type, setType] = useState<SetType>(log?.set_type ?? (showPrev ? prev?.set_type : undefined) ?? "working");
  const [invalid, setInvalid] = useState(false);
  const done = Boolean(log);
  const [pop] = useState(() => done && performance.now() - lastTickAt < 800);

  const prevLabel = prev ? `${formatWeight(prev.weight_kg, unit)} × ${prev.reps}` : "—";
  // Placeholders, used as the values when a row is ticked without typing.
  const prevWeight = suggest ? formatWeight(suggest.weight_kg, unit) : "";
  const prevReps = suggest ? String(suggest.reps) : "";
  const typeInfo = SET_TYPES.find((t) => t.type === type)!;

  function parsed() {
    const w = parseFloat((weight || prevWeight || "0").replace(",", "."));
    const r = parseInt(reps || prevReps, 10);
    const e = rpe ? parseFloat(rpe.replace(",", ".")) : null;
    return {
      weightKg: Number.isFinite(w) && w >= 0 ? toKg(w, unit) : NaN,
      reps: r,
      rpe: e !== null && e >= 1 && e <= 10 ? e : null,
    };
  }

  function toggle() {
    if (done && log) return onRemove(log);
    lastTickAt = performance.now();
    const v = parsed();
    if (!Number.isFinite(v.weightKg) || !Number.isInteger(v.reps) || v.reps < 0) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    onLog(setNumber, type, v.weightKg, v.reps, v.rpe);
  }

  function cycleType() {
    const next = nextSetType(type);
    setType(next);
    if (log) onUpdate(log, { set_type: next });
  }

  function commitEdit() {
    if (!log) return;
    const v = parsed();
    if (!Number.isFinite(v.weightKg) || !Number.isInteger(v.reps)) return;
    const changed = Math.abs(v.weightKg - log.weight_kg) > 0.001 || v.reps !== log.reps || v.rpe !== log.rpe;
    if (changed) onUpdate(log, { weight_kg: v.weightKg, reps: v.reps, rpe: v.rpe });
  }

  // 16px text keeps iOS from zooming in on focus.
  const inputClass = `num h-11 w-full rounded-lg border text-center text-base font-semibold outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/25 placeholder:font-normal placeholder:text-muted/60 ${
    done ? "border-transparent bg-transparent" : invalid ? "border-primary bg-surface-2" : "border-transparent bg-surface-2"
  }`;

  return (
    <li className={`${GRID} rounded-xl px-1 py-0.5 transition-colors ${done ? "bg-good-soft" : ""}`}>
      <button
        onClick={cycleType}
        aria-label={`Set ${setNumber}: ${typeInfo.label}. Tap to change type.`}
        className={`num grid h-9 place-items-center rounded-lg text-sm font-semibold ${
          type === "working" ? "text-muted" : type === "warmup" ? "bg-surface-2 text-warn" : "bg-primary-soft text-primary"
        }`}
      >
        {typeInfo.short || workingIndex}
      </button>
      <span className="num flex items-center gap-1 truncate text-[13px] text-muted">
        {isPr ? <Trophy size={13} className="shrink-0 text-primary" aria-label="Personal record" /> : null}
        {showPrev ? prevLabel : "—"}
      </span>
      <input
        aria-label={`Set ${setNumber} weight in ${unit}`}
        inputMode="decimal"
        value={weight}
        placeholder={prevWeight || "0"}
        onChange={(e) => setWeight(e.target.value)}
        onBlur={commitEdit}
        className={inputClass}
      />
      <input
        aria-label={`Set ${setNumber} reps`}
        inputMode="numeric"
        value={reps}
        placeholder={prevReps || "0"}
        onChange={(e) => setReps(e.target.value.replace(/\D/g, ""))}
        onBlur={commitEdit}
        className={inputClass}
      />
      <input
        aria-label={`Set ${setNumber} RPE`}
        inputMode="decimal"
        value={rpe}
        placeholder="–"
        onChange={(e) => setRpe(e.target.value)}
        onBlur={commitEdit}
        className={inputClass}
      />
      <button
        onClick={toggle}
        aria-label={done ? `Undo set ${setNumber}` : `Log set ${setNumber}`}
        aria-pressed={done}
        className={`grid h-11 w-full place-items-center rounded-lg transition-[background-color,transform] active:scale-90 ${
          done ? "bg-good text-white" : "bg-surface-2 text-muted"
        } ${pop ? "pop" : ""}`}
      >
        <Check size={18} strokeWidth={3} />
      </button>
    </li>
  );
}

function SmallButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 active:scale-95"
    >
      {children}
    </button>
  );
}

export function formatRest(s: number) {
  if (s <= 0) return "no rest";
  if (s < 60) return `${s}s`;
  return s % 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s / 60} min`;
}
