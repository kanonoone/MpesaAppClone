import React from 'react';
import { router } from 'expo-router';
import { useI18n } from '@/i18n';
import { openFlow } from '@/features/nav';
import { Screen } from '@/components/Screen';
import { TransactSection } from '@/components/TransactGrid';
import { LangToggle } from '@/components/LangToggle';
import { colors } from '@/theme';

export function RiderTransact() {
  const { t } = useI18n();
  return (
    <Screen title={t('transact.title')} back={false} right={<LangToggle />}>
      <TransactSection
        title={t('transact.trips')}
        items={[
          { key: 'trips', icon: 'motorbike', label: t('rider.nearby'), color: colors.mpesaGreen, onPress: () => router.push('/rider/trips') },
          { key: 'earn', icon: 'chart-bar', label: t('rider.earnings'), color: colors.mpesaGreen, onPress: () => router.push('/rider/earnings') },
        ]}
      />
      <TransactSection
        title={t('transact.fuel')}
        items={[
          { key: 'adv', icon: 'gas-station', label: t('rider.takeAdvance'), color: colors.amber, onPress: () => openFlow({ kind: 'fuelAdvance' }) },
          { key: 'rep', icon: 'cash-refund', label: t('rider.repayFuel'), color: colors.amber, onPress: () => openFlow({ kind: 'repayFuel' }) },
          { key: 'mnt', icon: 'wrench', label: t('rider.maintenanceFund'), color: colors.pay, onPress: () => router.push('/rider/maintenance') },
        ]}
      />
      <TransactSection
        title={t('transact.withdraw').toUpperCase()}
        items={[
          { key: 'wd', icon: 'cash-fast', label: t('transact.withdraw'), color: colors.withdraw, onPress: () => openFlow({ kind: 'cashOut', role: 'rider' }) },
          { key: 'st', icon: 'file-document-multiple-outline', label: t('transact.statements'), color: colors.pay, onPress: () => router.push('/statements') },
          { key: 'cr', icon: 'chart-arc', label: t('rider.credit'), color: colors.mshwari, onPress: () => router.push({ pathname: '/credit', params: { role: 'rider' } }) },
        ]}
      />
    </Screen>
  );
}
