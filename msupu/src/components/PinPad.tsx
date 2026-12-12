import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';
import { applyKey, NumericPad } from './NumericPad';

/** Four dots + keypad. Calls onComplete with the 4 digits; shake + clear when `error` changes. */
export function PinPad({ title, subtitle, onComplete, errorText, dark }: {
  title: string; subtitle?: string; onComplete: (pin: string) => void; errorText?: string | null; dark?: boolean;
}) {
  const [pin, setPin] = useState('');
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!errorText) return;
    setPin('');
    Animated.sequence([10, -10, 8, -8, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 60, useNativeDriver: true }))).start();
  }, [errorText]);

  const onKey = (k: string) => {
    const next = applyKey(pin, k, 4);
    setPin(next);
    if (next.length === 4) setTimeout(() => { onComplete(next); setPin(''); }, 120);
  };

  const fg = dark ? '#fff' : colors.text;
  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: fg }]}>{title}</Text>
      {subtitle ? <Text style={[styles.sub, dark && { color: '#D1FAE5' }]}>{subtitle}</Text> : null}
      <Animated.View style={[styles.dots, { transform: [{ translateX: shake }] }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.dot, { borderColor: fg }, i < pin.length && { backgroundColor: dark ? '#fff' : colors.brand, borderColor: dark ? '#fff' : colors.brand }]} />
        ))}
      </Animated.View>
      <Text style={styles.error}>{errorText ?? ' '}</Text>
      <NumericPad onKey={onKey} dark={dark} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'stretch', gap: 10 },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  sub: { fontSize: 14, color: colors.textMuted, textAlign: 'center', paddingHorizontal: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 18, marginVertical: 14 },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2 },
  error: { color: colors.emergency, textAlign: 'center', fontWeight: '600', minHeight: 20 },
});
