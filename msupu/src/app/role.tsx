import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ROLES, Role } from '@/data/types';
import { useI18n } from '@/i18n';
import { useApp } from '@/store/AppStore';
import { ROLE_META } from '@/features/roles';
import { Screen } from '@/components/Screen';
import { Field, PrimaryButton, RoundIcon } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { LangToggle } from '@/components/LangToggle';
import { colors, radius, shadow } from '@/theme';

/** "Chagua jukumu lako" — role picker after first login. */
export default function RolePicker() {
  const { t } = useI18n();
  const { world, run, setUnlocked } = useApp();
  const [name, setName] = useState(world?.profile.fullName ?? '');
  const [role, setRole] = useState<Role | null>(world?.profile.role ?? null);
  const [busy, setBusy] = useState(false);

  const go = async () => {
    if (!role) return;
    setBusy(true);
    const okName = await run({ type: 'setName', name });
    const okRole = okName && (await run({ type: 'setRole', role }));
    setBusy(false);
    if (okRole) {
      setUnlocked(true);
      router.replace('/');
    }
  };

  return (
    <Screen title="" back={false} right={<LangToggle />}>
      <Text style={styles.h1}>{t('role.pick')}</Text>
      <Text style={styles.alt}>{t('role.pickSw')}</Text>
      <Text style={styles.sub}>{t('role.pickSub')}</Text>
      <Field label={t('auth.yourName')} value={name} onChangeText={setName} placeholder="Amina Wanjiru" autoCapitalize="words" />
      <View style={{ gap: 12, marginTop: 8 }}>
        {ROLES.map((r) => {
          const m = ROLE_META[r];
          const active = role === r;
          return (
            <Pressable key={r} onPress={() => setRole(r)} style={[styles.card, active && { borderColor: m.color, backgroundColor: m.color + '10' }]}>
              <RoundIcon icon={m.icon} color={m.color} size={54} />
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{t(m.label)}</Text>
                <Text style={styles.desc}>{t(m.desc)}</Text>
              </View>
              <Icon name={active ? 'check-circle' : 'circle-outline'} size={26} color={active ? m.color : colors.textFaint} />
            </Pressable>
          );
        })}
      </View>
      <PrimaryButton title={t('common.continue')} onPress={go} disabled={!role || !name.trim()} loading={busy} color={colors.mpesaGreen} style={{ marginTop: 12 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '900', color: colors.text },
  alt: { fontSize: 15, color: colors.brand, fontWeight: '700', marginTop: -6 },
  sub: { color: colors.textMuted, marginBottom: 4 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', padding: 16, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', ...shadow },
  title: { fontSize: 17, fontWeight: '800', color: colors.text },
  desc: { color: colors.textMuted, marginTop: 2 },
});
