"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { SolanaCrypto } from "@/components/solana-crypto";
import { useWallet } from "@/contexts/wallet-context";
import { truncateAddress } from "@/lib/format-address";
import { addJoinedChallenge } from "@/lib/joined-challenges";
import {
  resolveChallengePaymentData,
  type EscrowStatus,
} from "@/lib/challenge-payment-data";

const statusCopy: Record<EscrowStatus, { label: string; tone: string }> = {
  awaiting_deposit: {
    label: "Awaiting deposit",
    tone: "text-amber-300/90 border-amber-400/25 bg-amber-400/10",
  },
  partially_funded: {
    label: "Partially funded",
    tone: "text-sky-300/90 border-sky-400/25 bg-sky-400/10",
  },
  in_escrow: {
    label: "In escrow",
    tone: "text-lemon border-lemon/35 bg-lemon/10",
  },
  released: {
    label: "Released",
    tone: "text-emerald-300/90 border-emerald-400/25 bg-emerald-400/10",
  },
  cancelled: {
    label: "Cancelled",
    tone: "text-white/50 border-white/15 bg-white/5",
  },
};

function WalletPill() {
  const { mounted, session, isConnected } = useWallet();

  if (!mounted) {
    return (
      <div className="h-12 rounded-xl bg-white/[0.04] ring-1 ring-white/10" />
    );
  }

  if (!isConnected || !session) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/50 ring-1 ring-white/10">
        Connect a wallet in the header to deposit or manage escrow.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-xl border border-lemon/25 bg-black/50 px-4 py-3 ring-1 ring-lemon/15 transition-colors hover:border-lemon/40 hover:ring-lemon/25">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-lemon/10 ring-1 ring-lemon/20">
        <svg
          className="h-5 w-5 text-lemon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          aria-hidden
        >
          <path
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 8V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2M4 8h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8zm4 6h4"
          />
        </svg>
      </span>
      <div className="min-w-0">
        <p className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
          Connected wallet
        </p>
        <p className="truncate font-mono text-sm text-white/90">
          {truncateAddress(session.address, 6, 6)}
        </p>
        <p className="text-xs text-white/40">
          {session.kind === "phantom" ? "Phantom" : "MetaMask"}
        </p>
      </div>
    </div>
  );
}

export default function ChallengePaymentPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "demo";

  const data = useMemo(() => resolveChallengePaymentData(id), [id]);
  const { session } = useWallet();
  const [depositHint, setDepositHint] = useState<string | null>(null);
  const [depositPhase, setDepositPhase] = useState<"idle" | "processing" | "success">("idle");
  const depositTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (depositTimerRef.current) {
        clearTimeout(depositTimerRef.current);
      }
    };
  }, []);

  const handleDepositJoin = () => {
    setDepositHint(null);
    if (depositPhase !== "idle") return;
    if (!session?.address) {
      setDepositHint("Connect your wallet in the header to join and deposit.");
      return;
    }
    const wallet = session.address;
    setDepositPhase("processing");
    depositTimerRef.current = setTimeout(() => {
      depositTimerRef.current = null;
      addJoinedChallenge(wallet, id);
      setDepositPhase("success");
    }, 2000);
  };

  return (
    <div className="relative min-h-screen bg-black">
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/4 top-0 h-[35vh] w-[60vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.06),transparent_65%)]" />
      </div>

      <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lemon/80">
          <SolanaCrypto /> · Escrow
        </p>
        <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Payment &amp; escrow
        </h1>
        <p className="mt-2 text-sm text-white/55">
          Challenge <span className="font-mono text-white/75">{id}</span>
        </p>

        <div className="mt-8 space-y-6">
          <section className="glass-card rounded-2xl p-5 sm:p-7">
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Challenge info
            </h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                  Name
                </dt>
                <dd className="mt-1 text-base font-semibold text-white">
                  {data.name}
                </dd>
              </div>
              <div>
                <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                  Description
                </dt>
                <dd className="mt-1 leading-relaxed text-white/75">
                  {data.description}
                </dd>
              </div>
              <div>
                <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                  Participants
                </dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {data.participants.map((p) => (
                    <span
                      key={p}
                      className="inline-flex rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-medium text-white/85 transition-colors hover:border-lemon/30 hover:text-lemon"
                    >
                      {p}
                    </span>
                  ))}
                </dd>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                    Start date
                  </dt>
                  <dd className="mt-1 font-medium text-white/85">{data.startDateLabel}</dd>
                </div>
                <div>
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                    End date
                  </dt>
                  <dd className="mt-1 font-medium text-white/85">{data.endDateLabel}</dd>
                </div>
              </div>
              <div>
                <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                  Prize pool (target)
                </dt>
                <dd className="mt-1 font-mono text-base font-semibold text-lemon">
                  {data.prizePoolLabel}
                </dd>
              </div>
            </dl>
          </section>

          <section className="glass-card rounded-2xl p-5 sm:p-7">
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Payment info
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-black/30 p-4 transition-colors hover:border-lemon/25">
                <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                  Stake amount
                </dt>
                <dd className="mt-1 font-display text-2xl font-extrabold text-lemon">
                  {data.amount}{" "}
                  <span className="text-lg text-white/90">{data.token}</span>
                </dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-4 transition-colors hover:border-lemon/25">
                <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                  Token
                </dt>
                <dd className="mt-1 text-lg font-bold text-white">
                  {data.token === "SOL" ? "SOL (Solana)" : "USDC"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/40">
                  Escrow status
                </dt>
                <dd className="mt-2 flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide ${statusCopy[data.escrowStatus].tone}`}
                  >
                    {statusCopy[data.escrowStatus].label}
                  </span>
                  <span className="text-sm text-white/55">
                    Funded{" "}
                    <span className="font-mono text-white/80">{data.funded}</span>{" "}
                    /{" "}
                    <span className="font-mono text-white/80">{data.target}</span>{" "}
                    {data.token}{" "}
                    <span className="text-white/35">(pool)</span>
                  </span>
                </dd>
              </div>
            </dl>
          </section>

          <section className="glass-card rounded-2xl p-5 sm:p-7">
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Wallet
            </h2>
            <div className="mt-4">
              <WalletPill />
            </div>
          </section>

          <section className="glass-card rounded-2xl p-5 sm:p-7">
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Transaction history
            </h2>
            <ul className="mt-4 divide-y divide-white/[0.06]">
              {data.transactions.map((tx) => (
                <li key={tx.id}>
                  <div className="flex flex-col gap-2 py-4 transition-colors first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div>
                      <p className="font-semibold text-white">
                        {tx.label}{" "}
                        <span
                          className={
                            tx.kind === "payout"
                              ? "text-sky-300/90"
                              : "text-lemon"
                          }
                        >
                          +{tx.amount} {tx.token}
                        </span>
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-white/45">
                        {tx.txSig}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide ${
                          tx.status === "confirmed"
                            ? "bg-emerald-500/15 text-emerald-300/90"
                            : "bg-white/10 text-white/55"
                        }`}
                      >
                        {tx.status}
                      </span>
                      <span className="text-xs text-white/45">{tx.time}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={depositPhase === "processing"}
              className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/15 bg-transparent px-6 text-sm font-semibold text-white/75 transition-all hover:border-white/25 hover:bg-white/[0.06] hover:text-white active:scale-[0.99] enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 sm:order-1 sm:min-w-[180px]"
            >
              Cancel challenge
            </button>
            <button
              type="button"
              onClick={handleDepositJoin}
              disabled={depositPhase === "processing" || depositPhase === "success"}
              className="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-lemon px-6 text-sm font-bold text-black shadow-[0_0_0_1px_rgba(255,215,0,0.25),0_8px_28px_rgba(255,215,0,0.18)] transition-all hover:bg-[#ffe44d] hover:shadow-[0_0_32px_rgba(255,215,0,0.28)] active:scale-[0.99] enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-70 sm:min-w-[200px]"
            >
              {depositPhase === "processing" ? (
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-black/25 border-t-black"
                    aria-hidden
                  />
                  Processing…
                </span>
              ) : depositPhase === "success" ? (
                "Deposit complete"
              ) : (
                "Deposit funds"
              )}
            </button>
          </div>

          {depositPhase === "success" && (
            <div
              className="join-success-banner relative overflow-hidden rounded-2xl border border-emerald-400/30 bg-gradient-to-b from-emerald-500/[0.14] via-emerald-600/[0.08] to-black/40 px-6 py-7 text-center shadow-[0_0_48px_-12px_rgba(52,211,153,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] sm:px-8 sm:py-8"
              role="status"
              aria-live="polite"
            >
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-400/15 blur-2xl"
                aria-hidden
              />
              <div
                className="join-success-icon mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/20 shadow-[0_0_0_1px_rgba(52,211,153,0.35),inset_0_1px_0_rgba(255,255,255,0.12)]"
              >
                <svg
                  className="h-8 w-8 text-emerald-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <p className="font-display mt-5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                <span className="bg-gradient-to-r from-emerald-200 via-emerald-100 to-teal-200 bg-clip-text text-transparent">
                  You are in!
                </span>
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-emerald-100/70">
                You&apos;re confirmed for this challenge. Submit daily proofs from your
                dashboard when it&apos;s live.
              </p>
              <Link
                href="/dashboard"
                className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-lemon px-8 text-sm font-bold text-black shadow-[0_0_0_1px_rgba(255,215,0,0.3),0_8px_28px_rgba(255,215,0,0.22)] transition-all hover:bg-[#ffe44d] hover:shadow-[0_12px_36px_rgba(255,215,0,0.3)] active:scale-[0.99]"
              >
                Go to Dashboard
              </Link>
            </div>
          )}

          {depositHint && (
            <p className="text-center text-sm text-amber-200/90">{depositHint}</p>
          )}

          <p className="text-center text-xs text-white/35">
            After you join, add daily proof submissions from your{" "}
            <Link href="/dashboard" className="text-lemon/90 underline-offset-2 hover:underline">
              Dashboard
            </Link>{" "}
            under this challenge. Joining here does not require uploading proof.
          </p>

          <p className="text-center text-xs text-white/35">
            Challenge details and escrow amounts follow this challenge&apos;s catalog entry
            (saved or demo).
          </p>
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/join"
            className="text-sm font-medium text-lemon/90 underline-offset-4 transition-colors hover:text-lemon hover:underline"
          >
            ← Back to join challenges
          </Link>
        </div>
      </main>
    </div>
  );
}
