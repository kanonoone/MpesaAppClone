import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { useWorld } from '@/store/AppStore';
import { HomeHeader } from '@/components/HomeHeader';
import { BalanceCard } from '@/components/BalanceCard';
import { ActionRow } from '@/components/ActionRow';
import { PromoCarousel } from '@/components/PromoCarousel';
import { Card, SectionHeader, StatTile } from '@/components/ui';
import { TxRow } from '@/components/TxRow';
import { colors, spacing } from '@/theme';
import { ReferralCard } from './ReferralCard';
import { MotherDeliveryRow } from './MotherDeliveryRow';
import { LoanApprovalRow } from './LoanApprovalRow';
import { expectingMothers, incomingReferrals, pendingApprovals } from './selectors';

export function HCHome() {
  const { t } = useI18n();
  const w = useWorld();
  const refs = incomingReferrals(w);
  const mothers = expectingMothers(w);
  const loans = pendingApprovals(w);
  const recent = w.txs.filter((x) => x.role === 'health_centre').slice(0, 4);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.brand }} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <HomeHeader name={w.profile.fullName} subtitle={t('hc.welcome', { name: w.facility.name })} />
        <View style={styles.body}>
          <BalanceCard title={t('home.facilityBalance')} amount={w.wallets.health_centre.balance} subline={w.facility.name} sublineColor={colors.textMuted} />
          <ActionRow
            actions={[
              { icon: 'ambulance', label: t('hc.actReferrals'), color: colors.emergency, onPress: () => router.push('/hc/referrals') },
              { icon: 'baby-carriage', label: t('hc.actBirths'), color: colors.withdraw, onPress: () => router.push('/hc/births') },
              { icon: 'cellphone-arrow-down', label: t('hc.actReceive'), color: colors.send, onPress: () => router.push('/hc/receive') },
              { icon: 'account-check', label: t('hc.actLoans'), color: colors.mshwari, onPress: () => router.push('/hc/loans') },
            ]}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <StatTile icon="mother-heart" color={colors.withdraw} label={t('hc.mothers')} value={String(w.facility.mothersRegistered)} />
            <StatTile icon="baby-face-outline" color={colors.brand} label={t('hc.births')} value={String(w.facility.birthsThisMonth)} />
          </View>
          <SectionHeader title={t('hc.referrals')} action={refs.length > 2 ? t('common.seeAll') : undefined} onAction={() => router.push('/hc/referrals')} />
          {refs.length ? refs.slice(0, 2).map((r) => <ReferralCard key={r.id} trip={r} />) : <Card><Text style={styles.muted}>{t('hc.noReferrals')}</Text></Card>}
          <SectionHeader title={t('hc.birthTrigger')} action={t('common.seeAll')} onAction={() => router.push('/hc/births')} />
          <Card style={{ paddingVertical: 6 }}>
            <Text style={styles.muted}>{t('hc.birthHint')}</Text>
            {mothers.length ? mothers.slice(0, 3).map((m) => <MotherDeliveryRow key={m.id} m={m} />) : <Text style={styles.muted}>{t('hc.noPending')}</Text>}
          </Card>
          <SectionHeader title={t('hc.loans')} />
          <Card style={{ paddingVertical: 4 }}>
            {loans.length ? loans.slice(0, 3).map((l) => <LoanApprovalRow key={l.id} loan={l} />) : <Text style={styles.muted}>{t('hc.noLoans')}</Text>}
          </Card>
          <SectionHeader title={t('home.statements')} action={t('common.seeAll')} onAction={() => router.push('/statements')} />
          <Card style={{ paddingVertical: 4 }}>{recent.map((x) => <TxRow key={x.id} tx={x} />)}</Card>
          <View style={{ marginTop: spacing.lg }}>
            <PromoCarousel items={[{ key: 'hc', title: t('promo.hcTitle'), body: t('promo.hcBody'), icon: 'hospital-building', bg: colors.withdraw, onPress: () => router.push('/hc/births') }]} />
          </View>
          <Text style={[styles.muted, { textAlign: 'center' }]}>{ksh(w.wallets.health_centre.balance)} · {w.facility.name}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: spacing.lg, gap: spacing.md },
  muted: { color: colors.textMuted, fontSize: 13 },
});
