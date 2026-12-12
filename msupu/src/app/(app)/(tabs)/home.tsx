import React from 'react';
import { useApp } from '@/store/AppStore';
import { HCHome } from '@/features/hc/HCHome';
import { RiderHome } from '@/features/rider/RiderHome';
import { MotherHome } from '@/features/mother/MotherHome';

export default function HomeTab() {
  const { role } = useApp();
  switch (role) {
    case 'mother':
      return <MotherHome />;
    case 'rider':
      return <RiderHome />;
    case 'health_centre':
      return <HCHome />;
    default:
      return null;
  }
}
