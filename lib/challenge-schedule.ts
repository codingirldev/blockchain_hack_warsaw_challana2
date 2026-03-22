const MS_PER_DAY = 86_400_000;

export type ChallengeSchedule = {
  hasStarted: boolean;
  hasEnded: boolean;
  /** Join allowed only before the challenge start time. */
  registrationOpen: boolean;
  /** Whole days until start (0 if already started). */
  daysUntilStart: number;
  /** Whole days until challenge end (0 after end). */
  daysLeft: number;
};

export function computeChallengeSchedule(
  startsAtIso: string,
  durationDays: number,
  nowMs: number = Date.now(),
  endsAtIso?: string | null,
): ChallengeSchedule {
  const startMs = new Date(startsAtIso).getTime();
  const parsedEnd =
    endsAtIso != null && endsAtIso.length > 0 ? new Date(endsAtIso).getTime() : NaN;
  const endMs = Number.isFinite(parsedEnd)
    ? parsedEnd
    : startMs + durationDays * MS_PER_DAY;
  const hasStarted = nowMs >= startMs;
  const hasEnded = nowMs >= endMs;
  const registrationOpen = !hasStarted;
  const daysUntilStart = Math.max(0, Math.ceil((startMs - nowMs) / MS_PER_DAY));
  const daysLeft = Math.max(0, Math.ceil((endMs - nowMs) / MS_PER_DAY));
  return {
    hasStarted,
    hasEnded,
    registrationOpen,
    daysUntilStart,
    daysLeft,
  };
}

function formatChallengeDateLabel(iso: string, locale: string = "en-US"): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatChallengeStartDate(
  startsAtIso: string,
  locale?: string,
): string {
  return formatChallengeDateLabel(startsAtIso, locale);
}

export function formatChallengeEndDate(endsAtIso: string, locale?: string): string {
  return formatChallengeDateLabel(endsAtIso, locale);
}
