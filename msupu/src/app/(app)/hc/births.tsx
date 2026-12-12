import React from 'react';
import { Text } from 'react-native';
import { useI18n } from '@/i18n';
import { dateTime, ksh } from '@/lib/format';
import { useWorld } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { Card, Empty, ListItem, SectionHeader } from '@/components/ui';
import { MotherDeliveryRow } from '@/features/hc/MotherDeliveryRow';
import { expectingMothers } from '@/features/hc/selectors';
import { colors, type } from '@/theme';

/** Birth Event Trigger: confirm a delivery to release the mother's Safe Arrival Fund. */
export default function Births() {
  const { t, lang } = useI18n();
  const w = useWorld();
  const expecting = expectingMothers(w);
  const delivered = w.facility.mothers.filter((m) => m.status === 'delivered');
  return (
    <Screen title={t('hc.birthTrigger')}>
      <Text style={type.small}>{t('hc.birthHint')}</Text>
      <Card style={{ paddingVertical: 6 }}>
        {expecting.length ? expecting.map((m) => <MotherDeliveryRow key={m.id} m={m} />) : <Empty text={t('hc.noPending')} icon="baby-carriage" />}
      </Card>
      <SectionHeader title={t('hc.delivered')} />
      <Card style={{ paddingVertical: 6 }}>
        {delivered.length === 0 ? <Text style={type.small}>{t('common.none')}</Text> : null}
        {delivered.map((m) => (
          <ListItem key={m.id} icon="baby-face-outline" color={colors.brand} title={m.name} subtitle={`${t('hc.fund')}: ${ksh(m.fund, { decimals: false })} · ${m.deliveredAt ? dateTime(m.deliveredAt, lang) : ''}`} />
        ))}
      </Card>
    </Screen>
  );
}
