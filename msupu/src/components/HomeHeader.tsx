import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useI18n } from '@/i18n';
import { greetingKey } from '@/lib/format';
import { colors, spacing } from '@/theme';
import { Icon } from './Icon';
import { LangToggle } from './LangToggle';

const logo = require('../../assets/logo.png');

/** Green header: logo avatar + "Good Morning / Name 👋" + language + statements shortcut. */
export function HomeHeader({ name, subtitle }: { name: string; subtitle?: string }) {
  const { t } = useI18n();
  const first = name.split(' ')[0] || name;
  return (
    <View style={styles.wrap}>
      <Pressable onPress={() => router.push('/profile')}>
        <Image source={logo} style={styles.logo} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={styles.greet}>{t(greetingKey())}</Text>
        <Text style={styles.name} numberOfLines={1}>{first} 👋</Text>
        {subtitle ? <Text style={styles.sub} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      <LangToggle light />
      <Pressable hitSlop={8} onPress={() => router.push('/statements')}>
        <Icon name="chart-donut" size={26} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: 56, backgroundColor: colors.brand },
  logo: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: '#fff' },
  greet: { color: '#E8FFF3', fontSize: 15, fontWeight: '300' },
  name: { color: '#fff', fontSize: 20, fontWeight: '900' },
  sub: { color: '#E8FFF3', fontSize: 12 },
});
