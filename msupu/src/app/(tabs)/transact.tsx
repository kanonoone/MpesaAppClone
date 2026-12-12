import React from 'react';
import { useApp } from '@/store/AppStore';
import { ComingNext } from '@/features/placeholder';
import { RiderTransact } from '@/features/rider/RiderTransact';
import { MotherTransact } from '@/features/mother/MotherTransact';

export default function TransactTab() {
  const { role } = useApp();
  switch (role) {
    case 'mother':
      return <MotherTransact />;
    case 'rider':
      return <RiderTransact />;
    default:
      return <ComingNext />;
  }
}
