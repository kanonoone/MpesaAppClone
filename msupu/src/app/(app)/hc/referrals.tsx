import React from 'react';
import { useI18n } from '@/i18n';
import { useWorld } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { Empty } from '@/components/ui';
import { ReferralCard } from '@/features/hc/ReferralCard';
import { incomingReferrals } from '@/features/hc/selectors';

export default function Referrals() {
  const { t } = useI18n();
  const w = useWorld();
  const refs = incomingReferrals(w);
  return (
    <Screen title={t('hc.referrals')}>
      {refs.length ? refs.map((r) => <ReferralCard key={r.id} trip={r} />) : <Empty text={t('hc.noReferrals')} icon="ambulance" />}
    </Screen>
  );
}
