import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useI18n } from '@/i18n';
import { hashPin } from '@/lib/pin';
import { useApp } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { PinPad } from '@/components/PinPad';

/** Create (or change) the 4-digit PIN. `?change=1` comes from Profile. */
export default function SetupPin() {
  const { t } = useI18n();
  const { run, world, setUnlocked, toast } = useApp();
  const [first, setFirst] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onComplete = async (pin: string) => {
    if (!first) {
      setFirst(pin);
      setError(null);
      return;
    }
    if (pin !== first) {
      setFirst(null);
      setError(t('auth.pinMismatch') + ' ');
      return;
    }
    const ok = await run({ type: 'setPin', pinHash: hashPin(pin, world?.profile.phone ?? '') });
    if (ok) {
      setUnlocked(true);
      toast(t('profile.pinSaved'), 'success');
      router.replace('/');
    }
  };

  return (
    <Screen title="" back={router.canGoBack()} scroll={false} contentStyle={{ justifyContent: 'center', padding: 20 }}>
      <View>
        <PinPad
          key={first ? 'confirm' : 'first'}
          title={first ? t('auth.pinConfirmTitle') : t('auth.pinSetupTitle')}
          subtitle={first ? undefined : t('auth.pinSetupHint')}
          onComplete={onComplete}
          errorText={error}
        />
      </View>
    </Screen>
  );
}
