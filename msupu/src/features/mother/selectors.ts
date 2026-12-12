import type { World } from '@/data/types';

export function trimesterKey(weeks: number): 'mother.trimester1' | 'mother.trimester2' | 'mother.trimester3' {
  if (weeks <= 13) return 'mother.trimester1';
  if (weeks <= 27) return 'mother.trimester2';
  return 'mother.trimester3';
}

export function safeArrival(w: World) {
  const fund = w.tracks.find((t) => t.key === 'safe_arrival');
  const target = fund?.target ?? 5000;
  const current = fund?.current ?? 0;
  const pct = target ? Math.round((current / target) * 100) : 0;
  const daysLeft = Math.max(1, Math.round((Date.parse(w.pregnancy.dueDate) - Date.now()) / 864e5));
  const remaining = Math.max(0, target - current);
  // Suggested save today: spread what's left over the days to the due date, rounded up to KSh 10.
  const today = remaining === 0 ? 0 : Math.max(10, Math.ceil(remaining / daysLeft / 10) * 10);
  return { fund, target, current, pct: Math.min(100, pct), remaining, today, daysLeft };
}

export function myLoans(w: World) {
  const mine = w.loans.filter((l) => l.borrowerId === 'me');
  return {
    pending: mine.find((l) => l.status === 'pending'),
    active: mine.find((l) => l.status === 'approved'),
    history: mine.filter((l) => l.status === 'repaid' || l.status === 'declined'),
  };
}

export function myActiveTrip(w: World) {
  return w.trips.find((t) => t.motherId === 'me' && ['pending', 'accepted', 'picked_up'].includes(t.status));
}

export function lockedSavings(w: World) {
  return w.tracks.filter((t) => t.locked).reduce((s, t) => s + t.current, 0);
}
