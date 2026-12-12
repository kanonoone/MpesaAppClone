/**
 * Supabase implementation of DataService. Enabled when EXPO_PUBLIC_SUPABASE_URL and
 * EXPO_PUBLIC_SUPABASE_ANON_KEY are set. Schema + RLS: supabase/schema.sql.
 *
 * Model: the UI runs the same pure `applyCommand` as the demo store, then this class
 * syncs the rows the user owns (diff by id). Effects on OTHER users' money (loan
 * disbursement after the 2nd approval, Safe Arrival release on delivery) are done by
 * SECURITY DEFINER triggers in schema.sql, never by the client.
 *
 * TODO(production): move every balance mutation into Postgres RPCs / Edge Functions so
 * clients can never write `wallets.balance` directly (schema.sql has the same TODO).
 */
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { applyCommand, DomainError } from './domain';
import { FACILITY_NAME, seedWorld } from './seed';
import type { DataService, Session } from './DataService';
import type { Command, FacilityMother, LoanRequest, Role, SavingsTrack, Trip, Tx, Wallet, World } from './types';

const ROLE_TO_DB: Record<Role, string> = { mother: 'caregiver', rider: 'rider', health_centre: 'health_centre' };
const DB_TO_ROLE: Record<string, Role> = { caregiver: 'mother', rider: 'rider', health_centre: 'health_centre' };

type Row = Record<string, any>;

export class SupabaseService implements DataService {
  readonly mode = 'supabase' as const;
  private sb: SupabaseClient;
  private uid = '';

  constructor(url: string, anonKey: string) {
    this.sb = createClient(url, anonKey, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
    });
  }

  private me = (id: string | null | undefined) => (id && id === this.uid ? 'me' : id ?? '');
  private real = (id: string | undefined) => (id === 'me' ? this.uid : id ?? null);

  async getSession(): Promise<Session | null> {
    const { data } = await this.sb.auth.getSession();
    const u = data.session?.user;
    if (!u) return null;
    this.uid = u.id;
    return { userId: u.id, phone: (u.phone ?? '').replace(/^\+/, '') };
  }

  /** Requires an SMS provider (e.g. Africa's Talking/Twilio) configured in Supabase Auth → Phone. */
  async requestOtp(phone: string): Promise<void> {
    const { error } = await this.sb.auth.signInWithOtp({ phone: `+${phone}` });
    if (error) throw new Error(error.message);
  }

  async verifyOtp(phone: string, code: string): Promise<Session> {
    const { data, error } = await this.sb.auth.verifyOtp({ phone: `+${phone}`, token: code, type: 'sms' });
    if (error || !data.user) throw new DomainError('errors.otp');
    this.uid = data.user.id;
    return { userId: data.user.id, phone };
  }

  async signOut(): Promise<void> {
    await this.sb.auth.signOut();
  }

  async reset(): Promise<void> {
    // Server data is the source of truth; nothing to wipe locally beyond the auth session.
  }

  async load(session: Session): Promise<World> {
    this.uid = session.userId;
    const sb = this.sb;
    const uid = session.userId;
    const [profile, roles, wallets, txs, tracks, myLoans, pendingLoans, approvals, trips, children, redemptions, regs] = await Promise.all([
      sb.from('profiles').select('*').eq('id', uid).maybeSingle(),
      sb.from('user_roles').select('role').eq('user_id', uid),
      sb.from('wallets').select('*').eq('user_id', uid),
      sb.from('transactions').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(200),
      sb.from('savings_tracks').select('*').eq('user_id', uid),
      sb.from('loan_requests').select('*').eq('caregiver_id', uid).order('created_at', { ascending: false }),
      sb.from('loan_requests').select('*, profiles:caregiver_id(full_name)').eq('status', 'pending').neq('caregiver_id', uid).limit(30),
      sb.from('loan_approvals').select('*'),
      sb.from('trip_requests').select('*, profiles:caregiver_id(full_name, phone)').order('created_at', { ascending: false }).limit(50),
      sb.from('children').select('*, immunization_doses(*)').eq('caregiver_id', uid),
      sb.from('redemptions').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
      sb.from('facility_registrations').select('*, profiles:mother_id(full_name, phone)').limit(100),
    ]);
    for (const r of [profile, roles, wallets, txs, tracks, myLoans, trips, children]) {
      if (r.error) throw new Error(r.error.message);
    }

    // Start from the seed shape so UI-only defaults (vaccine stock etc.) exist, then overwrite with real rows.
    const base = seedWorld({ id: 'me', phone: session.phone, fullName: profile.data?.full_name ?? '' });
    const p = profile.data as Row | null;
    const dbRole = (roles.data ?? [])[0]?.role as string | undefined;

    const w: World = {
      ...base,
      profile: {
        id: 'me',
        fullName: p?.full_name ?? '',
        phone: session.phone,
        role: dbRole ? DB_TO_ROLE[dbRole] ?? null : null,
        language: (p?.preferred_language as 'en' | 'sw') ?? 'en',
        pinHash: p?.pin_hash ?? null,
      },
      txs: (txs.data ?? []).map((t: Row): Tx => ({
        id: t.id, role: DB_TO_ROLE[t.role] ?? 'mother', type: t.type, amount: Number(t.amount), direction: t.direction ?? 'out',
        title: t.description ?? t.type, counterparty: t.counterparty ?? undefined, ref: t.reference ?? '', createdAt: t.created_at,
      })),
      tracks: (tracks.data ?? []).map((t: Row): SavingsTrack => ({
        id: t.id, key: t.category, name: t.name, current: Number(t.current_amount), target: Number(t.target_amount), locked: !!t.locked, released: !!t.released,
      })),
      loans: [...(myLoans.data ?? []), ...(pendingLoans.data ?? [])].map((l: Row): LoanRequest => ({
        id: l.id, borrowerId: this.me(l.caregiver_id), borrowerName: l.profiles?.full_name ?? p?.full_name ?? 'Caregiver', amount: Number(l.amount),
        purpose: l.purpose, status: l.status, required: l.required_approvals ?? 2, repaid: Number(l.repaid_amount ?? 0), createdAt: l.created_at,
        approvals: (approvals.data ?? []).filter((a: Row) => a.loan_id === l.id).map((a: Row) => ({ approverId: this.me(a.approver_id), approverName: a.approver_name ?? '', at: a.created_at })),
      })),
      trips: (trips.data ?? []).map((t: Row): Trip => ({
        id: t.id, motherId: this.me(t.caregiver_id), motherName: t.profiles?.full_name ?? 'Mother', motherPhone: t.profiles?.phone ?? '',
        pickup: t.pickup_location, destination: t.destination ?? FACILITY_NAME, km: Number(t.distance_km ?? 0), fare: Number(t.unit_cost ?? 0),
        emergency: !!t.emergency, status: t.status, paidFrom: t.paid_from ?? 'wallet', riderId: t.rider_id ? this.me(t.rider_id) : undefined,
        riderName: t.rider_name ?? undefined, riderPlate: t.rider_plate ?? undefined, receivedByFacility: !!t.received_by_facility,
        createdAt: t.created_at, acceptedAt: t.accepted_at ?? undefined, completedAt: t.completed_at ?? undefined,
      })),
      children: (children.data ?? []).map((c: Row) => ({ id: c.id, name: c.name, dob: c.date_of_birth })),
      doses: (children.data ?? []).flatMap((c: Row) =>
        (c.immunization_doses ?? []).map((d: Row) => ({ id: d.id, childId: c.id, code: d.vaccine_code, name: d.vaccine_name, scheduledDate: d.scheduled_date, givenDate: d.given_date })),
      ),
      redemptions: (redemptions.data ?? []).map((r: Row) => ({ id: r.id, perk: r.perk_code, points: r.points_spent, cashValue: Number(r.cash_value), createdAt: r.created_at })),
      pregnancy: { weeks: p?.pregnancy_weeks ?? base.pregnancy.weeks, dueDate: p?.due_date ?? base.pregnancy.dueDate, facilityName: FACILITY_NAME },
    };

    for (const role of ['mother', 'rider', 'health_centre'] as Role[]) {
      const row = (wallets.data ?? []).find((x: Row) => x.role === ROLE_TO_DB[role]);
      if (row) {
        w.wallets[role] = {
          role, balance: Number(row.balance), totalSavings: Number(row.total_savings), creditScore: row.credit_score,
          readinessPct: row.readiness_pct, rewardPoints: row.reward_points ?? 0, activeLoans: row.active_loans ?? 0,
        };
        if (role === 'rider') {
          w.rider = {
            ...w.rider, online: !!row.online, fuelOutstanding: Number(row.fuel_outstanding ?? 0), maintenanceBalance: Number(row.maintenance_balance ?? 0),
            maintenanceTarget: Number(row.maintenance_target ?? 3000), roundUpEnabled: row.round_up_enabled ?? true,
          };
        }
      } else {
        w.wallets[role] = { role, balance: 0, totalSavings: 0, creditScore: 500, readinessPct: 0, rewardPoints: 0, activeLoans: 0 };
      }
    }
    if (w.tracks.length === 0) w.tracks = base.tracks.map((t) => ({ ...t, current: 0 }));
    if (!regs.error && regs.data) {
      w.facility.mothers = regs.data.map((r: Row): FacilityMother => ({
        id: this.me(r.mother_id), name: r.profiles?.full_name ?? 'Mother', phone: r.profiles?.phone ?? '', weeks: r.weeks ?? 0,
        fund: Number(r.fund_snapshot ?? 0), status: r.status, deliveredAt: r.delivered_at ?? undefined,
      }));
      w.facility.mothersRegistered = regs.data.length;
    }
    return w;
  }

  async execute(world: World, cmd: Command): Promise<World> {
    const next = applyCommand(world, cmd);
    await this.sync(world, next, cmd);
    return next;
  }

  /** Persist what changed between two worlds, limited to rows RLS lets this user write. */
  private async sync(prev: World, next: World, cmd: Command) {
    const sb = this.sb;
    const uid = this.uid;
    const changed = <T extends { id: string }>(a: T[], b: T[]) => b.filter((x) => JSON.stringify(a.find((y) => y.id === x.id)) !== JSON.stringify(x));
    const ops: PromiseLike<{ error: any }>[] = [];

    if (JSON.stringify(prev.profile) !== JSON.stringify(next.profile)) {
      ops.push(sb.from('profiles').upsert({ id: uid, full_name: next.profile.fullName, phone: next.profile.phone, preferred_language: next.profile.language, pin_hash: next.profile.pinHash }));
      if (next.profile.role && next.profile.role !== prev.profile.role) {
        ops.push(sb.from('user_roles').upsert({ user_id: uid, role: ROLE_TO_DB[next.profile.role] }, { onConflict: 'user_id,role' }));
      }
    }
    for (const role of ['mother', 'rider', 'health_centre'] as Role[]) {
      const a = prev.wallets[role], b: Wallet = next.wallets[role];
      const riderChanged = role === 'rider' && JSON.stringify(prev.rider) !== JSON.stringify(next.rider);
      if (JSON.stringify(a) !== JSON.stringify(b) || riderChanged) {
        ops.push(sb.from('wallets').upsert({
          user_id: uid, role: ROLE_TO_DB[role], balance: b.balance, total_savings: b.totalSavings, credit_score: b.creditScore,
          readiness_pct: b.readinessPct, reward_points: b.rewardPoints, active_loans: b.activeLoans,
          ...(role === 'rider' ? { online: next.rider.online, fuel_outstanding: next.rider.fuelOutstanding, maintenance_balance: next.rider.maintenanceBalance, maintenance_target: next.rider.maintenanceTarget, round_up_enabled: next.rider.roundUpEnabled } : {}),
        }, { onConflict: 'user_id,role' }));
      }
    }
    const newTx = next.txs.filter((t) => !prev.txs.some((p) => p.id === t.id));
    if (newTx.length) {
      ops.push(sb.from('transactions').insert(newTx.map((t) => ({ id: t.id, user_id: uid, role: ROLE_TO_DB[t.role], type: t.type, amount: t.amount, direction: t.direction, description: t.title, counterparty: t.counterparty ?? null, reference: t.ref, created_at: t.createdAt }))));
    }
    const tr = changed(prev.tracks, next.tracks);
    if (tr.length) ops.push(sb.from('savings_tracks').upsert(tr.map((t) => ({ id: t.id, user_id: uid, name: t.name, category: t.key, current_amount: t.current, target_amount: t.target, locked: t.locked, released: t.released }))));

    for (const l of changed(prev.loans, next.loans)) {
      if (l.borrowerId === 'me') {
        ops.push(sb.from('loan_requests').upsert({ id: l.id, caregiver_id: uid, amount: l.amount, purpose: l.purpose, status: l.status, required_approvals: l.required, repaid_amount: l.repaid, created_at: l.createdAt }));
      }
      const before = prev.loans.find((x) => x.id === l.id);
      const mine = l.approvals.filter((a) => a.approverId === 'me' && !before?.approvals.some((b) => b.approverId === 'me'));
      // The approval trigger updates approvals_count/status and disburses on the 2nd approval.
      for (const a of mine) ops.push(sb.from('loan_approvals').insert({ loan_id: l.id, approver_id: uid, approver_name: a.approverName }));
      if (cmd.type === 'declineLoan' && l.borrowerId !== 'me') ops.push(sb.rpc('decline_loan', { p_loan_id: l.id }));
    }
    for (const t of changed(prev.trips, next.trips)) {
      const row = {
        id: t.id, caregiver_id: this.real(t.motherId), rider_id: this.real(t.riderId), rider_name: t.riderName ?? null, rider_plate: t.riderPlate ?? null,
        pickup_location: t.pickup, destination: t.destination, distance_km: t.km, unit_cost: t.fare, emergency: t.emergency, paid_from: t.paidFrom,
        status: t.status, received_by_facility: t.receivedByFacility, created_at: t.createdAt, accepted_at: t.acceptedAt ?? null, completed_at: t.completedAt ?? null,
      };
      ops.push(t.motherId === 'me' ? sb.from('trip_requests').upsert(row) : sb.from('trip_requests').update(row).eq('id', t.id));
    }
    const ch = changed(prev.children, next.children);
    if (ch.length) ops.push(sb.from('children').upsert(ch.map((c) => ({ id: c.id, caregiver_id: uid, name: c.name, date_of_birth: c.dob }))));
    const ds = changed(prev.doses, next.doses);
    if (ds.length) ops.push(sb.from('immunization_doses').upsert(ds.map((d) => ({ id: d.id, child_id: d.childId, vaccine_code: d.code, vaccine_name: d.name, scheduled_date: d.scheduledDate, given_date: d.givenDate, status: d.givenDate ? 'given' : 'pending' }))));
    const rd = next.redemptions.filter((r) => !prev.redemptions.some((p) => p.id === r.id));
    if (rd.length) ops.push(sb.from('redemptions').insert(rd.map((r) => ({ id: r.id, user_id: uid, perk_code: r.perk, perk_label: r.perk, points_spent: r.points, cash_value: r.cashValue, status: 'completed' }))));
    if (cmd.type === 'confirmDelivery') {
      // Trigger `release_safe_arrival` credits the mother's wallet server-side.
      ops.push(sb.from('facility_registrations').update({ status: 'delivered', delivered_at: new Date().toISOString() }).eq('mother_id', this.real(cmd.motherId)));
    }

    // Children must exist before their doses (FK), so run children first.
    const results = [];
    for (const op of ops) results.push(await op);
    const failed = results.find((r) => r.error);
    if (failed) throw new Error(failed.error.message ?? 'Supabase write failed');
  }
}

