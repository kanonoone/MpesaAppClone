import React from 'react';
import { Alert, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ROLES } from '@/data/types';
import { useI18n } from '@/i18n';
import { useApp } from '@/store/AppStore';
import { ROLE_META } from '@/features/roles';
import { Screen } from '@/components/Screen';
import { Badge, Card, ListItem, SectionHeader } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { LangToggle } from '@/components/LangToggle';
import { colors, type } from '@/theme';

/** Services: switch wallet role, language, and upcoming M-SUPU services. */
export default function Services() {
  const { t } = useI18n();
  const { role, run, toast } = useApp();
  return (
    <Screen title={t('services.title')} back={false} right={<LangToggle />}>
      <SectionHeader title={t('services.roles')} />
      <Card style={{ paddingVertical: 6 }}>
        {ROLES.map((r) => {
          const m = ROLE_META[r];
          const active = r === role;
          return (
            <ListItem
              key={r}
              icon={m.icon}
              color={m.color}
              title={t(m.label)}
              subtitle={active ? t('role.current') : t(m.desc)}
              right={active ? <Icon name="check-circle" size={24} color={colors.mpesaGreen} /> : <Text style={{ color: colors.mpesaGreen, fontWeight: '800' }}>{t('role.switch')}</Text>}
              onPress={
                active
                  ? undefined
                  : async () => {
                      if (await run({ type: 'setRole', role: r })) {
                        toast(t('role.switched', { role: t(m.label) }), 'success');
                        router.navigate('/home');
                      }
                    }
              }
            />
          );
        })}
      </Card>
      <SectionHeader title={t('services.more')} />
      <Card style={{ paddingVertical: 6 }}>
        <ListItem icon="file-document-multiple-outline" color={colors.pay} title={t('transact.statements')} onPress={() => router.push('/statements')} />
        <ListItem icon="hand-heart" color={colors.withdraw} title={t('services.donor')} right={<Badge text={t('services.soon')} />} />
        <ListItem icon="account-heart" color={colors.purple} title={t('services.chv')} right={<Badge text={t('services.soon')} />} />
        <ListItem icon="barn" color={colors.amber} title={t('services.mghala')} right={<Badge text={t('services.soon')} />} />
        <ListItem icon="information-outline" color={colors.brandDark} title={t('app.aboutTitle')} onPress={() => Alert.alert(t('app.aboutTitle'), t('app.about'))} />
      </Card>
      <View style={{ alignItems: 'center', marginTop: 12 }}>
        <Text style={type.tiny}>M-SUPU · {t('app.tagline')}</Text>
      </View>
    </Screen>
  );
}
