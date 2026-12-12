# M-SUPU — Android app (Expo / React Native)

**Health-Savings Sacco for the last mile.** M-SUPU turns micro-savings into a credit identity for the unbanked, so distance and cost never stand between a mother and a safe birth.

This app looks and feels like the M-Pesa app (the SwiftUI clone in the repository root is the design reference), but it serves only the M-SUPU mission. It runs on Android (and iOS/web) from one TypeScript codebase, and you can build it from Windows. You don't need a Mac.

> **Demo mode is the default.** With no environment variables set, the app runs fully offline on a seeded Kenyan demo store kept on the phone. No real money moves.

---

## What's inside

| Wallet | What you can do |
| --- | --- |
| **Mother / Caregiver Health Wallet** | Health Wallet balance with hide/show. Safe Arrival Fund progress with a trimester "Smart Nudge". Save from KSh 10 (by STK push) to the *Safe Arrival*, *Baby's First Shield* and *Future Household Savings* tracks. Request a community loan (quick KSh 500, or a KSh 300 SHA contribution loan). A loan needs **2 community approvals**, and its status is shown live. Repay. Pay a clinic, a ParaBoda rider or SHA. **Emergency ParaBoda**: a big red button, then pickup, distance in km, and the price shown *before* the ride, then "rider on the way", then arrived. Credit readiness score and tips. Register a child, follow the immunization schedule, earn Vaxichamp points and redeem perks. History. |
| **ParaBoda Rider** | Online toggle. Nearby trip requests (emergencies first) with Accept, Navigate to pickup (Google Maps), Picked up, and Complete. Daily and weekly earnings with a 7-day chart. Fuel advance, with a limit based on credit score and 20% of every fare auto-repaying it. Vehicle maintenance fund with automatic round-up to the next KSh 50. Credit readiness. History. |
| **Health Centre** | Facility balance. Incoming referrals and emergency arrivals, with a "Received" button. **Birth trigger**: confirm a delivery to unlock that mother's Safe Arrival Fund. Receive payments from caregivers (STK prompt to their phone). Approve or decline community loans (approver role). Mothers registered and births this month. Vaccine stock. History. |

Shared across all wallets:
- Phone number, then OTP (demo code **123456**), then a 4-digit PIN, then **"Chagua jukumu lako"**, the role picker. Switch role any time in **Services**.
- An **EN / Kiswahili** toggle on every screen. Kiswahili strings are reused from the M-SUPU prototype where they existed; new ones should be checked by a native speaker.
- M-Pesa-style bottom tabs: Home, Transact, Services, Grow (*Vaxichamp* for mothers), Profile.
- Every money movement uses the same flow: **numeric keypad amount, then confirm sheet, then PIN, then STK/B2C, then an animated green tick** (it mirrors `AmountView` / `NumericPad` / `ConfirmView` / `CheckMarkAnimation` in the Swift clone).
- Statements: grouped by day, searchable, with In / Out / Savings filters.

In demo mode one phone holds all three wallets, so you can test the whole loop yourself:
1. As **Mother**, request an Emergency ParaBoda.
2. Switch to **Rider** (Services), accept it, mark picked up, then complete. The fare is paid from her Safe Arrival Fund, the rider is credited (auto fuel repayment plus maintenance round-up), and her credit score goes up.
3. Switch to **Health Centre**. The arrival shows under referrals. Confirm her delivery and her Safe Arrival Fund unlocks into her wallet.
4. As **Mother**, request a quick loan. A CHV approves it after about 4 seconds (simulated). Approve it as **Health Centre** and the KSh 500 is disbursed.

---

## Run it on your Android phone (from Windows)

You need **Node.js 20 LTS or newer** (https://nodejs.org) and the **Expo Go** app from the Play Store. The project uses **Expo SDK 58**, so make sure Expo Go is up to date.

```powershell
git clone https://github.com/kanonoone/MpesaAppClone.git
cd MpesaAppClone
git checkout msupu-android
cd msupu
npm install
npx expo start
```

Scan the QR code with Expo Go. Your phone and PC need to be on the same Wi-Fi. If they aren't, run `npx expo start --tunnel`.

Log in with any Kenyan number (for example `0712 345 678`) and OTP **123456**, then pick a PIN.

### Build an installable APK (no Android Studio needed)

```powershell
npm install -g eas-cli
eas login              # free Expo account
eas build:configure    # first time only; links the project to your Expo account
eas build -p android --profile preview
```

EAS builds the APK in the cloud and gives you a download link and QR code. Open it on the phone and install it (allow "install unknown apps"). The `preview` profile in `eas.json` produces an `.apk`, and `production` produces an `.aab` for the Play Store.

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm start` | Expo dev server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run export:android` | Bundle the JS for Android (CI sanity check) |
| `npm run build:apk` | `eas build -p android --profile preview` |
| `npm run web` | Run in a browser (handy for quick UI checks) |

---

## Environment variables

Copy `.env.example` to `.env`:

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (public) key |

- **Neither set:** the offline demo store is used (the default).
- **Both set:** the app switches to Supabase. Run `supabase/schema.sql` in the Supabase SQL editor, enable **Auth → Phone** with an SMS provider (Africa's Talking, Twilio, etc.), and rebuild. For EAS builds, set them as EAS environment variables or in the `env` block of the `preview` profile.

> ⚠️ **Never put M-Pesa Daraja credentials (consumer key/secret, passkey, initiator password) in the app or in any `EXPO_PUBLIC_*` variable.** Everything in the APK can be extracted. They belong in Supabase Edge Function secrets. See `src/payments/index.ts`.

---

## Project structure

```
msupu/
├── app.json                 # name, package com.msupu.app, icon/splash from the M-SUPU logo
├── eas.json                 # preview → APK, production → AAB
├── assets/                  # icon.png, adaptive-icon.png, splash-icon.png, logo.png, favicon.png
├── supabase/schema.sql      # tables + RLS + SECURITY DEFINER triggers (loan disbursal, birth release)
└── src/
    ├── app/                 # expo-router routes
    │   ├── (auth)/login.tsx, otp.tsx
    │   ├── setup-pin.tsx, role.tsx, lock.tsx, index.tsx (entry gate)
    │   └── (app)/           # everything behind sign-in + PIN
    │       ├── (tabs)/      # home, transact, services, grow, profile
    │       ├── flow.tsx     # amount → confirm → PIN → success (all money movement)
    │       ├── statements.tsx, credit.tsx
    │       ├── mother/      # save, pay, loan, emergency
    │       ├── rider/       # trips, fuel, maintenance, earnings
    │       └── hc/          # referrals, births, loans, receive
    ├── features/            # role-specific screens/selectors (mother, rider, hc), flows config
    ├── components/          # M-Pesa design system: BalanceCard, ActionRow, PromoCarousel, NumericPad, PinPad, BottomSheet, SuccessCheck, ScoreRing, TxRow…
    ├── data/                # DataService interface, domain rules, seed, localDemoService, supabaseService
    ├── payments/            # STK Push / B2C module (simulated in demo; Edge Function TODO)
    ├── i18n/                # en.ts + sw.ts (type-checked: sw must translate every key)
    ├── lib/                 # formatting (KSh), pricing, credit, immunization schedule, PIN hashing
    ├── store/AppStore.tsx   # session, world state, command queue, toasts
    └── theme/               # colours (#15a36a / #0f3d2e + M-Pesa action colours), spacing, type
```

**Data flow.** Screens dispatch a typed `Command`, for example `{ type: 'save', trackId, amount, ref }`. The `DataService` runs the pure `applyCommand` rules in `src/data/domain.ts` and persists the result: to AsyncStorage in demo mode, or to Supabase rows in cloud mode. Both modes share the same business rules.

**Business rules** (from the prototype): minimum save KSh 10. Trip fare is KSh 50 for the first 3 km plus KSh 20 per km after that, capped at KSh 500. Loans need 2 approvals. Fuel limit is KSh 300/500/800/1200 by trust level. Vaccine doses earn 25 points (12 if more than 14 days late). Perks: 100 pts = KSh 200 SHA credit, 250 pts = KSh 500 free ride.

---

## Status

**Works now (demo mode):** every screen and flow listed above, end to end and offline, with data kept between app restarts.

**Stubbed / TODO before real money:**
- **M-Pesa Daraja**: `payments.stkPush()` and `b2cPayout()` are simulated. Next, implement the Supabase Edge Functions `mpesa-stk-push` and `mpesa-b2c` (sandbox first), along with their callback handlers.
- **Supabase mode** is implemented (auth via phone OTP, load, and syncing every command to its tables) but **has not yet been run against a live project**. The client can still write its own `wallets` row (an MVP shortcut). Move balance changes into RPCs before launch.
- PIN is hashed on the device (FNV-1a). Replace it with server-side bcrypt/argon2 verification.
- Realtime updates (new trip requests for riders, loan status for mothers) are not wired yet. Pull-to-refresh or reopening the screen reloads the data.
- Donor, CHV, M-Ghala and Admin wallets from the prototype are shown as "Soon".
- Holding member funds requires a SACCO/CBK-licensed partner.
