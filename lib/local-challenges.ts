/**
 * Demo persistence: challenges as JSON in `localStorage` (see `LOCAL_CHALLENGES_STORAGE_KEY`).
 * Replace with on-chain / API storage when integrating the blockchain flow.
 */

import {
  computeChallengeSchedule,
  formatChallengeEndDate,
  formatChallengeStartDate,
} from "@/lib/challenge-schedule";

export const LOCAL_CHALLENGES_STORAGE_KEY = "health_app_challenges_v1";

export type LocalChallenge = {
  id: string;
  name: string;
  description: string;
  stakeAmount: string;
  stakeToken: "USDC" | "SOL";
  durationDays: number;
  /** ISO 8601 — challenge becomes “live” at this instant; join only before. */
  startsAt: string;
  /** ISO 8601 — challenge ends (inclusive end-of-day when set from form). */
  endsAt?: string;
  participants: string[];
  createdAt: string;
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function parseChallenge(v: unknown): LocalChallenge | null {
  if (!isRecord(v)) return null;
  const id = v.id;
  const name = v.name;
  const description = v.description;
  const stakeAmount = v.stakeAmount;
  const stakeToken = v.stakeToken;
  const durationDays = v.durationDays;
  const participants = v.participants;
  const createdAt = v.createdAt;
  const startsAtRaw = v.startsAt;
  const endsAtRaw = v.endsAt;
  if (typeof id !== "string" || !id) return null;
  if (typeof name !== "string") return null;
  if (typeof description !== "string") return null;
  if (typeof stakeAmount !== "string") return null;
  if (stakeToken !== "USDC" && stakeToken !== "SOL") return null;
  if (typeof durationDays !== "number" || !Number.isFinite(durationDays) || durationDays < 1)
    return null;
  if (!Array.isArray(participants) || !participants.every((p) => typeof p === "string"))
    return null;
  if (typeof createdAt !== "string") return null;
  const startsAt =
    typeof startsAtRaw === "string" && startsAtRaw.length > 0 ? startsAtRaw : createdAt;
  const endsAt =
    typeof endsAtRaw === "string" && endsAtRaw.length > 0 ? endsAtRaw : undefined;
  return {
    id,
    name,
    description,
    stakeAmount,
    stakeToken,
    durationDays,
    startsAt,
    endsAt,
    participants,
    createdAt,
  };
}

export function listLocalChallenges(): LocalChallenge[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_CHALLENGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map(parseChallenge).filter((c): c is LocalChallenge => c !== null);
  } catch {
    return [];
  }
}

export function saveLocalChallenges(challenges: LocalChallenge[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_CHALLENGES_STORAGE_KEY, JSON.stringify(challenges));
  } catch {
    throw new Error(
      "Could not save (storage full or blocked). Free space or allow storage for this site.",
    );
  }
}

function newChallengeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function addLocalChallenge(input: Omit<LocalChallenge, "id" | "createdAt">): LocalChallenge {
  const createdAt = new Date().toISOString();
  const row: LocalChallenge = {
    ...input,
    id: newChallengeId(),
    createdAt,
  };
  const next = [row, ...listLocalChallenges()];
  saveLocalChallenges(next);
  return row;
}

export type ChallengeCardModel = {
  id: string;
  title: string;
  progress: number;
  participants: number;
  /** Total pool to win (demo: per-player stake × (creator + participant nicknames)). */
  prizeLabel: string;
  startsAt: string;
  startDateLabel: string;
  endsAt: string;
  endDateLabel: string;
  durationDays: number;
  hasStarted: boolean;
  hasEnded: boolean;
  registrationOpen: boolean;
  daysUntilStart: number;
  /** Days until challenge end (0 if not started or after end). */
  daysLeftUntilEnd: number;
};

/**
 * Demo pool: each backer (creator + listed participants) stakes the same amount.
 */
export function formatPrizePool(
  stakeAmount: string,
  stakeToken: "USDC" | "SOL",
  participantNicknamesCount: number,
): string {
  const normalized = stakeAmount.trim().replace(/\s/g, "").replace(",", ".");
  const per = Number.parseFloat(normalized);
  if (!Number.isFinite(per) || per < 0) return `— ${stakeToken}`;
  const backers = 1 + participantNicknamesCount;
  const total = per * backers;
  const digits = stakeToken === "USDC" ? 2 : 4;
  const rounded = total.toFixed(digits);
  return `${rounded} ${stakeToken}`;
}

export function localChallengeToCard(
  c: LocalChallenge,
  nowMs: number = Date.now(),
): ChallengeCardModel {
  const participantCount = c.participants.length;
  const endsAtResolved =
    c.endsAt ??
    new Date(new Date(c.startsAt).getTime() + c.durationDays * 86_400_000).toISOString();
  const sched = computeChallengeSchedule(c.startsAt, c.durationDays, nowMs, endsAtResolved);
  return {
    id: c.id,
    title: c.name,
    progress: 0,
    participants: participantCount,
    prizeLabel: formatPrizePool(c.stakeAmount, c.stakeToken, participantCount),
    startsAt: c.startsAt,
    startDateLabel: formatChallengeStartDate(c.startsAt),
    endsAt: endsAtResolved,
    endDateLabel: formatChallengeEndDate(endsAtResolved),
    durationDays: c.durationDays,
    hasStarted: sched.hasStarted,
    hasEnded: sched.hasEnded,
    registrationOpen: sched.registrationOpen,
    daysUntilStart: sched.daysUntilStart,
    daysLeftUntilEnd: sched.daysLeft,
  };
}
