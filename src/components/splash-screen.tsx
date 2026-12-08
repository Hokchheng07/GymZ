"use client";

import { useEffect, useState } from "react";
import { LiftLoader } from "./lift-loader";
import { LogoMark, Wordmark } from "./logo";

const LINES = ["Loading the plates…", "Chalking up…", "Finding last week's numbers…"];
const MIN_MS = 1100;

/**
 * Shown when the app opens, until the profile is loaded (and for at least about a second,
 * so it reads as a moment rather than a flicker). Then it fades away.
 */
export function SplashScreen({ ready }: { ready: boolean }) {
  const [minDone, setMinDone] = useState(false);
  const [gone, setGone] = useState(false);
  const [line, setLine] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setMinDone(true), MIN_MS);
    const cycle = setInterval(() => setLine((l) => (l + 1) % LINES.length), 1400);
    return () => {
      clearTimeout(t);
      clearInterval(cycle);
    };
  }, []);

  const leaving = ready && minDone;
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setGone(true), 340);
    return () => clearTimeout(t);
  }, [leaving]);

  if (gone) return null;
  return (
    <div
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center bg-bg ${leaving ? "splash-out" : ""}`}
      aria-busy={!leaving}
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5">
        <LogoMark size={40} />
        <Wordmark className="text-2xl" />
      </div>
      <div className="mt-8">
        <LiftLoader size={120} label="Loading GymZ" />
      </div>
      <p key={line} className="fade-in mt-3 text-sm font-medium text-muted">
        {LINES[line]}
      </p>
    </div>
  );
}
