import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CategoryArt } from '@/constants/categoryArt';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { TYPOGRAPHY } from '@/constants/theme';

type CategoryCardProps = {
  title: string;
  description?: string;
  count?: number;
  onPress?: () => void;
  isActive?: boolean;
  artSize?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function CategoryCard({
  title,
  description,
  count,
  onPress,
  isActive = false,
  artSize = 64,
  disabled = false,
  accessibilityLabel,
}: CategoryCardProps) {
  const content = (
    <>
      <View style={styles.artWrap}>
        <CategoryArt category={title} size={artSize} />
      </View>
      <View style={styles.textCol}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        {description ? <Text style={styles.description} numberOfLines={2}>{description}</Text> : null}
        {count !== undefined ? <Text style={styles.count}>{count} {count === 1 ? 'card' : 'cards'}</Text> : null}
      </View>
      {onPress ? <Text style={styles.arrow}>›</Text> : null}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={[styles.card, isActive && styles.active]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.82}
        accessibilityLabel={accessibilityLabel ?? title}
      >
        {content}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, isActive && styles.active]}>{content}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    ...SHADOW.light,
    marginBottom: SPACING.sm,
  },
  active: { borderWidth: 2, borderColor: COLORS.indigo },
  artWrap: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: { flex: 1 },
  title: { ...TYPOGRAPHY.headingSmall, color: COLORS.textPrimary },
  description: { ...TYPOGRAPHY.bodySmall, marginTop: 2 },
  count: { ...TYPOGRAPHY.bodySmall, color: COLORS.indigo, marginTop: 4, fontWeight: '700' },
  arrow: { fontSize: 20, color: COLORS.textSecondary },
});
