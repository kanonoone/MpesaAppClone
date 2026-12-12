import React from 'react';
import { useApp } from '@/store/AppStore';
import { HCTransact } from '@/features/hc/HCTransact';
import { RiderTransact } from '@/features/rider/RiderTransact';
import { MotherTransact } from '@/features/mother/MotherTransact';

export default function TransactTab() {
  const { role } = useApp();
  switch (role) {
    case 'mother':
      return <MotherTransact />;
    case 'rider':
      return <RiderTransact />;
    case 'health_centre':
      return <HCTransact />;
    default:
      return null;
  }
}
