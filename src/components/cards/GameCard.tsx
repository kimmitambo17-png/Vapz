import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';

interface GameCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  gradient: readonly string[];
  badge?: string;
  onPress: () => void;
}

export function GameCard({ title, subtitle, icon: Icon, gradient, badge, onPress }: GameCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <LinearGradient colors={gradient} style={styles.gradient}>
        <View style={styles.topRow}>
          <View style={styles.iconTile}>
            <Icon size={24} color={COLORS.textOnDark} strokeWidth={1.8} />
          </View>
          {badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '48%',
    height: 164,
    marginBottom: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.medium,
  },
  pressed: { transform: [{ scale: 0.975 }] },
  gradient: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 4,
    backgroundColor: 'rgba(48,31,34,0.24)',
  },
  badgeText: { color: COLORS.textOnDark, fontSize: 10, fontWeight: '600' },
  title: { color: COLORS.textOnDark, fontSize: 17, fontWeight: '700', lineHeight: 21 },
  subtitle: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '500', lineHeight: 16 },
});
