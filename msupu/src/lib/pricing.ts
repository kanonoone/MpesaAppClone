/** ParaBoda trip pricing — same constants as the M-SUPU prototype. */
export const FARE_BASE = 50; // KSh, covers the first FARE_BASE_KM
export const FARE_BASE_KM = 3;
export const FARE_PER_KM = 20; // KSh per km after the base distance
export const FARE_CAP = 500; // emergency trips are capped so no mother is priced out

export function tripFare(km: number): number {
  if (!km || km <= 0) return 0;
  const extra = Math.max(0, km - FARE_BASE_KM);
  return Math.min(FARE_CAP, Math.round(FARE_BASE + extra * FARE_PER_KM));
}

/** Rough ETA for a boda on rural roads (~25 km/h). */
export function etaMinutes(km: number): number {
  return Math.max(3, Math.round((km / 25) * 60));
}

/** Rider auto round-up: top each earning up to the next KSh 50; KSh 10 when already even. */
export function roundUpAmount(fare: number): number {
  const r = (50 - (fare % 50)) % 50;
  return r === 0 ? 10 : r;
}

export const MIN_SAVE = 10;
export const QUICK_LOAN = 500;
export const SHA_MONTHLY = 300;
export const REQUIRED_APPROVALS = 2;
