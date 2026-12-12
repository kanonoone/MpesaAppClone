import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '@/theme';

/** Circular percentage ring (the M-Shwari loan-limit ring). */
export function ScoreRing({ pct, size = 84, color = colors.mpesaGreen, label }: { pct: number; size?: number; color?: string; label?: string }) {
  const p = Math.max(0, Math.min(100, pct));
  const stroke = Math.max(6, size * 0.1);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="#E5E7EB" strokeWidth={stroke} fill="none" />
        {p > 0 ? <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${(c * p) / 100} ${c}`} /> : null}
      </Svg>
      <Text style={{ fontSize: size * 0.24, fontWeight: '800', color }}>{label ?? `${Math.round(p)}%`}</Text>
    </View>
  );
}
