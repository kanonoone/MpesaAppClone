import React from 'react';
import { router } from 'expo-router';
import { useI18n } from '@/i18n';
import { QUICK_LOAN } from '@/lib/pricing';
import { useWorld } from '@/store/AppStore';
import { openFlow } from '@/features/nav';
import { trackName } from '@/features/flows';
import { Screen } from '@/components/Screen';
import { TransactSection } from '@/components/TransactGrid';
import { LangToggle } from '@/components/LangToggle';
import { colors } from '@/theme';

export function MotherTransact() {
  const { t } = useI18n();
  const w = useWorld();
  return (
    <Screen title={t('transact.title')} back={false} right={<LangToggle />}>
      <TransactSection
        title={t('transact.frequents')}
        items={[
          { key: 'kibera', text: 'KH', label: w.facility.name, sub: t('mother.payClinic'), color: colors.pay, onPress: () => openFlow({ kind: 'payClinic', to: w.facility.name }) },
          { key: 'sha', text: 'SHA', label: 'SHA', sub: t('mother.paySha'), color: colors.airtime, onPress: () => openFlow({ kind: 'paySha' }) },
          { key: 'otieno', text: 'OO', label: 'Otieno Ouma', sub: t('mother.payRider'), color: colors.purple, onPress: () => openFlow({ kind: 'payRider', to: 'Otieno Ouma' }) },
        ]}
      />
      <TransactSection
        title={t('transact.save')}
        items={[
          ...w.tracks.filter((x) => !x.released).map((tr) => ({
            key: tr.id, icon: tr.key === 'safe_arrival' ? ('heart-plus' as const) : tr.key === 'baby_shield' ? ('baby-face-outline' as const) : ('home-heart' as const),
            label: trackName(tr.key, tr.name, t), color: colors.mpesaGreen, onPress: () => openFlow({ kind: 'save', id: tr.id }),
          })),
          { key: 'topup', icon: 'wallet-plus', label: t('mother.topUp'), color: colors.mpesaGreen, onPress: () => openFlow({ kind: 'deposit' }) },
        ]}
      />
      <TransactSection
        title={t('transact.borrow')}
        items={[
          { key: 'quick', icon: 'lightning-bolt', label: `${t('loan.quick')} ${QUICK_LOAN}`, color: colors.mshwari, onPress: () => router.push('/mother/loan') },
          { key: 'shaLoan', icon: 'shield-plus', label: t('loan.sha'), color: colors.mshwari, onPress: () => router.push('/mother/loan') },
          { key: 'credit', icon: 'chart-arc', label: t('credit.title'), color: colors.mshwari, onPress: () => router.push({ pathname: '/credit', params: { role: 'mother' } }) },
        ]}
      />
      <TransactSection
        title={t('transact.health')}
        items={[
          { key: 'emergency', icon: 'motorbike', label: t('emergency.title'), color: colors.emergency, onPress: () => router.push('/mother/emergency') },
          { key: 'vax', icon: 'needle', label: t('mother.children'), color: colors.purple, onPress: () => router.navigate('/grow') },
          { key: 'stmt', icon: 'file-document-multiple-outline', label: t('transact.statements'), color: colors.pay, onPress: () => router.push('/statements') },
          { key: 'withdraw', icon: 'cash-fast', label: t('transact.withdraw'), color: colors.withdraw, onPress: () => openFlow({ kind: 'cashOut', role: 'mother' }) },
        ]}
      />
    </Screen>
  );
}
