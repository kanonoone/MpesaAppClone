import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { improvementTips, trustLevel } from '@/lib/credit';
import { fuelLimit } from '@/data/domain';
import { useWorld } from '@/store/AppStore';
import { earningsByDay } from './selectors';
import { Screen } from '@/components/Screen';
import { Card, ProgressBar, SectionHeader, StatTile } from '@/components/ui';
import { ScoreRing } from '@/components/ScoreRing';
import { EarningsBars } from '@/components/EarningsBars';
import { Icon } from '@/components/Icon';
import { LangToggle } from '@/components/LangToggle';
import { colors, type } from '@/theme';

export function RiderGrow() {
  const { t, lang } = useI18n();
  const w = useWorld();
  const wal = w.wallets.rider;
  const { days, week } = earningsByDay(w);
  return (
    <Screen title={t('grow.title')} back={false} right={<LangToggle />}>
      <Text style={type.small}>{t('grow.riderSub')}</Text>
      <Pressable onPress={() => router.push({ pathname: '/credit', params: { role: 'rider' } })}>
        <Card style={styles.row}>
          <ScoreRing pct={((wal.creditScore - 300) / 550) * 100} label={String(wal.creditScore)} size={96} />
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={type.h3}>{t('credit.score')} · {trustLevel(wal.creditScore)}</Text>
            <Text style={type.small}>{t('credit.readiness')}: {wal.readinessPct}%</Text>
            <ProgressBar pct={wal.readinessPct} />
          </View>
          <Icon name="chevron-right" size={22} color={colors.textFaint} />
        </Card>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <StatTile icon="gas-station" color={colors.amber} label={t('rider.fuelLimit')} value={ksh(fuelLimit(w), { decimals: false })} />
        <StatTile icon="wrench" color={colors.pay} label={t('rider.maintenanceFund')} value={ksh(w.rider.maintenanceBalance, { decimals: false })} />
      </View>
      <SectionHeader title={t('rider.weeklyEarnings')} />
      <Card>
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text }}>{ksh(week.total, { decimals: false })}</Text>
        <EarningsBars days={days} lang={lang} />
      </Card>
      <SectionHeader title={t('credit.tips')} />
      <Card style={{ gap: 10 }}>
        {improvementTips(w, 'rider').map((k) => (
          <View key={k} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Icon name="trending-up" size={20} color={colors.brand} />
            <Text style={{ flex: 1, color: colors.text }}>{t(k)}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 14 } });
