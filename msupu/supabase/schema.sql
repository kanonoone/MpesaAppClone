-- =====================================================================
-- M-SUPU — Supabase schema (Postgres) with Row Level Security
-- Matches the prototype tables: profiles, user_roles, wallets, transactions,
-- savings_tracks, loan_requests, loan_approvals, trip_requests, children,
-- immunization_doses, redemptions — plus facility_registrations for the
-- Health Centre birth trigger.
--
-- Run in Supabase → SQL Editor on a fresh project. Phone OTP needs
-- Auth → Providers → Phone enabled with an SMS provider.
--
-- SECURITY NOTE (MVP): owners may still update their own `wallets` row so the
-- demo-parity client works. Before real money: revoke client UPDATE on
-- wallets.balance and move every balance change into SECURITY DEFINER RPCs or
-- Edge Functions driven by M-Pesa Daraja callbacks. Holding member funds
-- requires a SACCO/CBK-licensed partner.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Enums ----------
do $$ begin
  create type public.app_role as enum ('caregiver', 'rider', 'health_centre', 'chv', 'donor', 'admin');
exception when duplicate_object then null; end $$;

-- ---------- Profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'sw')),
  pin_hash text,                       -- TODO: verify server-side (bcrypt/argon2), never trust the client hash
  pregnancy_weeks int check (pregnancy_weeks between 0 and 45),
  due_date date,
  facility_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- Helper used by policies (SECURITY DEFINER avoids recursive RLS on user_roles).
create or replace function public.has_role(_user uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user and role = _role);
$$;

-- ---------- Facilities ----------
create table if not exists public.facilities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  county text,
  created_at timestamptz not null default now()
);

-- ---------- Wallets (one row per user per role) ----------
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null default 'caregiver',
  balance numeric(12,2) not null default 0 check (balance >= 0),
  total_savings numeric(12,2) not null default 0,
  credit_score int not null default 500 check (credit_score between 300 and 850),
  readiness_pct int not null default 0 check (readiness_pct between 0 and 100),
  trust_level text not null default 'Silver',
  active_loans int not null default 0,
  reward_points int not null default 0,
  -- rider extras
  online boolean not null default false,
  fuel_outstanding numeric(12,2) not null default 0,
  maintenance_balance numeric(12,2) not null default 0,
  maintenance_target numeric(12,2) not null default 3000,
  round_up_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (user_id, role)
);

-- ---------- Transactions (append-only ledger per user) ----------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null default 'caregiver',
  type text not null,                  -- deposit | savings | payment | sha_contribution | loan_disbursed | loan_repayment | trip_fare | trip_earning | fuel_advance | fuel_repayment | maintenance_roundup | payment_received | fund_release | withdrawal | reward | gift
  amount numeric(12,2) not null check (amount >= 0),
  direction text not null default 'out' check (direction in ('in', 'out', 'internal')),
  description text,
  counterparty text,
  reference text,                      -- M-Pesa receipt / internal ref
  mpesa_checkout_request_id text,      -- set by the Daraja edge function
  created_at timestamptz not null default now()
);
create index if not exists transactions_user_created on public.transactions (user_id, created_at desc);

-- ---------- Savings tracks ----------
create table if not exists public.savings_tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category text not null default 'custom' check (category in ('safe_arrival', 'baby_shield', 'household', 'custom')),
  current_amount numeric(12,2) not null default 0 check (current_amount >= 0),
  target_amount numeric(12,2) not null default 0,
  locked boolean not null default true,
  released boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Community loans ----------
create table if not exists public.loan_requests (
  id uuid primary key default gen_random_uuid(),
  caregiver_id uuid not null references auth.users (id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  purpose text not null default 'quick' check (purpose in ('quick', 'sha', 'trip')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'repaid')),
  approvals_count int not null default 0,
  required_approvals int not null default 2,
  repaid_amount numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.loan_approvals (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loan_requests (id) on delete cascade,
  approver_id uuid not null references auth.users (id) on delete cascade,
  approver_name text,
  created_at timestamptz not null default now(),
  unique (loan_id, approver_id)
);

-- ---------- ParaBoda trips ----------
create table if not exists public.trip_requests (
  id uuid primary key default gen_random_uuid(),
  caregiver_id uuid not null references auth.users (id) on delete cascade,
  rider_id uuid references auth.users (id),
  rider_name text,
  rider_plate text,
  pickup_location text not null,
  destination text,
  distance_km numeric(6,2),
  unit_cost numeric(12,2),             -- fare shown to the mother before the ride
  emergency boolean not null default true,
  paid_from text not null default 'wallet' check (paid_from in ('fund', 'wallet', 'loan')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'picked_up', 'completed', 'cancelled')),
  received_by_facility boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  completed_at timestamptz
);
create index if not exists trip_requests_status on public.trip_requests (status, created_at desc);

-- ---------- Children & immunization ----------
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  caregiver_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  date_of_birth date not null,
  gender text,
  created_at timestamptz not null default now()
);

create table if not exists public.immunization_doses (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  vaccine_code text not null,
  vaccine_name text not null,
  scheduled_date date not null,
  given_date date,
  status text not null default 'pending' check (status in ('pending', 'given', 'missed')),
  created_at timestamptz not null default now()
);

-- ---------- Vaxichamp redemptions ----------
create table if not exists public.redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  perk_code text not null,
  perk_label text,
  points_spent int not null check (points_spent > 0),
  cash_value numeric(12,2) not null default 0,
  status text not null default 'completed',
  created_at timestamptz not null default now()
);

-- ---------- Facility registrations (birth trigger) ----------
create table if not exists public.facility_registrations (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid references public.facilities (id),
  mother_id uuid not null references auth.users (id) on delete cascade,
  weeks int,
  fund_snapshot numeric(12,2) not null default 0,
  status text not null default 'expecting' check (status in ('expecting', 'delivered')),
  delivered_at timestamptz,
  confirmed_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  unique (mother_id, facility_id)
);

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.facilities enable row level security;
alter table public.wallets enable row level security;
alter table public.transactions enable row level security;
alter table public.savings_tracks enable row level security;
alter table public.loan_requests enable row level security;
alter table public.loan_approvals enable row level security;
alter table public.trip_requests enable row level security;
alter table public.children enable row level security;
alter table public.immunization_doses enable row level security;
alter table public.redemptions enable row level security;
alter table public.facility_registrations enable row level security;

-- profiles: own row; health centres / CHVs / riders can read names+phones they deal with
create policy profiles_self on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_staff_read on public.profiles for select using (
  public.has_role(auth.uid(), 'health_centre') or public.has_role(auth.uid(), 'chv') or public.has_role(auth.uid(), 'rider')
);

-- user_roles: users manage their own role rows (switching role in Services); admin role cannot be self-granted
create policy roles_self_read on public.user_roles for select using (user_id = auth.uid());
create policy roles_self_insert on public.user_roles for insert with check (user_id = auth.uid() and role <> 'admin');
create policy roles_self_delete on public.user_roles for delete using (user_id = auth.uid());

create policy facilities_read on public.facilities for select using (auth.role() = 'authenticated');

-- wallets / transactions / tracks / children / redemptions: owner only
create policy wallets_owner on public.wallets for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy tx_owner_read on public.transactions for select using (user_id = auth.uid());
create policy tx_owner_insert on public.transactions for insert with check (user_id = auth.uid());
create policy tracks_owner on public.savings_tracks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy children_owner on public.children for all using (caregiver_id = auth.uid()) with check (caregiver_id = auth.uid());
create policy doses_owner on public.immunization_doses for all
  using (exists (select 1 from public.children c where c.id = child_id and c.caregiver_id = auth.uid()))
  with check (exists (select 1 from public.children c where c.id = child_id and c.caregiver_id = auth.uid()));
create policy doses_staff_read on public.immunization_doses for select using (public.has_role(auth.uid(), 'health_centre') or public.has_role(auth.uid(), 'chv'));
create policy redemptions_owner on public.redemptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- loans: borrower manages own; approvers (health centre / CHV) can read pending loans
create policy loans_borrower on public.loan_requests for all using (caregiver_id = auth.uid()) with check (caregiver_id = auth.uid());
create policy loans_approver_read on public.loan_requests for select using (
  status = 'pending' and (public.has_role(auth.uid(), 'health_centre') or public.has_role(auth.uid(), 'chv'))
);
-- approvals: approvers insert their own approval, never on their own loan
create policy approvals_insert on public.loan_approvals for insert with check (
  approver_id = auth.uid()
  and (public.has_role(auth.uid(), 'health_centre') or public.has_role(auth.uid(), 'chv'))
  and not exists (select 1 from public.loan_requests l where l.id = loan_id and l.caregiver_id = auth.uid())
);
create policy approvals_read on public.loan_approvals for select using (
  approver_id = auth.uid()
  or exists (select 1 from public.loan_requests l where l.id = loan_id and l.caregiver_id = auth.uid())
  or public.has_role(auth.uid(), 'health_centre') or public.has_role(auth.uid(), 'chv')
);

-- trips: mother owns hers; riders see pending + their own; facility staff see all referrals
create policy trips_mother on public.trip_requests for all using (caregiver_id = auth.uid()) with check (caregiver_id = auth.uid());
create policy trips_rider_read on public.trip_requests for select using (
  public.has_role(auth.uid(), 'rider') and (status = 'pending' or rider_id = auth.uid())
);
create policy trips_rider_update on public.trip_requests for update
  using (public.has_role(auth.uid(), 'rider') and (status = 'pending' or rider_id = auth.uid()))
  with check (rider_id = auth.uid());
create policy trips_facility_read on public.trip_requests for select using (public.has_role(auth.uid(), 'health_centre'));
create policy trips_facility_update on public.trip_requests for update using (public.has_role(auth.uid(), 'health_centre'));

-- facility registrations: mother reads hers; facility staff manage
create policy regs_mother_read on public.facility_registrations for select using (mother_id = auth.uid());
create policy regs_facility on public.facility_registrations for all
  using (public.has_role(auth.uid(), 'health_centre')) with check (public.has_role(auth.uid(), 'health_centre'));

-- =====================================================================
-- Server-side money effects (SECURITY DEFINER triggers / RPCs)
-- =====================================================================

-- 1) Count approvals; on reaching the threshold approve + disburse to the borrower.
create or replace function public.on_loan_approval()
returns trigger language plpgsql security definer set search_path = public as $$
declare l public.loan_requests;
begin
  update public.loan_requests set approvals_count = approvals_count + 1
    where id = new.loan_id and status = 'pending' returning * into l;
  if l.id is not null and l.approvals_count >= l.required_approvals then
    update public.loan_requests set status = 'approved' where id = l.id;
    insert into public.wallets (user_id, role) values (l.caregiver_id, 'caregiver') on conflict (user_id, role) do nothing;
    update public.wallets set balance = balance + l.amount, active_loans = active_loans + 1, updated_at = now()
      where user_id = l.caregiver_id and role = 'caregiver';
    insert into public.transactions (user_id, role, type, amount, direction, description, counterparty)
      values (l.caregiver_id, 'caregiver', 'loan_disbursed', l.amount, 'in',
              case l.purpose when 'sha' then 'SHA contribution loan' when 'trip' then 'Health-facility trip loan' else 'Community quick loan' end,
              'M-SUPU community');
  end if;
  return new;
end $$;
drop trigger if exists trg_loan_approval on public.loan_approvals;
create trigger trg_loan_approval after insert on public.loan_approvals for each row execute function public.on_loan_approval();

-- 2) Decline (approver action on someone else's loan).
create or replace function public.decline_loan(p_loan_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (public.has_role(auth.uid(), 'health_centre') or public.has_role(auth.uid(), 'chv')) then
    raise exception 'not an approver';
  end if;
  update public.loan_requests set status = 'declined' where id = p_loan_id and status = 'pending' and caregiver_id <> auth.uid();
end $$;

-- 3) Birth trigger: facility confirms delivery → release the mother's Safe Arrival Fund.
create or replace function public.release_safe_arrival()
returns trigger language plpgsql security definer set search_path = public as $$
declare t public.savings_tracks;
begin
  if new.status = 'delivered' and old.status <> 'delivered' then
    new.confirmed_by := auth.uid();
    select * into t from public.savings_tracks
      where user_id = new.mother_id and category = 'safe_arrival' and released = false limit 1 for update;
    if t.id is not null then
      update public.savings_tracks set released = true, locked = false, current_amount = 0 where id = t.id;
      insert into public.wallets (user_id, role) values (new.mother_id, 'caregiver') on conflict (user_id, role) do nothing;
      update public.wallets set balance = balance + t.current_amount,
             total_savings = greatest(0, total_savings - t.current_amount), updated_at = now()
        where user_id = new.mother_id and role = 'caregiver';
      insert into public.transactions (user_id, role, type, amount, direction, description, counterparty)
        values (new.mother_id, 'caregiver', 'fund_release', t.current_amount, 'in', 'Safe Arrival Fund unlocked', 'Health facility');
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_release_safe_arrival on public.facility_registrations;
create trigger trg_release_safe_arrival before update on public.facility_registrations for each row execute function public.release_safe_arrival();

-- 4) New users get a profile row automatically.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, phone) values (new.id, new.phone) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Realtime (optional): riders get new pending trips, mothers see loan status changes.
-- alter publication supabase_realtime add table public.trip_requests, public.loan_requests;
