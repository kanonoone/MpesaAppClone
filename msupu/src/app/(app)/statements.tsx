import React, { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useI18n } from '@/i18n';
import { ksh, localDay, shortDate } from '@/lib/format';
import { useApp, useWorld } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { Card, Empty, Segmented } from '@/components/ui';
import { TxRow } from '@/components/TxRow';
import { colors, radius, type } from '@/theme';

type Filter = 'all' | 'in' | 'out' | 'internal';

/** Full statement for the current wallet role, grouped by day (Statements.swift). */
export default function Statements() {
  const { t, lang } = useI18n();
  const { role } = useApp();
  const w = useWorld();
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const txs = useMemo(
    () =>
      w.txs
        .filter((x) => x.role === role)
        .filter((x) => filter === 'all' || x.direction === filter)
        .filter((x) => !q || `${x.title} ${x.counterparty ?? ''} ${x.ref}`.toLowerCase().includes(q.toLowerCase())),
    [w.txs, role, filter, q],
  );
  const totalIn = txs.filter((x) => x.direction === 'in').reduce((s, x) => s + x.amount, 0);
  const totalOut = txs.filter((x) => x.direction === 'out').reduce((s, x) => s + x.amount, 0);
  const groups = useMemo(() => {
    const m = new Map<string, typeof txs>();
    for (const x of txs) {
      const k = localDay(x.createdAt);
      m.set(k, [...(m.get(k) ?? []), x]);
    }
    return [...m.entries()];
  }, [txs]);

  return (
    <Screen title={t('statements.title')}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1, padding: 14 }}>
          <Text style={type.small}>{t('statements.in')}</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: colors.brand }}>{ksh(totalIn)}</Text>
        </Card>
        <Card style={{ flex: 1, padding: 14 }}>
          <Text style={type.small}>{t('statements.out')}</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>{ksh(totalOut)}</Text>
        </Card>
      </View>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={t('statements.search')}
        placeholderTextColor={colors.textFaint}
        style={{ backgroundColor: '#fff', borderRadius: radius.pill, paddingHorizontal: 18, height: 44, color: colors.text }}
      />
      <Segmented<Filter>
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: t('statements.all') },
          { value: 'in', label: t('statements.in') },
          { value: 'out', label: t('statements.out') },
          { value: 'internal', label: t('statements.savings') },
        ]}
      />
      {groups.length === 0 ? <Empty text={t('home.noTx')} /> : null}
      {groups.map(([day, list]) => (
        <View key={day}>
          <Text style={[type.small, { fontWeight: '800', marginVertical: 6 }]}>{shortDate(`${day}T12:00:00`, lang)}</Text>
          <Card style={{ paddingVertical: 4 }}>
            {list.map((x) => <TxRow key={x.id} tx={x} />)}
          </Card>
        </View>
      ))}
    </Screen>
  );
}
