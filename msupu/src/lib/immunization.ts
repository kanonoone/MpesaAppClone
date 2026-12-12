/** Kenya EPI schedule as used by the M-SUPU prototype (offset in days from birth). */
export const IMMUNIZATION_SCHEDULE = [
  { code: 'BCG', name: 'BCG', offsetDays: 0 },
  { code: 'OPV0', name: 'OPV 0', offsetDays: 0 },
  { code: 'OPV1', name: 'OPV 1 + Penta 1 + PCV 1 + Rota 1', offsetDays: 42 },
  { code: 'OPV2', name: 'OPV 2 + Penta 2 + PCV 2 + Rota 2', offsetDays: 70 },
  { code: 'OPV3', name: 'OPV 3 + Penta 3 + PCV 3', offsetDays: 98 },
  { code: 'MR1', name: 'Measles-Rubella 1 + Yellow Fever', offsetDays: 270 },
  { code: 'MR2', name: 'Measles-Rubella 2', offsetDays: 540 },
] as const;

/** Points for a dose: full points within 14 days of the due date, half when late. */
export const DOSE_POINTS = 25;

export const PERKS = [
  { code: 'sha', points: 100, cashValue: 200 },
  { code: 'ride', points: 250, cashValue: 500 },
] as const;
export type PerkCode = (typeof PERKS)[number]['code'];
