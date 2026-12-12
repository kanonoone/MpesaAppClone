export type Role = 'mother' | 'rider' | 'health_centre';
export const ROLES: Role[] = ['mother', 'rider', 'health_centre'];
export type Lang = 'en' | 'sw';

export interface Profile {
  id: string;
  fullName: string;
  phone: string; // 2547XXXXXXXX
  role: Role | null;
  language: Lang;
  pinHash: string | null;
}

export interface Wallet {
  role: Role;
  balance: number;
  totalSavings: number;
  creditScore: number; // 300-850
  readinessPct: number; // 0-100
  rewardPoints: number;
  activeLoans: number;
}

export type TxType =
  | 'deposit'
  | 'savings'
  | 'payment'
  | 'sha_contribution'
  | 'loan_disbursed'
  | 'loan_repayment'
  | 'trip_fare'
  | 'trip_earning'
  | 'fuel_advance'
  | 'fuel_repayment'
  | 'maintenance_roundup'
  | 'payment_received'
  | 'fund_release'
  | 'withdrawal'
  | 'reward'
  | 'gift';

export interface Tx {
  id: string;
  role: Role;
  type: TxType;
  amount: number;
  direction: 'in' | 'out' | 'internal';
  title: string;
  counterparty?: string;
  ref: string;
  createdAt: string;
}

export type TrackKey = 'safe_arrival' | 'baby_shield' | 'household' | 'custom';
export interface SavingsTrack {
  id: string;
  key: TrackKey;
  name: string;
  current: number;
  target: number;
  locked: boolean;
  released: boolean;
}

export interface Pregnancy {
  weeks: number;
  dueDate: string;
  facilityName: string;
}

export type LoanPurpose = 'quick' | 'sha' | 'trip';
export type LoanStatus = 'pending' | 'approved' | 'declined' | 'repaid';
export interface LoanApproval {
  approverId: string;
  approverName: string;
  at: string;
}
export interface LoanRequest {
  id: string;
  borrowerId: string;
  borrowerName: string;
  amount: number;
  purpose: LoanPurpose;
  status: LoanStatus;
  approvals: LoanApproval[];
  required: number;
  repaid: number;
  createdAt: string;
}

export type TripStatus = 'pending' | 'accepted' | 'picked_up' | 'completed' | 'cancelled';
export type FarePayer = 'fund' | 'wallet' | 'loan';
export interface Trip {
  id: string;
  motherId: string;
  motherName: string;
  motherPhone: string;
  pickup: string;
  destination: string;
  km: number;
  fare: number;
  emergency: boolean;
  status: TripStatus;
  paidFrom: FarePayer;
  riderId?: string;
  riderName?: string;
  riderPlate?: string;
  receivedByFacility: boolean;
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
}

export interface Child {
  id: string;
  name: string;
  dob: string;
}

export interface Dose {
  id: string;
  childId: string;
  code: string;
  name: string;
  scheduledDate: string;
  givenDate: string | null;
}

export interface Redemption {
  id: string;
  perk: 'sha' | 'ride';
  points: number;
  cashValue: number;
  createdAt: string;
}

export interface RiderState {
  online: boolean;
  plate: string;
  fuelOutstanding: number;
  maintenanceBalance: number;
  maintenanceTarget: number;
  roundUpEnabled: boolean;
  autoRepayPct: number; // share of each fare that repays the fuel advance
}

export interface FacilityMother {
  id: string;
  name: string;
  phone: string;
  weeks: number;
  fund: number;
  status: 'expecting' | 'delivered';
  deliveredAt?: string;
}

export interface FacilityState {
  name: string;
  mothersRegistered: number;
  birthsThisMonth: number;
  mothers: FacilityMother[];
  vaccineStock: { name: string; count: number }[];
}

export interface World {
  version: 1;
  profile: Profile;
  wallets: Record<Role, Wallet>;
  txs: Tx[];
  tracks: SavingsTrack[];
  pregnancy: Pregnancy;
  loans: LoanRequest[];
  trips: Trip[];
  children: Child[];
  doses: Dose[];
  redemptions: Redemption[];
  rider: RiderState;
  facility: FacilityState;
}

/** Every state change in the app is one of these commands. */
export type Command =
  | { type: 'setLanguage'; lang: Lang }
  | { type: 'setRole'; role: Role }
  | { type: 'setName'; name: string }
  | { type: 'setPin'; pinHash: string }
  | { type: 'deposit'; amount: number; ref: string }
  | { type: 'save'; trackId: string; amount: number; ref: string }
  | { type: 'pay'; target: 'clinic' | 'rider' | 'sha'; amount: number; counterparty: string; ref: string }
  | { type: 'requestLoan'; amount: number; purpose: LoanPurpose }
  | { type: 'approveLoan'; loanId: string; approverId: string; approverName: string }
  | { type: 'declineLoan'; loanId: string }
  | { type: 'repayLoan'; loanId: string; amount: number; ref: string }
  | { type: 'requestTrip'; pickup: string; km: number; destination: string; paidFrom: FarePayer }
  | { type: 'cancelTrip'; tripId: string }
  | { type: 'acceptTrip'; tripId: string; riderId: string; riderName: string; riderPlate: string }
  | { type: 'pickupTrip'; tripId: string }
  | { type: 'completeTrip'; tripId: string; ref: string }
  | { type: 'receiveArrival'; tripId: string }
  | { type: 'setOnline'; online: boolean }
  | { type: 'takeFuelAdvance'; amount: number; ref: string }
  | { type: 'repayFuel'; amount: number; ref: string }
  | { type: 'setRoundUp'; enabled: boolean }
  | { type: 'withdrawMaintenance'; amount: number; ref: string }
  | { type: 'cashOut'; role: Role; amount: number; ref: string }
  | { type: 'confirmDelivery'; motherId: string; ref: string }
  | { type: 'receivePayment'; fromName: string; fromPhone: string; amount: number; ref: string }
  | { type: 'registerChild'; name: string; dob: string }
  | { type: 'markDoseGiven'; doseId: string }
  | { type: 'redeem'; perk: 'sha' | 'ride' };
