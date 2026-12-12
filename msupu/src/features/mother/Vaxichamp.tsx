import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '@/i18n';
import { isoDay, shortDate } from '@/lib/format';
import { PERKS } from '@/lib/immunization';
import { useApp, useWorld } from '@/store/AppStore';
import { Screen } from '@/components/Screen';
import { Badge, Card, Empty, Field, PrimaryButton, SectionHeader } from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { Icon } from '@/components/Icon';
import { LangToggle } from '@/components/LangToggle';
import { colors, radius, type } from '@/theme';

/** Grow tab for mothers: register children, immunization schedule, points and perks. */
export function Vaxichamp() {
  const { t, lang } = useI18n();
  const { run, toast } = useApp();
  const w = useWorld();
  const [childId, setChildId] = useState<string | null>(w.children[0]?.id ?? null);
  const [sheet, setSheet] = useState(false);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const today = isoDay();
  const child = w.children.find((c) => c.id === childId) ?? w.children[0];
  const doses = useMemo(() => w.doses.filter((d) => d.childId === child?.id).sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate)), [w.doses, child?.id]);
  const upcoming = doses.filter((d) => !d.givenDate);
  const done = doses.filter((d) => d.givenDate);
  const missed = upcoming.filter((d) => d.scheduledDate < today).length;
  const points = w.wallets.mother.rewardPoints;

  const register = async () => {
    if (await run({ type: 'registerChild', name, dob })) {
      toast(t('vax.childAdded'), 'success');
      setSheet(false);
      setName('');
      setDob('');
    }
  };

  return (
    <Screen title={t('vax.title')} back={false} right={<LangToggle />}>
      <View style={styles.hero}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.heroTitle}>{t('vax.hero')}</Text>
          <Text style={styles.heroPts}>{points} {t('common.points')}</Text>
        </View>
        <Icon name="trophy-award" size={56} color="#fff" />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {w.children.map((c) => (
          <Pressable key={c.id} onPress={() => setChildId(c.id)} style={[styles.chip, child?.id === c.id && styles.chipActive]}>
            <Icon name="baby-face-outline" size={18} color={child?.id === c.id ? '#fff' : colors.purple} />
            <Text style={[styles.chipText, child?.id === c.id && { color: '#fff' }]}>{c.name}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => setSheet(true)} style={[styles.chip, { borderStyle: 'dashed' }]}>
          <Icon name="plus" size={18} color={colors.purple} />
          <Text style={styles.chipText}>{t('vax.addChild')}</Text>
        </Pressable>
      </View>

      {!child ? <Empty text={t('vax.noChildren')} icon="baby-face-outline" /> : null}
      {child && missed > 0 ? (
        <Card style={{ backgroundColor: colors.emergencySoft, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Icon name="alert-circle" size={22} color={colors.emergency} />
          <Text style={{ color: colors.emergency, fontWeight: '700', flex: 1 }}>{t('vax.missed', { count: missed })}</Text>
        </Card>
      ) : null}

      {child ? (
        <>
          <SectionHeader title={t('vax.upcoming')} />
          <Card style={{ gap: 4 }}>
            {upcoming.length === 0 ? <Text style={type.small}>{t('vax.allCaught')}</Text> : null}
            {upcoming.map((d) => {
              const late = d.scheduledDate < today;
              return (
                <View key={d.id} style={styles.dose}>
                  <Icon name="needle" size={22} color={late ? colors.emergency : colors.purple} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.doseName}>{d.name}</Text>
                    <Text style={[type.small, late && { color: colors.emergency }]}>{t('vax.due', { date: shortDate(d.scheduledDate, lang) })}</Text>
                  </View>
                  <Pressable onPress={() => run({ type: 'markDoseGiven', doseId: d.id })} style={styles.markBtn}>
                    <Text style={styles.markText}>{t('vax.markGiven')}</Text>
                  </Pressable>
                </View>
              );
            })}
          </Card>
          <SectionHeader title={t('vax.completed')} />
          <Card style={{ gap: 4 }}>
            {done.map((d) => (
              <View key={d.id} style={styles.dose}>
                <Icon name="check-circle" size={22} color={colors.brand} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.doseName}>{d.name}</Text>
                  <Text style={type.small}>{t('vax.given', { date: shortDate(d.givenDate!, lang) })}</Text>
                </View>
              </View>
            ))}
            {done.length === 0 ? <Text style={type.small}>{t('common.none')}</Text> : null}
          </Card>
        </>
      ) : null}

      <SectionHeader title={t('vax.rewards')} />
      {PERKS.map((p) => {
        const label = p.code === 'sha' ? t('vax.perk_sha') : t('vax.perk_ride');
        const enough = points >= p.points;
        return (
          <Card key={p.code} style={styles.perk}>
            <Icon name={p.code === 'sha' ? 'shield-plus' : 'motorbike'} size={30} color={colors.purple} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.doseName}>{label}</Text>
              <Text style={type.small}>{p.code === 'sha' ? t('vax.perk_shaDesc') : t('vax.perk_rideDesc')}</Text>
              {!enough ? <Badge text={t('vax.needMore', { n: p.points - points })} color={colors.textMuted} /> : null}
            </View>
            <PrimaryButton title={t('vax.redeem')} color={colors.purple} disabled={!enough} onPress={async () => { if (await run({ type: 'redeem', perk: p.code })) toast(t('vax.redeemed', { label }), 'success'); }} style={{ height: 40, paddingHorizontal: 14 }} />
          </Card>
        );
      })}

      <BottomSheet visible={sheet} onClose={() => setSheet(false)}>
        <Text style={type.h3}>{t('vax.addChild')}</Text>
        <Field label={t('vax.childName')} value={name} onChangeText={setName} placeholder="Baraka" autoCapitalize="words" />
        <Field label={t('vax.dob')} value={dob} onChangeText={setDob} placeholder={today} keyboardType="numbers-and-punctuation" maxLength={10} />
        <PrimaryButton title={t('vax.register')} color={colors.purple} onPress={register} disabled={!name.trim() || dob.length !== 10} />
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.purple, borderRadius: radius.lg, padding: 18, flexDirection: 'row', alignItems: 'center' },
  heroTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  heroPts: { color: '#F3E8FF', fontSize: 28, fontWeight: '300' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1.5, borderColor: colors.purple, backgroundColor: '#fff' },
  chipActive: { backgroundColor: colors.purple },
  chipText: { color: colors.purple, fontWeight: '800' },
  dose: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  doseName: { fontSize: 15, fontWeight: '700', color: colors.text },
  markBtn: { backgroundColor: colors.purple + '18', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  markText: { color: colors.purple, fontWeight: '800', fontSize: 12 },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
