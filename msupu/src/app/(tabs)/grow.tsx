import React from 'react';
import { useApp } from '@/store/AppStore';
import { ComingNext } from '@/features/placeholder';
import { RiderGrow } from '@/features/rider/RiderGrow';
import { Vaxichamp } from '@/features/mother/Vaxichamp';

export default function GrowTab() {
  const { role } = useApp();
  switch (role) {
    case 'mother':
      return <Vaxichamp />;
    case 'rider':
      return <RiderGrow />;
    default:
      return <ComingNext />;
  }
}
