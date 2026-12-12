import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { useApp, useWorld } from '@/store/AppStore';
import { openFlow } from '@/features/nav';
import { Screen } from '@/components/Screen';
import { Card, PrimaryButton, SectionHeader } from '@/components/ui';
import { ScoreRing } from '@/components/ScoreRing';
import { TxRow } from '@/components/TxRow';
import { colors, type } from '@/theme';

/** Vehicle maintenance fund with automatic round-ups from every trip. */
export default function Maintenance() {
  const { t } = useI18n();
  const { run } = useApp();
  const w = useWorld();
  const r = w.rider;
  const pct = Math.min(100, Math.round((r.maintenanceBalance / r.maintenanceTarget) * 100));
  const txs = w.txs.filter((x) => x.role === 'rider' && (x.type === 'maintenance_roundup' || x.title.startsWith('Maintenance'))).slice(0, 15);
  return (
    <Screen title={t('rider.maintenanceFund')}>
      <Card style={styles.top}>
        <ScoreRing pct={pct} size={100} color={colors.pay} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={type.small}>{t('rider.maintenanceFund')}</Text>
          <Text style={styles.amount}>{ksh(r.maintenanceBalance)}</Text>
          <Text style={type.small}>{t('mother.target', { amount: ksh(r.maintenanceTarget, { decimals: false }) })}</Text>
        </View>
      </Card>
      <Card style={{ gap: 8 }}>
        <View style={styles.row}>
          <Text style={[type.h3, { flex: 1 }]}>{t('rider.roundUp')}</Text>
          <Switch value={r.roundUpEnabled} onValueChange={(v) => { run({ type: 'setRoundUp', enabled: v }); }} trackColor={{ true: colors.mpesaGreen, false: '#D1D5DB' }} thumbColor="#fff" />
        </View>
        <Text style={type.small}>{t('rider.roundUpHint')}</Text>
      </Card>
      <PrimaryButton title={t('rider.payMechanic')} icon="wrench" color={colors.pay} disabled={r.maintenanceBalance < 10} onPress={() => openFlow({ kind: 'maintenanceWithdraw' })} />
      <SectionHeader title={t('common.history')} />
      <Card style={{ paddingVertical: 4 }}>{txs.length ? txs.map((x) => <TxRow key={x.id} tx={x} />) : <Text>{t('common.none')}</Text>}</Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  amount: { fontSize: 26, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center' },
});
