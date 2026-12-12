import React from 'react';
import { useI18n } from '@/i18n';
import { useWorld } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { Card, Empty } from '@/components/ui';
import { LoanApprovalRow } from '@/features/hc/LoanApprovalRow';
import { pendingApprovals } from '@/features/hc/selectors';
import { Text } from 'react-native';
import { type } from '@/theme';

export default function HcLoans() {
  const { t } = useI18n();
  const w = useWorld();
  const loans = pendingApprovals(w);
  return (
    <Screen title={t('hc.loans')}>
      <Text style={type.small}>{t('loan.subtitle')}</Text>
      <Card style={{ paddingVertical: 4 }}>
        {loans.length ? loans.map((l) => <LoanApprovalRow key={l.id} loan={l} />) : <Empty text={t('hc.noLoans')} icon="account-check" />}
      </Card>
    </Screen>
  );
}
