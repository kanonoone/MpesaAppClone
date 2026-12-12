import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { useWorld } from '@/store/AppStore';
import { openFlow } from '@/features/nav';
import { trackName } from '@/features/flows';
import { Screen } from '@/components/Screen';
import { Badge, Card, ListItem, ProgressBar, SectionHeader } from '@/components/ui';
import { ScoreRing } from '@/components/ScoreRing';
import { Icon, IconName } from '@/components/Icon';
import { colors } from '@/theme';

const TRACK_ICON: Record<string, IconName> = { safe_arrival: 'heart-plus', baby_shield: 'baby-face-outline', household: 'home-heart', custom: 'piggy-bank' };

/** Savings tracks (M-Shwari lock-savings look): tap a track to save from KSh 10 by STK push. */
export default function Save() {
  const { t } = useI18n();
  const w = useWorld();
  const total = w.tracks.reduce((s, x) => s + x.current, 0);
  return (
    <Screen title={t('mother.saveTitle')} green>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>{t('mother.savingsTracks')}</Text>
        <Text style={styles.heroAmount}>{ksh(total)}</Text>
        <Text style={styles.heroSub}>{t('mother.saveHint')}</Text>
      </View>
      {w.tracks.map((tr) => {
        const pct = tr.target ? Math.min(100, Math.round((tr.current / tr.target) * 100)) : 0;
        const name = trackName(tr.key, tr.name, t);
        return (
          <Pressable key={tr.id} disabled={tr.released} onPress={() => openFlow({ kind: 'save', id: tr.id })}>
            <Card style={styles.track}>
              <ScoreRing pct={pct} size={72} color={tr.key === 'safe_arrival' ? colors.brand : tr.key === 'baby_shield' ? colors.purple : colors.pay} />
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.row}>
                  <Icon name={TRACK_ICON[tr.key] ?? 'piggy-bank'} size={18} color={colors.textMuted} />
                  <Text style={styles.name}>{name}</Text>
                </View>
                <Text style={styles.amount}>{ksh(tr.current)}</Text>
                <Text style={styles.muted}>{t('mother.target', { amount: ksh(tr.target, { decimals: false }) })}</Text>
                <ProgressBar pct={pct} height={6} />
                <Badge
                  text={tr.released ? t('mother.released') : tr.locked ? t('mother.locked') : t('mother.unlocked')}
                  color={tr.released ? colors.brand : tr.locked ? colors.amber : colors.pay}
                />
              </View>
              {!tr.released ? <Icon name="chevron-right" size={24} color={colors.textFaint} /> : null}
            </Card>
          </Pressable>
        );
      })}
      <SectionHeader title={t('home.healthWallet')} />
      <Card style={{ paddingVertical: 6 }}>
        <ListItem icon="wallet-plus" color={colors.mpesaGreen} title={t('mother.topUp')} subtitle={ksh(w.wallets.mother.balance)} onPress={() => openFlow({ kind: 'deposit' })} />
        <ListItem icon="cash-fast" color={colors.withdraw} title={t('transact.withdraw')} onPress={() => openFlow({ kind: 'cashOut', role: 'mother' })} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.mshwari, marginHorizontal: -16, marginTop: -16, padding: 20, paddingBottom: 28, alignItems: 'center', gap: 4 },
  heroLabel: { color: '#fff', fontSize: 15, letterSpacing: 0.5 },
  heroAmount: { color: '#fff', fontSize: 32, fontWeight: '300' },
  heroSub: { color: '#EFFFF5', fontSize: 12, textAlign: 'center' },
  track: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 15, fontWeight: '800', color: colors.text, flexShrink: 1 },
  amount: { fontSize: 20, fontWeight: '600', color: colors.text },
  muted: { color: colors.textMuted, fontSize: 12 },
});
