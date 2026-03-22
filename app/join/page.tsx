"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  computeChallengeSchedule,
  formatChallengeEndDate,
  formatChallengeStartDate,
} from "@/lib/challenge-schedule";
import {
  demoSeedToChallengeTimes,
  getDemoChallengeSeeds,
  type DemoChallengeSeed,
} from "@/lib/demo-challenges";
import { formatPrizePool, listLocalChallenges, type LocalChallenge } from "@/lib/local-challenges";

type JoinRow = {
  id: string;
  title: string;
  description: string;
  participants: number;
  prizeLabel: string;
  startsAt: string;
  startDateLabel: string;
  endDateLabel: string;
  registrationOpen: boolean;
  hasStarted: boolean;
  hasEnded: boolean;
  daysUntilStart: number;
  daysLeftUntilEnd: number;
};

function localToJoinRow(c: LocalChallenge, now: number): JoinRow {
  const n = c.participants.length;
  const endsAtResolved =
    c.endsAt ??
    new Date(new Date(c.startsAt).getTime() + c.durationDays * 86_400_000).toISOString();
  const sched = computeChallengeSchedule(c.startsAt, c.durationDays, now, endsAtResolved);
  return {
    id: c.id,
    title: c.name,
    description: c.description.trim() || "Challenge from the community.",
    participants: n,
    prizeLabel: formatPrizePool(c.stakeAmount, c.stakeToken, n),
    startsAt: c.startsAt,
    startDateLabel: formatChallengeStartDate(c.startsAt),
    endDateLabel: formatChallengeEndDate(endsAtResolved),
    registrationOpen: sched.registrationOpen,
    hasStarted: sched.hasStarted,
    hasEnded: sched.hasEnded,
    daysUntilStart: sched.daysUntilStart,
    daysLeftUntilEnd: sched.daysLeft,
  };
}

function seedToJoinRow(seed: DemoChallengeSeed, now: number): JoinRow {
  const { startsAt, endsAt, sched } = demoSeedToChallengeTimes(seed, now);
  return {
    id: seed.id,
    title: seed.title,
    description: seed.description,
    participants: seed.participants,
    prizeLabel: formatPrizePool(seed.stakeAmount, seed.stakeToken, seed.participants),
    startsAt,
    startDateLabel: formatChallengeStartDate(startsAt),
    endDateLabel: formatChallengeEndDate(endsAt),
    registrationOpen: sched.registrationOpen,
    hasStarted: sched.hasStarted,
    hasEnded: sched.hasEnded,
    daysUntilStart: sched.daysUntilStart,
    daysLeftUntilEnd: sched.daysLeft,
  };
}

function statusBadge(c: JoinRow) {
  if (c.hasEnded) {
    return (
      <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-white/50">
        Ended
      </span>
    );
  }
  if (!c.hasStarted) {
    return (
      <span className="shrink-0 rounded-full border border-lemon/25 bg-lemon/10 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-lemon">
        Starts in {c.daysUntilStart}d
      </span>
    );
  }
  return (
    <span className="shrink-0 rounded-full border border-lemon/25 bg-lemon/10 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-lemon">
      {c.daysLeftUntilEnd}d left
    </span>
  );
}

export default function JoinChallengesPage() {
  const [now, setNow] = useState<number | null>(null);
  const [savedRows, setSavedRows] = useState<JoinRow[]>([]);

  useEffect(() => {
    const t = Date.now();
    setNow(t);
    setSavedRows(listLocalChallenges().map((c) => localToJoinRow(c, t)));
  }, []);

  const demoRows = useMemo(() => {
    if (now === null) return [];
    return getDemoChallengeSeeds(now).map((s) => seedToJoinRow(s, now));
  }, [now]);

  const rows = useMemo(() => [...savedRows, ...demoRows], [savedRows, demoRows]);

  return (
    <div className="relative min-h-screen bg-black">
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
        <div className="absolute -left-1/4 top-0 h-[40vh] w-[70vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.06),transparent_65%)]" />
      </div>

      <main className="relative z-10 mx-auto w-full max-w-2xl px-4 pb-16 pt-8 sm:max-w-3xl sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lemon/80">
          Open challenges
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Join a challenge
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/55 sm:text-base">
          Pick a challenge, stake with the group, and compete for the pool. You’ll confirm
          funding on the next step—no proof upload required to join. After you’re in, add
          daily proofs from your Dashboard. Join is only open before the start date.
        </p>

        <ul className="mt-8 flex flex-col gap-4">
          {now === null ? (
            <li className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-8 text-center text-sm text-white/45">
              Loading challenges…
            </li>
          ) : (
            rows.map((c) => (
              <li key={c.id}>
                <article className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-5 shadow-[0_8px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                          {c.title}
                        </h2>
                        {statusBadge(c)}
                      </div>
                      <p className="mt-2 text-sm text-white/55">
                        <span className="text-white/40">Starts </span>
                        <span className="font-medium text-white/80">{c.startDateLabel}</span>
                        <span className="text-white/35"> · </span>
                        <span className="text-white/40">Ends </span>
                        <span className="font-medium text-white/80">{c.endDateLabel}</span>
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-white/55">{c.description}</p>
                      <p className="mt-3 text-xs text-white/45">
                        {c.participants} participants
                      </p>
                      <p className="mt-1 text-sm text-white/70">
                        <span className="text-white/45">Prize pool </span>
                        <span className="font-mono font-semibold text-lemon">{c.prizeLabel}</span>
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-stretch gap-2 sm:self-center">
                      {c.registrationOpen && !c.hasEnded ? (
                        <Link
                          href={`/challenge/${encodeURIComponent(c.id)}/payment`}
                          className="inline-flex h-12 items-center justify-center rounded-xl bg-lemon px-6 text-sm font-bold text-black shadow-[0_0_0_1px_rgba(255,215,0,0.25),0_8px_28px_rgba(255,215,0,0.18)] transition-all hover:bg-[#ffe44d] hover:shadow-[0_10px_32px_rgba(255,215,0,0.28)] active:scale-[0.99] sm:min-w-[120px]"
                        >
                          Join
                        </Link>
                      ) : (
                        <span className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold text-white/40 sm:min-w-[120px]">
                          {c.hasEnded ? "Ended" : "Registration closed"}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            ))
          )}
        </ul>
      </main>
    </div>
  );
}
