import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';
import { RoundIcon } from './ui';
import type { IconName } from './Icon';

export interface GridItem {
  key: string;
  label: string;
  sub?: string;
  icon?: IconName;
  text?: string;
  color: string;
  onPress: () => void;
}

/** A Transact-tab section: bold uppercase heading + wrapping row of round icons. */
export function TransactSection({ title, items }: { title: string; items: GridItem[] }) {
  return (
    <View style={{ gap: 12, marginBottom: 18 }}>
      <Text style={styles.heading}>{title}</Text>
      <View style={styles.grid}>
        {items.map((i) => (
          <Pressable key={i.key} onPress={i.onPress} style={({ pressed }) => [styles.item, pressed && { opacity: 0.6 }]}>
            <RoundIcon icon={i.icon} text={i.text} color={i.color} size={60} />
            <Text style={styles.label} numberOfLines={2}>{i.label.toUpperCase()}</Text>
            {i.sub ? <Text style={styles.sub} numberOfLines={1}>{i.sub}</Text> : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 18, fontWeight: '900', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  item: { width: '33.33%', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
  label: { fontSize: 12, fontWeight: '800', color: colors.text, textAlign: 'center' },
  sub: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
});
