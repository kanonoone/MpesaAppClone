import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { useApp } from '@/store/AppStore';
import { colors } from '@/theme';

/**
 * Everything behind sign-in + PIN. Deep links or a restored navigation state
 * land here first, so no signed-in screen ever renders before the wallet loads.
 */
export default function AppLayout() {
  const { status, world, unlocked } = useApp();
  if (status !== 'ready' || !world?.profile.role || !world.profile.pinHash || !unlocked) return <Redirect href="/" />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }}>
      <Stack.Screen name="flow" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
