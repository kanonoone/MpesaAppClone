import React from 'react';
import { useApp } from '@/store/AppStore';
import { ComingNext } from '@/features/placeholder';
import { Vaxichamp } from '@/features/mother/Vaxichamp';

export default function GrowTab() {
  const { role } = useApp();
  switch (role) {
    case 'mother':
      return <Vaxichamp />;
    default:
      return <ComingNext />;
  }
}
