import type { Lang } from '@/data/types';

/** "KSh 1,250.00" (M-Pesa style). */
export function ksh(amount: number, opts: { decimals?: boolean; sign?: boolean } = {}): string {
  const { decimals = true, sign = false } = opts;
  const abs = Math.abs(amount);
  const fixed = decimals ? abs.toFixed(2) : Math.round(abs).toString();
  const [int, dec] = fixed.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const prefix = sign ? (amount < 0 ? '-' : '+') : amount < 0 ? '-' : '';
  return `${prefix}KSh ${grouped}${dec ? '.' + dec : ''}`;
}

const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  sw: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ago', 'Sep', 'Okt', 'Nov', 'Des'],
};

export function shortDate(iso: string, lang: Lang = 'en'): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[lang][d.getMonth()]}`;
}

export function dateTime(iso: string, lang: Lang = 'en'): string {
  const d = new Date(iso);
  const h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  const h12 = ((h + 11) % 12) + 1;
  return `${shortDate(iso, lang)}, ${h12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Local calendar day as YYYY-MM-DD (not UTC, so Kenyan mornings bucket correctly). */
export function isoDay(d: Date = new Date()): string {
  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function localDay(iso: string): string {
  return isoDay(new Date(iso));
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  d.setDate(d.getDate() + days);
  return isoDay(d);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

/** Kenyan MSISDN normaliser: 0712..., 712..., +254712... -> 254712345678 */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  let local = digits;
  if (local.startsWith('254')) local = local.slice(3);
  if (local.startsWith('0')) local = local.slice(1);
  if (!/^(7|1)\d{8}$/.test(local)) return null;
  return `254${local}`;
}

export function prettyPhone(msisdn: string): string {
  const local = msisdn.startsWith('254') ? '0' + msisdn.slice(3) : msisdn;
  return local.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
}

/** M-Pesa-like 10 char receipt reference, e.g. "SLK4H7Q2ZP". */
export function receiptRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  let out = 'M';
  for (let i = 0; i < 9; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

/** RFC 4122 v4-style id, so rows can go straight into Supabase uuid columns. */
export function uid(_prefix = 'id'): string {
  const hex = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) out += '-';
    else if (i === 14) out += '4';
    else if (i === 19) out += hex[(Math.random() * 4) | 8];
    else out += hex[(Math.random() * 16) | 0];
  }
  return out;
}

export function greetingKey(d: Date = new Date()): 'home.morning' | 'home.afternoon' | 'home.evening' {
  const h = d.getHours();
  if (h < 12) return 'home.morning';
  if (h < 17) return 'home.afternoon';
  return 'home.evening';
}
