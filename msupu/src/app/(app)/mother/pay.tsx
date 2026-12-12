import React, { useState } from 'react';
import { Text } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh } from '@/lib/format';
import { useWorld } from '@/store/AppStore';
import { openFlow } from '@/features/nav';
import { Screen } from '@/components/Screen';
import { Card, Field, ListItem, PrimaryButton, SectionHeader } from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { colors, type } from '@/theme';

/** Pay: clinic (facility wallet), a ParaBoda rider, or the monthly SHA contribution. */
export default function Pay() {
  const { t } = useI18n();
  const w = useWorld();
  const [riderSheet, setRiderSheet] = useState(false);
  const [rider, setRider] = useState('');
  return (
    <Screen title={t('mother.payTitle')}>
      <Card style={{ alignItems: 'center', gap: 4 }}>
        <Text style={type.small}>{t('home.healthWallet')}</Text>
        <Text style={{ fontSize: 26, fontWeight: '300', color: colors.text }}>{ksh(w.wallets.mother.balance)}</Text>
      </Card>
      <SectionHeader title={t('transact.pay')} />
      <Card style={{ paddingVertical: 6 }}>
        <ListItem icon="hospital-building" color={colors.pay} title={t('mother.payClinic')} subtitle={`${w.facility.name} · ${t('mother.payClinicDesc')}`} onPress={() => openFlow({ kind: 'payClinic', to: w.facility.name })} />
        <ListItem icon="motorbike" color={colors.pay} title={t('mother.payRider')} subtitle={t('mother.payRiderDesc')} onPress={() => setRiderSheet(true)} />
        <ListItem icon="shield-plus" color={colors.pay} title={t('mother.paySha')} subtitle={t('mother.payShaDesc')} onPress={() => openFlow({ kind: 'paySha' })} />
      </Card>
      <BottomSheet visible={riderSheet} onClose={() => setRiderSheet(false)}>
        <Text style={type.h3}>{t('mother.payRider')}</Text>
        <Field label={t('mother.riderName')} value={rider} onChangeText={setRider} placeholder="Otieno Ouma / 0712 345 678" autoFocus />
        <PrimaryButton
          title={t('common.continue')}
          disabled={!rider.trim()}
          color={colors.mpesaGreen}
          onPress={() => { setRiderSheet(false); openFlow({ kind: 'payRider', to: rider.trim() }); setRider(''); }}
        />
      </BottomSheet>
    </Screen>
  );
}
