import type { Trip, World } from '@/data/types';
import { isoDay, localDay } from '@/lib/format';

export function riderActiveTrip(w: World): Trip | undefined {
  return w.trips.find((t) => t.riderId === 'me' && (t.status === 'accepted' || t.status === 'picked_up'));
}

export function nearbyRequests(w: World): Trip[] {
  // In the demo one phone holds every role, so your own mother request also appears here (test both sides).
  return w.trips.filter((t) => t.status === 'pending').sort((a, b) => Number(b.emergency) - Number(a.emergency) || b.createdAt.localeCompare(a.createdAt));
}

/** Last 7 days of trip earnings, oldest first. */
export function earningsByDay(w: World) {
  const days: { day: string; total: number; trips: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5);
    days.push({ day: isoDay(d), total: 0, trips: 0 });
  }
  for (const tx of w.txs) {
    if (tx.role !== 'rider' || tx.type !== 'trip_earning') continue;
    const slot = days.find((d) => d.day === localDay(tx.createdAt));
    if (slot) {
      slot.total += tx.amount;
      slot.trips += 1;
    }
  }
  const today = days[days.length - 1];
  const week = days.reduce((s, d) => ({ total: s.total + d.total, trips: s.trips + d.trips }), { total: 0, trips: 0 });
  return { days, today, week };
}
