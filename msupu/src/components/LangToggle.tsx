import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '@/store/AppStore';
import { colors, radius } from '@/theme';
import type { Lang } from '@/data/types';

/** EN | SW pill, available on every screen header. */
export function LangToggle({ light }: { light?: boolean }) {
  const { lang, world, run, setGuestLang } = useApp();
  const set = (l: Lang) => {
    if (l === lang) return;
    if (world) run({ type: 'setLanguage', lang: l });
    else setGuestLang(l);
  };
  return (
    <View style={[styles.wrap, light && { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
      {(['en', 'sw'] as Lang[]).map((l) => (
        <Pressable key={l} onPress={() => set(l)} style={[styles.item, lang === l && styles.active]} hitSlop={6}>
          <Text style={[styles.text, lang === l ? { color: colors.brandDark } : { color: light ? '#fff' : colors.textMuted }]}>{l.toUpperCase()}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: '#E5E7EB', borderRadius: radius.pill, padding: 3 },
  item: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  active: { backgroundColor: '#fff' },
  text: { fontSize: 12, fontWeight: '800' },
});
