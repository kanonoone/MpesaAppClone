import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh, localDay } from '@/lib/format';
import { useWorld } from '@/store/AppStore';
import { earningsByDay } from '@/features/rider/selectors';
import { Screen } from '@/components/Screen';
import { Card, Segmented, SectionHeader } from '@/components/ui';
import { EarningsBars } from '@/components/EarningsBars';
import { TxRow } from '@/components/TxRow';
import { colors, type } from '@/theme';

/** Trip earnings: today vs this week + 7-day chart. */
export default function Earnings() {
  const { t, lang } = useI18n();
  const w = useWorld();
  const [range, setRange] = useState<'day' | 'week'>('day');
  const { days, today, week } = earningsByDay(w);
  const cur = range === 'day' ? today : week;
  const list = w.txs.filter((x) => x.role === 'rider' && x.type === 'trip_earning' && (range === 'week' || localDay(x.createdAt) === today.day));
  return (
    <Screen title={t('rider.earnings')}>
      <Segmented value={range} onChange={setRange} options={[{ value: 'day', label: t('common.today') }, { value: 'week', label: t('common.week') }]} />
      <Card style={{ alignItems: 'center', gap: 4 }}>
        <Text style={type.small}>{range === 'day' ? t('rider.dailyEarnings') : t('rider.weeklyEarnings')}</Text>
        <Text style={{ fontSize: 34, fontWeight: '300', color: colors.text }}>{ksh(cur.total)}</Text>
        <Text style={type.small}>{t('rider.tripsCount', { n: cur.trips })}</Text>
      </Card>
      <Card><EarningsBars days={days} lang={lang} /></Card>
      <SectionHeader title={t('common.history')} />
      <Card style={{ paddingVertical: 4 }}>
        {list.length ? list.map((x) => <TxRow key={x.id} tx={x} />) : <View><Text style={type.small}>{t('common.none')}</Text></View>}
      </Card>
    </Screen>
  );
}
