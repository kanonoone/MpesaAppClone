import { Platform, TextStyle } from 'react-native';

/** M-SUPU palette: brand greens from the logo + the M-Pesa clone's action colours. */
export const colors = {
  brand: '#15a36a',
  brandDark: '#0f3d2e',
  brandSoft: '#E3F5EC',
  mpesaGreen: '#48C273', // sendColor in the Swift clone
  send: '#48C273',
  pay: '#1E7CF8', // payColor
  withdraw: '#F82E5B', // withdrawColor
  airtime: '#31C5FB', // airtimeColor
  mshwari: '#48B735', // mshwariColor
  emergency: '#E5262E',
  emergencySoft: '#FDECEC',
  amber: '#F59E0B',
  amberSoft: '#FEF3C7',
  purple: '#8B5CF6',
  bg: '#F2F3F5',
  card: '#FFFFFF',
  text: '#111827',
  textMuted: '#6B7280',
  textFaint: '#9CA3AF',
  border: '#E5E7EB',
  link: '#1E7CF8',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.45)',
};

export const radius = { sm: 10, md: 16, lg: 25, pill: 999 };
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const shadow = Platform.select({
  android: { elevation: 2 },
  default: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
}) as object;

export const type: Record<string, TextStyle> = {
  h1: { fontSize: 26, fontWeight: '800', color: colors.text },
  h2: { fontSize: 20, fontWeight: '800', color: colors.text },
  h3: { fontSize: 16, fontWeight: '700', color: colors.text },
  section: { fontSize: 15, fontWeight: '800', color: colors.text, letterSpacing: 0.3, textTransform: 'uppercase' },
  body: { fontSize: 15, color: colors.text },
  small: { fontSize: 13, color: colors.textMuted },
  tiny: { fontSize: 11, color: colors.textMuted },
  amount: { fontSize: 30, fontWeight: '300', color: colors.text },
  label: { fontSize: 12, fontWeight: '700', color: colors.text, textTransform: 'uppercase', textAlign: 'center' },
};
