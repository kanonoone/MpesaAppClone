import React, { useState } from 'react';
import { Text } from 'react-native';
import { useI18n } from '@/i18n';
import { normalizePhone } from '@/lib/format';
import { useWorld } from '@/store/AppStore';
import { openFlow } from '@/features/nav';
import { Screen } from '@/components/Screen';
import { Card, Field, PrimaryButton, SectionHeader } from '@/components/ui';
import { TxRow } from '@/components/TxRow';
import { colors, type } from '@/theme';

/** Receive a payment from a caregiver by sending an M-Pesa STK prompt to her phone. */
export default function Receive() {
  const { t } = useI18n();
  const w = useWorld();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const msisdn = normalizePhone(phone);
  const received = w.txs.filter((x) => x.role === 'health_centre' && x.type === 'payment_received').slice(0, 15);
  return (
    <Screen title={t('hc.receivePayment')}>
      <Card style={{ gap: 12 }}>
        <Text style={type.small}>{t('hc.receiveHint')}</Text>
        <Field label={t('hc.payerName')} value={name} onChangeText={setName} placeholder="Mary Atieno" autoCapitalize="words" />
        <Field label={t('hc.payerPhone')} value={phone} onChangeText={setPhone} placeholder="0712 345 678" keyboardType="phone-pad" />
        {phone.length > 3 && !msisdn ? <Text style={{ color: colors.emergency }}>{t('auth.phoneInvalid')}</Text> : null}
        <PrimaryButton title={t('common.continue')} color={colors.mpesaGreen} disabled={!msisdn} onPress={() => openFlow({ kind: 'receivePayment', phone: msisdn!, to: name.trim() || undefined })} />
      </Card>
      <SectionHeader title={t('hc.payments')} />
      <Card style={{ paddingVertical: 4 }}>{received.map((x) => <TxRow key={x.id} tx={x} />)}</Card>
    </Screen>
  );
}
