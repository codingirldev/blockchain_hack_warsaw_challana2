const MS_PER_DAY = 86_400_000;

/** `yyyy-mm-dd` → local midnight */
export function localMidnightFromYmd(ymd: string): Date {
  const parts = ymd.split("-").map((x) => Number.parseInt(x, 10));
  const y = parts[0];
  const m = parts[1];
  const d = parts[2];
  if (!y || !m || !d) return new Date(NaN);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/** `yyyy-mm-dd` → local end of that calendar day */
export function localEndOfDayFromYmd(ymd: string): Date {
  const parts = ymd.split("-").map((x) => Number.parseInt(x, 10));
  const y = parts[0];
  const m = parts[1];
  const d = parts[2];
  if (!y || !m || !d) return new Date(NaN);
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

/** Inclusive calendar days from first to last date (both `yyyy-mm-dd`). */
export function inclusiveDurationDays(startYmd: string, endYmd: string): number {
  const a = localMidnightFromYmd(startYmd).getTime();
  const b = localMidnightFromYmd(endYmd).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.max(1, Math.floor((b - a) / MS_PER_DAY) + 1);
}

export function toLocalYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
