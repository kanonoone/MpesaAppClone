import { IMMUNIZATION_SCHEDULE } from '@/lib/immunization';
import { addDays, isoDay, receiptRef } from '@/lib/format';
import type { Child, Dose, LoanRequest, Profile, Trip, Tx, World } from './types';

const DAY = 864e5;
const ago = (days: number, hours = 0) => new Date(Date.now() - days * DAY - hours * 36e5).toISOString();

export const FACILITY_NAME = 'Kibera Health Centre';
export const DEMO_RIDER = { id: 'rider_otieno', name: 'Otieno Ouma', plate: 'KMFX 214B' };
export const DEMO_CHV = { id: 'chv_grace', name: 'Grace Akinyi (CHV)' };

/** A fresh demo world for a signed-in phone number. All amounts in KSh. */
export function seedWorld(profile: Pick<Profile, 'phone'> & Partial<Profile>): World {
  const fullName = profile.fullName || 'Amina Wanjiru';
  const tx = (
    days: number,
    role: Tx['role'],
    type: Tx['type'],
    amount: number,
    direction: Tx['direction'],
    title: string,
    counterparty?: string,
  ): Tx => ({ id: `seed_${role}_${days}_${type}_${amount}`, role, type, amount, direction, title, counterparty, ref: receiptRef(), createdAt: ago(days, days === 0 ? 0.3 + (amount % 5) * 0.1 : 2 + (amount % 7)) });

  const txs: Tx[] = [
    // Mother / caregiver
    tx(0, 'mother', 'savings', 50, 'internal', 'Safe Arrival Fund', 'M-Pesa 0712 345 678'),
    tx(1, 'mother', 'gift', 500, 'in', 'Donor top-up', 'Sponsor a Mother'),
    tx(2, 'mother', 'savings', 30, 'internal', "Baby's First Shield", 'M-Pesa 0712 345 678'),
    tx(4, 'mother', 'deposit', 2000, 'in', 'M-Pesa deposit', 'M-Pesa 0712 345 678'),
    tx(5, 'mother', 'payment', 200, 'out', 'ANC visit', FACILITY_NAME),
    tx(6, 'mother', 'savings', 100, 'internal', 'Safe Arrival Fund', 'M-Pesa 0712 345 678'),
    tx(12, 'mother', 'sha_contribution', 300, 'out', 'SHA contribution', 'Social Health Authority'),
    // Rider
    tx(0, 'rider', 'trip_earning', 250, 'in', 'Trip earnings (ParaBoda)', 'Mary Atieno'),
    tx(0, 'rider', 'maintenance_roundup', 10, 'internal', 'Round-up to Maintenance Fund'),
    tx(1, 'rider', 'trip_earning', 300, 'in', 'Trip earnings (ParaBoda)', 'Faith Njeri'),
    tx(1, 'rider', 'maintenance_roundup', 15, 'internal', 'Round-up to Maintenance Fund'),
    tx(2, 'rider', 'trip_earning', 180, 'in', 'Trip earnings (ParaBoda)', 'Esther Kemunto'),
    tx(3, 'rider', 'trip_earning', 130, 'in', 'Trip earnings (ParaBoda)', 'Lucy Wairimu'),
    tx(5, 'rider', 'fuel_advance', 500, 'in', 'Fuel advance', 'M-SUPU Sacco'),
    tx(6, 'rider', 'trip_earning', 210, 'in', 'Trip earnings (ParaBoda)', 'Aisha Wanjiru'),
    // Health centre
    tx(0, 'health_centre', 'payment_received', 1500, 'in', 'Delivery package', 'Aisha Wanjiru'),
    tx(1, 'health_centre', 'payment_received', 200, 'in', 'ANC visit', 'Mary Atieno'),
    tx(2, 'health_centre', 'payment_received', 2400, 'in', 'SHA claim settled', 'Social Health Authority'),
    tx(3, 'health_centre', 'withdrawal', 5000, 'out', 'Cash out to facility account', 'KCB 1100…'),
    tx(5, 'health_centre', 'payment_received', 200, 'in', 'ANC visit', fullName),
  ];

  const loans: LoanRequest[] = [
    {
      id: 'loan_mary', borrowerId: 'm_mary', borrowerName: 'Mary Atieno', amount: 500, purpose: 'quick',
      status: 'pending', required: 2, repaid: 0, createdAt: ago(0, 3),
      approvals: [{ approverId: DEMO_CHV.id, approverName: DEMO_CHV.name, at: ago(0, 2) }],
    },
    {
      id: 'loan_faith', borrowerId: 'm_faith', borrowerName: 'Faith Njeri', amount: 300, purpose: 'sha',
      status: 'pending', required: 2, repaid: 0, createdAt: ago(1), approvals: [],
    },
    {
      id: 'loan_me_old', borrowerId: 'me', borrowerName: fullName, amount: 500, purpose: 'quick',
      status: 'repaid', required: 2, repaid: 500, createdAt: ago(40),
      approvals: [
        { approverId: DEMO_CHV.id, approverName: DEMO_CHV.name, at: ago(40) },
        { approverId: 'hc_kibera', approverName: FACILITY_NAME, at: ago(40) },
      ],
    },
  ];

  const trips: Trip[] = [
    {
      id: 'trip_lucy', motherId: 'm_lucy', motherName: 'Lucy Wairimu', motherPhone: '254722111333',
      pickup: 'Kibera, near DC Office', destination: FACILITY_NAME, km: 4, fare: 70, emergency: true,
      status: 'pending', paidFrom: 'fund', receivedByFacility: false, createdAt: ago(0, 0.2),
    },
    {
      id: 'trip_esther', motherId: 'm_esther', motherName: 'Esther Kemunto', motherPhone: '254733444555',
      pickup: 'Laini Saba, Olympic stage', destination: FACILITY_NAME, km: 7, fare: 130, emergency: false,
      status: 'pending', paidFrom: 'wallet', receivedByFacility: false, createdAt: ago(0, 0.6),
    },
    {
      id: 'trip_aisha', motherId: 'm_aisha', motherName: 'Aisha Wanjiru', motherPhone: '254711222333',
      pickup: 'Makina market', destination: FACILITY_NAME, km: 5, fare: 90, emergency: true,
      status: 'picked_up', paidFrom: 'fund', riderId: 'rider_kamau', riderName: 'Kamau Njoroge', riderPlate: 'KMGA 908C',
      receivedByFacility: false, createdAt: ago(0, 0.4), acceptedAt: ago(0, 0.3),
    },
  ];

  const babyDob = addDays(isoDay(), -80);
  const children: Child[] = [{ id: 'child_baraka', name: 'Baraka', dob: babyDob }];
  const doses: Dose[] = IMMUNIZATION_SCHEDULE.map((s, i) => ({
    id: `dose_baraka_${s.code}`,
    childId: 'child_baraka',
    code: s.code,
    name: s.name,
    scheduledDate: addDays(babyDob, s.offsetDays),
    givenDate: s.offsetDays <= 42 ? addDays(babyDob, s.offsetDays + (i % 2)) : null,
  }));

  return {
    version: 1,
    profile: {
      id: profile.id ?? 'me',
      fullName,
      phone: profile.phone,
      role: profile.role ?? null,
      language: profile.language ?? 'en',
      pinHash: profile.pinHash ?? null,
    },
    wallets: {
      mother: { role: 'mother', balance: 2170, totalSavings: 2850, creditScore: 580, readinessPct: 42, rewardPoints: 150, activeLoans: 0 },
      rider: { role: 'rider', balance: 2800, totalSavings: 640, creditScore: 640, readinessPct: 58, rewardPoints: 0, activeLoans: 1 },
      health_centre: { role: 'health_centre', balance: 48250, totalSavings: 0, creditScore: 700, readinessPct: 80, rewardPoints: 0, activeLoans: 0 },
    },
    txs,
    tracks: [
      { id: 'trk_safe_arrival', key: 'safe_arrival', name: 'Safe Arrival Fund', current: 2100, target: 5000, locked: true, released: false },
      { id: 'trk_baby_shield', key: 'baby_shield', name: "Baby's First Shield", current: 750, target: 2500, locked: true, released: false },
      { id: 'trk_household', key: 'household', name: 'Future Household Savings', current: 0, target: 3000, locked: false, released: false },
    ],
    pregnancy: { weeks: 32, dueDate: addDays(isoDay(), 56), facilityName: FACILITY_NAME },
    loans,
    trips,
    children,
    doses,
    redemptions: [],
    rider: { online: true, plate: 'KMEZ 552A', fuelOutstanding: 350, maintenanceBalance: 640, maintenanceTarget: 3000, roundUpEnabled: true, autoRepayPct: 20 },
    facility: {
      name: FACILITY_NAME,
      mothersRegistered: 214,
      birthsThisMonth: 37,
      mothers: [
        { id: 'm_aisha', name: 'Aisha Wanjiru', phone: '254711222333', weeks: 39, fund: 4800, status: 'expecting' },
        { id: 'm_mary', name: 'Mary Atieno', phone: '254722333444', weeks: 41, fund: 5000, status: 'expecting' },
        { id: 'm_faith', name: 'Faith Njeri', phone: '254733555666', weeks: 36, fund: 3200, status: 'expecting' },
        { id: 'me', name: fullName, phone: profile.phone, weeks: 32, fund: 2100, status: 'expecting' },
      ],
      vaccineStock: [
        { name: 'BCG', count: 124 },
        { name: 'Polio (OPV)', count: 86 },
        { name: 'Measles-Rubella', count: 42 },
      ],
    },
  };
}
