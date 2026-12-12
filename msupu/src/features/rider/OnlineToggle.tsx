import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { useApp, useWorld } from '@/store/AppStore';
import { Card } from '@/components/ui';
import { colors } from '@/theme';

export function OnlineToggle() {
  const { t } = useI18n();
  const { run } = useApp();
  const w = useWorld();
  const on = w.rider.online;
  return (
    <Card style={[styles.card, { backgroundColor: on ? colors.brandSoft : '#fff' }]}>
      <View style={[styles.dot, { backgroundColor: on ? colors.mpesaGreen : colors.textFaint }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{on ? t('rider.online') : t('rider.offline')}</Text>
        <Text style={styles.sub}>{on ? t('rider.onlineHint') : t('rider.offlineHint')}</Text>
      </View>
      <Switch value={on} onValueChange={(v) => { run({ type: 'setOnline', online: v }); }} trackColor={{ true: colors.mpesaGreen, false: '#D1D5DB' }} thumbColor="#fff" />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  title: { fontSize: 16, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.textMuted },
});
