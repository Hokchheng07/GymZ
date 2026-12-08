"use client";

import { createClient } from "@/lib/supabase/client";

/**
 * Offline-safe writes for logged sets. Every change is saved to localStorage first
 * and the UI updates at once; the queue then flushes to Supabase in order.
 * Rows carry client-made ids and are upserted, so a retried write never duplicates.
 */

export type SetRow = {
  id: string;
  plan_exercise_id: string | null;
  exercise_name: string;
  performed_on: string;
  set_number: number;
  set_type: string;
  weight_kg: number;
  reps: number;
  rpe: number | null;
};

type Op = { kind: "upsert"; row: SetRow } | { kind: "delete"; id: string };

const KEY = "gymz-outbox";
const listeners = new Set<() => void>();
let flushing = false;
let lastError: string | null = null;

function read(): Op[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Op[];
  } catch {
    return [];
  }
}

function write(ops: Op[]) {
  localStorage.setItem(KEY, JSON.stringify(ops));
  listeners.forEach((l) => l());
}

export function enqueue(op: Op) {
  const ops = read();
  // Collapse: a newer write for the same row replaces the older queued one.
  const id = op.kind === "upsert" ? op.row.id : op.id;
  const kept = ops.filter((o) => (o.kind === "upsert" ? o.row.id : o.id) !== id);
  // Deleting a row that never reached the server needs no server call at all.
  const neverSent = op.kind === "delete" && ops.some((o) => o.kind === "upsert" && o.row.id === id);
  write(neverSent ? kept : [...kept, op]);
  void flush();
}

function isNetworkError(message: string) {
  return /fetch|network|load failed|timeout/i.test(message);
}

export async function flush() {
  if (flushing || typeof navigator === "undefined" || !navigator.onLine) return;
  flushing = true;
  const supabase = createClient();
  try {
    for (;;) {
      const [op] = read();
      if (!op) break;
      const { error } =
        op.kind === "upsert"
          ? await supabase.from("set_logs").upsert({ ...op.row, updated_at: new Date().toISOString() })
          : await supabase.from("set_logs").delete().eq("id", op.id);
      if (error) {
        if (isNetworkError(error.message)) break; // try again later
        lastError = error.message; // a real rejection: drop it so the queue can't jam
      } else {
        lastError = null;
      }
      write(read().slice(1));
    }
  } catch {
    // offline mid-flush; the remaining ops stay queued
  } finally {
    flushing = false;
    listeners.forEach((l) => l());
  }
}

export function pendingCount() {
  return typeof localStorage === "undefined" ? 0 : read().length;
}

export function outboxError() {
  return lastError;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Queued rows that haven't reached the server yet, so screens can show them after a reload. */
export function pendingRows(): { upserts: SetRow[]; deletes: Set<string> } {
  const ops = read();
  return {
    upserts: ops.flatMap((o) => (o.kind === "upsert" ? [o.row] : [])),
    deletes: new Set(ops.flatMap((o) => (o.kind === "delete" ? [o.id] : []))),
  };
}

let started = false;
/** Flush on reconnect, on return to the app, and every 20 s. */
export function startOutbox() {
  if (started || typeof window === "undefined") return;
  started = true;
  window.addEventListener("online", () => void flush());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void flush();
  });
  setInterval(() => void flush(), 20_000);
  void flush();
}
