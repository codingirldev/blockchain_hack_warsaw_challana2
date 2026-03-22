"use client";

import { useEffect, useState } from "react";

const WORD = "Challenge";
/** Readable hold before the next fade (~1.5–2s cadence) */
const VISIBLE_MS = 1700;
const TRANSITION_MS = 450;
/** Brief fully-hidden beat between fade-out and fade-in */
const BLANK_MS = 100;

export function AnimatedChallengeWord({ className }: { className?: string }) {
  const [opaque, setOpaque] = useState(true);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let cancelled = false;
    const timeouts: number[] = [];

    const pulse = () => {
      if (cancelled) return;
      setOpaque(false);
      const tIn = window.setTimeout(() => {
        if (cancelled) return;
        setOpaque(true);
        const tNext = window.setTimeout(pulse, VISIBLE_MS);
        timeouts.push(tNext);
      }, TRANSITION_MS + BLANK_MS);
      timeouts.push(tIn);
    };

    const tStart = window.setTimeout(pulse, VISIBLE_MS);
    timeouts.push(tStart);

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <span
      className={[
        "inline-block font-display font-extrabold tracking-tight text-white",
        "transition-[opacity,transform] ease-in-out",
        className ?? "",
      ].join(" ")}
      style={{
        transitionDuration: `${TRANSITION_MS}ms`,
        opacity: opaque ? 1 : 0,
        transform: opaque ? "translateY(0)" : "translateY(0.12em)",
      }}
    >
      {WORD}
    </span>
  );
}
