import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LoanRequest } from '@/data/types';
import { useI18n, TKey } from '@/i18n';
import { ksh } from '@/lib/format';
import { useApp } from '@/store/AppStore';
import { Badge, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';
import { HC_APPROVER_ID } from './selectors';

/** A community loan waiting for the facility's approval (approver role). */
export function LoanApprovalRow({ loan }: { loan: LoanRequest }) {
  const { t } = useI18n();
  const { run, world } = useApp();
  const approve = () => run({ type: 'approveLoan', loanId: loan.id, approverId: HC_APPROVER_ID, approverName: world?.facility.name ?? 'Health Centre' });
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{loan.borrowerName}{loan.borrowerId === 'me' ? ` (${t('common.you')})` : ''}</Text>
          <Text style={styles.muted}>{t(`loan.purpose_${loan.purpose}` as TKey)}</Text>
        </View>
        <Text style={styles.amount}>{ksh(loan.amount, { decimals: false })}</Text>
      </View>
      <View style={styles.row}>
        <Badge text={t('loan.approvals', { n: loan.approvals.length, required: loan.required })} color={colors.amber} />
        <View style={{ flex: 1 }} />
        <PrimaryButton title={t('common.decline')} outline color={colors.textMuted} onPress={() => run({ type: 'declineLoan', loanId: loan.id })} style={{ height: 38, paddingHorizontal: 12 }} />
        <PrimaryButton title={t('common.approve')} color={colors.mshwari} onPress={approve} style={{ height: 38, paddingHorizontal: 14 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  muted: { color: colors.textMuted, fontSize: 12 },
  amount: { fontSize: 18, fontWeight: '800', color: colors.text },
});

