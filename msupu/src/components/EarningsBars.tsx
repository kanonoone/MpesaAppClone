import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Lang } from '@/data/types';
import { colors } from '@/theme';

const DOW: Record<Lang, string[]> = { en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], sw: ['J2', 'J3', 'J4', 'J5', 'Al', 'Ij', 'J1'] };

/** Simple 7-day bar chart (Stats.swift look), no chart library needed. */
export function EarningsBars({ days, lang }: { days: { day: string; total: number }[]; lang: Lang }) {
  const max = Math.max(1, ...days.map((d) => d.total));
  return (
    <View style={styles.wrap}>
      {days.map((d, i) => (
        <View key={d.day} style={styles.col}>
          <Text style={styles.val}>{d.total ? Math.round(d.total) : ''}</Text>
          <View style={[styles.bar, { height: 8 + (d.total / max) * 90, backgroundColor: i === days.length - 1 ? colors.mpesaGreen : colors.pay + '99' }]} />
          <Text style={styles.lbl}>{DOW[lang][new Date(`${d.day}T12:00:00`).getDay()]}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 140, paddingTop: 10 },
  col: { alignItems: 'center', flex: 1, gap: 4 },
  bar: { width: 18, borderRadius: 6 },
  val: { fontSize: 10, color: colors.textMuted },
  lbl: { fontSize: 11, color: colors.textMuted, fontWeight: '700' },
});
