import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { colors, radius, shadow } from '@/theme';
import { Icon } from './Icon';

/** White rounded balance card with the hide/show eye (overlaps the green header). */
export function BalanceCard({ title, amount, subline, sublineColor = colors.link, footer }: {
  title?: string; amount: number; subline?: string; sublineColor?: string; footer?: React.ReactNode;
}) {
  const { t } = useI18n();
  const [hidden, setHidden] = useState(false);
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title ?? t('common.balance')}</Text>
      <View style={styles.row}>
        <Text style={styles.amount} adjustsFontSizeToFit numberOfLines={1}>
          {hidden ? 'KSh ••••••' : ksh(amount)}
        </Text>
        <Pressable hitSlop={12} onPress={() => setHidden((h) => !h)} accessibilityLabel="toggle balance">
          <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={26} color={colors.text} />
        </Pressable>
      </View>
      {subline ? <Text style={[styles.sub, { color: sublineColor }]}>{hidden ? '••••' : subline}</Text> : null}
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: radius.lg, paddingVertical: 16, paddingHorizontal: 18, marginTop: -44, ...shadow, alignItems: 'center', gap: 4 },
  title: { fontSize: 16, fontWeight: '300', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  amount: { fontSize: 32, fontWeight: '300', color: colors.text, flexShrink: 1 },
  sub: { fontSize: 15, fontWeight: '400' },
});
