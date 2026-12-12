/**
 * The ONE place money enters or leaves M-SUPU.
 *
 *  - stkPush(): M-Pesa Express (Lipa na M-Pesa Online) — pulls money from the user's
 *    M-Pesa into M-SUPU (save, deposit, SHA, caregiver → facility payments).
 *  - b2cPayout(): Business-to-Customer — pushes money out to an M-Pesa number
 *    (rider cash-out, facility cash-out, maintenance fund → mechanic).
 *
 * Demo mode simulates both (no network, no real money).
 *
 * TODO(server): implement two Supabase Edge Functions — `mpesa-stk-push` and
 * `mpesa-b2c` — that hold the Daraja consumer key/secret, passkey, shortcode and
 * initiator credentials as function secrets, call
 *   POST https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest
 *   POST https://sandbox.safaricom.co.ke/mpesa/b2c/v3/paymentrequest
 * and receive Safaricom's callbacks (CallBackURL / ResultURL) to mark the
 * transaction paid. NEVER put Daraja secrets in this app: anything bundled into
 * the APK (including EXPO_PUBLIC_* env vars) can be extracted.
 */
import { createClient } from '@supabase/supabase-js';
import { receiptRef } from '@/lib/format';

export type PaymentResult =
  | { ok: true; ref: string; simulated: boolean }
  | { ok: false; reason: 'cancelled' | 'insufficient' | 'timeout' | 'not_configured' | 'error'; message?: string };

export interface StkPushRequest {
  phone: string; // 2547XXXXXXXX
  amount: number; // whole KSh
  accountRef: string; // e.g. "SAFE-ARRIVAL"
  description: string;
}

export interface B2CRequest {
  phone: string;
  amount: number;
  remarks: string;
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const live = !!(url && anon);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function invoke(fn: string, body: object): Promise<PaymentResult> {
  try {
    const sb = createClient(url!, anon!);
    const { data, error } = await sb.functions.invoke(fn, { body });
    if (error) return { ok: false, reason: 'not_configured', message: error.message };
    // Edge function should return { ref } once Safaricom confirms (or poll a status endpoint).
    return { ok: true, ref: (data as { ref?: string })?.ref ?? receiptRef(), simulated: false };
  } catch (e) {
    return { ok: false, reason: 'error', message: (e as Error).message };
  }
}

export const payments = {
  isLive: live,

  /** Ask Safaricom to show the M-Pesa PIN prompt on the user's phone. */
  async stkPush(req: StkPushRequest): Promise<PaymentResult> {
    if (req.amount < 1 || !Number.isFinite(req.amount)) return { ok: false, reason: 'error', message: 'Invalid amount' };
    if (live) return invoke('mpesa-stk-push', { ...req, amount: Math.round(req.amount) });
    await sleep(1200); // simulated: user enters M-Pesa PIN on the SIM toolkit prompt
    return { ok: true, ref: receiptRef(), simulated: true };
  },

  /** Send money from M-SUPU to an M-Pesa number. */
  async b2cPayout(req: B2CRequest): Promise<PaymentResult> {
    if (req.amount < 10) return { ok: false, reason: 'error', message: 'Minimum payout is KSh 10' };
    if (live) return invoke('mpesa-b2c', { ...req, amount: Math.round(req.amount) });
    await sleep(900);
    return { ok: true, ref: receiptRef(), simulated: true };
  },

  /** Wallet-to-wallet movements inside M-SUPU need no Daraja call, just a receipt. */
  async internal(): Promise<PaymentResult> {
    await sleep(500);
    return { ok: true, ref: receiptRef(), simulated: !live };
  },
};
