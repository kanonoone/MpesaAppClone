import React from 'react';
import { useApp } from '@/store/AppStore';
import { ComingNext } from '@/features/placeholder';
import { MotherHome } from '@/features/mother/MotherHome';

export default function HomeTab() {
  const { role } = useApp();
  switch (role) {
    case 'mother':
      return <MotherHome />;
    default:
      return <ComingNext />;
  }
}
