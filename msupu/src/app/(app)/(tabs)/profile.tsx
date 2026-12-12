import React from 'react';
import { Alert, Image, Platform, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useI18n } from '@/i18n';
import { prettyPhone } from '@/lib/format';
import { trustLevel } from '@/lib/credit';
import { useApp, useWorld } from '@/store/AppStore';
import { ROLE_META } from '@/features/roles';
import { Screen } from '@/components/Screen';
import { Badge, Card, ListItem } from '@/components/ui';
import { LangToggle } from '@/components/LangToggle';
import { colors } from '@/theme';

const logo = require('../../../../assets/logo.png');

function confirm(title: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(title)) onYes();
    return;
  }
  Alert.alert(title, undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'OK', style: 'destructive', onPress: onYes }]);
}

export default function Profile() {
  const { t } = useI18n();
  const { mode, signOut, resetDemo, role } = useApp();
  const w = useWorld();
  const wal = role ? w.wallets[role] : w.wallets.mother;
  return (
    <Screen title={t('profile.title')} back={false}>
      <Card style={{ alignItems: 'center', gap: 6 }}>
        <Image source={logo} style={styles.avatar} />
        <Text style={styles.name}>{w.profile.fullName}</Text>
        <Text style={{ color: colors.textMuted }}>{prettyPhone(w.profile.phone)}</Text>
        {role ? <Badge text={t(ROLE_META[role].label)} color={ROLE_META[role].color} /> : null}
        <Text style={{ color: colors.textMuted, fontSize: 12 }}>{t('credit.score')}: {wal.creditScore} · {trustLevel(wal.creditScore)}</Text>
      </Card>
      <Card style={{ paddingVertical: 6 }}>
        <ListItem icon="translate" color={colors.brand} title={t('common.language')} right={<LangToggle />} />
        <ListItem icon="lock-reset" color={colors.pay} title={t('profile.changePin')} onPress={() => router.push('/setup-pin')} />
        <ListItem icon="database-outline" color={colors.purple} title={t('profile.dataMode')} subtitle={mode === 'demo' ? t('profile.modeDemo') : t('profile.modeSupabase')} />
        {mode === 'demo' ? (
          <ListItem icon="restore" color={colors.amber} title={t('profile.reset')} onPress={() => confirm(t('profile.resetQ'), async () => { await resetDemo(); router.replace('/'); })} />
        ) : null}
        <ListItem icon="logout" danger title={t('auth.signOut')} onPress={async () => { await signOut(); router.replace('/login'); }} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 84, height: 84, borderRadius: 42 },
  name: { fontSize: 20, fontWeight: '800', color: colors.text },
});
