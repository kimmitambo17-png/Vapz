import { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, Easing, useSharedValue } from 'react-native-reanimated';
import { COLORS, BORDER_RADIUS, ANIMATION } from '@/constants/colors';
import { baseStyles } from '@/constants/theme';
interface FlipCardProps {
  front: JSX.Element;
  back: JSX.Element;
  isFlipped: boolean;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = Math.min(width - 40, 340);
const CARD_HEIGHT = Math.min(CARD_WIDTH * 1.55, 520);

export function FlipCard({ front, back, isFlipped }: FlipCardProps) {
  const flip = useSharedValue(0);

  useEffect(() => {
    flip.value = withTiming(isFlipped ? 1 : 0, { duration: ANIMATION.flipDuration, easing: Easing.out(Easing.cubic) });
  }, [isFlipped]);

  const frontStyle = useAnimatedStyle(() => {
    const t = flip.value as any;
    return {
      transform: [{ rotateY: (t * 180).toString() + 'deg' }],
      opacity: t > 0.5 ? 0 : 1,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const t = flip.value as any;
    return {
      transform: [{ rotateY: ((t - 1) * 180).toString() + 'deg' }],
      opacity: t > 0.5 ? 1 : 0,
    };
  });

  const cardStyle = {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 16,
  } as any;

  return (
    <View style={baseStyles.center}>
      <View style={[cardStyle, styles.cardContainer]}>
        <Animated.View style={[frontStyle, styles.cardFace, styles.frontFace]}>{front}</Animated.View>
        <Animated.View style={[backStyle, styles.cardFace, styles.backFace]}>{back}</Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: { position: 'relative' },
  cardFace: {
    ...StyleSheet.absoluteFillObject,
    backfaceVisibility: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    borderRadius: BORDER_RADIUS.lg,
  },
  frontFace: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 2,
  },
  backFace: {
    transform: [{ rotateY: '180deg' }],
    backgroundColor: COLORS.indigo,
  },
});
