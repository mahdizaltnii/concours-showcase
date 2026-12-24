/** All dates are plain YYYY-MM-DD days in Tunisia. */

export type State = 'upcoming' | 'open' | 'closed';

export function todayInTunis(now = new Date()): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Tunis' }).format(now);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** A concours is still open on its closing day. */
export function stateOf(c: { opens?: string; closes: string }, today: string): State {
  if (today > c.closes) return 'closed';
  if (c.opens && today < c.opens) return 'upcoming';
  return 'open';
}
