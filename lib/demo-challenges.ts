import {
  computeChallengeSchedule,
  formatChallengeEndDate,
  formatChallengeStartDate,
} from "@/lib/challenge-schedule";
import { formatPrizePool, type ChallengeCardModel } from "@/lib/local-challenges";

const MS_PER_DAY = 86_400_000;

export type DemoChallengeSeed = {
  id: string;
  title: string;
  description: string;
  /** Progress 0–100 while challenge is live (ignored before start / after end). */
  targetProgress: number;
  participants: number;
  stakeAmount: string;
  stakeToken: "USDC" | "SOL";
  durationDays: number;
  /** Days from `now` until start (negative = already started). */
  startOffsetDays: number;
};

function startsAtFromOffset(now: number, offsetDays: number): string {
  return new Date(now + offsetDays * MS_PER_DAY).toISOString();
}

/**
 * Demo challenges with start times relative to `now` (call from the client after mount
 * to avoid SSR/client clock skew on labels).
 */
export function getDemoChallengeSeeds(now: number): DemoChallengeSeed[] {
  return [
    {
      id: "1",
      title: "30-day fitness streak",
      description:
        "Daily workout proof via app check-in. Winner takes the pool; ties split 50/50. Stakes lock until the challenge end date.",
      targetProgress: 72,
      participants: 12,
      stakeAmount: "25",
      stakeToken: "USDC",
      durationDays: 30,
      startOffsetDays: -10,
    },
    {
      id: "2",
      title: "SOL stack sprint",
      description:
        "Grow your SOL stack with weekly proof-of-balance screenshots. Top performer wins the pooled stakes.",
      targetProgress: 38,
      participants: 6,
      stakeAmount: "0.35",
      stakeToken: "SOL",
      durationDays: 21,
      startOffsetDays: 5,
    },
    {
      id: "3",
      title: "Morning meditation",
      description:
        "21-day meditation streak with photo or app proof each morning. Mindful competition, transparent payouts.",
      targetProgress: 91,
      participants: 24,
      stakeAmount: "10",
      stakeToken: "USDC",
      durationDays: 21,
      startOffsetDays: -1,
    },
  ];
}

export function demoSeedToChallengeTimes(seed: DemoChallengeSeed, now: number) {
  const startsAt = startsAtFromOffset(now, seed.startOffsetDays);
  const endsAt = new Date(
    new Date(startsAt).getTime() + seed.durationDays * MS_PER_DAY,
  ).toISOString();
  const sched = computeChallengeSchedule(startsAt, seed.durationDays, now, endsAt);
  return { startsAt, endsAt, sched };
}

export function demoSeedToActiveCard(seed: DemoChallengeSeed, now: number): ChallengeCardModel {
  const { startsAt, endsAt, sched } = demoSeedToChallengeTimes(seed, now);
  let progress = 0;
  if (sched.hasEnded) progress = 100;
  else if (sched.hasStarted) progress = seed.targetProgress;

  return {
    id: seed.id,
    title: seed.title,
    progress,
    participants: seed.participants,
    prizeLabel: formatPrizePool(seed.stakeAmount, seed.stakeToken, seed.participants),
    startsAt,
    startDateLabel: formatChallengeStartDate(startsAt),
    endsAt,
    endDateLabel: formatChallengeEndDate(endsAt),
    durationDays: seed.durationDays,
    hasStarted: sched.hasStarted,
    hasEnded: sched.hasEnded,
    registrationOpen: sched.registrationOpen,
    daysUntilStart: sched.daysUntilStart,
    daysLeftUntilEnd: sched.daysLeft,
  };
}
