import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import type { Role } from '@/data/types';
import { useI18n } from '@/i18n';
import { improvementTips, trustLevel } from '@/lib/credit';
import { useApp, useWorld } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { Card, ProgressBar, SectionHeader } from '@/components/ui';
import { ScoreRing } from '@/components/ScoreRing';
import { Icon } from '@/components/Icon';
import { colors, type } from '@/theme';

const TRUST_COLOR = { Bronze: '#B45309', Silver: '#6B7280', Gold: '#D97706', Platinum: '#0EA5E9' };

/** Credit readiness: score (300–850), trust level, loan readiness %, personalised tips. */
export default function Credit() {
  const { t } = useI18n();
  const { role: current } = useApp();
  const params = useLocalSearchParams<{ role?: Role }>();
  const role: Role = params.role ?? current ?? 'mother';
  const w = useWorld();
  const wal = w.wallets[role];
  const level = trustLevel(wal.creditScore);
  const scorePct = ((wal.creditScore - 300) / 550) * 100;
  return (
    <Screen title={t('credit.title')}>
      <Card style={{ alignItems: 'center', gap: 10 }}>
        <ScoreRing pct={scorePct} size={140} label={String(wal.creditScore)} color={colors.brand} />
        <Text style={type.small}>{t('credit.score')} · 300–850</Text>
        <View style={[styles.trust, { backgroundColor: TRUST_COLOR[level] + '22' }]}>
          <Icon name="shield-star" size={18} color={TRUST_COLOR[level]} />
          <Text style={{ color: TRUST_COLOR[level], fontWeight: '800' }}>{t('credit.trust')}: {level}</Text>
        </View>
      </Card>
      <Card style={{ gap: 10 }}>
        <View style={styles.between}>
          <Text style={type.h3}>{t('credit.readiness')}</Text>
          <Text style={{ fontWeight: '800', color: colors.brand, fontSize: 18 }}>{wal.readinessPct}%</Text>
        </View>
        <ProgressBar pct={wal.readinessPct} />
        <Text style={type.small}>{wal.readinessPct >= 60 ? t('credit.qualify') : t('credit.notYet')}</Text>
      </Card>
      <SectionHeader title={t('credit.tips')} />
      <Card style={{ gap: 12 }}>
        {improvementTips(w, role).map((k) => (
          <View key={k} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Icon name={k === 'tips.allGood' ? 'party-popper' : 'trending-up'} size={22} color={colors.brand} />
            <Text style={{ flex: 1, color: colors.text }}>{t(k)}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  trust: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
