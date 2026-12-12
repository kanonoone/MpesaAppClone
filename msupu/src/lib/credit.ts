import { isoDay } from '@/lib/format';
import type { World, Role } from '@/data/types';

export type TrustLevel = 'Bronze' | 'Silver' | 'Gold' | 'Platinum';

export function trustLevel(score: number): TrustLevel {
  if (score >= 750) return 'Platinum';
  if (score >= 670) return 'Gold';
  if (score >= 500) return 'Silver';
  return 'Bronze';
}

export function clampScore(n: number) {
  return Math.max(300, Math.min(850, Math.round(n)));
}

export function clampPct(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/** Fuel advance limit grows with the rider's credit identity. */
export function fuelLimitFor(score: number): number {
  if (score >= 750) return 1200;
  if (score >= 670) return 800;
  if (score >= 500) return 500;
  return 300;
}

export type TipKey =
  | 'tips.saveWeekly'
  | 'tips.repayOnTime'
  | 'tips.payShaMonthly'
  | 'tips.completeVaccines'
  | 'tips.riderTrips'
  | 'tips.riderRoundUp'
  | 'tips.riderRepayFuel'
  | 'tips.allGood';

/** Personalised improvement tips derived from the wallet state. */
export function improvementTips(world: World, role: Role): TipKey[] {
  const tips: TipKey[] = [];
  const w = world.wallets[role];
  const myTx = world.txs.filter((t) => t.role === role);
  const weekAgo = Date.now() - 7 * 864e5;
  if (role === 'mother') {
    if (!myTx.some((t) => t.type === 'savings' && Date.parse(t.createdAt) > weekAgo)) tips.push('tips.saveWeekly');
    if (world.loans.some((l) => l.borrowerId === 'me' && l.status === 'approved')) tips.push('tips.repayOnTime');
    if (!myTx.some((t) => t.type === 'sha_contribution' && Date.parse(t.createdAt) > Date.now() - 30 * 864e5))
      tips.push('tips.payShaMonthly');
    if (world.doses.some((d) => !d.givenDate && d.scheduledDate < isoDay()))
      tips.push('tips.completeVaccines');
  } else if (role === 'rider') {
    if (myTx.filter((t) => t.type === 'trip_earning' && Date.parse(t.createdAt) > weekAgo).length < 5)
      tips.push('tips.riderTrips');
    if (!world.rider.roundUpEnabled) tips.push('tips.riderRoundUp');
    if (world.rider.fuelOutstanding > 0) tips.push('tips.riderRepayFuel');
  }
  if (tips.length === 0 || w.readinessPct >= 90) tips.push('tips.allGood');
  return tips;
}
