import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '@/theme';

export interface ToastMsg {
  id: number;
  text: string;
  kind: 'info' | 'success' | 'error';
}

export function Toast({ msg, onHide }: { msg: ToastMsg | null; onHide: () => void }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (!msg) return;
    Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    const id = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => onHide());
    }, 2600);
    return () => clearTimeout(id);
  }, [msg?.id]);
  if (!msg) return null;
  const bg = msg.kind === 'error' ? colors.emergency : msg.kind === 'success' ? colors.brand : colors.brandDark;
  return (
    <Animated.View pointerEvents="none" style={[styles.wrap, { top: insets.top + 8, opacity, backgroundColor: bg }]}>
      <Text style={styles.text}>{msg.text}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, padding: 14, borderRadius: radius.md, zIndex: 999, elevation: 10 },
  text: { color: '#fff', fontWeight: '600', textAlign: 'center' },
});
