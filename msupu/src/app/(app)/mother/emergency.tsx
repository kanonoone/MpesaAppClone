import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh, receiptRef } from '@/lib/format';
import { etaMinutes, tripFare } from '@/lib/pricing';
import { useApp, useWorld } from '@/store/AppStore';
import { DEMO_RIDER } from '@/data/seed';
import { myActiveTrip, safeArrival } from '@/features/mother/selectors';
import { Screen } from '@/components/Screen';
import { Card, Field, PrimaryButton, RoundIcon } from '@/components/ui';
import { SuccessCheck } from '@/components/SuccessCheck';
import { Icon } from '@/components/Icon';
import { colors, radius, type } from '@/theme';
import type { FarePayer, Trip } from '@/data/types';

/** Emergency ParaBoda: big red button → pickup + distance → price before ride → rider on the way. */
export default function Emergency() {
  const { t } = useI18n();
  const { run, mode } = useApp();
  const w = useWorld();
  const active = myActiveTrip(w);
  const [dismissed, setDismissed] = useState<string | null>(null);
  // Show the "arrived" screen for a trip of mine completed in the last 15 minutes (by any rider, incl. me in the rider role).
  const justDone = w.trips.find((x) => x.motherId === 'me' && x.status === 'completed' && x.completedAt && Date.now() - Date.parse(x.completedAt) < 15 * 60e3);

  if (!active && justDone && justDone.id !== dismissed) return <Arrived trip={justDone} onClose={() => setDismissed(justDone.id)} />;
  if (active) return <Tracking trip={active} demo={mode === 'demo'} />;
  return <RequestForm onRequest={(pickup, km, paidFrom) => run({ type: 'requestTrip', pickup, km, destination: w.pregnancy.facilityName, paidFrom })} fund={safeArrival(w).current} balance={w.wallets.mother.balance} destination={w.pregnancy.facilityName} t={t} />;
}

function RequestForm({ onRequest, fund, balance, destination, t }: {
  onRequest: (pickup: string, km: number, paidFrom: FarePayer) => Promise<boolean>; fund: number; balance: number; destination: string; t: ReturnType<typeof useI18n>['t'];
}) {
  const [pickup, setPickup] = useState('');
  const [km, setKm] = useState(5);
  const [paidFrom, setPaidFrom] = useState<FarePayer>('fund');
  const [busy, setBusy] = useState(false);
  const fare = tripFare(km);
  const options: { v: FarePayer; label: string; sub: string; ok: boolean }[] = [
    { v: 'fund', label: t('emergency.payFund'), sub: ksh(fund), ok: fund >= fare },
    { v: 'wallet', label: t('emergency.payWallet'), sub: ksh(balance), ok: balance >= fare },
    { v: 'loan', label: t('emergency.payLoan'), sub: '', ok: true },
  ];
  const submit = async () => {
    setBusy(true);
    await onRequest(pickup, km, paidFrom);
    setBusy(false);
  };
  return (
    <Screen title={t('emergency.title')}>
      <View style={{ alignItems: 'center', gap: 10, paddingVertical: 8 }}>
        <Pressable onPress={submit} disabled={busy || !pickup.trim()} style={({ pressed }) => [styles.bigRed, (!pickup.trim()) && { opacity: 0.55 }, pressed && { transform: [{ scale: 0.97 }] }]}>
          <Icon name="motorbike" size={56} color="#fff" />
          <Text style={styles.bigRedText}>{t('emergency.button')}</Text>
        </Pressable>
        <Text style={[type.small, { textAlign: 'center', paddingHorizontal: 12 }]}>{t('emergency.subtitle')}</Text>
      </View>
      <Card style={{ gap: 14 }}>
        <Field label={t('emergency.pickup')} value={pickup} onChangeText={setPickup} placeholder={t('emergency.pickupPh')} />
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>{t('emergency.distance')}</Text>
          <View style={styles.stepper}>
            <Pressable onPress={() => setKm((k) => Math.max(1, k - 1))} style={styles.stepBtn} hitSlop={6}><Icon name="minus" size={22} color={colors.text} /></Pressable>
            <Text style={styles.km}>{km} {t('common.km')}</Text>
            <Pressable onPress={() => setKm((k) => Math.min(40, k + 1))} style={styles.stepBtn} hitSlop={6}><Icon name="plus" size={22} color={colors.text} /></Pressable>
          </View>
        </View>
        <View style={styles.between}>
          <Text style={styles.label}>{t('emergency.destination')}</Text>
          <Text style={{ fontWeight: '700', color: colors.text }}>{destination}</Text>
        </View>
        <View style={styles.price}>
          <Text style={{ color: colors.textMuted }}>{t('emergency.price')}</Text>
          <Text style={styles.priceAmount}>{ksh(fare, { decimals: false })}</Text>
          <Text style={[type.tiny, { textAlign: 'center' }]}>{t('emergency.priceNote')}</Text>
        </View>
        <Text style={styles.label}>{t('emergency.payWith')}</Text>
        {options.map((o) => (
          <Pressable key={o.v} onPress={() => o.ok && setPaidFrom(o.v)} style={[styles.opt, paidFrom === o.v && styles.optActive, !o.ok && { opacity: 0.45 }]}>
            <Icon name={paidFrom === o.v ? 'radiobox-marked' : 'radiobox-blank'} size={22} color={paidFrom === o.v ? colors.emergency : colors.textFaint} />
            <Text style={{ flex: 1, fontWeight: '700', color: colors.text }}>{o.label}</Text>
            <Text style={{ color: colors.textMuted }}>{o.sub}</Text>
          </Pressable>
        ))}
        <PrimaryButton title={`${t('emergency.request')} · ${ksh(fare, { decimals: false })}`} color={colors.emergency} onPress={submit} loading={busy} disabled={!pickup.trim() || !options.find((o) => o.v === paidFrom)?.ok} />
      </Card>
    </Screen>
  );
}

function Tracking({ trip, demo }: { trip: Trip; demo: boolean }) {
  const { t } = useI18n();
  const { run } = useApp();
  const searching = trip.status === 'pending';
  return (
    <Screen title={t('emergency.title')}>
      <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 28 }}>
        <View style={[styles.pulse, { backgroundColor: searching ? colors.emergencySoft : colors.brandSoft }]}>
          <RoundIcon icon="motorbike" color={searching ? colors.emergency : colors.brand} size={84} />
        </View>
        <Text style={type.h2}>{searching ? t('emergency.searching') : trip.status === 'picked_up' ? t('emergency.pickedUp', { place: trip.destination }) : t('emergency.onTheWay')}</Text>
        <Text style={type.small}>{searching ? t('emergency.searchingHint') : t('emergency.eta', { min: etaMinutes(trip.status === 'picked_up' ? trip.km : Math.max(1, trip.km / 2)) })}</Text>
      </Card>
      <Card style={{ gap: 10 }}>
        <Row icon="map-marker" label={t('emergency.pickup')} value={trip.pickup} />
        <Row icon="hospital-building" label={t('emergency.destination')} value={trip.destination} />
        <Row icon="map-marker-distance" label={t('emergency.distance')} value={`${trip.km} ${t('common.km')}`} />
        <Row icon="cash" label={t('emergency.price')} value={ksh(trip.fare, { decimals: false })} />
        {trip.riderName ? <Row icon="account" label="ParaBoda" value={`${trip.riderName} · ${trip.riderPlate}`} /> : null}
      </Card>
      {!searching ? <PrimaryButton title={t('emergency.call')} icon="phone" color={colors.brand} onPress={() => Linking.openURL('tel:+254700000000').catch(() => {})} /> : null}
      {demo && searching ? (
        <>
          <PrimaryButton title={t('emergency.demoAssign')} outline color={colors.brand} onPress={() => run({ type: 'acceptTrip', tripId: trip.id, riderId: DEMO_RIDER.id, riderName: DEMO_RIDER.name, riderPlate: DEMO_RIDER.plate })} />
          <Text style={[type.tiny, { textAlign: 'center' }]}>{t('emergency.demoSwitch')}</Text>
        </>
      ) : null}
      {demo && !searching && trip.riderId !== 'me' ? (
        <PrimaryButton title={t('emergency.demoComplete')} outline color={colors.brand} onPress={() => run({ type: 'completeTrip', tripId: trip.id, ref: receiptRef() })} />
      ) : null}
      {trip.status === 'pending' || trip.status === 'accepted' ? (
        <PrimaryButton title={t('emergency.cancel')} outline color={colors.emergency} onPress={() => run({ type: 'cancelTrip', tripId: trip.id })} />
      ) : null}
    </Screen>
  );
}

function Arrived({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Screen title={t('emergency.title')}>
      <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 30 }}>
        <SuccessCheck />
        <Text style={type.h2}>{t('emergency.arrived')}</Text>
        <Text style={[type.small, { textAlign: 'center' }]}>{t('emergency.arrivedBody', { amount: ksh(trip.fare, { decimals: false }) })}</Text>
      </Card>
      <PrimaryButton title={t('emergency.newTrip')} color={colors.mpesaGreen} onPress={onClose} />
    </Screen>
  );
}

function Row({ icon, label, value }: { icon: React.ComponentProps<typeof Icon>['name']; label: string; value: string }) {
  return (
    <View style={styles.between}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name={icon} size={20} color={colors.textMuted} />
        <Text style={{ color: colors.textMuted }}>{label}</Text>
      </View>
      <Text style={{ fontWeight: '700', color: colors.text, flexShrink: 1, textAlign: 'right' }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bigRed: { width: 190, height: 190, borderRadius: 95, backgroundColor: colors.emergency, alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 10, borderColor: '#FBD5D5', elevation: 6 },
  bigRedText: { color: '#fff', fontWeight: '900', fontSize: 15, textAlign: 'center', paddingHorizontal: 18 },
  label: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.bg, borderRadius: radius.pill, padding: 6 },
  stepBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  km: { fontSize: 22, fontWeight: '800', color: colors.text },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  price: { backgroundColor: colors.emergencySoft, borderRadius: radius.md, padding: 14, alignItems: 'center', gap: 2 },
  priceAmount: { fontSize: 34, fontWeight: '800', color: colors.emergency },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border },
  optActive: { borderColor: colors.emergency, backgroundColor: '#FFF7F7' },
  pulse: { width: 130, height: 130, borderRadius: 65, alignItems: 'center', justifyContent: 'center' },
});
