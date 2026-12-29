import { useCallback } from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import { PanGestureHandler, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useSharedValue, withTiming, withSpring } from 'react-native-reanimated';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles } from '@/constants/theme';
import { Card } from '@/constants/types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 60;
const CARD_HEIGHT = Math.min(CARD_WIDTH * 1.4, 460);
const THRESHOLD = 120;

interface SwipeableDeckProps {
  cards: Card[];
  onSwipeRight: (card: Card) => void;
  onSwipeLeft: (card: Card) => void;
  renderCard: (card: Card) => JSX.Element;
}

export function SwipeableDeck({ cards, onSwipeRight, onSwipeLeft, renderCard }: SwipeableDeckProps) {
  const topCard = cards[0];
  const nextCard = cards[1];

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  const onActive = useCallback((e: any) => {
    const t = e.nativeEvent.translationX ?? 0;
    translateX.value = t;
    translateY.value = e.nativeEvent.translationY ?? 0;
    rotate.value = t * 0.0005;
    opacity.value = 1 - Math.abs(t) / 400;
  }, []);

  const onEnd = useCallback((e: any) => {
    if (e.nativeEvent.state !== 5) return; // 5 = State.END
    const dx = e.nativeEvent.translationX ?? 0;
    const reset = () => {
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      rotate.value = withSpring(0);
      opacity.value = withTiming(1, { duration: 200 });
    };
    if (dx > THRESHOLD) {
      translateX.value = withSpring(width);
      opacity.value = withTiming(0, { duration: 200 });
      if (topCard) onSwipeRight(topCard);
      reset();
    } else if (dx < -THRESHOLD) {
      translateX.value = withSpring(-width);
      opacity.value = withTiming(0, { duration: 200 });
      if (topCard) onSwipeLeft(topCard);
    } else {
      reset();
    }
  }, [topCard, onSwipeRight, onSwipeLeft]);

  return (
    <GestureHandlerRootView style={baseStyles.center}>
      <View style={styles.stack}>
        {nextCard && (
          <View style={[styles.card, { opacity: 0.85, transform: [{ scale: 0.95 }] }]}>
            <Text style={styles.cardText}>{nextCard.text}</Text>
          </View>
        )}
        {topCard && (
          <PanGestureHandler onGestureEvent={onActive} onHandlerStateChange={onEnd}>
            <Animated.View
              style={[styles.card, { transform: [{ translateX: translateX.value }, { translateY: translateY.value }, { rotate: rotate.value }] as any, opacity: opacity.value as any }]}
            >
              {renderCard(topCard)}
              <View style={styles.overlayRight}>
                <Text style={styles.badge}>✓ Done</Text>
              </View>
              <View style={styles.overlayLeft}>
                <Text style={styles.badge}>✗ Skip</Text>
              </View>
            </Animated.View>
          </PanGestureHandler>
        )}
        {!topCard && <Text style={styles.empty}>No more cards</Text>}
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  stack: {
    position: 'relative',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    ...SHADOW.medium,
  },
  cardText: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center' },
  overlayRight: {
    position: 'absolute', top: SPACING.md, right: SPACING.md,
    backgroundColor: COLORS.green, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill, alignItems: 'center', justifyContent: 'center', opacity: 0,
  },
  overlayLeft: {
    position: 'absolute', top: SPACING.md, left: SPACING.md,
    backgroundColor: COLORS.red, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill, alignItems: 'center', justifyContent: 'center', opacity: 0,
  },
  badge: { color: COLORS.textOnDark, fontWeight: '800', fontSize: 12 },
  empty: { color: COLORS.textSecondary, fontSize: 16, fontWeight: '600' },
});
