import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useI18n, TKey } from '@/i18n';
import { dateTime, ksh } from '@/lib/format';
import { QUICK_LOAN, SHA_MONTHLY } from '@/lib/pricing';
import { useApp, useWorld } from '@/store/AppStore';
import { openFlow } from '@/features/nav';
import { myLoans } from '@/features/mother/selectors';
import { Screen } from '@/components/Screen';
import { Badge, Card, ListItem, PrimaryButton, ProgressBar, SectionHeader } from '@/components/ui';
import { ScoreRing } from '@/components/ScoreRing';
import { Icon } from '@/components/Icon';
import { colors, type } from '@/theme';
import type { LoanRequest } from '@/data/types';

/** Community loans: request (quick KSh 500 / SHA), 2 approvals, repay, history (M-Shwari look). */
export default function Loan() {
  const { t, lang } = useI18n();
  const { run, toast, mode } = useApp();
  const w = useWorld();
  const { pending, active, history } = myLoans(w);

  const request = async (amount: number, purpose: 'quick' | 'sha') => {
    if (await run({ type: 'requestLoan', amount, purpose })) toast(t('loan.requested'), 'success');
  };

  return (
    <Screen title={t('loan.title')} green>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>{t('credit.readiness').toUpperCase()}</Text>
        <ScoreRing pct={w.wallets.mother.readinessPct} size={90} color="#fff" />
        <Text style={styles.heroSub}>{t('loan.subtitle')}</Text>
      </View>

      {pending ? <LoanStatus loan={pending} /> : null}
      {active ? (
        <Card style={{ gap: 10 }}>
          <View style={styles.row}>
            <Icon name="cash-check" size={26} color={colors.mshwari} />
            <Text style={[type.h3, { flex: 1 }]}>{t('loan.active')}</Text>
            <Badge text={t('common.approved')} color={colors.mshwari} />
          </View>
          <Text style={type.small}>{t(`loan.purpose_${active.purpose}` as TKey)}</Text>
          <View style={styles.between}>
            <Text style={type.small}>{t('loan.due')}</Text>
            <Text style={styles.amount}>{ksh(active.amount - active.repaid)}</Text>
          </View>
          <ProgressBar pct={(active.repaid / active.amount) * 100} color={colors.mshwari} />
          <PrimaryButton title={t('loan.repay')} color={colors.mshwari} onPress={() => openFlow({ kind: 'repayLoan', id: active.id })} />
        </Card>
      ) : null}

      {!pending && !active ? (
        <>
          <SectionHeader title={t('loan.request')} />
          <Card style={{ paddingVertical: 6 }}>
            <ListItem icon="lightning-bolt" color={colors.mshwari} title={`${t('loan.quick')} · ${ksh(QUICK_LOAN, { decimals: false })}`} subtitle={t('loan.quickDesc')} onPress={() => request(QUICK_LOAN, 'quick')} />
            <ListItem icon="shield-plus" color={colors.pay} title={`${t('loan.sha')} · ${ksh(SHA_MONTHLY, { decimals: false })}`} subtitle={t('loan.shaDesc')} onPress={() => request(SHA_MONTHLY, 'sha')} />
          </Card>
        </>
      ) : null}

      <SectionHeader title={t('loan.history')} />
      <Card style={{ paddingVertical: 6 }}>
        {history.length === 0 ? <Text style={type.small}>{t('common.none')}</Text> : null}
        {history.map((l) => (
          <ListItem
            key={l.id}
            icon="history"
            color={l.status === 'repaid' ? colors.mshwari : colors.textFaint}
            title={`${t(`loan.purpose_${l.purpose}` as TKey)} · ${ksh(l.amount, { decimals: false })}`}
            subtitle={dateTime(l.createdAt, lang)}
            right={<Badge text={l.status === 'repaid' ? t('common.repaid') : t('common.declined')} color={l.status === 'repaid' ? colors.mshwari : colors.textMuted} />}
          />
        ))}
      </Card>
      {mode === 'demo' && pending ? <Text style={[type.tiny, { textAlign: 'center' }]}>{t('role.switch')} → {t('role.health_centre')} → {t('hc.loans')}</Text> : null}
    </Screen>
  );
}

function LoanStatus({ loan }: { loan: LoanRequest }) {
  const { t } = useI18n();
  return (
    <Card style={{ gap: 10 }}>
      <View style={styles.row}>
        <Icon name="timer-sand" size={24} color={colors.amber} />
        <Text style={[type.h3, { flex: 1 }]}>{t('loan.waiting')}</Text>
        <Badge text={t('common.pending')} color={colors.amber} />
      </View>
      <Text style={styles.amount}>{ksh(loan.amount)}</Text>
      <Text style={type.small}>{t(`loan.purpose_${loan.purpose}` as TKey)}</Text>
      <ProgressBar pct={(loan.approvals.length / loan.required) * 100} color={colors.amber} />
      <Text style={{ fontWeight: '700', color: colors.text }}>{t('loan.approvals', { n: loan.approvals.length, required: loan.required })}</Text>
      {Array.from({ length: loan.required }).map((_, i) => {
        const a = loan.approvals[i];
        return (
          <View key={i} style={styles.row}>
            <Icon name={a ? 'check-circle' : 'circle-outline'} size={22} color={a ? colors.mshwari : colors.textFaint} />
            <Text style={{ color: a ? colors.text : colors.textFaint }}>{a ? a.approverName : '…'}</Text>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.mshwari, marginHorizontal: -16, marginTop: -16, padding: 20, alignItems: 'center', gap: 8 },
  heroLabel: { color: '#fff', fontSize: 14, letterSpacing: 0.5 },
  heroSub: { color: '#EFFFF5', textAlign: 'center', fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amount: { fontSize: 24, fontWeight: '600', color: colors.text },
});
