import { useEffect } from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, useSharedValue } from 'react-native-reanimated';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { COLORS, BORDER_RADIUS, ANIMATION } from '@/constants/colors';
import { baseStyles } from '@/constants/theme';

const { width } = Dimensions.get('window');
const BOTTLE_SIZE = Math.min(width - 60, 300);

interface SpinningBottleProps {
  players: { id: string; name: string; angle: number }[];
  targetPlayerId: string | null;
  spinning: boolean;
  onSpin: () => void;
}

export function SpinningBottle({ players, targetPlayerId, spinning, onSpin }: SpinningBottleProps) {
  const angle = useSharedValue(0);

  useEffect(() => {
    if (!spinning || !targetPlayerId) return;
    const target = players.find((p) => p.id === targetPlayerId);
    const targetAngle = target ? target.angle : Math.random() * 360;
    const spins = 3 * 360 + targetAngle;
    angle.value = withTiming(spins, { duration: ANIMATION.bottleSpinDuration });
  }, [spinning, targetPlayerId, players, angle]);

  const degreeStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${angle.value}deg` }],
  }));

  const targetPlayer = players.find((p) => p.id === targetPlayerId);

  return (
    <View style={baseStyles.center}>
      <View style={styles.bottleContainer}>
        <TouchableOpacity style={styles.spinButton} disabled={spinning} onPress={onSpin} activeOpacity={0.8}>
          <Animated.View style={[styles.bottle, degreeStyle]}>
            <View style={styles.bottleNeck} />
            <View style={styles.bottleBody} />
            <Text style={styles.bottleTip}>🍾</Text>
          </Animated.View>
          <Text style={styles.spinLabel}>{spinning ? 'Spinning...' : 'SPIN THE BOTTLE'}</Text>
        </TouchableOpacity>
      </View>
      {targetPlayer && (
        <View style={styles.targetPill}>
          <Text style={styles.targetName}>Points at: {targetPlayer.name}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bottleContainer: {
    position: 'relative',
    width: BOTTLE_SIZE,
    height: BOTTLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottle: {
    width: 44,
    height: 110,
    borderRadius: 22,
    backgroundColor: COLORS.indigo,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 14,
    ...baseStyles.card,
  },
  bottleNeck: {
    width: 20,
    height: 24,
    borderRadius: 10,
    backgroundColor: COLORS.indigoDark,
    alignSelf: 'center',
  },
  bottleBody: {
    width: 34,
    height: 70,
    borderRadius: 17,
    backgroundColor: COLORS.berry,
    alignSelf: 'center',
    marginBottom: 6,
  },
  bottleTip: {
    fontSize: 24,
    position: 'absolute',
    bottom: 2,
  },
  spinLabel: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  targetPill: {
    position: 'absolute',
    top: -44,
    alignSelf: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: 2,
    borderColor: COLORS.berry,
    ...baseStyles.card,
  },
  targetName: {
    fontWeight: '800',
    color: COLORS.textPrimary,
    fontSize: 14,
  },
});
