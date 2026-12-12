import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Icon } from './Icon';

/** Animated green tick (CheckMarkAnimation.swift): ring pops, then the check scales in. */
export function SuccessCheck({ size = 120, color = colors.mpesaGreen }: { size?: number; color?: string }) {
  const ring = useRef(new Animated.Value(0)).current;
  const tick = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.timing(ring, { toValue: 1, duration: 320, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }),
      Animated.spring(tick, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', height: size + 20 }}>
      <Animated.View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, backgroundColor: color, transform: [{ scale: ring }] }]}>
        <Animated.View style={{ transform: [{ scale: tick }], opacity: tick }}>
          <Icon name="check-bold" size={size * 0.55} color="#fff" />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ ring: { alignItems: 'center', justifyContent: 'center' } });
