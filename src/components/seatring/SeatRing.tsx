import { useMemo } from 'react';

import { Platform, StyleSheet, View, Text, Animated, Dimensions, TouchableOpacity } from 'react-native';
import { COLORS } from '@/constants/colors';
import { baseStyles } from '@/constants/theme';
import { Player } from '@/constants/types';

interface SeatRingProps {
  players: Player[];
  myPlayerId: string | null;
  isHost: boolean;
  onSeatSelect: (angle: number) => void;
  selectedAngle: number | null;
}

const { width } = Dimensions.get('window');
const RING_SIZE = Math.min(width - 60, 320);

const SEAT_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export function SeatRing({ players, onSeatSelect, selectedAngle }: SeatRingProps) {
  const scale = useMemo(() => new Animated.Value(1), []);

  const handlePress = (angle: number) => {
    Animated.timing(scale, { toValue: 0.92, duration: 100, useNativeDriver: Platform.OS !== 'web' }).start(() => {
      Animated.timing(scale, { toValue: 1, duration: 150, useNativeDriver: Platform.OS !== 'web' }).start();
      onSeatSelect(angle);
    });
  };

  const playerSeat = useMemo(() => {
    const map = new Map<string, number>();
    players.forEach((p, i) => {
      if (p.seatAngle != null) map.set(p.id, p.seatAngle);
      else map.set(p.id, SEAT_ANGLES[i % SEAT_ANGLES.length]);
    });
    return map;
  }, [players]);

  return (
    <View style={baseStyles.center}>
      <View style={styles.ring}>
        {SEAT_ANGLES.map((angle) => {
          const player = players.find((p) => (playerSeat.get(p.id) ?? -1) === angle);
          const isSelected = selectedAngle === angle;
          const radians = (angle * Math.PI) / 180;
          const cx = RING_SIZE / 2;
          const cy = RING_SIZE / 2;
          const r = RING_SIZE / 2 - 24;
          const x = cx + r * Math.sin(radians);
          const y = cy - r * Math.cos(radians);

          return (
            <TouchableOpacity
              key={angle}
              style={[styles.wedge, { left: x - 38, top: y - 38 }, isSelected && styles.wedgeSelected]}
              onPress={() => handlePress(angle)}
              activeOpacity={0.7}
            >
              <Animated.View style={[styles.wedgeDot, { transform: [{ scale }] }]}>
                {player ? (
                  <Text style={styles.wedgeName}>{player.name}</Text>
                ) : (
                  <View style={styles.emptyDot} />
                )}
              </Animated.View>
            </TouchableOpacity>
          );
        })}
        <View style={styles.hub}>
          <Text style={styles.hubText}>Seat Ring</Text>
          <Text style={styles.hubSub}>Tap your spot</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'relative',
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 4,
    borderColor: COLORS.border,
    marginVertical: 16,
    overflow: 'hidden',
  },
  wedge: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 2,
    borderColor: COLORS.indigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wedgeSelected: {
    borderColor: COLORS.berry,
    backgroundColor: COLORS.berry,
    transform: [{ scale: 1.1 }],
  },
  wedgeDot: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...baseStyles.card,
  },
  wedgeName: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 13,
  },
  emptyDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.border,
  },
  hub: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -RING_SIZE / 4 }, { translateY: -RING_SIZE / 4 }],
    width: RING_SIZE / 2,
    height: RING_SIZE / 2,
    borderRadius: RING_SIZE / 4,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.indigo,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  hubText: { fontSize: 14, fontWeight: '900', color: COLORS.indigo },
  hubSub: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2 },
});
