import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useApp } from '@/store/AppStore';
import { colors } from '@/theme';

/** Entry gate: login → PIN setup → role picker → PIN lock → tabs. */
export default function Gate() {
  const { status, world, unlocked } = useApp();
  if (status === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brandDark }}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }
  if (status === 'signedOut' || !world) return <Redirect href="/login" />;
  if (!world.profile.pinHash) return <Redirect href="/setup-pin" />;
  if (!world.profile.role) return <Redirect href="/role" />;
  if (!unlocked) return <Redirect href="/lock" />;
  return <Redirect href="/home" />;
}
