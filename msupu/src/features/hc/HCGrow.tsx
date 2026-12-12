import React from 'react';
import { Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { useWorld } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { Card, ProgressBar, SectionHeader, StatTile } from '@/components/ui';
import { LangToggle } from '@/components/LangToggle';
import { colors, type } from '@/theme';

export function HCGrow() {
  const { t } = useI18n();
  const w = useWorld();
  const released = w.txs.filter((x) => x.role === 'health_centre' && x.type === 'fund_release').reduce((s, x) => s + x.amount, 0);
  const referrals = w.trips.filter((x) => x.destination === w.facility.name && x.status !== 'cancelled').length;
  const maxStock = Math.max(...w.facility.vaccineStock.map((v) => v.count), 1);
  return (
    <Screen title={t('hc.stats')} back={false} right={<LangToggle />}>
      <Text style={type.small}>{t('grow.hcSub')}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <StatTile icon="mother-heart" color={colors.withdraw} label={t('hc.mothers')} value={String(w.facility.mothersRegistered)} />
        <StatTile icon="baby-face-outline" color={colors.brand} label={t('hc.births')} value={String(w.facility.birthsThisMonth)} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <StatTile icon="ambulance" color={colors.emergency} label={t('hc.referrals')} value={String(referrals)} />
        <StatTile icon="lock-open-variant-outline" color={colors.purple} label={t('mother.safeArrival')} value={ksh(released, { decimals: false })} />
      </View>
      <SectionHeader title={t('hc.vaccineStock')} />
      <Card style={{ gap: 12 }}>
        {w.facility.vaccineStock.map((v) => (
          <View key={v.name} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '700', color: colors.text }}>{v.name}</Text>
              <Text style={type.small}>{v.count} {t('hc.doses')}</Text>
            </View>
            <ProgressBar pct={(v.count / maxStock) * 100} color={v.count < 50 ? colors.amber : colors.brand} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
