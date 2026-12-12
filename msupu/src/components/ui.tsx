/** Small, shared building blocks in the M-Pesa visual language. */
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle, StyleProp } from 'react-native';
import { colors, radius, shadow, spacing, type } from '@/theme';
import { Icon, IconName } from './Icon';

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={type.section}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function PrimaryButton({
  title, onPress, color = colors.brand, disabled, loading, icon, outline, style,
}: {
  title: string; onPress?: () => void; color?: string; disabled?: boolean; loading?: boolean; icon?: IconName; outline?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const fg = outline ? color : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        outline ? { borderWidth: 1.5, borderColor: color, backgroundColor: 'transparent' } : { backgroundColor: color },
        (disabled || loading) && { opacity: 0.5 },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <View style={styles.btnInner}>
          {icon ? <Icon name={icon} size={20} color={fg} /> : null}
          <Text style={[styles.btnText, { color: fg }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function RoundIcon({ icon, color, size = 56, iconSize, text }: { icon?: IconName; color: string; size?: number; iconSize?: number; text?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      {icon ? <Icon name={icon} size={iconSize ?? size * 0.48} color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.32 }}>{text}</Text>}
    </View>
  );
}

/** The big round action button with an uppercase label underneath (Send / Pay / Withdraw / Airtime in M-Pesa). */
export function RoundAction({ icon, label, color, onPress, size = 58 }: { icon: IconName; label: string; color: string; onPress?: () => void; size?: number }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.roundAction, pressed && { opacity: 0.7 }]}>
      <RoundIcon icon={icon} color={color} size={size} />
      <Text style={styles.roundLabel} numberOfLines={2}>{label}</Text>
    </Pressable>
  );
}

export function ListItem({
  icon, color = colors.brand, title, subtitle, right, onPress, danger,
}: { icon: IconName; color?: string; title: string; subtitle?: string; right?: React.ReactNode; onPress?: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [styles.listItem, pressed && { backgroundColor: '#F9FAFB' }]}>
      <RoundIcon icon={icon} color={danger ? colors.emergency : color} size={42} />
      <View style={{ flex: 1 }}>
        <Text style={[type.h3, danger && { color: colors.emergency }]}>{title}</Text>
        {subtitle ? <Text style={type.small}>{subtitle}</Text> : null}
      </View>
      {right ?? (onPress ? <Icon name="chevron-right" size={22} color={colors.textFaint} /> : null)}
    </Pressable>
  );
}

export function ProgressBar({ pct, color = colors.brand, height = 10 }: { pct: number; color?: string; height?: number }) {
  const p = Math.max(0, Math.min(100, pct));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: '#E5E7EB', overflow: 'hidden' }}>
      <View style={{ width: `${p}%`, height, borderRadius: height, backgroundColor: color }} />
    </View>
  );
}

export function Badge({ text, color = colors.brand, bg }: { text: string; color?: string; bg?: string }) {
  return (
    <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: bg ?? color + '22', alignSelf: 'flex-start' }}>
      <Text style={{ color, fontWeight: '800', fontSize: 11 }}>{text}</Text>
    </View>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  const { label, style, ...rest } = props;
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={colors.textFaint} style={[styles.input, style]} {...rest} />
    </View>
  );
}

export function StatTile({ label, value, icon, color = colors.brand }: { label: string; value: string; icon: IconName; color?: string }) {
  return (
    <Card style={styles.stat}>
      <Icon name={icon} size={22} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={type.small}>{label}</Text>
    </Card>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.segment}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.segItem, active && styles.segActive]}>
            <Text style={[styles.segText, active && { color: '#fff' }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Empty({ text, icon = 'file-document-outline' }: { text: string; icon?: IconName }) {
  return (
    <View style={{ alignItems: 'center', padding: spacing.xl, gap: 8 }}>
      <Icon name={icon} size={44} color={colors.textFaint} />
      <Text style={[type.small, { textAlign: 'center', fontWeight: '600' }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg, ...shadow },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.sm },
  sectionAction: { color: colors.mpesaGreen, fontWeight: '800', fontSize: 15 },
  btn: { height: 52, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { fontSize: 16, fontWeight: '800' },
  roundAction: { alignItems: 'center', width: 82, gap: 8 },
  roundLabel: { fontSize: 12, color: colors.text, textAlign: 'center', fontWeight: '500' },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, height: 50, fontSize: 16, color: colors.text },
  stat: { flex: 1, gap: 4, padding: 14 },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.text },
  segment: { flexDirection: 'row', backgroundColor: '#E5E7EB', borderRadius: radius.pill, padding: 4 },
  segItem: { flex: 1, paddingVertical: 8, borderRadius: radius.pill, alignItems: 'center' },
  segActive: { backgroundColor: colors.mpesaGreen },
  segText: { fontWeight: '800', color: colors.text, fontSize: 13 },
});
