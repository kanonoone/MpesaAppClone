import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { verifyPin } from '@/lib/pin';
import { payments } from '@/payments';
import { useApp } from '@/store/AppStore';
import { flowConfig, FlowParams } from '@/features/flows';
import { applyKey, NumericPad } from '@/components/NumericPad';
import { BottomSheet } from '@/components/BottomSheet';
import { PinPad } from '@/components/PinPad';
import { SuccessCheck } from '@/components/SuccessCheck';
import { PrimaryButton, RoundIcon } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { colors, radius } from '@/theme';

type Step = 'amount' | 'confirm' | 'pin' | 'processing' | 'success';

/** Amount entry → confirm sheet → PIN → (STK/B2C) → success tick. */
export default function MoneyFlow() {
  const params = useLocalSearchParams<Record<string, string>>();
  const { t } = useI18n();
  const { world, run, toast } = useApp();
  const cfg = useMemo(() => (world ? flowConfig(params as unknown as FlowParams, world, t) : null), [params.kind, params.id, world?.profile.language]);
  const [value, setValue] = useState(cfg?.preset ? String(cfg.preset) : '');
  const [step, setStep] = useState<Step>('amount');
  const [pinErr, setPinErr] = useState<string | null>(null);
  const [ref, setRef] = useState('');
  const [tries, setTries] = useState(0);

  if (!world || !cfg) return null;
  const amount = Number(value || 0);
  const tooLow = amount > 0 && amount < cfg.min;
  const tooHigh = cfg.max !== undefined && amount > cfg.max;
  const canGo = amount >= cfg.min && !tooHigh;
  const stepIdx = { amount: 0, confirm: 1, pin: 2, processing: 2, success: 3 }[step];

  const onPin = async (pin: string) => {
    if (!verifyPin(pin, world.profile.phone, world.profile.pinHash)) {
      setTries((n) => n + 1);
      setPinErr(t('auth.pinWrong') + ' '.repeat(tries % 2));
      return;
    }
    setStep('processing');
    const pay =
      cfg.channel === 'stk'
        ? await payments.stkPush({ phone: cfg.stkPhone ?? world.profile.phone, amount, accountRef: cfg.accountRef, description: cfg.title })
        : cfg.channel === 'b2c'
          ? await payments.b2cPayout({ phone: cfg.stkPhone ?? world.profile.phone, amount, remarks: cfg.title })
          : await payments.internal();
    if (!pay.ok) {
      toast(`${t('flow.failed')}${pay.message ? ': ' + pay.message : ''}`, 'error');
      setStep('amount');
      return;
    }
    const ok = await run(cfg.build(amount, pay.ref));
    if (!ok) {
      setStep('amount');
      return;
    }
    setRef(pay.ref);
    setStep('success');
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Pressable hitSlop={12} onPress={() => router.back()}>
          <Icon name={step === 'success' ? 'close' : 'arrow-left'} size={26} color={colors.text} />
        </Pressable>
        <View style={styles.steps}>
          <View style={[styles.stepFill, { width: `${((stepIdx + 1) / 4) * 100}%` }]} />
        </View>
      </View>

      {step === 'success' ? (
        <View style={styles.success}>
          <SuccessCheck />
          <Text style={styles.successTitle}>{t('flow.success')}</Text>
          <Text style={styles.successAmount}>{ksh(amount)}</Text>
          <Text style={styles.muted}>{cfg.to}</Text>
          <Text style={styles.ref}>{t('flow.ref', { ref })}</Text>
          {payments.isLive ? null : <Text style={styles.demo}>{t('app.demoBanner')}</Text>}
          <PrimaryButton title={t('common.done')} onPress={() => router.back()} color={colors.mpesaGreen} style={{ alignSelf: 'stretch', marginTop: 24 }} />
        </View>
      ) : (
        <View style={{ flex: 1, justifyContent: 'space-between' }}>
          <View style={{ alignItems: 'center', gap: 10, paddingHorizontal: 20 }}>
            <Text style={styles.title}>{cfg.title.toUpperCase()}</Text>
            <View style={styles.toCard}>
              <RoundIcon icon={cfg.icon} color={cfg.color} size={46} />
              <View style={{ flex: 1 }}>
                <Text style={styles.toName} numberOfLines={1}>{cfg.to}</Text>
                {cfg.toSub ? <Text style={styles.muted} numberOfLines={1}>{cfg.toSub}</Text> : null}
              </View>
            </View>
            <Text style={[styles.label, value && { color: colors.mpesaGreen }]}>{t('flow.enterAmount')}</Text>
            <Text style={styles.amount} adjustsFontSizeToFit numberOfLines={1}>KSh {amount.toLocaleString('en-US')}</Text>
            <Text style={[styles.hint, (tooLow || tooHigh) && { color: colors.emergency }]}>
              {tooHigh ? t('flow.max', { amount: ksh(cfg.max ?? 0, { decimals: false }) }) : t('flow.min', { amount: ksh(cfg.min, { decimals: false }) })}
              {!tooHigh && cfg.max !== undefined ? ` · ${t('flow.max', { amount: ksh(cfg.max, { decimals: false }) })}` : ''}
            </Text>
          </View>
          <View style={{ paddingHorizontal: 16, paddingBottom: 12, gap: 8 }}>
            <NumericPad onKey={(k) => setValue((v) => applyKey(v, k, 6))} />
            <PrimaryButton title={t('common.continue')} disabled={!canGo} onPress={() => setStep('confirm')} color={colors.mpesaGreen} />
          </View>
        </View>
      )}

      <BottomSheet visible={step === 'confirm'} onClose={() => setStep('amount')}>
        <Text style={styles.sheetTitle}>{t('flow.confirmTitle').toUpperCase()}</Text>
        <Text style={styles.q}>{t('flow.confirmQ', { action: t(cfg.actionKey), amount: ksh(amount), to: cfg.to })}</Text>
        <View style={styles.table}>
          <Row k={t('common.to')} v={cfg.to} />
          <Row k={t('common.amount')} v={ksh(amount)} />
          <Row k={t('common.fee')} v={t('common.free')} />
          <Row k={t('common.total')} v={ksh(amount)} bold />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <PrimaryButton title={t('common.cancel')} outline color={colors.textMuted} onPress={() => setStep('amount')} style={{ flex: 1 }} />
          <PrimaryButton title={t('common.confirm')} color={colors.mpesaGreen} onPress={() => { setPinErr(null); setStep('pin'); }} style={{ flex: 1 }} />
        </View>
      </BottomSheet>

      <BottomSheet visible={step === 'pin'} onClose={() => setStep('confirm')}>
        <PinPad title={t('flow.enterPin')} subtitle={`${ksh(amount)} → ${cfg.to}`} onComplete={onPin} errorText={pinErr} />
      </BottomSheet>

      {step === 'processing' ? (
        <View style={styles.processing}>
          <View style={styles.processingCard}>
            <ActivityIndicator size="large" color={colors.mpesaGreen} />
            <Text style={styles.toName}>{t('common.processing')}</Text>
            {cfg.channel === 'stk' ? <Text style={[styles.muted, { textAlign: 'center' }]}>{t('flow.stk')}</Text> : null}
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.muted}>{k}</Text>
      <Text style={[styles.rowV, bold && { fontWeight: '800' }]} numberOfLines={1}>{v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, height: 56 },
  steps: { width: 60, height: 6, borderRadius: 3, backgroundColor: '#D1D5DB', overflow: 'hidden' },
  stepFill: { height: 6, backgroundColor: colors.mpesaGreen },
  title: { fontSize: 22, fontWeight: '300', color: colors.text, textAlign: 'center', marginTop: 4 },
  toCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.bg, borderRadius: radius.md, padding: 12, alignSelf: 'stretch' },
  toName: { fontSize: 16, fontWeight: '700', color: colors.text },
  muted: { color: colors.textMuted, fontSize: 13 },
  label: { marginTop: 18, color: colors.textMuted, fontSize: 15 },
  amount: { fontSize: 46, fontWeight: '300', color: colors.text },
  hint: { color: colors.textMuted, fontSize: 12 },
  sheetTitle: { textAlign: 'center', fontSize: 18, fontWeight: '700', color: colors.text },
  q: { textAlign: 'center', color: colors.textMuted, fontSize: 15 },
  table: { backgroundColor: colors.bg, borderRadius: radius.md, padding: 14, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  rowV: { fontSize: 15, color: colors.text, flexShrink: 1, textAlign: 'right' },
  processing: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center' },
  processingCard: { backgroundColor: '#fff', borderRadius: radius.lg, padding: 28, alignItems: 'center', gap: 12, width: '80%' },
  success: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 6 },
  successTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 8 },
  successAmount: { fontSize: 34, fontWeight: '300', color: colors.text },
  ref: { color: colors.textMuted, fontSize: 13, marginTop: 4, letterSpacing: 1 },
  demo: { color: colors.textFaint, fontSize: 12, marginTop: 6 },
});
