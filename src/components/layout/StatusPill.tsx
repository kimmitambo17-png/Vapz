import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Settings, WifiOff } from 'lucide-react-native';
import { COLORS, BORDER_RADIUS, SPACING } from '@/constants/colors';

interface StatusPillProps {
  status: 'offline' | 'hosting' | 'connected';
  onSettingsPress: () => void;
}

export function StatusPill({ status, onSettingsPress }: StatusPillProps) {
  const statusText = { offline: 'Offline', hosting: 'Hosting', connected: 'Connected' }[status];

  return (
    <View style={styles.row}>
      <View style={styles.status}>
        <WifiOff size={15} color={COLORS.textOnDark} strokeWidth={2} />
        <Text style={styles.statusText}>{statusText}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Settings"
        onPress={onSettingsPress}
        style={({ pressed }) => [styles.settings, pressed && styles.pressed]}
      >
        <Settings size={19} color={COLORS.textOnDark} strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    minHeight: 34,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: 'rgba(77,35,28,0.2)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  statusText: { color: COLORS.textOnDark, fontSize: 13, fontWeight: '600' },
  settings: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(77,35,28,0.2)',
  },
  pressed: { transform: [{ scale: 0.94 }] },
});
