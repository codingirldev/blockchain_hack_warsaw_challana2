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
import {
  formatPrizePool,
  listLocalChallenges,
  type LocalChallenge,
} from "@/lib/local-challenges";

export type EscrowStatus =
  | "awaiting_deposit"
  | "in_escrow"
  | "partially_funded"
  | "released"
  | "cancelled";

export type TxRow = {
  id: string;
  kind: "deposit" | "payout";
  label: string;
  amount: string;
  token: "SOL" | "USDC";
  time: string;
  txSig: string;
  status: "confirmed" | "pending";
};

export type ChallengePaymentData = {
  name: string;
  description: string;
  participants: string[];
  /** Per-player stake (display string, no token suffix). */
  amount: string;
  token: "SOL" | "USDC";
  escrowStatus: EscrowStatus;
  funded: string;
  /** Escrow funding target (pool total, display string). */
  target: string;
  transactions: TxRow[];
  startDateLabel: string;
  endDateLabel: string;
  prizePoolLabel: string;
};

function formatStakeAmount(raw: string, token: "SOL" | "USDC"): string {
  const n = Number.parseFloat(raw.trim().replace(",", "."));
  if (!Number.isFinite(n)) return raw.trim();
  return token === "USDC" ? n.toFixed(2) : n.toFixed(4);
}

function poolTotalNumber(
  stakeAmount: string,
  token: "SOL" | "USDC",
  participantNickCount: number,
): number {
  const normalized = stakeAmount.trim().replace(/\s/g, "").replace(",", ".");
  const per = Number.parseFloat(normalized);
  if (!Number.isFinite(per) || per < 0) return 0;
  return per * (1 + participantNickCount);
}

function formatPoolNumber(n: number, token: "SOL" | "USDC"): string {
  if (!Number.isFinite(n)) return "0";
  return token === "USDC" ? n.toFixed(2) : n.toFixed(4);
}

function hashEscrowVariant(id: string): number {
  return id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
}

function escrowFromSchedule(
  id: string,
  hasStarted: boolean,
  hasEnded: boolean,
  registrationOpen: boolean,
): EscrowStatus {
  if (hasEnded) return "released";
  if (!hasStarted || registrationOpen) return "awaiting_deposit";
  const h = hashEscrowVariant(id);
  return h % 2 === 0 ? "partially_funded" : "in_escrow";
}

function fundedAndTarget(
  escrowStatus: EscrowStatus,
  targetNum: number,
  token: "SOL" | "USDC",
): { funded: string; target: string } {
  const target = formatPoolNumber(targetNum, token);
  if (escrowStatus === "awaiting_deposit") {
    return { funded: formatPoolNumber(0, token), target };
  }
  if (escrowStatus === "partially_funded") {
    return {
      funded: formatPoolNumber(targetNum * 0.55, token),
      target,
    };
  }
  if (escrowStatus === "in_escrow") {
    return {
      funded: formatPoolNumber(targetNum * 0.88, token),
      target,
    };
  }
  if (escrowStatus === "released") {
    return { funded: target, target };
  }
  return { funded: formatPoolNumber(0, token), target };
}

function buildTransactions(
  id: string,
  token: "SOL" | "USDC",
  targetNum: number,
  escrowStatus: EscrowStatus,
  stakePerPlayer: string,
): TxRow[] {
  const t1 =
    token === "USDC"
      ? formatPoolNumber(targetNum * 0.35, token)
      : formatPoolNumber(targetNum * 0.4, token);
  const t2 =
    token === "USDC"
      ? formatPoolNumber(targetNum * 0.2, token)
      : formatPoolNumber(targetNum * 0.25, token);
  const rows: TxRow[] = [];

  if (escrowStatus === "awaiting_deposit") {
    rows.push({
      id: "1",
      kind: "deposit",
      label: "Your deposit (pending)",
      amount: stakePerPlayer,
      token,
      time: "—",
      txSig: "—",
      status: "pending",
    });
  } else {
    rows.push({
      id: "1",
      kind: "deposit",
      label: "Deposit (escrow)",
      amount: t1,
      token,
      time: "Mar 18, 2026 · 14:22",
      txSig: `${id.slice(0, 6)}…9f2a`,
      status: "confirmed",
    });
    if (
      escrowStatus === "partially_funded" ||
      escrowStatus === "in_escrow" ||
      escrowStatus === "released"
    ) {
      rows.push({
        id: "2",
        kind: "deposit",
        label: "Deposit (escrow)",
        amount: t2,
        token,
        time: "Mar 19, 2026 · 09:05",
        txSig: `${id.slice(0, 4)}…3c81`,
        status: "confirmed",
      });
    }
  }

  rows.push({
    id: "payout",
    kind: "payout",
    label: "Payout (preview)",
    amount: token === "USDC" ? "0.00" : "0",
    token,
    time: "—",
    txSig: "—",
    status: "pending",
  });
  return rows;
}

function participantChipsForLocal(c: LocalChallenge): string[] {
  const base = [...c.participants];
  if (!base.some((n) => n.toLowerCase() === "you")) base.push("you");
  return base;
}

const DEMO_NICK_POOL = [
  "nova_x",
  "kai_sol",
  "mira_wins",
  "alex_runner",
  "sam_fits",
  "jordan_k",
];

function participantChipsForDemo(count: number): string[] {
  const shown = Math.min(6, Math.max(0, count));
  const out = DEMO_NICK_POOL.slice(0, shown);
  if (count > shown) out.push(`+${count - shown} more`);
  out.push("you");
  return out;
}

function paymentDataFromLocal(c: LocalChallenge, now: number): ChallengePaymentData {
  const endsAtResolved =
    c.endsAt ??
    new Date(new Date(c.startsAt).getTime() + c.durationDays * 86_400_000).toISOString();
  const sched = computeChallengeSchedule(c.startsAt, c.durationDays, now, endsAtResolved);
  const token = c.stakeToken;
  const amount = formatStakeAmount(c.stakeAmount, token);
  const targetNum = poolTotalNumber(c.stakeAmount, token, c.participants.length);
  const prizePoolLabel = formatPrizePool(c.stakeAmount, token, c.participants.length);
  const escrowStatus = escrowFromSchedule(
    c.id,
    sched.hasStarted,
    sched.hasEnded,
    sched.registrationOpen,
  );
  const { funded, target } = fundedAndTarget(escrowStatus, targetNum, token);

  const startDateLabel = formatChallengeStartDate(c.startsAt);
  const endDateLabel = formatChallengeEndDate(endsAtResolved);

  return {
    name: c.name,
    description: c.description.trim() || "No description provided.",
    participants: participantChipsForLocal(c),
    amount,
    token,
    escrowStatus,
    funded,
    target,
    transactions: buildTransactions(c.id, token, targetNum, escrowStatus, amount),
    startDateLabel,
    endDateLabel,
    prizePoolLabel,
  };
}

function paymentDataFromDemoSeed(seed: DemoChallengeSeed, now: number): ChallengePaymentData {
  const { startsAt, endsAt, sched } = demoSeedToChallengeTimes(seed, now);
  const token = seed.stakeToken;
  const amount = formatStakeAmount(seed.stakeAmount, token);
  const targetNum = poolTotalNumber(seed.stakeAmount, token, seed.participants);
  const prizePoolLabel = formatPrizePool(seed.stakeAmount, token, seed.participants);
  const escrowStatus = escrowFromSchedule(
    seed.id,
    sched.hasStarted,
    sched.hasEnded,
    sched.registrationOpen,
  );
  const { funded, target } = fundedAndTarget(escrowStatus, targetNum, token);

  const startDateLabel = formatChallengeStartDate(startsAt);
  const endDateLabel = formatChallengeEndDate(endsAt);

  return {
    name: seed.title,
    description: seed.description,
    participants: participantChipsForDemo(seed.participants),
    amount,
    token,
    escrowStatus,
    funded,
    target,
    transactions: buildTransactions(seed.id, token, targetNum, escrowStatus, amount),
    startDateLabel,
    endDateLabel,
    prizePoolLabel,
  };
}

function fallbackPaymentData(id: string): ChallengePaymentData {
  const seed = hashEscrowVariant(id);
  const tokens: ("SOL" | "USDC")[] = ["USDC", "SOL"];
  const token = tokens[seed % 2];
  const targetNum = token === "USDC" ? 125 : 2.5;
  const escrowStatus: EscrowStatus =
    seed % 3 === 0 ? "awaiting_deposit" : seed % 3 === 1 ? "partially_funded" : "in_escrow";
  const { funded, target } = fundedAndTarget(escrowStatus, targetNum, token);
  const stake = token === "USDC" ? "25.00" : "0.5";

  return {
    name: `Challenge ${id.slice(0, 8)}${id.length > 8 ? "…" : ""}`,
    description:
      "This challenge is not in the local catalog. Showing placeholder escrow details until the challenge is registered on-chain or in the app.",
    participants: ["nova_x", "kai_sol", "you"],
    amount: stake,
    token,
    escrowStatus,
    funded,
    target,
    transactions: buildTransactions(id, token, targetNum, escrowStatus, stake),
    startDateLabel: "—",
    endDateLabel: "—",
    prizePoolLabel: `${target} ${token}`,
  };
}

/**
 * Resolve challenge fields for the payment / escrow UI (local JSON, demo seeds, or fallback).
 */
export function resolveChallengePaymentData(id: string, nowMs: number = Date.now()): ChallengePaymentData {
  const local = listLocalChallenges().find((c) => c.id === id);
  if (local) return paymentDataFromLocal(local, nowMs);

  const demo = getDemoChallengeSeeds(nowMs).find((s) => s.id === id);
  if (demo) return paymentDataFromDemoSeed(demo, nowMs);

  return fallbackPaymentData(id);
}
