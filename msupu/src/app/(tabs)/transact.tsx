import React from 'react';
import { useApp } from '@/store/AppStore';
import { ComingNext } from '@/features/placeholder';

export default function TransactTab() {
  const { role } = useApp();
  switch (role) {
    default:
      return <ComingNext />;
  }
}
