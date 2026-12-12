import React from 'react';
import { Redirect, Tabs } from 'expo-router';
import { useApp } from '@/store/AppStore';
import { useI18n } from '@/i18n';
import { Icon, IconName } from '@/components/Icon';
import { colors } from '@/theme';

/** M-Pesa style bottom bar: Home, Transact, Services, Grow (Vaxichamp for mothers), Profile. */
export default function TabsLayout() {
  const { status, world, unlocked } = useApp();
  const { t } = useI18n();
  if (status !== 'ready' || !world?.profile.role || !world.profile.pinHash || !unlocked) return <Redirect href="/" />;
  const isMother = world.profile.role === 'mother';

  const icon = (name: IconName, focusedName: IconName) =>
    function TabIcon({ focused, color }: { focused: boolean; color: unknown }) {
      return <Icon name={focused ? focusedName : name} size={26} color={String(color)} />;
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.mpesaGreen,
        tabBarInactiveTintColor: '#8E8E93',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarStyle: { backgroundColor: '#FAFAFA', borderTopColor: '#E5E7EB', height: 64, paddingTop: 6 },
      }}
    >
      <Tabs.Screen name="home" options={{ title: t('tabs.home'), tabBarIcon: icon('home-outline', 'home') }} />
      <Tabs.Screen name="transact" options={{ title: t('tabs.transact'), tabBarIcon: icon('swap-horizontal', 'swap-horizontal-bold') }} />
      <Tabs.Screen name="services" options={{ title: t('tabs.services'), tabBarIcon: icon('format-list-bulleted', 'format-list-bulleted-square') }} />
      <Tabs.Screen
        name="grow"
        options={{ title: isMother ? t('tabs.vaxichamp') : t('tabs.grow'), tabBarIcon: isMother ? icon('needle', 'needle') : icon('chart-bar', 'chart-bar-stacked') }}
      />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile'), tabBarIcon: icon('account-circle-outline', 'account-circle') }} />
    </Tabs>
  );
}
