import React from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import type { FacilityMother } from '@/data/types';
import { useI18n } from '@/i18n';
import { ksh, receiptRef } from '@/lib/format';
import { useApp } from '@/store/AppStore';
import { PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';

/** One expecting mother with the "Confirm delivery" birth trigger. */
export function MotherDeliveryRow({ m }: { m: FacilityMother }) {
  const { t } = useI18n();
  const { run, toast } = useApp();
  const doConfirm = async () => {
    if (await run({ type: 'confirmDelivery', motherId: m.id, ref: receiptRef() })) toast(`${t('hc.delivered')}: ${m.name}`, 'success');
  };
  const ask = () => {
    const q = t('hc.confirmDeliveryQ', { name: m.name, amount: ksh(m.fund, { decimals: false }) });
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(q)) doConfirm();
      return;
    }
    Alert.alert(t('hc.confirmDelivery'), q, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.confirm'), onPress: doConfirm },
    ]);
  };
  return (
    <View style={styles.row}>
      <View style={styles.avatar}><Text style={styles.wk}>{t('hc.week', { n: m.weeks })}</Text></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{m.name}{m.id === 'me' ? ` (${t('common.you')})` : ''}</Text>
        <Text style={styles.muted}>{t('hc.fund')}: {ksh(m.fund, { decimals: false })}</Text>
      </View>
      <PrimaryButton title={t('common.confirm')} color={colors.withdraw} onPress={ask} style={{ height: 40, paddingHorizontal: 14 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.withdraw + '18', alignItems: 'center', justifyContent: 'center' },
  wk: { color: colors.withdraw, fontWeight: '800', fontSize: 12 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  muted: { color: colors.textMuted, fontSize: 12 },
});
