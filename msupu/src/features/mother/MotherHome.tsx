import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ScrollView } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { useWorld } from '@/store/AppStore';
import { HomeHeader } from '@/components/HomeHeader';
import { BalanceCard } from '@/components/BalanceCard';
import { ActionRow } from '@/components/ActionRow';
import { PromoCarousel } from '@/components/PromoCarousel';
import { Badge, Card, ProgressBar, SectionHeader } from '@/components/ui';
import { TxRow } from '@/components/TxRow';
import { Icon } from '@/components/Icon';
import { colors, spacing } from '@/theme';
import { openFlow } from '@/features/nav';
import { lockedSavings, myActiveTrip, myLoans, safeArrival, trimesterKey } from './selectors';

export function MotherHome() {
  const { t } = useI18n();
  const w = useWorld();
  const sa = safeArrival(w);
  const loans = myLoans(w);
  const trip = myActiveTrip(w);
  const recent = w.txs.filter((x) => x.role === 'mother').slice(0, 4);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.brand }} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <HomeHeader name={w.profile.fullName} subtitle={t('home.healthWallet')} />
        <View style={styles.body}>
          <BalanceCard
            title={t('home.healthWallet')}
            amount={w.wallets.mother.balance}
            subline={t('home.lockedSavings', { amount: ksh(lockedSavings(w)) })}
          />
          <ActionRow
            actions={[
              { icon: 'piggy-bank', label: t('mother.save'), color: colors.send, onPress: () => router.push('/mother/save') },
              { icon: 'account-group', label: t('mother.loan'), color: colors.airtime, onPress: () => router.push('/mother/loan') },
              { icon: 'cellphone-check', label: t('mother.pay'), color: colors.pay, onPress: () => router.push('/mother/pay') },
              { icon: 'motorbike', label: t('mother.emergency'), color: colors.emergency, onPress: () => router.push('/mother/emergency') },
            ]}
          />

          {trip ? (
            <Pressable onPress={() => router.push('/mother/emergency')}>
              <Card style={[styles.row, { backgroundColor: colors.emergencySoft }]}>
                <Icon name="motorbike" size={30} color={colors.emergency} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{trip.status === 'pending' ? t('emergency.searching') : t('emergency.onTheWay')}</Text>
                  <Text style={styles.muted}>{trip.riderName ? `${trip.riderName} · ${trip.riderPlate}` : trip.pickup}</Text>
                </View>
                <Icon name="chevron-right" size={22} color={colors.emergency} />
              </Card>
            </Pressable>
          ) : null}

          <Pressable onPress={() => router.push('/mother/save')}>
            <Card style={{ gap: 10 }}>
              <View style={styles.row}>
                <Icon name="heart-plus" size={26} color={colors.brand} />
                <Text style={[styles.cardTitle, { flex: 1 }]}>{t('mother.safeArrival')}</Text>
                <Badge text={sa.fund?.released ? t('mother.released') : t('mother.funded', { pct: sa.pct })} />
              </View>
              <ProgressBar pct={sa.pct} />
              <View style={styles.between}>
                <Text style={styles.amount}>{ksh(sa.current)}</Text>
                <Text style={styles.muted}>{t('mother.target', { amount: ksh(sa.target, { decimals: false }) })}</Text>
              </View>
              <View style={styles.nudge}>
                <Icon name="lightbulb-on-outline" size={20} color={colors.amber} />
                <Text style={{ flex: 1, color: colors.text }}>
                  <Text style={{ fontWeight: '800' }}>{t('mother.smartNudge')}: </Text>
                  {sa.remaining === 0
                    ? t('mother.nudgeDone')
                    : t('mother.nudge', { tri: t(trimesterKey(w.pregnancy.weeks)), weeks: w.pregnancy.weeks, amount: ksh(sa.today, { decimals: false }) })}
                </Text>
              </View>
              {sa.remaining > 0 && sa.fund && !sa.fund.released ? (
                <Pressable onPress={() => openFlow({ kind: 'save', id: sa.fund!.id })} style={styles.quickSave}>
                  <Text style={styles.quickSaveText}>{t('mother.saveTo', { name: t('mother.safeArrival') })} →</Text>
                </Pressable>
              ) : null}
            </Card>
          </Pressable>

          {loans.pending || loans.active ? (
            <Pressable onPress={() => router.push('/mother/loan')}>
              <Card style={styles.row}>
                <Icon name="account-group" size={28} color={colors.mshwari} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{loans.active ? t('loan.active') : t('loan.waiting')}</Text>
                  <Text style={styles.muted}>
                    {loans.active
                      ? `${t('loan.due')}: ${ksh(loans.active.amount - loans.active.repaid)}`
                      : t('loan.approvals', { n: loans.pending!.approvals.length, required: loans.pending!.required })}
                  </Text>
                </View>
                <Icon name="chevron-right" size={22} color={colors.textFaint} />
              </Card>
            </Pressable>
          ) : null}

          <SectionHeader title={t('home.statements')} action={t('common.seeAll')} onAction={() => router.push('/statements')} />
          <Card style={{ paddingVertical: 4 }}>
            {recent.length ? recent.map((x) => <TxRow key={x.id} tx={x} />) : <Text style={styles.muted}>{t('home.noTx')}</Text>}
          </Card>

          <View style={{ marginTop: spacing.lg }}>
            <PromoCarousel
              items={[
                { key: 'sa', title: t('promo.safeArrivalTitle'), body: t('promo.safeArrivalBody'), icon: 'heart-plus', bg: colors.brand, onPress: () => router.push('/mother/save') },
                { key: 'pb', title: t('promo.paraboda'), body: t('promo.parabodaBody'), icon: 'motorbike', bg: colors.emergency, onPress: () => router.push('/mother/emergency') },
                { key: 'vx', title: t('promo.vaxTitle'), body: t('promo.vaxBody'), icon: 'needle', bg: colors.purple, onPress: () => router.navigate('/grow') },
                { key: 'sha', title: t('promo.shaTitle'), body: t('promo.shaBody'), icon: 'shield-plus', bg: colors.pay, onPress: () => router.push('/mother/loan') },
              ]}
            />
          </View>

          <Pressable onPress={() => router.push({ pathname: '/credit', params: { role: 'mother' } })}>
            <Card style={[styles.row, { marginTop: spacing.md }]}>
              <Icon name="chart-arc" size={28} color={colors.brand} />
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{t('credit.title')}</Text>
                <Text style={styles.muted}>{t('credit.score')}: {w.wallets.mother.creditScore} · {w.wallets.mother.readinessPct}%</Text>
              </View>
              <Icon name="chevron-right" size={22} color={colors.textFaint} />
            </Card>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  muted: { color: colors.textMuted, fontSize: 13 },
  amount: { fontSize: 22, fontWeight: '700', color: colors.text },
  nudge: { flexDirection: 'row', gap: 8, backgroundColor: colors.amberSoft, padding: 12, borderRadius: 14 },
  quickSave: { alignSelf: 'flex-start' },
  quickSaveText: { color: colors.mpesaGreen, fontWeight: '800' },
});
