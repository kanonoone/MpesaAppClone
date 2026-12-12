import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';
import { Icon } from './Icon';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

/** 3x4 keypad used for amounts and PINs (NumericPad.swift). */
export function NumericPad({ onKey, dark }: { onKey: (k: string) => void; dark?: boolean }) {
  return (
    <View style={styles.grid}>
      {KEYS.map((k, i) => (
        <Pressable
          key={i}
          disabled={!k}
          onPress={() => onKey(k)}
          style={({ pressed }) => [styles.key, pressed && k ? { backgroundColor: dark ? 'rgba(255,255,255,0.15)' : '#E5E7EB' } : null]}
          accessibilityLabel={k === 'del' ? 'delete' : k}
        >
          {k === 'del' ? (
            <Icon name="backspace-outline" size={26} color={dark ? '#fff' : colors.text} />
          ) : (
            <Text style={[styles.text, dark && { color: '#fff' }]}>{k}</Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}

/** Apply a keypad press to a digit string. */
export function applyKey(value: string, k: string, maxLen: number): string {
  if (k === 'del') return value.slice(0, -1);
  if (value.length >= maxLen) return value;
  if (value === '0') return k;
  return value + k;
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  key: { width: '33.33%', height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32 },
  text: { fontSize: 30, fontWeight: '400', color: colors.text },
});
