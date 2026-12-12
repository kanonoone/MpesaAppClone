import React from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { colors, spacing } from '@/theme';
import { Icon } from './Icon';

/** Standard light-grey page with an optional M-Pesa style title bar (back + centred title). */
export function Screen({
  title, children, scroll = true, back = true, right, contentStyle, onRefresh, refreshing, green,
}: {
  title?: string; children: React.ReactNode; scroll?: boolean; back?: boolean; right?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>; onRefresh?: () => void; refreshing?: boolean; green?: boolean;
}) {
  const bar = title !== undefined ? (
    <View style={[styles.bar, green && { backgroundColor: colors.mshwari }]}>
      <View style={styles.side}>
        {back ? (
          <Pressable hitSlop={12} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
            <Icon name="arrow-left" size={26} color={green ? '#fff' : colors.text} />
          </Pressable>
        ) : null}
      </View>
      <Text style={[styles.title, green && { color: '#fff' }]} numberOfLines={1}>{title}</Text>
      <View style={[styles.side, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  ) : null;
  return (
    <SafeAreaView style={[styles.root, green && { backgroundColor: colors.mshwari }]} edges={['top']}>
      <StatusBar style={green ? 'light' : 'dark'} />
      {bar}
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={[styles.content, contentStyle]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.brand} /> : undefined}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  bar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, backgroundColor: colors.bg },
  side: { width: 48 },
  title: { flex: 1, textAlign: 'center', fontSize: 20, fontWeight: '700', color: colors.text },
  content: { padding: spacing.lg, paddingBottom: 48, gap: spacing.md },
});
