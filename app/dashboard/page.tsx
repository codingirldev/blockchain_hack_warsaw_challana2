"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChallengeProofPanel } from "@/components/challenge-proof-panel";
import { useWallet } from "@/contexts/wallet-context";
import { shouldShowProofSubmissions } from "@/lib/challenge-proof-eligibility";
import { truncateAddress } from "@/lib/format-address";
import { demoSeedToActiveCard, getDemoChallengeSeeds } from "@/lib/demo-challenges";
import {
  listLocalChallenges,
  localChallengeToCard,
  type ChallengeCardModel,
} from "@/lib/local-challenges";
import {
  hasWithdrawn,
  markWithdrawn,
} from "@/lib/withdrawn-payouts";

/** Sample ended win shown to everyone in Won challenges (demo). */
const EXAMPLE_WON_10K_STEPS: ChallengeCardModel = {
  id: "example-won-10k-steps",
  title: "10 000 Steps Challenge",
  progress: 100,
  participants: 2,
  prizeLabel: "1.0000 SOL",
  startsAt: "2026-03-08T12:00:00.000Z",
  startDateLabel: "Sun, Mar 8, 2026",
  endsAt: "2026-03-22T23:59:59.999Z",
  endDateLabel: "Sun, Mar 22, 2026",
  durationDays: 14,
  hasStarted: true,
  hasEnded: true,
  registrationOpen: false,
  daysUntilStart: 0,
  daysLeftUntilEnd: 0,
};

const leaderboard = [
  { rank: 1, name: "nova_x", wins: 18, streak: 12 },
  { rank: 2, name: "kai_sol", wins: 15, streak: 9 },
  { rank: 3, name: "mira_wins", wins: 14, streak: 11 },
  { rank: 4, name: "dev_streak", wins: 11, streak: 7 },
  { rank: 5, name: "zen_chain", wins: 9, streak: 14 },
];

function AnimatedProgress({ value }: { value: number }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setWidth(value));
    return () => cancelAnimationFrame(id);
  }, [value]);

  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08] ring-1 ring-white/[0.06]">
      <div
        className="h-full rounded-full bg-gradient-to-r from-lemon via-[#ffe44d] to-lemon bg-[length:200%_100%] bg-left transition-[width] duration-[1100ms] ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

function FrostCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.08] bg-white/[0.04] p-5 shadow-[0_8px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition-all duration-300 hover:border-lemon/20 hover:shadow-[0_12px_48px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,215,0,0.06)] sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export default function DashboardPage() {
  const { mounted, session, isConnected } = useWallet();
  const [savedChallenges, setSavedChallenges] = useState<ChallengeCardModel[]>([]);
  const [demoCards, setDemoCards] = useState<ChallengeCardModel[]>([]);
  const [scheduleReady, setScheduleReady] = useState(false);
  const [payoutFlashId, setPayoutFlashId] = useState<string | null>(null);

  useEffect(() => {
    const t = Date.now();
    setSavedChallenges(listLocalChallenges().map((c) => localChallengeToCard(c, t)));
    setDemoCards(getDemoChallengeSeeds(t).map((s) => demoSeedToActiveCard(s, t)));
    setScheduleReady(true);
  }, []);

  useEffect(() => {
    if (!payoutFlashId) return;
    const id = window.setTimeout(() => setPayoutFlashId(null), 6000);
    return () => window.clearTimeout(id);
  }, [payoutFlashId]);

  const activeChallenges = useMemo(
    () => [...savedChallenges, ...demoCards],
    [savedChallenges, demoCards],
  );

  const myCurrentChallenges = useMemo(() => {
    const w = session?.address ?? null;
    return activeChallenges.filter(
      (c) => !c.hasEnded && shouldShowProofSubmissions(c.id, w),
    );
  }, [activeChallenges, session?.address]);

  const myWonChallenges = useMemo(() => {
    const w = session?.address ?? null;
    const real = activeChallenges.filter(
      (c) => c.hasEnded && shouldShowProofSubmissions(c.id, w),
    );
    const ids = new Set(real.map((c) => c.id));
    if (ids.has(EXAMPLE_WON_10K_STEPS.id)) return real;
    return [EXAMPLE_WON_10K_STEPS, ...real];
  }, [activeChallenges, session?.address]);

  const handleWithdraw = (challengeId: string) => {
    if (!session?.address) return;
    markWithdrawn(session.address, challengeId);
    setPayoutFlashId(challengeId);
  };

  return (
    <div className="relative min-h-screen bg-black">
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
        <div className="absolute -left-1/4 top-0 h-[45vh] w-[80vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.07),transparent_65%)]" />
        <div className="absolute -right-1/4 bottom-0 h-[35vh] w-[70vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.04),transparent_60%)]" />
      </div>

      <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:max-w-4xl sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lemon/80">
            Overview
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            Dashboard
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/55 sm:text-base">
            Track challenges, climb the leaderboard, and manage your balances.
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <Link
            href="/join"
            className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-xl border-2 border-lemon/40 bg-transparent px-5 text-sm font-bold text-lemon shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all hover:border-lemon hover:bg-lemon/10 hover:shadow-[0_0_28px_rgba(255,215,0,0.2)] active:scale-[0.99] sm:min-w-[160px] sm:flex-none"
          >
            Join challenge
          </Link>
          <Link
            href="/create"
            className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-xl bg-lemon px-5 text-sm font-bold text-black shadow-[0_0_0_1px_rgba(255,215,0,0.25),0_8px_28px_rgba(255,215,0,0.2)] transition-all hover:bg-[#ffe44d] hover:shadow-[0_10px_36px_rgba(255,215,0,0.3)] active:scale-[0.99] sm:min-w-[160px] sm:flex-none"
          >
            Create challenge
          </Link>
        </div>

        <section className="mb-10" aria-labelledby="wallet-heading">
          <h2
            id="wallet-heading"
            className="font-display text-xl font-bold text-white sm:text-2xl"
          >
            Wallet balance
          </h2>
          <FrostCard className="mt-4">
            {!mounted ? (
              <div className="h-24 animate-pulse rounded-xl bg-white/[0.06]" />
            ) : !isConnected || !session ? (
              <p className="text-sm text-white/55">
                Connect your wallet in the header to see balances and fund
                challenges.
              </p>
            ) : (
              <div className="space-y-4">
                <p className="font-mono text-xs text-white/45">
                  {truncateAddress(session.address, 6, 6)}
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-black/30 p-4 transition-colors hover:border-lemon/25">
                    <p className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                      SOL
                    </p>
                    <p className="font-display mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                      12.4582
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/30 p-4 transition-colors hover:border-lemon/25">
                    <p className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                      USDC
                    </p>
                    <p className="font-display mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                      248.50
                    </p>
                  </div>
                </div>
              </div>
            )}
          </FrostCard>
        </section>

        <section className="mb-10" aria-labelledby="my-challenges-heading">
          <h2
            id="my-challenges-heading"
            className="font-display text-xl font-bold text-white sm:text-2xl"
          >
            My challenges
          </h2>
          <p className="mt-1 text-sm text-white/45">
            Challenges you created or joined that are still open (not ended yet).
          </p>
          <ul className="mt-4 flex flex-col gap-4">
            {!scheduleReady ? (
              <li>
                <FrostCard className="p-0">
                  <div className="h-40 animate-pulse rounded-2xl bg-white/[0.06] sm:h-44" />
                </FrostCard>
              </li>
            ) : myCurrentChallenges.length === 0 ? (
              <li>
                <FrostCard>
                  <p className="text-sm text-white/55">
                    No active challenges here yet. Create your own or join one—then
                    it will show up in this list.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      href="/join"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-lemon/40 px-4 text-sm font-bold text-lemon transition-colors hover:border-lemon hover:bg-lemon/10"
                    >
                      Join a challenge
                    </Link>
                    <Link
                      href="/create"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-lemon px-4 text-sm font-bold text-black transition-colors hover:bg-[#ffe44d]"
                    >
                      Create challenge
                    </Link>
                  </div>
                </FrostCard>
              </li>
            ) : (
              myCurrentChallenges.map((c) => (
                <li key={c.id}>
                  <FrostCard className="p-0">
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-white">
                          {c.title}
                        </h3>
                        {c.hasEnded ? (
                          <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-white/50">
                            Ended
                          </span>
                        ) : !c.hasStarted ? (
                          <span className="shrink-0 rounded-full border border-lemon/25 bg-lemon/10 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-lemon">
                            Starts in {c.daysUntilStart}d
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-full border border-lemon/25 bg-lemon/10 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-lemon">
                            {c.daysLeftUntilEnd}d left
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-white/45">
                        Starts{" "}
                        <span className="font-medium text-white/65">{c.startDateLabel}</span>
                        {" · "}Ends{" "}
                        <span className="font-medium text-white/65">{c.endDateLabel}</span>
                        {" · "}
                        {c.participants} participants
                      </p>
                      {c.registrationOpen && !c.hasEnded ? (
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-lemon/90">
                          Registration open
                        </p>
                      ) : null}
                      {c.hasStarted && !c.hasEnded ? (
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-white/40">
                          Registration closed
                        </p>
                      ) : null}
                      <p className="mt-2 text-sm text-white/70">
                        <span className="text-white/45">Prize pool </span>
                        <span className="font-mono font-semibold text-lemon">
                          {c.prizeLabel}
                        </span>
                      </p>
                      <div className="mt-4">
                        <div className="mb-2 flex justify-between text-xs font-medium text-white/55">
                          <span>Progress</span>
                          <span className="font-mono text-lemon">{c.progress}%</span>
                        </div>
                        <AnimatedProgress value={c.progress} />
                      </div>
                      <ChallengeProofPanel
                        challengeId={c.id}
                        allowUpload={c.hasStarted && !c.hasEnded}
                      />
                    </div>
                  </FrostCard>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="mb-10" aria-labelledby="won-challenges-heading">
          <h2
            id="won-challenges-heading"
            className="font-display text-xl font-bold text-white sm:text-2xl"
          >
            Won challenges
          </h2>
          <p className="mt-1 text-sm text-white/45">
            Challenges you created or joined that have ended. Withdraw your winnings to your
            connected wallet.
          </p>
          <ul className="mt-4 flex flex-col gap-4">
            {!scheduleReady ? (
              <li>
                <FrostCard className="p-0">
                  <div className="h-32 animate-pulse rounded-2xl bg-white/[0.06]" />
                </FrostCard>
              </li>
            ) : (
              myWonChallenges.map((c) => {
                const paidOut = hasWithdrawn(session?.address ?? null, c.id);
                const spotlight = payoutFlashId === c.id;
                return (
                  <li key={c.id}>
                    <FrostCard className="p-0">
                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-display text-lg font-bold text-white">
                            {c.title}
                          </h3>
                          <span className="shrink-0 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-emerald-300/95 sm:px-4 sm:py-2 sm:text-sm">
                            Won · Ended
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-white/45">
                          Ended{" "}
                          <span className="font-medium text-white/65">{c.endDateLabel}</span>
                          {" · "}
                          {c.participants} participants
                        </p>
                        <p className="mt-2 text-sm text-white/70">
                          <span className="text-white/45">Prize pool </span>
                          <span className="font-mono font-semibold text-lemon">
                            {c.prizeLabel}
                          </span>
                        </p>

                        {paidOut && (
                          <div
                            className={`mt-4 rounded-xl border px-4 py-3 text-sm leading-relaxed transition-[box-shadow,transform] duration-300 ${
                              spotlight
                                ? "border-emerald-400/45 bg-emerald-500/20 text-emerald-50 shadow-[0_0_32px_-8px_rgba(52,211,153,0.55)]"
                                : "border-emerald-400/25 bg-emerald-500/10 text-emerald-100/90"
                            }`}
                            role="status"
                            aria-live="polite"
                          >
                            <p className="font-semibold text-emerald-100">
                              Funds transferred successfully
                            </p>
                            <p className="mt-1 text-emerald-100/80">
                              Your winnings have been sent to your connected wallet. They may
                              take a moment to appear in your balance.
                            </p>
                          </div>
                        )}

                        <div className="mt-4">
                          {!mounted ? (
                            <div className="h-11 animate-pulse rounded-xl bg-white/[0.06]" />
                          ) : !isConnected || !session ? (
                            <p className="text-xs text-white/45">
                              Connect your wallet in the header to withdraw funds from this
                              challenge.
                            </p>
                          ) : paidOut ? (
                            <button
                              type="button"
                              disabled
                              className="inline-flex min-h-[48px] w-full cursor-not-allowed items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-6 text-sm font-bold text-white/40 sm:w-auto sm:min-w-[200px]"
                            >
                              Withdrawn
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleWithdraw(c.id)}
                              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-lemon px-6 text-sm font-bold text-black shadow-[0_0_0_1px_rgba(255,215,0,0.25),0_8px_28px_rgba(255,215,0,0.18)] transition-all hover:bg-[#ffe44d] hover:shadow-[0_0_32px_rgba(255,215,0,0.28)] active:scale-[0.99] sm:w-auto sm:min-w-[200px]"
                            >
                              Withdraw funds
                            </button>
                          )}
                        </div>
                      </div>
                    </FrostCard>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        <section aria-labelledby="lb-heading">
          <h2
            id="lb-heading"
            className="font-display text-xl font-bold text-white sm:text-2xl"
          >
            Leaderboard
          </h2>
          <p className="mt-1 text-sm text-white/45">
            Top players by wins &amp; streaks
          </p>
          <FrostCard className="mt-4 overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[320px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-black/30 text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                    <th className="px-4 py-3 sm:px-6">#</th>
                    <th className="px-4 py-3 sm:px-6">User</th>
                    <th className="px-4 py-3 sm:px-6">Wins</th>
                    <th className="px-4 py-3 sm:px-6">Streak</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((row) => (
                    <tr
                      key={row.rank}
                      className="border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.04]"
                    >
                      <td className="px-4 py-3.5 font-display font-bold text-lemon sm:px-6">
                        {row.rank}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-white sm:px-6">
                        {row.name}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-white/80 sm:px-6">
                        {row.wins}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-white/80 sm:px-6">
                        {row.streak}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FrostCard>
        </section>
      </main>
    </div>
  );
}
