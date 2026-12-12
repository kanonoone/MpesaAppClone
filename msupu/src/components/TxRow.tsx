import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Tx } from '@/data/types';
import { useI18n } from '@/i18n';
import { dateTime, initials, ksh } from '@/lib/format';
import { colors } from '@/theme';
import { Icon, IconName } from './Icon';

const ICON: Partial<Record<Tx['type'], IconName>> = {
  savings: 'piggy-bank-outline',
  trip_fare: 'motorbike',
  trip_earning: 'motorbike',
  fuel_advance: 'gas-station',
  fuel_repayment: 'gas-station',
  maintenance_roundup: 'wrench',
  sha_contribution: 'shield-plus-outline',
  loan_disbursed: 'account-group',
  loan_repayment: 'account-group',
  fund_release: 'lock-open-variant-outline',
  reward: 'star-circle-outline',
  gift: 'gift-outline',
};

/** One statement line: tinted avatar, title + counterparty, signed amount + date. */
export function TxRow({ tx }: { tx: Tx }) {
  const { lang } = useI18n();
  const sign = tx.direction === 'in' ? 1 : tx.direction === 'out' ? -1 : 0;
  const color = sign > 0 ? colors.brand : sign < 0 ? colors.text : colors.purple;
  const icon = ICON[tx.type];
  return (
    <View style={styles.row}>
      <View style={[styles.avatar, { backgroundColor: sign > 0 ? '#D9F7E6' : sign < 0 ? '#E8F0FE' : '#EFE7FF' }]}>
        {icon ? <Icon name={icon} size={22} color={color === colors.text ? colors.pay : color} /> : <Text style={styles.ini}>{initials(tx.counterparty || tx.title)}</Text>}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title} numberOfLines={1}>{tx.title}</Text>
        <Text style={styles.sub} numberOfLines={1}>{tx.counterparty ?? tx.ref}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.amount, { color }]}>{sign === 0 ? ksh(tx.amount) : ksh(sign * tx.amount, { sign: sign > 0 })}</Text>
        <Text style={styles.sub}>{dateTime(tx.createdAt, lang)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  ini: { fontWeight: '800', color: colors.brandDark },
  title: { fontSize: 15, fontWeight: '600', color: colors.text },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '700' },
});
