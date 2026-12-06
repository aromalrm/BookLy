export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Seconds of reading that count a day toward the streak. */
export const STREAK_MIN_SECONDS = 60;

/** Consecutive days (ending today, or yesterday if today isn't done yet) with some reading. */
export function streak(secondsByDay: Record<string, number>, now = new Date()): number {
  const ok = (d: Date) => (secondsByDay[dayKey(d)] ?? 0) >= STREAK_MIN_SECONDS;
  let d = new Date(now);
  if (!ok(d)) d = addDays(d, -1);
  let n = 0;
  while (ok(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function bestStreak(secondsByDay: Record<string, number>): number {
  const days = Object.keys(secondsByDay)
    .filter((k) => secondsByDay[k] >= STREAK_MIN_SECONDS)
    .sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of days) {
    const [y, m, dd] = k.split('-').map(Number);
    const d = new Date(y, m - 1, dd);
    run = prev && dayKey(addDays(prev, 1)) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function greeting(now = new Date()): string {
  const h = now.getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export const fmtMinutes = (sec: number) => {
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};
