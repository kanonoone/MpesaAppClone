import React from 'react';
import { useApp } from '@/store/AppStore';
import { ComingNext } from '@/features/placeholder';
import { MotherTransact } from '@/features/mother/MotherTransact';

export default function TransactTab() {
  const { role } = useApp();
  switch (role) {
    case 'mother':
      return <MotherTransact />;
    default:
      return <ComingNext />;
  }
}
