"use client";

import { createContext, use, useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, Timer, X } from "lucide-react";

type Rest = { endAt: number; total: number; label: string };
type Ctx = { start: (seconds: number, label: string) => void; active: boolean };

const RestContext = createContext<Ctx | null>(null);

/**
 * Rest timer that starts when a set is ticked. It stores an end time rather than
 * counting down, so it stays right when the phone locks or the app is backgrounded.
 */
export function RestTimerProvider({ children }: { children: React.ReactNode }) {
  const [rest, setRest] = useState<Rest | null>(null);
  const [now, setNow] = useState(0);
  const [done, setDone] = useState(false);
  const firedFor = useRef<number | null>(null);

  const save = (r: Rest | null) => setRest(r);

  const start = useCallback((seconds: number, label: string) => {
    if (seconds <= 0) return;
    setDone(false);
    save({ endAt: Date.now() + seconds * 1000, total: seconds, label });
  }, []);

  // Tick while running.
  useEffect(() => {
    if (!rest) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [rest]);

  // Finish: buzz (Android), chime, and show "Rest over" briefly.
  useEffect(() => {
    if (!rest || now < rest.endAt || firedFor.current === rest.endAt) return;
    firedFor.current = rest.endAt;
    navigator.vibrate?.([200, 100, 200]);
    chime();
    save(null);
    setDone(true);
    const t = setTimeout(() => setDone(false), 4000);
    return () => clearTimeout(t);
  }, [now, rest]);

  useWakeLock(Boolean(rest));

  const left = rest ? Math.max(0, Math.ceil((rest.endAt - now) / 1000)) : 0;
  const adjust = (delta: number) =>
    rest && save({ ...rest, endAt: Math.max(Date.now() + 1000, rest.endAt + delta * 1000), total: Math.max(1, rest.total + delta) });

  return (
    <RestContext value={{ start, active: Boolean(rest) }}>
      {children}
      {rest || done ? (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 px-3 pb-2">
          <div
            className="sheet-in mx-auto flex max-w-md items-center gap-3 overflow-hidden rounded-2xl border border-border bg-surface px-3 py-2.5 shadow-lg"
            role="timer"
            aria-live="polite"
          >
            {rest ? (
              <>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Timer size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] text-muted">Rest · {rest.label}</p>
                  <p className="num text-[22px] font-semibold leading-tight">{formatClock(left)}</p>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-300 ease-linear"
                      style={{ width: `${(left / rest.total) * 100}%` }}
                    />
                  </div>
                </div>
                <TimerButton label="15 seconds less" onClick={() => adjust(-15)}><Minus size={16} /></TimerButton>
                <TimerButton label="15 seconds more" onClick={() => adjust(15)}><Plus size={16} /></TimerButton>
                <TimerButton label="Skip rest" onClick={() => save(null)}><X size={16} /></TimerButton>
              </>
            ) : (
              <p className="flex-1 py-1.5 text-center font-semibold text-good">Rest over. Next set.</p>
            )}
          </div>
        </div>
      ) : null}
    </RestContext>
  );
}

export function useRestTimer() {
  const ctx = use(RestContext);
  if (!ctx) throw new Error("useRestTimer must be used inside RestTimerProvider");
  return ctx;
}

function TimerButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-fg active:scale-95"
    >
      {children}
    </button>
  );
}

function formatClock(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function chime() {
  try {
    const ctx = new AudioContext();
    [0, 0.18].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.15);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.16);
    });
    setTimeout(() => void ctx.close(), 600);
  } catch {
    // audio not available
  }
}

/** Keep the screen on while `active` (re-acquired when the app returns to the front). */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      try {
        lock = await navigator.wakeLock.request("screen");
        if (cancelled) void lock.release();
      } catch {
        // denied (e.g. low battery); harmless
      }
    };
    const onVisible = () => document.visibilityState === "visible" && void acquire();
    void acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, [active]);
}
