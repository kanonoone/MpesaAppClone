/**
 * Every money movement in the app goes through the amount → confirm → PIN → success
 * flow (AmountView / ConfirmView / CheckMarkAnimation in the Swift clone).
 * A flow is described by a FlowKind plus route params; this file maps it to a
 * config: who it goes to, limits, which payment rail, and the resulting Command.
 */
import type { Command, Role, World } from '@/data/types';
import type { TFn, TKey } from '@/i18n';
import type { IconName } from '@/components/Icon';
import { fuelLimit } from '@/data/domain';
import { MIN_SAVE, SHA_MONTHLY } from '@/lib/pricing';
import { prettyPhone } from '@/lib/format';
import { colors } from '@/theme';

export type FlowKind =
  | 'save' | 'deposit' | 'payClinic' | 'payRider' | 'paySha' | 'repayLoan'
  | 'fuelAdvance' | 'repayFuel' | 'maintenanceWithdraw' | 'cashOut' | 'receivePayment';

export interface FlowParams {
  kind: FlowKind;
  id?: string;
  to?: string;
  phone?: string;
  role?: Role;
}

export interface FlowConfig {
  title: string;
  to: string;
  toSub?: string;
  icon: IconName;
  color: string;
  actionKey: TKey;
  min: number;
  max?: number;
  preset?: number;
  /** stk = M-Pesa Express pull, b2c = payout to M-Pesa, internal = wallet-to-wallet */
  channel: 'stk' | 'b2c' | 'internal';
  stkPhone?: string;
  accountRef: string;
  successKey?: TKey;
  build: (amount: number, ref: string) => Command;
}

export function flowConfig(p: FlowParams, w: World, t: TFn): FlowConfig | null {
  const me = w.profile;
  switch (p.kind) {
    case 'save': {
      const track = w.tracks.find((x) => x.id === p.id) ?? w.tracks[0];
      if (!track) return null;
      const name = trackName(track.key, track.name, t);
      return {
        title: t('mother.saveTo', { name }), to: name, toSub: `M-Pesa ${prettyPhone(me.phone)}`, icon: 'piggy-bank', color: colors.mpesaGreen,
        actionKey: 'action.save', min: MIN_SAVE, max: 70000, channel: 'stk', stkPhone: me.phone, accountRef: track.key.toUpperCase(),
        build: (amount, ref) => ({ type: 'save', trackId: track.id, amount, ref }),
      };
    }
    case 'deposit':
      return {
        title: t('mother.topUp'), to: t('home.healthWallet'), toSub: `M-Pesa ${prettyPhone(me.phone)}`, icon: 'wallet-plus', color: colors.mpesaGreen,
        actionKey: 'action.save', min: MIN_SAVE, max: 70000, channel: 'stk', stkPhone: me.phone, accountRef: 'HEALTH-WALLET',
        build: (amount, ref) => ({ type: 'deposit', amount, ref }),
      };
    case 'payClinic':
      return {
        title: t('mother.payClinic'), to: p.to || w.facility.name, toSub: t('mother.payClinicDesc'), icon: 'hospital-building', color: colors.pay,
        actionKey: 'action.pay', min: 10, max: w.wallets.mother.balance, channel: 'internal', accountRef: 'CLINIC',
        build: (amount, ref) => ({ type: 'pay', target: 'clinic', amount, counterparty: p.to || w.facility.name, ref }),
      };
    case 'payRider':
      return {
        title: t('mother.payRider'), to: p.to || 'ParaBoda rider', toSub: t('mother.payRiderDesc'), icon: 'motorbike', color: colors.pay,
        actionKey: 'action.pay', min: 10, max: w.wallets.mother.balance, channel: 'internal', accountRef: 'RIDER',
        build: (amount, ref) => ({ type: 'pay', target: 'rider', amount, counterparty: p.to || 'ParaBoda rider', ref }),
      };
    case 'paySha':
      return {
        title: t('mother.paySha'), to: 'Social Health Authority', toSub: t('mother.payShaDesc'), icon: 'shield-plus', color: colors.pay,
        actionKey: 'action.pay', min: 10, max: w.wallets.mother.balance, preset: SHA_MONTHLY, channel: 'internal', accountRef: 'SHA',
        build: (amount, ref) => ({ type: 'pay', target: 'sha', amount, counterparty: 'Social Health Authority', ref }),
      };
    case 'repayLoan': {
      const loan = w.loans.find((l) => l.id === p.id);
      if (!loan) return null;
      const due = loan.amount - loan.repaid;
      return {
        title: t('loan.repayTitle'), to: 'M-SUPU community', toSub: t(`loan.purpose_${loan.purpose}` as TKey), icon: 'account-group', color: colors.mshwari,
        actionKey: 'action.repay', min: 1, max: Math.min(due, w.wallets.mother.balance), preset: Math.min(due, w.wallets.mother.balance), channel: 'internal', accountRef: 'LOAN',
        build: (amount, ref) => ({ type: 'repayLoan', loanId: loan.id, amount, ref }),
      };
    }
    case 'fuelAdvance': {
      const available = fuelLimit(w) - w.rider.fuelOutstanding;
      return {
        title: t('rider.takeAdvance'), to: t('rider.fuelAdvance'), toSub: 'M-SUPU Sacco', icon: 'gas-station', color: colors.amber,
        actionKey: 'action.borrow', min: 50, max: Math.max(0, available), channel: 'internal', accountRef: 'FUEL',
        build: (amount, ref) => ({ type: 'takeFuelAdvance', amount, ref }),
      };
    }
    case 'repayFuel':
      return {
        title: t('rider.repayFuel'), to: t('rider.fuelAdvance'), toSub: 'M-SUPU Sacco', icon: 'gas-station', color: colors.amber,
        actionKey: 'action.repay', min: 1, max: Math.min(w.rider.fuelOutstanding, w.wallets.rider.balance), preset: Math.min(w.rider.fuelOutstanding, w.wallets.rider.balance),
        channel: 'internal', accountRef: 'FUEL',
        build: (amount, ref) => ({ type: 'repayFuel', amount, ref }),
      };
    case 'maintenanceWithdraw':
      return {
        title: t('rider.payMechanic'), to: p.to || 'Mechanic', toSub: t('rider.maintenanceFund'), icon: 'wrench', color: colors.purple,
        actionKey: 'action.pay', min: 10, max: w.rider.maintenanceBalance, channel: 'b2c', stkPhone: p.phone || me.phone, accountRef: 'MAINT',
        build: (amount, ref) => ({ type: 'withdrawMaintenance', amount, ref }),
      };
    case 'cashOut': {
      const role = p.role ?? me.role ?? 'rider';
      return {
        title: t('transact.withdraw'), to: `M-Pesa ${prettyPhone(me.phone)}`, toSub: me.fullName, icon: 'cash-fast', color: colors.withdraw,
        actionKey: 'action.withdraw', min: 10, max: w.wallets[role].balance, channel: 'b2c', stkPhone: me.phone, accountRef: 'WITHDRAW',
        build: (amount, ref) => ({ type: 'cashOut', role, amount, ref }),
      };
    }
    case 'receivePayment':
      return {
        title: t('hc.receivePayment'), to: p.to || prettyPhone(p.phone ?? ''), toSub: prettyPhone(p.phone ?? ''), icon: 'cellphone-arrow-down', color: colors.mpesaGreen,
        actionKey: 'action.request', min: 10, max: 150000, channel: 'stk', stkPhone: p.phone, accountRef: 'FACILITY',
        build: (amount, ref) => ({ type: 'receivePayment', fromName: p.to ?? '', fromPhone: p.phone ?? '', amount, ref }),
      };
  }
}

export function trackName(key: string, fallback: string, t: TFn): string {
  if (key === 'safe_arrival') return t('mother.safeArrival');
  if (key === 'baby_shield') return t('mother.babyShield');
  if (key === 'household') return t('mother.household');
  return fallback;
}
