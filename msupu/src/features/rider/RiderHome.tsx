import React from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { useWorld } from '@/store/AppStore';
import { openFlow } from '@/features/nav';
import { HomeHeader } from '@/components/HomeHeader';
import { BalanceCard } from '@/components/BalanceCard';
import { ActionRow } from '@/components/ActionRow';
import { PromoCarousel } from '@/components/PromoCarousel';
import { Card, SectionHeader } from '@/components/ui';
import { TxRow } from '@/components/TxRow';
import { Icon } from '@/components/Icon';
import { colors, spacing } from '@/theme';
import { OnlineToggle } from './OnlineToggle';
import { TripCard } from './TripCard';
import { earningsByDay, nearbyRequests, riderActiveTrip } from './selectors';

export function RiderHome() {
  const { t } = useI18n();
  const w = useWorld();
  const active = riderActiveTrip(w);
  const requests = w.rider.online ? nearbyRequests(w) : [];
  const { today, week } = earningsByDay(w);
  const recent = w.txs.filter((x) => x.role === 'rider').slice(0, 4);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.brand }} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <HomeHeader name={w.profile.fullName} subtitle={`${t('role.rider')} · ${w.rider.plate}`} />
        <View style={styles.body}>
          <BalanceCard
            title={t('home.riderWallet')}
            amount={w.wallets.rider.balance}
            subline={w.rider.fuelOutstanding > 0 ? `${t('rider.fuelAdvance')}: ${ksh(w.rider.fuelOutstanding)}` : `${t('rider.maintenanceFund')}: ${ksh(w.rider.maintenanceBalance)}`}
            sublineColor={w.rider.fuelOutstanding > 0 ? colors.amber : colors.link}
          />
          <ActionRow
            actions={[
              { icon: 'motorbike', label: t('rider.trips'), color: colors.send, onPress: () => router.push('/rider/trips') },
              { icon: 'gas-station', label: t('rider.fuel'), color: colors.amber, onPress: () => router.push('/rider/fuel') },
              { icon: 'wrench', label: t('rider.maintenance'), color: colors.pay, onPress: () => router.push('/rider/maintenance') },
              { icon: 'cash-fast', label: t('rider.cashOut'), color: colors.withdraw, onPress: () => openFlow({ kind: 'cashOut', role: 'rider' }) },
            ]}
          />
          <OnlineToggle />
          {active ? (
            <>
              <SectionHeader title={t('rider.activeTrip')} />
              <TripCard trip={active} mode="active" />
            </>
          ) : null}
          {!active && w.rider.online ? (
            <>
              <SectionHeader title={t('rider.nearby')} action={requests.length > 1 ? t('common.seeAll') : undefined} onAction={() => router.push('/rider/trips')} />
              {requests.length ? <TripCard trip={requests[0]} mode="request" /> : <Card><Text style={styles.muted}>{t('rider.noRequests')}</Text></Card>}
            </>
          ) : null}
          <Pressable onPress={() => router.push('/rider/earnings')}>
            <Card style={styles.earn}>
              <View style={{ flex: 1 }}>
                <Text style={styles.muted}>{t('rider.dailyEarnings')}</Text>
                <Text style={styles.big}>{ksh(today.total, { decimals: false })}</Text>
                <Text style={styles.muted}>{t('rider.tripsCount', { n: today.trips })}</Text>
              </View>
              <View style={styles.vr} />
              <View style={{ flex: 1 }}>
                <Text style={styles.muted}>{t('rider.weeklyEarnings')}</Text>
                <Text style={styles.big}>{ksh(week.total, { decimals: false })}</Text>
                <Text style={styles.muted}>{t('rider.tripsCount', { n: week.trips })}</Text>
              </View>
              <Icon name="chevron-right" size={22} color={colors.textFaint} />
            </Card>
          </Pressable>
          <SectionHeader title={t('home.statements')} action={t('common.seeAll')} onAction={() => router.push('/statements')} />
          <Card style={{ paddingVertical: 4 }}>{recent.map((x) => <TxRow key={x.id} tx={x} />)}</Card>
          <View style={{ marginTop: spacing.lg }}>
            <PromoCarousel
              items={[
                { key: 'r1', title: t('promo.riderTitle'), body: t('promo.riderBody'), icon: 'motorbike', bg: colors.pay, onPress: () => router.push({ pathname: '/credit', params: { role: 'rider' } }) },
                { key: 'r2', title: t('promo.paraboda'), body: t('promo.parabodaBody'), icon: 'heart-plus', bg: colors.emergency, onPress: () => router.push('/rider/trips') },
              ]}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: spacing.lg, gap: spacing.md },
  muted: { color: colors.textMuted, fontSize: 13 },
  big: { fontSize: 22, fontWeight: '800', color: colors.text, marginVertical: 2 },
  earn: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vr: { width: 1, alignSelf: 'stretch', backgroundColor: colors.border },
});
