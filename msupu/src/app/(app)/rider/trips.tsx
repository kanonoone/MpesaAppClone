import React from 'react';
import { Text } from 'react-native';
import { useI18n } from '@/i18n';
import { useWorld } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { Card, Empty, SectionHeader } from '@/components/ui';
import { TxRow } from '@/components/TxRow';
import { OnlineToggle } from '@/features/rider/OnlineToggle';
import { TripCard } from '@/features/rider/TripCard';
import { nearbyRequests, riderActiveTrip } from '@/features/rider/selectors';
import { colors } from '@/theme';

/** Rider trips: online toggle, active trip (navigate → pick up → complete), nearby requests. */
export default function Trips() {
  const { t } = useI18n();
  const w = useWorld();
  const active = riderActiveTrip(w);
  const requests = nearbyRequests(w);
  const done = w.txs.filter((x) => x.role === 'rider' && x.type === 'trip_earning').slice(0, 10);
  return (
    <Screen title={t('rider.trips')}>
      <OnlineToggle />
      {active ? (
        <>
          <SectionHeader title={t('rider.activeTrip')} />
          <TripCard trip={active} mode="active" />
        </>
      ) : null}
      <SectionHeader title={t('rider.nearby')} />
      {!w.rider.online ? <Empty text={t('rider.goOnline')} icon="access-point-off" /> : requests.length === 0 ? <Empty text={t('rider.noRequests')} icon="motorbike" /> : null}
      {w.rider.online && !active ? requests.map((r) => <TripCard key={r.id} trip={r} mode="request" />) : null}
      {w.rider.online && active && requests.length ? <Text style={{ color: colors.textMuted, textAlign: 'center' }}>{t('errors.riderBusy')}</Text> : null}
      <SectionHeader title={t('rider.earnings')} />
      <Card style={{ paddingVertical: 4 }}>{done.length ? done.map((x) => <TxRow key={x.id} tx={x} />) : <Text>{t('common.none')}</Text>}</Card>
    </Screen>
  );
}
