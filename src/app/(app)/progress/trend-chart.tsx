"use client";

import { useEffect, useRef, useState } from "react";
import { formatShort } from "@/lib/dates";

export type Point = { date: string; value: number; label: string };

const H = 168;
const PAD = { top: 14, right: 12, bottom: 24, left: 36 };

/** Single-series line chart with a tap/hover crosshair. Colour comes from the theme. */
export function TrendChart({ points, unit }: { points: Point[]; unit: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (points.length === 0) return null;

  const values = points.map((p) => p.value);
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (hi - lo < 1) {
    lo -= 2;
    hi += 2;
  }
  const span = hi - lo;
  lo = Math.max(0, lo - span * 0.15);
  hi = hi + span * 0.15;

  const innerW = width - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - ((v - lo) / (hi - lo)) * innerH;
  const ticks = [lo, (lo + hi) / 2, hi];
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join("");

  function pick(clientX: number) {
    const rect = wrap.current!.getBoundingClientRect();
    const px = clientX - rect.left;
    let best = 0;
    for (let i = 1; i < points.length; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    setActive(best);
  }

  const a = active !== null ? points[active] : null;
  const tipLeft = active !== null ? Math.min(Math.max(x(active), 70), width - 70) : 0;

  return (
    <div ref={wrap} className="relative select-none" style={{ height: H, touchAction: "pan-y" }}>
      <svg
        width={width}
        height={H}
        role="img"
        aria-label={`Estimated 1-rep max over ${points.length} sessions`}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => setActive(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
            <text x={PAD.left - 6} y={y(t)} dy="0.32em" textAnchor="end" className="num" fontSize={10} fill="var(--muted)">
              {Math.round(t)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={H - 6} fontSize={10} fill="var(--muted)">{formatShort(points[0].date)}</text>
        {points.length > 1 ? (
          <text x={width - PAD.right} y={H - 6} textAnchor="end" fontSize={10} fill="var(--muted)">
            {formatShort(points[points.length - 1].date)}
          </text>
        ) : null}

        <path d={path} fill="none" stroke="var(--primary)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {active !== null ? (
          <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + innerH} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
        ) : null}
        {points.map((p, i) => (
          <circle
            key={p.date}
            cx={x(i)}
            cy={y(p.value)}
            r={i === active ? 5.5 : 4}
            fill="var(--primary)"
            stroke="var(--surface)"
            strokeWidth={2}
          />
        ))}
      </svg>
      {a ? (
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-center shadow-lg"
          style={{ left: tipLeft }}
        >
          <p className="text-[11px] text-muted">{formatShort(a.date)}</p>
          <p className="num text-sm font-semibold">
            {Math.round(a.value)} {unit} <span className="font-normal text-muted">e1RM</span>
          </p>
          <p className="num text-[11px] text-muted">{a.label}</p>
        </div>
      ) : null}
    </div>
  );
}
