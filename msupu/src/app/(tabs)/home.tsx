import React from 'react';
import { useApp } from '@/store/AppStore';
import { ComingNext } from '@/features/placeholder';
import { RiderHome } from '@/features/rider/RiderHome';
import { MotherHome } from '@/features/mother/MotherHome';

export default function HomeTab() {
  const { role } = useApp();
  switch (role) {
    case 'mother':
      return <MotherHome />;
    case 'rider':
      return <RiderHome />;
    default:
      return <ComingNext />;
  }
}
