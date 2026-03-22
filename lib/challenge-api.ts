/**
 * Client for the challenge HTTP API (Express backend under `backend/backend`).
 * Set `NEXT_PUBLIC_CHALLENGE_API_URL` (e.g. http://localhost:3001) in `.env.local`.
 */

export type AiStatus = "pending" | "passed" | "failed" | "error";

export type ProofSubmission = {
  id: string;
  challengePubkey: string;
  userPubkey: string;
  fileUrl: string;
  aiStatus: AiStatus;
  aiConfidence: number | null;
  detectedMetric: number | null;
  detectedDate: string | null;
  aiNotes: string | null;
  onchainFailureTx: string | null;
  uploadedAt: string;
};

export type VerificationResult = {
  submissionId: string;
  fileUrl: string;
  aiStatus: AiStatus;
  confidence: number | null;
  detectedMetric: number | null;
  detectedDate: string | null;
  aiNotes: string | null;
  txSignature: string | null;
};

const API_FETCH_TIMEOUT_MS = 12_000;
const UPLOAD_FETCH_TIMEOUT_MS = 120_000;

function fetchWithTimeout(
  input: string,
  init: RequestInit = {},
  timeoutMs: number = API_FETCH_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(input, { ...init, signal: controller.signal }).finally(() =>
    clearTimeout(id),
  );
}

export function getChallengeApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_CHALLENGE_API_URL ?? "http://localhost:3001";
  return raw.replace(/\/$/, "");
}

async function readApiError(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const parsed = JSON.parse(text) as { error?: string };
    if (parsed?.error) return parsed.error;
  } catch {
    /* ignore */
  }
  return text || `Request failed (${res.status})`;
}

export async function fetchChallengeApiHealth(): Promise<{ ok: boolean }> {
  const res = await fetchWithTimeout(`${getChallengeApiBaseUrl()}/api/health`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await readApiError(res));
  return res.json() as Promise<{ ok: boolean }>;
}

export async function listProofsForChallenge(
  challengePubkey: string,
): Promise<ProofSubmission[]> {
  const enc = encodeURIComponent(challengePubkey);
  const res = await fetchWithTimeout(
    `${getChallengeApiBaseUrl()}/api/challenges/${enc}/proofs`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error(await readApiError(res));
  return res.json() as Promise<ProofSubmission[]>;
}

export async function listProofsForChallengeUser(
  challengePubkey: string,
  userPubkey: string,
): Promise<ProofSubmission[]> {
  const c = encodeURIComponent(challengePubkey);
  const u = encodeURIComponent(userPubkey);
  const res = await fetchWithTimeout(
    `${getChallengeApiBaseUrl()}/api/challenges/${c}/users/${u}/proofs`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error(await readApiError(res));
  return res.json() as Promise<ProofSubmission[]>;
}

export async function uploadProof(input: {
  file: File;
  challengePubkey: string;
  userPubkey: string;
}): Promise<VerificationResult> {
  const body = new FormData();
  body.append("file", input.file);
  body.append("challengePubkey", input.challengePubkey);
  body.append("userPubkey", input.userPubkey);

  const res = await fetchWithTimeout(
    `${getChallengeApiBaseUrl()}/api/proofs/upload`,
    { method: "POST", body },
    UPLOAD_FETCH_TIMEOUT_MS,
  );
  if (!res.ok) throw new Error(await readApiError(res));
  return res.json() as Promise<VerificationResult>;
}

export async function verifyProofAgain(submissionId: string): Promise<VerificationResult> {
  const enc = encodeURIComponent(submissionId);
  const res = await fetchWithTimeout(
    `${getChallengeApiBaseUrl()}/api/proofs/${enc}/verify`,
    { method: "POST" },
  );
  if (!res.ok) throw new Error(await readApiError(res));
  return res.json() as Promise<VerificationResult>;
}
