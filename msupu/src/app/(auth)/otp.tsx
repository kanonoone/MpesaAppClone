import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { dataService, DomainError } from '@/data';
import { isTKey, useI18n } from '@/i18n';
import { prettyPhone } from '@/lib/format';
import { useApp } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { applyKey, NumericPad } from '@/components/NumericPad';
import { colors } from '@/theme';

const LEN = 6;

/** OTP screen (OTPView.swift). Demo mode accepts the code shown on screen. */
export default function Otp() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { t } = useI18n();
  const { signIn, demoOtp, toast } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const verify = async (c: string) => {
    setBusy(true);
    try {
      const session = await dataService.verifyOtp(phone, c);
      await signIn(session);
      router.replace('/');
    } catch (e) {
      const key = e instanceof DomainError && isTKey(e.key) ? e.key : 'errors.otp';
      setError(t(key));
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  const onKey = (k: string) => {
    if (busy) return;
    setError(null);
    const next = applyKey(code, k, LEN);
    setCode(next);
    if (next.length === LEN) verify(next);
  };

  return (
    <Screen title={t('auth.otpTitle')} scroll={false} contentStyle={{ padding: 20, justifyContent: 'space-between' }}>
      <View style={{ gap: 10, marginTop: 20 }}>
        <Text style={styles.hint}>{t('auth.otpHint', { phone: prettyPhone(phone ?? '') })}</Text>
        <View style={styles.boxes}>
          {Array.from({ length: LEN }).map((_, i) => (
            <View key={i} style={[styles.box, i === code.length && { borderColor: colors.mpesaGreen }]}>
              <Text style={styles.digit}>{code[i] ?? ''}</Text>
            </View>
          ))}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {demoOtp ? <Text style={styles.demo}>{t('auth.otpDemo', { code: demoOtp })}</Text> : null}
        <Pressable onPress={() => { dataService.requestOtp(phone).catch(() => {}); toast(t('auth.otpHint', { phone: prettyPhone(phone ?? '') })); }}>
          <Text style={styles.resend}>{t('auth.resend')}</Text>
        </Pressable>
      </View>
      <NumericPad onKey={onKey} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: { textAlign: 'center', color: colors.textMuted, fontSize: 15 },
  boxes: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 12 },
  box: { width: 46, height: 56, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 24, fontWeight: '700', color: colors.text },
  error: { color: colors.emergency, textAlign: 'center', fontWeight: '600' },
  demo: { textAlign: 'center', color: colors.brand, fontWeight: '700', backgroundColor: colors.brandSoft, padding: 10, borderRadius: 12 },
  resend: { textAlign: 'center', color: colors.mpesaGreen, fontWeight: '800', marginTop: 4 },
});
