/**
 * Tracks which challenges the connected wallet has joined (deposit flow).
 * Used to show proof uploads only under "my" challenges on the dashboard.
 */

const STORAGE_KEY = "health_app_joined_challenges_v1";

type Store = Record<string, string[]>;

function readStore(): Store {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const out: Store = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(v)) {
        out[k.toLowerCase()] = v.filter((x): x is string => typeof x === "string");
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeStore(store: Store): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* ignore */
  }
}

export function getJoinedChallengeIds(walletAddress: string | null | undefined): string[] {
  if (!walletAddress) return [];
  return readStore()[walletAddress.toLowerCase()] ?? [];
}

export function addJoinedChallenge(walletAddress: string, challengeId: string): void {
  const w = walletAddress.toLowerCase();
  const store = readStore();
  const cur = store[w] ?? [];
  if (cur.includes(challengeId)) return;
  store[w] = [...cur, challengeId];
  writeStore(store);
}
