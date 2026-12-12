import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useI18n } from '@/i18n';
import { verifyPin } from '@/lib/pin';
import { useApp } from '@/store/AppStore';
import { PinPad } from '@/components/PinPad';
import { colors } from '@/theme';

const logo = require('../../assets/logo.png');

/** PIN lock shown on every cold start (Login.swift / PinFallback.swift). */
export default function Lock() {
  const { t } = useI18n();
  const { world, setUnlocked, signOut } = useApp();
  const [err, setErr] = useState<string | null>(null);
  const [n, setN] = useState(0);
  if (!world) return null;
  const first = world.profile.fullName.split(' ')[0];

  const onComplete = (pin: string) => {
    if (verifyPin(pin, world.profile.phone, world.profile.pinHash)) {
      setUnlocked(true);
      router.replace('/');
    } else {
      setN((x) => x + 1);
      setErr(t('auth.pinWrong') + ' '.repeat(n % 2));
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.top}>
        <Image source={logo} style={styles.logo} />
        <Text style={styles.hello}>{t('auth.lockTitle')}{first ? `, ${first}` : ''}</Text>
      </View>
      <PinPad dark title={t('auth.pinEnter')} onComplete={onComplete} errorText={err} />
      <Pressable onPress={async () => { await signOut(); router.replace('/login'); }} style={{ padding: 16 }}>
        <Text style={styles.signout}>{t('auth.signOut')}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.brandDark, justifyContent: 'space-between', padding: 20 },
  top: { alignItems: 'center', gap: 12, marginTop: 30 },
  logo: { width: 84, height: 84, borderRadius: 22 },
  hello: { color: '#fff', fontSize: 20, fontWeight: '700' },
  signout: { color: '#C9F2DD', textAlign: 'center', fontWeight: '700' },
});
