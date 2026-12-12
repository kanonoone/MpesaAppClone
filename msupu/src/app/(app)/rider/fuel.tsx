import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { fuelLimit } from '@/data/domain';
import { useWorld } from '@/store/AppStore';
import { openFlow } from '@/features/nav';
import { Screen } from '@/components/Screen';
import { Card, PrimaryButton, ProgressBar, SectionHeader } from '@/components/ui';
import { TxRow } from '@/components/TxRow';
import { Icon } from '@/components/Icon';
import { colors, type } from '@/theme';

/** Fuel advance: limit from credit score, take an advance, repay (also auto-repaid from trips). */
export default function Fuel() {
  const { t } = useI18n();
  const w = useWorld();
  const limit = fuelLimit(w);
  const out = w.rider.fuelOutstanding;
  const available = Math.max(0, limit - out);
  const txs = w.txs.filter((x) => x.role === 'rider' && (x.type === 'fuel_advance' || x.type === 'fuel_repayment')).slice(0, 12);
  return (
    <Screen title={t('rider.fuelAdvance')}>
      <Card style={{ gap: 12 }}>
        <View style={styles.row}>
          <Icon name="gas-station" size={30} color={colors.amber} />
          <Text style={[type.h3, { flex: 1 }]}>{t('rider.fuelAdvance')}</Text>
        </View>
        <View style={styles.three}>
          <Stat label={t('rider.fuelOutstanding')} value={ksh(out, { decimals: false })} color={colors.amber} />
          <Stat label={t('rider.fuelAvailable')} value={ksh(available, { decimals: false })} color={colors.brand} />
          <Stat label={t('rider.fuelLimit')} value={ksh(limit, { decimals: false })} />
        </View>
        <ProgressBar pct={(out / limit) * 100} color={colors.amber} />
        <Text style={type.small}>{t('rider.autoRepay', { pct: w.rider.autoRepayPct })}</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <PrimaryButton title={t('rider.takeAdvance')} color={colors.amber} disabled={available < 50} onPress={() => openFlow({ kind: 'fuelAdvance' })} style={{ flex: 1 }} />
          <PrimaryButton title={t('rider.repayFuel')} outline color={colors.amber} disabled={out <= 0} onPress={() => openFlow({ kind: 'repayFuel' })} style={{ flex: 1 }} />
        </View>
      </Card>
      <SectionHeader title={t('common.history')} />
      <Card style={{ paddingVertical: 4 }}>{txs.length ? txs.map((x) => <TxRow key={x.id} tx={x} />) : <Text>{t('common.none')}</Text>}</Card>
    </Screen>
  );
}

function Stat({ label, value, color = colors.text }: { label: string; value: string; color?: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={type.small}>{label}</Text>
      <Text style={{ fontSize: 17, fontWeight: '800', color }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  three: { flexDirection: 'row', gap: 8 },
});
