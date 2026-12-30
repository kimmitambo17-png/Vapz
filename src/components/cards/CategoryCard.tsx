import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CategoryArt } from '@/constants/categoryArt';
import { COLORS, SPACING, SHADOW } from '@/constants/colors';
import { TYPOGRAPHY } from '@/constants/theme';

type CategoryCardProps = {
  title: string;
  onPress?: () => void;
  isActive?: boolean;
  artSize?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
  backgroundColor?: string;
};

export function CategoryCard({
  title,
  onPress,
  isActive = false,
  artSize = 56,
  disabled = false,
  accessibilityLabel,
  backgroundColor,
}: CategoryCardProps) {
  const content = (
    <>
      <CategoryArt category={title} size={artSize} />
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: backgroundColor ?? COLORS.surface }, isActive && styles.active]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.82}
        accessibilityLabel={accessibilityLabel ?? title}
      >
        {content}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, { backgroundColor: backgroundColor ?? COLORS.surface }, isActive && styles.active]}>{content}</View>;
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 18,
    padding: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    ...SHADOW.medium,
  },
  active: { borderWidth: 2, borderColor: COLORS.indigo },
  title: { ...TYPOGRAPHY.headingSmall, color: COLORS.textOnDark, textAlign: 'center', fontWeight: '800' },
});
