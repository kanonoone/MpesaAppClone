import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { dataService } from '@/data';
import { useI18n } from '@/i18n';
import { normalizePhone } from '@/lib/format';
import { useApp } from '@/store/AppStore';
import { LangToggle } from '@/components/LangToggle';
import { PrimaryButton } from '@/components/ui';
import { colors, radius } from '@/theme';

const logo = require('../../../assets/logo.png');

export default function Login() {
  const { t } = useI18n();
  const { mode, toast } = useApp();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const msisdn = normalizePhone(phone);
    if (!msisdn) return setError(t('auth.phoneInvalid'));
    setError(null);
    setBusy(true);
    try {
      await dataService.requestOtp(msisdn);
      router.push({ pathname: '/otp', params: { phone: msisdn } });
    } catch (e) {
      toast((e as Error).message || t('errors.generic'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.top}>
            <View style={{ alignSelf: 'flex-end' }}><LangToggle light /></View>
            <Image source={logo} style={styles.logo} />
            <Text style={styles.brand}>{t('app.name')}</Text>
            <Text style={styles.tagline}>{t('app.tagline')}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.h}>{t('auth.phoneTitle')}</Text>
            <Text style={styles.hint}>{t('auth.phoneHint')}</Text>
            <View style={styles.phoneRow}>
              <Text style={styles.cc}>🇰🇪 +254</Text>
              <TextInput
                value={phone}
                onChangeText={(v) => { setPhone(v); setError(null); }}
                placeholder="712 345 678"
                placeholderTextColor={colors.textFaint}
                keyboardType="phone-pad"
                style={styles.input}
                maxLength={13}
                onSubmitEditing={submit}
                accessibilityLabel={t('auth.phoneLabel')}
              />
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PrimaryButton title={t('auth.sendCode')} onPress={submit} loading={busy} color={colors.mpesaGreen} />
            {mode === 'demo' ? <Text style={styles.demo}>{t('app.demoBanner')}</Text> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.brandDark },
  scroll: { flexGrow: 1, justifyContent: 'space-between' },
  top: { alignItems: 'center', padding: 24, gap: 8 },
  logo: { width: 112, height: 112, borderRadius: 28, marginTop: 16 },
  brand: { color: '#fff', fontSize: 34, fontWeight: '900', letterSpacing: 1 },
  tagline: { color: '#C9F2DD', fontSize: 15, textAlign: 'center' },
  card: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, gap: 14, paddingBottom: 40 },
  h: { fontSize: 22, fontWeight: '800', color: colors.text },
  hint: { color: colors.textMuted },
  phoneRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.mpesaGreen, borderRadius: radius.md, paddingHorizontal: 14, height: 56, gap: 10 },
  cc: { fontSize: 17, fontWeight: '700', color: colors.text },
  input: { flex: 1, fontSize: 20, color: colors.text, letterSpacing: 1 },
  error: { color: colors.emergency, fontWeight: '600' },
  demo: { textAlign: 'center', color: colors.textMuted, fontSize: 12 },
});
