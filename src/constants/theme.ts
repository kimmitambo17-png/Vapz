import { ViewStyle, TextStyle, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from './colors';

export const TYPOGRAPHY = {
  headingHuge: { fontSize: 34, fontWeight: '700' as const, color: COLORS.textPrimary } as TextStyle,
  headingLarge: { fontSize: 26, fontWeight: '700' as const, color: COLORS.textPrimary } as TextStyle,
  headingMedium: { fontSize: 20, fontWeight: '600' as const, color: COLORS.textPrimary } as TextStyle,
  headingSmall: { fontSize: 16, fontWeight: '600' as const, color: COLORS.textPrimary } as TextStyle,
  bodyLarge: { fontSize: 16, fontWeight: '500' as const, color: COLORS.textPrimary } as TextStyle,
  bodyMedium: { fontSize: 14, fontWeight: '500' as const, color: COLORS.textSecondary } as TextStyle,
  bodySmall: { fontSize: 12, fontWeight: '500' as const, color: COLORS.textSecondary } as TextStyle,
  label: { fontSize: 13, fontWeight: '600' as const, color: COLORS.textSecondary } as TextStyle,
  button: { fontSize: 16, fontWeight: '600' as const, color: COLORS.textOnDark } as TextStyle,
  badge: { fontSize: 11, fontWeight: '600' as const, color: COLORS.textOnDark } as TextStyle,
};

export const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background } as ViewStyle,
  center: { alignItems: 'center', justifyContent: 'center' } as ViewStyle,
  row: { flexDirection: 'row', alignItems: 'center' } as ViewStyle,
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } as ViewStyle,
  card: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
    ...SHADOW.medium,
  } as ViewStyle,
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  } as ViewStyle,
});

export const buttonStyle = (): ViewStyle => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: BORDER_RADIUS.md,
  paddingVertical: SPACING.md,
  paddingHorizontal: SPACING.lg,
  ...SHADOW.medium,
} as ViewStyle);
