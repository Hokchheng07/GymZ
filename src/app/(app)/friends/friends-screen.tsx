"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Crown, UserPlus, Users, X } from "lucide-react";
import { useApp, useUnit } from "@/components/app-provider";
import { addDays, daysBetween, formatShort, startOfWeek, toISODate } from "@/lib/dates";
import { createClient } from "@/lib/supabase/client";
import { counts } from "@/lib/training";
import type { SetType } from "@/lib/types";
import { e1rm, formatWeight } from "@/lib/units";
import { useMounted } from "@/lib/use-mounted";
import { Bone, RowsSkeleton } from "@/components/ui/skeleton";

type Friendship = { id: string; requester: string; addressee: string; status: "pending" | "accepted" };
type Person = { id: string; display_name: string | null; weekly_goal: number | null };
type Log = { user_id: string; exercise_name: string; performed_on: string; set_type: SetType; weight_kg: number; reps: number };

export function FriendsScreen() {
  const mounted = useMounted();
  if (!mounted)
    return (
      <div aria-busy="true">
        <Bone className="h-7 w-28" />
        <Bone className="mt-4 h-32 rounded-3xl" />
        <div className="mt-6">
          <RowsSkeleton />
        </div>
      </div>
    );
  return <Friends today={toISODate(new Date())} />;
}

function Friends({ today }: { today: string }) {
  const { profile } = useApp();
  const unit = useUnit();
  const me = profile?.id;
  const [links, setLinks] = useState<Friendship[] | null>(null);
  const [people, setPeople] = useState<Map<string, Person>>(new Map());
  const [logs, setLogs] = useState<Log[]>([]);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [setupNeeded, setSetupNeeded] = useState(false);
  const weekStart = startOfWeek(today);

  const fetchAll = useCallback(async () => {
    if (!me) return null;
    const supabase = createClient();
    const { data: rows, error } = await supabase.from("friendships").select("id, requester, addressee, status");
    if (error) return { setupNeeded: true as const };
    const links = (rows ?? []) as Friendship[];
    const ids = [...new Set(links.flatMap((r) => [r.requester, r.addressee])), me];
    const friendIds = links.filter((r) => r.status === "accepted").map((r) => (r.requester === me ? r.addressee : r.requester));
    const [profiles, sets] = await Promise.all([
      supabase.from("profiles").select("id, display_name, weekly_goal").in("id", ids),
      supabase
        .from("set_logs")
        .select("user_id, exercise_name, performed_on, set_type, weight_kg, reps")
        .in("user_id", [...friendIds, me])
        .gte("performed_on", addDays(weekStart, -21)),
    ]);
    return {
      setupNeeded: false as const,
      links,
      people: new Map((profiles.data ?? []).map((p) => [p.id, p as Person])),
      logs: (sets.data ?? []).map((l) => ({ ...l, set_type: l.set_type ?? "working", weight_kg: Number(l.weight_kg) }) as Log),
    };
  }, [me, weekStart]);

  const apply = useCallback((r: Awaited<ReturnType<typeof fetchAll>>) => {
    if (!r) return;
    if (r.setupNeeded) {
      setSetupNeeded(true);
      setLinks([]);
      return;
    }
    setLinks(r.links);
    setPeople(r.people);
    setLogs(r.logs);
  }, []);
  const load = async () => apply(await fetchAll());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const r = await fetchAll();
      if (!cancelled) apply(r);
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchAll, apply]);

  async function addFriend(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    const { data, error } = await createClient().rpc("send_friend_request", { code: code.trim() });
    if (error) setMsg({ tone: "bad", text: error.message });
    else {
      setMsg({ tone: "good", text: `Request sent to ${data}. They'll see it on their Friends tab.` });
      setCode("");
      void load();
    }
  }

  async function respond(link: Friendship, accept: boolean) {
    const supabase = createClient();
    if (accept) await supabase.from("friendships").update({ status: "accepted" }).eq("id", link.id);
    else await supabase.from("friendships").delete().eq("id", link.id);
    void load();
  }

  async function copyCode() {
    if (!profile?.friend_code) return;
    await navigator.clipboard.writeText(profile.friend_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const incoming = (links ?? []).filter((l) => l.status === "pending" && l.addressee === me);
  const outgoing = (links ?? []).filter((l) => l.status === "pending" && l.requester === me);
  const friendIds = (links ?? []).filter((l) => l.status === "accepted").map((l) => (l.requester === me ? l.addressee : l.requester));

  const board = useMemo(() => {
    const ids = me ? [me, ...friendIds] : friendIds;
    return ids
      .map((id) => {
        const mine = logs.filter((l) => l.user_id === id && counts(l));
        const thisWeek = mine.filter((l) => l.performed_on >= weekStart);
        const days = new Set(thisWeek.map((l) => l.performed_on)).size;
        const top = thisWeek.reduce<Log | null>((a, b) => (!a || e1rm(b.weight_kg, b.reps) > e1rm(a.weight_kg, a.reps) ? b : a), null);
        const lastDay = mine.map((l) => l.performed_on).sort().at(-1) ?? null;
        const person = people.get(id);
        return {
          id,
          name: id === me ? "You" : person?.display_name || "Friend",
          goal: person?.weekly_goal ?? 3,
          days,
          sets: thisWeek.length,
          top,
          lastDay,
        };
      })
      .sort((a, b) => b.days / b.goal - a.days / a.goal || b.sets - a.sets);
  }, [me, friendIds, logs, people, weekStart]);

  return (
    <div>
      <p className="text-[13px] font-medium text-muted">Week of {formatShort(weekStart)}</p>
      <h1 className="text-[26px] font-semibold tracking-tight">Friends</h1>

      {setupNeeded ? (
        <p className="mt-4 rounded-2xl bg-surface-2 p-4 text-sm">
          Friends need a database update. Run <code className="font-mono">supabase/002_features.sql</code> in the Supabase SQL Editor, then reload.
        </p>
      ) : null}

      {/* Your code + add */}
      <section className="mt-4 rounded-3xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[13px] text-muted">Your friend code</p>
            <p className="num font-mono text-2xl font-semibold tracking-[0.2em]">{profile?.friend_code ?? "······"}</p>
          </div>
          <button
            onClick={copyCode}
            disabled={!profile?.friend_code}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-surface-2 px-3.5 text-sm font-semibold disabled:opacity-50"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <form onSubmit={addFriend} className="mt-4 flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
            placeholder="Friend's code"
            aria-label="Friend's code"
            autoCapitalize="characters"
            className="num h-12 min-w-0 flex-1 rounded-xl border border-border bg-surface-2 px-3.5 font-mono text-base tracking-[0.2em] outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
          />
          <button className="flex h-12 items-center gap-1.5 rounded-xl bg-primary px-4 font-semibold text-primary-fg">
            <UserPlus size={18} /> Add
          </button>
        </form>
        {msg ? <p className={`mt-2 text-[13px] ${msg.tone === "good" ? "text-good" : "text-primary-strong"}`}>{msg.text}</p> : null}
      </section>

      {/* Requests */}
      {incoming.length ? (
        <section className="mt-4 space-y-2">
          <h2 className="text-[15px] font-semibold">Requests</h2>
          {incoming.map((l) => (
            <div key={l.id} className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3">
              <Avatar name={people.get(l.requester)?.display_name ?? "?"} />
              <p className="min-w-0 flex-1 truncate font-medium">{people.get(l.requester)?.display_name || "Someone"}</p>
              <button aria-label="Decline" onClick={() => respond(l, false)} className="grid size-10 place-items-center rounded-xl bg-surface-2 text-muted">
                <X size={18} />
              </button>
              <button onClick={() => respond(l, true)} className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-fg">
                Accept
              </button>
            </div>
          ))}
        </section>
      ) : null}

      {/* This week */}
      <section className="mt-6">
        <h2 className="text-[15px] font-semibold">This week</h2>
        <p className="text-[13px] text-muted">Ranked by progress toward each person&apos;s own weekly goal.</p>
        <div className="mt-3 space-y-2">
          {links === null ? (
            <RowsSkeleton />
          ) : friendIds.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border px-6 py-8 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                <Users size={22} />
              </span>
              <p className="mt-3 font-semibold">Train with friends</p>
              <p className="mt-1 text-sm text-muted">
                Send your code to a friend. Once you&apos;re connected you&apos;ll see each other&apos;s week here. Plans stay private.
              </p>
            </div>
          ) : (
            board.map((p, i) => {
              const ago = p.lastDay ? daysBetween(p.lastDay, today) : null;
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 rounded-2xl border bg-surface p-3 ${p.id === me ? "border-primary/40" : "border-border"}`}
                >
                  <span className="num w-5 text-center text-sm font-semibold text-muted">
                    {i === 0 && p.days > 0 ? <Crown size={16} className="mx-auto text-primary" aria-label="Leading" /> : i + 1}
                  </span>
                  <Avatar name={p.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{p.name}</p>
                    <p className="num truncate text-[12px] text-muted">
                      {p.top ? `${p.top.exercise_name} ${formatWeight(p.top.weight_kg, unit)} ${unit} × ${p.top.reps}` : "No sets yet this week"}
                      {ago !== null ? ` · ${ago === 0 ? "trained today" : ago === 1 ? "yesterday" : `${ago}d ago`}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="num font-semibold">
                      {p.days}/{p.goal}
                    </p>
                    <p className="num text-[11px] text-muted">{p.sets} sets</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
        {outgoing.length ? (
          <p className="mt-3 text-[13px] text-muted">
            Waiting on {outgoing.map((l) => people.get(l.addressee)?.display_name || "a friend").join(", ")} to accept.
          </p>
        ) : null}
      </section>
    </div>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft font-semibold text-primary">
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
