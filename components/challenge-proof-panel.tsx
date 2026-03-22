"use client";

import { useCallback, useEffect, useState } from "react";
import { useWallet } from "@/contexts/wallet-context";
import { truncateAddress } from "@/lib/format-address";
import {
  fetchChallengeApiHealth,
  listProofsForChallengeUser,
  uploadProof,
  type ProofSubmission,
} from "@/lib/challenge-api";

const aiStatusCopy: Record<
  ProofSubmission["aiStatus"],
  { label: string; tone: string }
> = {
  pending: {
    label: "Pending",
    tone: "text-white/70 border-white/20 bg-white/5",
  },
  passed: {
    label: "Passed",
    tone: "text-emerald-300/90 border-emerald-400/25 bg-emerald-400/10",
  },
  failed: {
    label: "Failed",
    tone: "text-rose-300/90 border-rose-400/25 bg-rose-400/10",
  },
  error: {
    label: "Error",
    tone: "text-amber-300/90 border-amber-400/25 bg-amber-400/10",
  },
};

type Props = {
  challengeId: string;
  /** False before start or after end — list stays, upload hidden */
  allowUpload: boolean;
};

export function ChallengeProofPanel({ challengeId, allowUpload }: Props) {
  const { mounted, session, isConnected } = useWallet();
  const [apiHealth, setApiHealth] = useState<"checking" | "ok" | "error">("checking");
  const [proofs, setProofs] = useState<ProofSubmission[]>([]);
  const [proofsError, setProofsError] = useState<string | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const userKey = session?.address ?? null;

  const loadProofs = useCallback(async () => {
    if (!userKey) {
      setProofs([]);
      return;
    }
    setProofsError(null);
    try {
      const list = await listProofsForChallengeUser(challengeId, userKey);
      setProofs(list);
    } catch (e) {
      setProofsError(e instanceof Error ? e.message : "Failed to load proofs");
    }
  }, [challengeId, userKey]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await fetchChallengeApiHealth();
        if (!cancelled) setApiHealth("ok");
      } catch {
        if (!cancelled) setApiHealth("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!userKey) {
      setProofs([]);
      setProofsError(null);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const list = await listProofsForChallengeUser(challengeId, userKey);
        if (!cancelled) {
          setProofs(list);
          setProofsError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setProofsError(e instanceof Error ? e.message : "Failed to load proofs");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [challengeId, userKey]);

  const handleProofUpload = async () => {
    if (!proofFile || !session?.address) return;
    setUploading(true);
    setUploadError(null);
    setLastResult(null);
    try {
      const result = await uploadProof({
        file: proofFile,
        challengePubkey: challengeId,
        userPubkey: session.address,
      });
      setLastResult(
        `Verification: ${result.aiStatus}` +
          (result.confidence != null ? ` · confidence ${result.confidence}` : "") +
          (result.aiNotes ? ` · ${result.aiNotes}` : ""),
      );
      setProofFile(null);
      await loadProofs();
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mt-5 border-t border-white/[0.08] pt-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-display text-base font-bold text-white sm:text-lg">
            Proof submissions
          </h4>
          <p className="mt-1 text-xs text-white/45 sm:text-sm">
            {allowUpload
              ? "Add today’s proof while the challenge is running. The backend verifies uploads via the API."
              : "Your past proofs for this challenge. Uploads open when the challenge is live."}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide ${
            apiHealth === "ok"
              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300/90"
              : apiHealth === "error"
                ? "border-rose-400/30 bg-rose-500/10 text-rose-300/90"
                : "border-white/15 bg-white/5 text-white/50"
          }`}
        >
          API{" "}
          {apiHealth === "checking" ? "…" : apiHealth === "ok" ? "connected" : "unreachable"}
        </span>
      </div>

      {!mounted ? (
        <div className="mt-4 h-16 animate-pulse rounded-xl bg-white/[0.06]" />
      ) : (
        <div className="mt-4 space-y-3">
          {apiHealth === "error" && (
            <p className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200/90 sm:text-sm">
              Cannot reach the challenge API. Start the backend and set{" "}
              <code className="font-mono text-[0.65rem]">NEXT_PUBLIC_CHALLENGE_API_URL</code> if
              needed.
            </p>
          )}

          {apiHealth === "ok" && allowUpload && (
            <div className="rounded-xl border border-white/10 bg-black/30 p-3 sm:p-4">
              <p className="text-[0.6rem] font-semibold uppercase tracking-wider text-white/40">
                Submit proof file
              </p>
              {!isConnected || !session ? (
                <p className="mt-2 text-xs text-white/50 sm:text-sm">
                  Connect your wallet to upload proofs tied to your address.
                </p>
              ) : (
                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`proof-file-${challengeId}`} className="sr-only">
                      Proof file
                    </label>
                    <input
                      id={`proof-file-${challengeId}`}
                      type="file"
                      accept="image/*,video/*,.pdf"
                      className="block w-full cursor-pointer rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs text-white/80 file:mr-3 file:rounded-md file:border-0 file:bg-lemon/15 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-lemon hover:border-lemon/30 sm:text-sm file:sm:text-sm"
                      onChange={(e) => {
                        const f = e.target.files?.[0] ?? null;
                        setProofFile(f);
                        setUploadError(null);
                        setLastResult(null);
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={!proofFile || uploading}
                    onClick={() => void handleProofUpload()}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-xl bg-lemon px-4 text-xs font-bold text-black shadow-[0_0_0_1px_rgba(255,215,0,0.25)] transition-all hover:bg-[#ffe44d] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                  >
                    {uploading ? "Uploading…" : "Upload & verify"}
                  </button>
                </div>
              )}
              {uploadError && (
                <p className="mt-2 text-xs text-rose-300/90 sm:text-sm">{uploadError}</p>
              )}
              {lastResult && (
                <p className="mt-2 text-xs text-emerald-300/90 sm:text-sm">{lastResult}</p>
              )}
            </div>
          )}

          {proofsError && (
            <p className="text-xs text-rose-300/90 sm:text-sm">{proofsError}</p>
          )}

          {!userKey ? (
            <p className="text-xs text-white/40 sm:text-sm">
              Connect a wallet to see your proof history for this challenge.
            </p>
          ) : proofs.length === 0 && !proofsError ? (
            <p className="text-xs text-white/45 sm:text-sm">No proof submissions yet.</p>
          ) : (
            <ul className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-black/20">
              {proofs.map((p) => (
                <li key={p.id} className="px-3 py-3 first:rounded-t-xl last:rounded-b-xl sm:px-4 sm:py-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[0.65rem] text-white/45 sm:text-xs">
                        {truncateAddress(p.userPubkey, 6, 6)}
                      </p>
                      <p className="mt-0.5 text-[0.65rem] text-white/35 sm:text-xs">
                        {new Date(p.uploadedAt).toLocaleString()}
                      </p>
                      {p.aiNotes && (
                        <p className="mt-1.5 text-xs text-white/70 sm:text-sm">{p.aiNotes}</p>
                      )}
                    </div>
                    <span
                      className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide ${aiStatusCopy[p.aiStatus].tone}`}
                    >
                      {aiStatusCopy[p.aiStatus].label}
                    </span>
                  </div>
                  <a
                    href={p.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-block text-[0.65rem] font-medium text-lemon/90 underline-offset-2 hover:underline sm:text-xs"
                  >
                    View file
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
