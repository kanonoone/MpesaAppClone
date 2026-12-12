import type { World } from '@/data/types';

export function incomingReferrals(w: World) {
  return w.trips
    .filter((t) => t.destination === w.facility.name && t.status !== 'cancelled' && !t.receivedByFacility)
    .sort((a, b) => Number(b.emergency) - Number(a.emergency) || b.createdAt.localeCompare(a.createdAt));
}

export function pendingApprovals(w: World) {
  return w.loans.filter((l) => l.status === 'pending' && !l.approvals.some((a) => a.approverId === 'hc_me'));
}

export function expectingMothers(w: World) {
  return w.facility.mothers.filter((m) => m.status === 'expecting').sort((a, b) => b.weeks - a.weeks);
}

/** Approver identity for the health-centre role (distinct from the user's own mother id 'me'). */
export const HC_APPROVER_ID = 'hc_me';
