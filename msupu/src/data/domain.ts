/**
 * Pure business rules for M-SUPU. Every implementation of DataService runs the
 * same `applyCommand`, so the demo store and Supabase behave identically.
 */
import { clampPct, clampScore, fuelLimitFor } from '@/lib/credit';
import { DOSE_POINTS, IMMUNIZATION_SCHEDULE, PERKS } from '@/lib/immunization';
import { addDays, isoDay, receiptRef, uid } from '@/lib/format';
import { MIN_SAVE, REQUIRED_APPROVALS, roundUpAmount, tripFare } from '@/lib/pricing';
import type { Command, Role, Tx, World } from './types';

/** Validation failure; `key` is an i18n key shown to the user. */
export class DomainError extends Error {
  constructor(public key: string) {
    super(key);
  }
}

const now = () => new Date().toISOString();

function addTx(w: World, t: Omit<Tx, 'id' | 'createdAt' | 'ref'> & { ref?: string }) {
  w.txs.unshift({ id: uid('tx'), createdAt: now(), ref: t.ref ?? receiptRef(), ...t });
}

function bump(w: World, role: Role, score: number, readiness: number) {
  const wal = w.wallets[role];
  wal.creditScore = clampScore(wal.creditScore + score);
  wal.readinessPct = clampPct(wal.readinessPct + readiness);
}

function spend(w: World, role: Role, amount: number) {
  if (amount <= 0) throw new DomainError('errors.amount');
  if (w.wallets[role].balance < amount) throw new DomainError('errors.insufficient');
  w.wallets[role].balance -= amount;
}

function disburseLoanIfReady(w: World, loanId: string) {
  const loan = w.loans.find((l) => l.id === loanId)!;
  if (loan.status !== 'pending' || loan.approvals.length < loan.required) return;
  loan.status = 'approved';
  if (loan.borrowerId === 'me') {
    w.wallets.mother.balance += loan.amount;
    w.wallets.mother.activeLoans += 1;
    addTx(w, {
      role: 'mother', type: 'loan_disbursed', amount: loan.amount, direction: 'in',
      title: loan.purpose === 'sha' ? 'SHA contribution loan' : loan.purpose === 'trip' ? 'Health-facility trip loan' : 'Community quick loan',
      counterparty: 'M-SUPU community',
    });
  }
}

export function applyCommand(prev: World, cmd: Command): World {
  const w: World = JSON.parse(JSON.stringify(prev));
  switch (cmd.type) {
    case 'setLanguage':
      w.profile.language = cmd.lang;
      break;
    case 'setRole':
      w.profile.role = cmd.role;
      break;
    case 'setName': {
      const name = cmd.name.trim();
      if (!name) throw new DomainError('errors.name');
      w.profile.fullName = name;
      const me = w.facility.mothers.find((m) => m.id === 'me');
      if (me) me.name = name;
      break;
    }
    case 'setPin':
      w.profile.pinHash = cmd.pinHash;
      break;

    // ---------- Mother / caregiver ----------
    case 'deposit':
      if (cmd.amount < MIN_SAVE) throw new DomainError('errors.minSave');
      w.wallets.mother.balance += cmd.amount;
      addTx(w, { role: 'mother', type: 'deposit', amount: cmd.amount, direction: 'in', title: 'M-Pesa deposit', counterparty: 'M-Pesa', ref: cmd.ref });
      break;
    case 'save': {
      if (cmd.amount < MIN_SAVE) throw new DomainError('errors.minSave');
      const track = w.tracks.find((t) => t.id === cmd.trackId);
      if (!track) throw new DomainError('errors.generic');
      track.current += cmd.amount;
      w.wallets.mother.totalSavings += cmd.amount;
      bump(w, 'mother', 2, 1);
      const me = w.facility.mothers.find((m) => m.id === 'me');
      if (me && track.key === 'safe_arrival') me.fund = track.current;
      addTx(w, { role: 'mother', type: 'savings', amount: cmd.amount, direction: 'internal', title: track.name, counterparty: 'M-Pesa', ref: cmd.ref });
      break;
    }
    case 'pay': {
      spend(w, 'mother', cmd.amount);
      if (cmd.target === 'sha') {
        bump(w, 'mother', 4, 3);
        addTx(w, { role: 'mother', type: 'sha_contribution', amount: cmd.amount, direction: 'out', title: 'SHA contribution', counterparty: 'Social Health Authority', ref: cmd.ref });
      } else if (cmd.target === 'clinic') {
        bump(w, 'mother', 1, 1);
        addTx(w, { role: 'mother', type: 'payment', amount: cmd.amount, direction: 'out', title: 'Clinic payment', counterparty: cmd.counterparty, ref: cmd.ref });
        if (cmd.counterparty === w.facility.name) {
          w.wallets.health_centre.balance += cmd.amount;
          addTx(w, { role: 'health_centre', type: 'payment_received', amount: cmd.amount, direction: 'in', title: 'Clinic payment', counterparty: w.profile.fullName, ref: cmd.ref });
        }
      } else {
        addTx(w, { role: 'mother', type: 'payment', amount: cmd.amount, direction: 'out', title: 'ParaBoda rider payment', counterparty: cmd.counterparty, ref: cmd.ref });
        w.wallets.rider.balance += cmd.amount;
        addTx(w, { role: 'rider', type: 'payment_received', amount: cmd.amount, direction: 'in', title: 'Payment received', counterparty: w.profile.fullName, ref: cmd.ref });
      }
      break;
    }
    case 'requestLoan': {
      if (cmd.amount < 50) throw new DomainError('errors.amount');
      if (w.loans.some((l) => l.borrowerId === 'me' && l.status === 'pending')) throw new DomainError('errors.loanPending');
      if (w.loans.some((l) => l.borrowerId === 'me' && l.status === 'approved')) throw new DomainError('errors.loanActive');
      w.loans.unshift({
        id: uid('loan'), borrowerId: 'me', borrowerName: w.profile.fullName, amount: cmd.amount, purpose: cmd.purpose,
        status: 'pending', approvals: [], required: REQUIRED_APPROVALS, repaid: 0, createdAt: now(),
      });
      break;
    }
    case 'approveLoan': {
      const loan = w.loans.find((l) => l.id === cmd.loanId);
      if (!loan || loan.status !== 'pending') throw new DomainError('errors.generic');
      if (loan.approvals.some((a) => a.approverId === cmd.approverId)) throw new DomainError('errors.alreadyApproved');
      loan.approvals.push({ approverId: cmd.approverId, approverName: cmd.approverName, at: now() });
      disburseLoanIfReady(w, loan.id);
      break;
    }
    case 'declineLoan': {
      const loan = w.loans.find((l) => l.id === cmd.loanId);
      if (loan && loan.status === 'pending') loan.status = 'declined';
      break;
    }
    case 'repayLoan': {
      const loan = w.loans.find((l) => l.id === cmd.loanId);
      if (!loan || loan.status !== 'approved') throw new DomainError('errors.generic');
      const due = loan.amount - loan.repaid;
      const amt = Math.min(cmd.amount, due);
      spend(w, 'mother', amt);
      loan.repaid += amt;
      bump(w, 'mother', 6, 5);
      addTx(w, { role: 'mother', type: 'loan_repayment', amount: amt, direction: 'out', title: 'Loan repayment', counterparty: 'M-SUPU community', ref: cmd.ref });
      if (loan.repaid >= loan.amount) {
        loan.status = 'repaid';
        w.wallets.mother.activeLoans = Math.max(0, w.wallets.mother.activeLoans - 1);
        bump(w, 'mother', 10, 8);
      }
      break;
    }

    // ---------- Emergency ParaBoda (shared by mother, rider, facility) ----------
    case 'requestTrip': {
      if (w.trips.some((t) => t.motherId === 'me' && ['pending', 'accepted', 'picked_up'].includes(t.status)))
        throw new DomainError('errors.tripActive');
      if (!cmd.pickup.trim()) throw new DomainError('errors.pickup');
      const fare = tripFare(cmd.km);
      if (cmd.paidFrom === 'wallet' && w.wallets.mother.balance < fare) throw new DomainError('errors.insufficient');
      if (cmd.paidFrom === 'fund') {
        const fund = w.tracks.find((t) => t.key === 'safe_arrival');
        if (!fund || fund.current < fare) throw new DomainError('errors.fundLow');
      }
      w.trips.unshift({
        id: uid('trip'), motherId: 'me', motherName: w.profile.fullName, motherPhone: w.profile.phone,
        pickup: cmd.pickup.trim(), destination: cmd.destination, km: cmd.km, fare, emergency: true, status: 'pending',
        paidFrom: cmd.paidFrom, receivedByFacility: false, createdAt: now(),
      });
      break;
    }
    case 'cancelTrip': {
      const t = w.trips.find((x) => x.id === cmd.tripId);
      if (t && (t.status === 'pending' || t.status === 'accepted')) t.status = 'cancelled';
      break;
    }
    case 'acceptTrip': {
      const t = w.trips.find((x) => x.id === cmd.tripId);
      if (!t || t.status !== 'pending') throw new DomainError('errors.tripTaken');
      if (cmd.riderId === 'me' && w.trips.some((x) => x.riderId === 'me' && ['accepted', 'picked_up'].includes(x.status)))
        throw new DomainError('errors.riderBusy');
      t.status = 'accepted';
      t.riderId = cmd.riderId;
      t.riderName = cmd.riderName;
      t.riderPlate = cmd.riderPlate;
      t.acceptedAt = now();
      break;
    }
    case 'pickupTrip': {
      const t = w.trips.find((x) => x.id === cmd.tripId);
      if (t && t.status === 'accepted') t.status = 'picked_up';
      break;
    }
    case 'completeTrip': {
      const t = w.trips.find((x) => x.id === cmd.tripId);
      if (!t || (t.status !== 'picked_up' && t.status !== 'accepted')) throw new DomainError('errors.generic');
      t.status = 'completed';
      t.completedAt = now();
      // Mother pays the fare (only tracked when the mother is this user).
      if (t.motherId === 'me') {
        if (t.paidFrom === 'fund') {
          const fund = w.tracks.find((x) => x.key === 'safe_arrival')!;
          fund.current = Math.max(0, fund.current - t.fare);
          w.wallets.mother.totalSavings = Math.max(0, w.wallets.mother.totalSavings - t.fare);
        } else if (t.paidFrom === 'wallet') {
          w.wallets.mother.balance = Math.max(0, w.wallets.mother.balance - t.fare);
        } else {
          w.loans.unshift({
            id: uid('loan'), borrowerId: 'me', borrowerName: w.profile.fullName, amount: t.fare, purpose: 'trip', status: 'approved',
            approvals: [{ approverId: 'auto', approverName: 'Emergency auto-approval', at: now() }], required: 1, repaid: 0, createdAt: now(),
          });
          w.wallets.mother.activeLoans += 1;
        }
        bump(w, 'mother', 8, 5);
        addTx(w, { role: 'mother', type: 'trip_fare', amount: t.fare, direction: t.paidFrom === 'fund' ? 'internal' : 'out', title: `ParaBoda trip (${t.km} km)`, counterparty: t.riderName, ref: cmd.ref });
      }
      // Rider earns the fare (only tracked when the rider is this user).
      if (t.riderId === 'me') {
        let net = t.fare;
        addTx(w, { role: 'rider', type: 'trip_earning', amount: t.fare, direction: 'in', title: 'Trip earnings (ParaBoda)', counterparty: t.motherName, ref: cmd.ref });
        if (w.rider.fuelOutstanding > 0) {
          const repay = Math.min(w.rider.fuelOutstanding, Math.round((t.fare * w.rider.autoRepayPct) / 100));
          if (repay > 0) {
            w.rider.fuelOutstanding -= repay;
            net -= repay;
            addTx(w, { role: 'rider', type: 'fuel_repayment', amount: repay, direction: 'out', title: 'Fuel advance auto-repayment', counterparty: 'M-SUPU Sacco' });
            if (w.rider.fuelOutstanding === 0) w.wallets.rider.activeLoans = Math.max(0, w.wallets.rider.activeLoans - 1);
          }
        }
        if (w.rider.roundUpEnabled) {
          const r = Math.min(roundUpAmount(t.fare), net);
          w.rider.maintenanceBalance += r;
          w.wallets.rider.totalSavings += r;
          net -= r;
          addTx(w, { role: 'rider', type: 'maintenance_roundup', amount: r, direction: 'internal', title: 'Round-up to Maintenance Fund' });
        }
        w.wallets.rider.balance += net;
        bump(w, 'rider', 3, 2);
      }
      break;
    }
    case 'receiveArrival': {
      const t = w.trips.find((x) => x.id === cmd.tripId);
      if (t) t.receivedByFacility = true;
      break;
    }

    // ---------- Rider ----------
    case 'setOnline':
      w.rider.online = cmd.online;
      break;
    case 'takeFuelAdvance': {
      const limit = fuelLimitFor(w.wallets.rider.creditScore);
      if (cmd.amount <= 0) throw new DomainError('errors.amount');
      if (w.rider.fuelOutstanding + cmd.amount > limit) throw new DomainError('errors.fuelLimit');
      if (w.rider.fuelOutstanding === 0) w.wallets.rider.activeLoans += 1;
      w.rider.fuelOutstanding += cmd.amount;
      w.wallets.rider.balance += cmd.amount;
      addTx(w, { role: 'rider', type: 'fuel_advance', amount: cmd.amount, direction: 'in', title: 'Fuel advance', counterparty: 'M-SUPU Sacco', ref: cmd.ref });
      break;
    }
    case 'repayFuel': {
      const amt = Math.min(cmd.amount, w.rider.fuelOutstanding);
      if (amt <= 0) throw new DomainError('errors.nothingDue');
      spend(w, 'rider', amt);
      w.rider.fuelOutstanding -= amt;
      if (w.rider.fuelOutstanding === 0) w.wallets.rider.activeLoans = Math.max(0, w.wallets.rider.activeLoans - 1);
      bump(w, 'rider', 5, 4);
      addTx(w, { role: 'rider', type: 'fuel_repayment', amount: amt, direction: 'out', title: 'Fuel advance repayment', counterparty: 'M-SUPU Sacco', ref: cmd.ref });
      break;
    }
    case 'setRoundUp':
      w.rider.roundUpEnabled = cmd.enabled;
      break;
    case 'withdrawMaintenance': {
      if (cmd.amount <= 0 || cmd.amount > w.rider.maintenanceBalance) throw new DomainError('errors.insufficient');
      w.rider.maintenanceBalance -= cmd.amount;
      w.wallets.rider.totalSavings = Math.max(0, w.wallets.rider.totalSavings - cmd.amount);
      addTx(w, { role: 'rider', type: 'withdrawal', amount: cmd.amount, direction: 'out', title: 'Maintenance Fund → mechanic', counterparty: 'Mechanic (M-Pesa)', ref: cmd.ref });
      break;
    }
    case 'cashOut': {
      spend(w, cmd.role, cmd.amount);
      addTx(w, { role: cmd.role, type: 'withdrawal', amount: cmd.amount, direction: 'out', title: 'Withdraw to M-Pesa', counterparty: 'M-Pesa', ref: cmd.ref });
      break;
    }

    // ---------- Health centre ----------
    case 'confirmDelivery': {
      const m = w.facility.mothers.find((x) => x.id === cmd.motherId);
      if (!m || m.status !== 'expecting') throw new DomainError('errors.generic');
      m.status = 'delivered';
      m.deliveredAt = now();
      w.facility.birthsThisMonth += 1;
      addTx(w, { role: 'health_centre', type: 'fund_release', amount: m.fund, direction: 'internal', title: 'Safe Arrival Fund released', counterparty: m.name, ref: cmd.ref });
      if (m.id === 'me') {
        const fund = w.tracks.find((t) => t.key === 'safe_arrival');
        if (fund && !fund.released) {
          const amt = fund.current;
          fund.released = true;
          fund.locked = false;
          fund.current = 0;
          w.wallets.mother.totalSavings = Math.max(0, w.wallets.mother.totalSavings - amt);
          w.wallets.mother.balance += amt;
          bump(w, 'mother', 15, 10);
          addTx(w, { role: 'mother', type: 'fund_release', amount: amt, direction: 'in', title: 'Safe Arrival Fund unlocked', counterparty: w.facility.name, ref: cmd.ref });
        }
      }
      break;
    }
    case 'receivePayment': {
      if (cmd.amount <= 0) throw new DomainError('errors.amount');
      w.wallets.health_centre.balance += cmd.amount;
      addTx(w, { role: 'health_centre', type: 'payment_received', amount: cmd.amount, direction: 'in', title: 'Caregiver payment (STK)', counterparty: cmd.fromName || cmd.fromPhone, ref: cmd.ref });
      break;
    }

    // ---------- Children & Vaxichamp ----------
    case 'registerChild': {
      const name = cmd.name.trim();
      if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(cmd.dob) || isNaN(Date.parse(cmd.dob))) throw new DomainError('errors.childInput');
      if (cmd.dob > isoDay()) throw new DomainError('errors.childInput');
      const id = uid('child');
      w.children.push({ id, name, dob: cmd.dob });
      for (const s of IMMUNIZATION_SCHEDULE) {
        w.doses.push({ id: uid('dose'), childId: id, code: s.code, name: s.name, scheduledDate: addDays(cmd.dob, s.offsetDays), givenDate: null });
      }
      break;
    }
    case 'markDoseGiven': {
      const d = w.doses.find((x) => x.id === cmd.doseId);
      if (!d || d.givenDate) break;
      const today = isoDay();
      d.givenDate = today;
      const onTime = today <= addDays(d.scheduledDate, 14);
      const pts = onTime ? DOSE_POINTS : Math.floor(DOSE_POINTS / 2);
      w.wallets.mother.rewardPoints += pts;
      bump(w, 'mother', 2, 2);
      break;
    }
    case 'redeem': {
      const perk = PERKS.find((p) => p.code === cmd.perk)!;
      if (w.wallets.mother.rewardPoints < perk.points) throw new DomainError('errors.points');
      w.wallets.mother.rewardPoints -= perk.points;
      w.redemptions.unshift({ id: uid('rdm'), perk: perk.code, points: perk.points, cashValue: perk.cashValue, createdAt: now() });
      w.wallets.mother.balance += perk.cashValue;
      addTx(w, { role: 'mother', type: 'reward', amount: perk.cashValue, direction: 'in', title: perk.code === 'sha' ? 'Vaxichamp: SHA credit' : 'Vaxichamp: free ParaBoda ride', counterparty: 'Vaxichamp' });
      break;
    }
    default: {
      const never: never = cmd;
      throw new Error(`Unknown command ${(never as Command).type}`);
    }
  }
  return w;
}

export function fuelLimit(w: World) {
  return fuelLimitFor(w.wallets.rider.creditScore);
}

export function tripFareFor(km: number) {
  return tripFare(km);
}
