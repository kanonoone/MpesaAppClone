import type { Role } from '@/data/types';
import type { IconName } from '@/components/Icon';
import { colors } from '@/theme';

export const ROLE_META: Record<Role, { icon: IconName; color: string; label: 'role.mother' | 'role.rider' | 'role.health_centre'; desc: 'role.motherDesc' | 'role.riderDesc' | 'role.health_centreDesc' }> = {
  mother: { icon: 'mother-heart', color: colors.brand, label: 'role.mother', desc: 'role.motherDesc' },
  rider: { icon: 'motorbike', color: colors.pay, label: 'role.rider', desc: 'role.riderDesc' },
  health_centre: { icon: 'hospital-building', color: colors.withdraw, label: 'role.health_centre', desc: 'role.health_centreDesc' },
};
