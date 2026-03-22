import { getJoinedChallengeIds } from "@/lib/joined-challenges";
import { listLocalChallenges } from "@/lib/local-challenges";

/**
 * Proof uploads belong on the dashboard for challenges you created (this device)
 * or explicitly joined (wallet + localStorage).
 */
export function shouldShowProofSubmissions(
  challengeId: string,
  walletAddress: string | null | undefined,
): boolean {
  const createdHere = listLocalChallenges().some((c) => c.id === challengeId);
  if (createdHere) return true;
  if (!walletAddress) return false;
  return getJoinedChallengeIds(walletAddress).includes(challengeId);
}
