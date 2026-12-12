import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Trip } from '@/data/types';
import { useI18n } from '@/i18n';
import { dateTime, ksh } from '@/lib/format';
import { useApp } from '@/store/AppStore';
import { Badge, Card, PrimaryButton } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { colors } from '@/theme';

export function ReferralCard({ trip }: { trip: Trip }) {
  const { t, lang } = useI18n();
  const { run } = useApp();
  const status =
    trip.status === 'pending' ? { text: t('hc.waitingRider'), color: colors.amber }
    : trip.status === 'accepted' ? { text: t('hc.arriving'), color: colors.pay }
    : trip.status === 'picked_up' ? { text: t('hc.enRoute'), color: colors.pay }
    : { text: t('hc.arrived'), color: colors.brand };
  return (
    <Card style={[{ gap: 8 }, trip.emergency && { borderLeftWidth: 5, borderLeftColor: colors.emergency }]}>
      <View style={styles.row}>
        <Icon name="mother-heart" size={22} color={colors.withdraw} />
        <Text style={styles.name}>{trip.motherId === 'me' ? `${trip.motherName}` : trip.motherName}</Text>
        {trip.emergency ? <Badge text={t('rider.emergency')} color={colors.emergency} /> : null}
      </View>
      <Text style={styles.muted}>{trip.pickup} · {trip.km} {t('common.km')} · {dateTime(trip.createdAt, lang)}</Text>
      <View style={styles.row}>
        <Badge text={status.text} color={status.color} />
        {trip.riderName ? <Text style={styles.muted}>  {trip.riderName} · {trip.riderPlate}</Text> : null}
        <View style={{ flex: 1 }} />
        <Text style={{ fontWeight: '800', color: colors.text }}>{ksh(trip.fare, { decimals: false })}</Text>
      </View>
      {trip.status === 'picked_up' || trip.status === 'completed' ? (
        <PrimaryButton title={t('hc.receive')} icon="check" color={colors.mpesaGreen} onPress={() => run({ type: 'receiveArrival', tripId: trip.id })} style={{ height: 44 }} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, fontWeight: '800', color: colors.text, flex: 1 },
  muted: { color: colors.textMuted, fontSize: 12 },
});
