import React from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import type { Trip } from '@/data/types';
import { useI18n } from '@/i18n';
import { dateTime, ksh, receiptRef } from '@/lib/format';
import { etaMinutes } from '@/lib/pricing';
import { useApp } from '@/store/AppStore';
import { Badge, Card, PrimaryButton } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { colors } from '@/theme';

export function openNavigation(place: string) {
  const q = encodeURIComponent(place);
  const url = Platform.OS === 'android' ? `geo:0,0?q=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`;
  Linking.openURL(url).catch(() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`).catch(() => {}));
}

/** A trip request (accept) or the rider's active trip (navigate → picked up → complete). */
export function TripCard({ trip, mode }: { trip: Trip; mode: 'request' | 'active' }) {
  const { t, lang } = useI18n();
  const { run, toast, world } = useApp();
  const accept = () => run({ type: 'acceptTrip', tripId: trip.id, riderId: 'me', riderName: world?.profile.fullName ?? 'Rider', riderPlate: world?.rider.plate ?? '' });
  const complete = async () => {
    if (await run({ type: 'completeTrip', tripId: trip.id, ref: receiptRef() })) toast(t('rider.completed', { amount: ksh(trip.fare, { decimals: false }) }), 'success');
  };
  return (
    <Card style={[{ gap: 10 }, trip.emergency && mode === 'request' && { borderLeftWidth: 5, borderLeftColor: colors.emergency }]}>
      <View style={styles.row}>
        <Icon name="account" size={22} color={colors.textMuted} />
        <Text style={styles.name}>{trip.motherName}</Text>
        {trip.emergency ? <Badge text={t('rider.emergency')} color={colors.emergency} /> : null}
      </View>
      <View style={styles.row}>
        <Icon name="map-marker" size={20} color={colors.emergency} />
        <Text style={styles.place}>{trip.pickup}</Text>
      </View>
      <View style={styles.row}>
        <Icon name="hospital-building" size={20} color={colors.brand} />
        <Text style={styles.place}>{trip.destination}</Text>
      </View>
      <View style={styles.between}>
        <Text style={styles.muted}>{trip.km} {t('common.km')} · ~{etaMinutes(trip.km)} {t('common.min')} · {dateTime(trip.createdAt, lang)}</Text>
        <Text style={styles.fare}>{ksh(trip.fare, { decimals: false })}</Text>
      </View>
      {mode === 'request' ? (
        <PrimaryButton title={t('rider.accept')} color={trip.emergency ? colors.emergency : colors.mpesaGreen} onPress={accept} icon="check" />
      ) : (
        <View style={{ gap: 8 }}>
          <PrimaryButton title={t('rider.navigate')} icon="navigation-variant" outline color={colors.pay} onPress={() => openNavigation(trip.status === 'accepted' ? trip.pickup : trip.destination)} />
          {trip.status === 'accepted' ? (
            <PrimaryButton title={t('rider.pickedUp')} color={colors.pay} onPress={() => run({ type: 'pickupTrip', tripId: trip.id })} />
          ) : (
            <PrimaryButton title={t('rider.complete')} color={colors.mpesaGreen} onPress={complete} />
          )}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '800', color: colors.text, flex: 1 },
  place: { fontSize: 14, color: colors.text, flex: 1 },
  muted: { color: colors.textMuted, fontSize: 12, flex: 1 },
  fare: { fontSize: 20, fontWeight: '800', color: colors.text },
});
