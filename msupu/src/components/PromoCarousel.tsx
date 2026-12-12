import React, { useEffect, useRef, useState } from 'react';
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, radius } from '@/theme';
import { Icon, IconName } from './Icon';

export interface Promo {
  key: string;
  title: string;
  body: string;
  icon: IconName;
  bg: string;
  onPress?: () => void;
}

/** Auto-advancing horizontal carousel with page dots (ImageCarousel in the Swift clone). */
export function PromoCarousel({ items }: { items: Promo[] }) {
  const { width } = useWindowDimensions();
  const cardW = Math.min(width, 600) - 32;
  const [index, setIndex] = useState(0);
  const ref = useRef<FlatList<Promo>>(null);

  useEffect(() => {
    if (items.length < 2) return;
    const id = setInterval(() => {
      setIndex((i) => {
        const n = (i + 1) % items.length;
        ref.current?.scrollToOffset({ offset: n * cardW, animated: true });
        return n;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [items.length, cardW]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / cardW));

  return (
    <View>
      <FlatList
        ref={ref}
        data={items}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        keyExtractor={(i) => i.key}
        getItemLayout={(_, i) => ({ length: cardW, offset: cardW * i, index: i })}
        renderItem={({ item }) => (
          <Pressable onPress={item.onPress} style={[styles.card, { width: cardW, backgroundColor: item.bg }]}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.body}>{item.body}</Text>
            </View>
            <View style={styles.iconWrap}>
              <Icon name={item.icon} size={46} color="#fff" />
            </View>
          </Pressable>
        )}
      />
      <View style={styles.dots}>
        {items.map((i, n) => (
          <View key={i.key} style={[styles.dot, n === index && { backgroundColor: colors.withdraw }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { height: 140, borderRadius: radius.md, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: '#fff', fontSize: 18, fontWeight: '900' },
  body: { color: '#F0FFF7', fontSize: 13, lineHeight: 18 },
  iconWrap: { width: 76, height: 76, borderRadius: 38, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#9CA3AF' },
});
