import React from 'react';
import { router } from 'expo-router';
import { useI18n } from '@/i18n';
import { openFlow } from '@/features/nav';
import { Screen } from '@/components/Screen';
import { TransactSection } from '@/components/TransactGrid';
import { LangToggle } from '@/components/LangToggle';
import { colors } from '@/theme';

export function HCTransact() {
  const { t } = useI18n();
  return (
    <Screen title={t('transact.title')} back={false} right={<LangToggle />}>
      <TransactSection
        title={t('transact.facility')}
        items={[
          { key: 'ref', icon: 'ambulance', label: t('hc.referrals'), color: colors.emergency, onPress: () => router.push('/hc/referrals') },
          { key: 'birth', icon: 'baby-carriage', label: t('hc.birthTrigger'), color: colors.withdraw, onPress: () => router.push('/hc/births') },
          { key: 'loans', icon: 'account-check', label: t('hc.loans'), color: colors.mshwari, onPress: () => router.push('/hc/loans') },
        ]}
      />
      <TransactSection
        title={t('transact.pay')}
        items={[
          { key: 'recv', icon: 'cellphone-arrow-down', label: t('hc.receivePayment'), color: colors.mpesaGreen, onPress: () => router.push('/hc/receive') },
          { key: 'wd', icon: 'cash-fast', label: t('transact.withdraw'), color: colors.withdraw, onPress: () => openFlow({ kind: 'cashOut', role: 'health_centre' }) },
          { key: 'st', icon: 'file-document-multiple-outline', label: t('transact.statements'), color: colors.pay, onPress: () => router.push('/statements') },
        ]}
      />
    </Screen>
  );
}
