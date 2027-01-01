import React, { useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore } from '@/hooks/useGameStore';
import { Card } from '@/constants/types';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { drinkOrDareCards } from '@/data/decks/drinkOrDare';
import { drinkOrDareKenya } from '@/data/decks/drinkOrDareKenya';
import { drinkOrDareExpansion } from '@/data/decks/drinkOrDareExpansion';
import { getInstalledPackCards } from '@/services/packSync';
import { reshuffleDeck } from '@/utils/deal';
import { SpinningBottle } from '@/components/bottle/SpinningBottle';
import { SeatRing } from '@/components/seatring/SeatRing';
import { FlipCard } from '@/components/cards/FlipCard';
import { impactAsync } from '@/utils/haptics';
import { CategoryArt } from '@/constants/categoryArt';

export function DrinkOrDare() {
  const { player, isHost, connectedPlayers, drawnCard, clearCard, broadcast, drawCard, drawFromQueue, setLives, settings, updatePlayer, spinBottle, addPlayer, setIsHost, setPlayer } = useGameStore();

  React.useEffect(() => {
    if (!__DEV__) return;
    if (connectedPlayers.length > 0) return;
    const me = player ?? { id: `dev-${Date.now()}`, name: 'You', connected: true, isHost: true };
    if (!player) { setPlayer(me); setIsHost(true); }
    const mocks = ['Alex', 'Sam', 'Riley'].map((n, i) => ({ id: `dev-mock-${i}`, name: n, connected: true, isHost: false, seatAngle: (i + 1) * 90 }));
    mocks.forEach((m) => addPlayer(m as any));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [showingCard, setShowingCard] = React.useState(false);
  const [cardFlipped, setCardFlipped] = React.useState(false);
  const [, setChoice] = React.useState<'dare' | 'drink' | null>(null);
  const [packCards, setPackCards] = React.useState<Card[]>([]);

  React.useEffect(() => {
    let active = true;
    void getInstalledPackCards('drink-or-dare').then((installedCards) => {
      if (active) setPackCards(installedCards);
    }).catch((error: unknown) => console.error('Vapz: failed to load Drink or Dare packs', error));
    return () => { active = false; };
  }, []);

  const lives = useGameStore((state) => state.lives);
  const currentTurnPlayerId = useGameStore((state) => state.currentTurnPlayerId);
  const bottleSpinning = useGameStore((state) => state.bottleSpinning);
  const myLives = lives[player?.id ?? ''] ?? 2;
  const isMyTurn = player?.id === currentTurnPlayerId;
  const current = connectedPlayers.find((p) => p.id === currentTurnPlayerId);

  const assignSeat = useCallback((angle: number) => {
    if (!player) return;
    updatePlayer(player.id, { seatAngle: angle });
    broadcast({ type: 'seat-assigned', playerId: player.id, angle } as any);
  }, [player, broadcast, updatePlayer]);

  const spin = useCallback(() => {
    const t = connectedPlayers[Math.floor(Math.random() * connectedPlayers.length)];
    if (!t) return;
    spinBottle(t.seatAngle ?? 0);
    useGameStore.getState().setTurn(t.id);
    broadcast({ type: 'bottle-spin', angle: t.seatAngle ?? 0, targetPlayerId: t.id });
  }, [connectedPlayers, broadcast, spinBottle]);

  const pickDare = useCallback(async () => {
    setChoice('dare');
    const allCards = [...drinkOrDareCards, ...drinkOrDareKenya, ...drinkOrDareExpansion, ...packCards].filter((card) => card.category !== 'Drink Options');
    const filteredCards = allCards.filter((card) => settings.intensityFilters.includes(card.intensity));
    const cards = filteredCards.length ? filteredCards : allCards;
    const shuffled = reshuffleDeck(cards, 'drink-or-dare|Global');
    const categories = [...new Set(shuffled.map((card) => card.category))];
    const category = categories[Math.floor(Math.random() * categories.length)];
    if (!category) return;
    const categoryCards = shuffled.filter((card) => card.category === category);
    let card: Card;
    try {
      card = await drawFromQueue(categoryCards, `drink-or-dare|Global|${category}`, settings.playedHistoryCooldownDays);
    } catch (error) {
      console.error('Vapz: failed to draw a Drink or Dare prompt', error);
      return;
    }
    drawCard(card);
    broadcast({ type: 'card-drawn', card } as any);
    setCardFlipped(false);
    setShowingCard(true);
  }, [settings, broadcast, drawCard, drawFromQueue, packCards]);

  const bailOut = useCallback(() => {
    const next = Math.max(0, myLives - 1);
    setChoice('drink');
    setLives(player!.id, next);
    broadcast({ type: 'lives-updated', playerId: player!.id, lives: next } as any);
    impactAsync('Medium');
    if (next <= 0) {
      // eslint-disable-next-line no-alert
      alert('No lives left — you must do the dare next time!');
    }
  }, [player, myLives, setLives, broadcast]);

  const redemption = settings.redemptionMode;
  const canDrink = myLives > 0;

  return (
    <SafeAreaView style={baseStyles.screen}>
      <View style={styles.header}>
        <Text style={TYPOGRAPHY.headingMedium}>Drink or Dare</Text>
        <Text style={TYPOGRAPHY.bodyMedium}>2 lives. Dare it — or drink to bail.</Text>
      </View>

      {/* Lives indicator for me */}
      <View style={styles.livesRow}>
        <Text style={TYPOGRAPHY.label}>Your Lives</Text>
        <View style={styles.hearts}>
          {['1', '2'].map((i) => (
            <Text key={i} style={styles.heart}>{Number(i) <= myLives ? '❤️' : '🖤'}</Text>
          ))}
        </View>
        {redemption && <Text style={TYPOGRAPHY.bodySmall}>Redemption Mode: +1 life (max 2)</Text>}
      </View>

      {/* Seat ring */}
      <View style={styles.ringWrapper}>
        <SeatRing
          players={connectedPlayers.map((p) => ({ ...p, angle: p.seatAngle ?? 0 }))}
          myPlayerId={player?.id ?? null}
          isHost={isHost}
          onSeatSelect={assignSeat}
          selectedAngle={connectedPlayers.find((p) => p.id === player?.id)?.seatAngle ?? null}
        />
      </View>

      {/* Bottle (host spins) */}
      {isHost && (
        <View style={styles.bottleWrapper}>
          <SpinningBottle
            players={connectedPlayers.map((p) => ({ id: p.id, name: p.name, angle: p.seatAngle ?? 0 }))}
            targetPlayerId={useGameStore.getState().currentTurnPlayerId}
            spinning={bottleSpinning}
            onSpin={spin}
          />
        </View>
      )}
      {!isHost && (
        <View style={styles.waitingForHost}>
          <Text style={TYPOGRAPHY.bodyMedium}>Waiting for host to spin the bottle…</Text>
        </View>
      )}

      {/* Chosen player UI */}
      {isMyTurn && !showingCard && (
        <View style={styles.choiceWrapper}>
          <Text style={TYPOGRAPHY.headingLarge}>{current ? current.name : 'You'}&apos;s turn!</Text>
          <View style={styles.choiceRow}>
            <TouchableOpacity style={[styles.choiceBtn, styles.btnDare]} onPress={pickDare} activeOpacity={0.8} disabled={showingCard}>
              <Text style={TYPOGRAPHY.headingMedium}>Do the Dare</Text>
            </TouchableOpacity>
          </View>
          {canDrink && (
            <TouchableOpacity style={[styles.choiceBtn, styles.btnDrink]} onPress={bailOut} activeOpacity={0.8}>
              <Text style={TYPOGRAPHY.headingMedium}>Drink (Bail Out)</Text>
            </TouchableOpacity>
          )}
          {!canDrink && (
            <TouchableOpacity style={[styles.choiceBtn, styles.btnLocked]}>
              <Text style={TYPOGRAPHY.headingMedium}>No Skips Left</Text>
            </TouchableOpacity>
          )}
          <Text style={TYPOGRAPHY.bodySmall}>{!canDrink ? 'You must complete the dare!' : 'Dare it or drink to bail out.'}</Text>
        </View>
      )}

      {showingCard && drawnCard && (
        <View style={styles.cardWrapper}>
          <FlipCard
            front={<View style={styles.cardBack}><Text style={TYPOGRAPHY.badge}>FLIP TO REVEAL</Text></View>}
            back={<View style={styles.cardFront}><View style={{ alignItems: 'center', marginBottom: SPACING.md }}><CategoryArt category={drawnCard.category} size={64} /></View><Text style={[TYPOGRAPHY.headingMedium, { textAlign: 'center' }]}>{drawnCard.text}</Text></View>}
            isFlipped={cardFlipped}
          />
          <TouchableOpacity style={styles.closeCard} onPress={() => setCardFlipped((flipped) => !flipped)} activeOpacity={0.8}>
            <Text style={TYPOGRAPHY.badge}>{cardFlipped ? 'Hide dare' : 'Reveal dare'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeCard} onPress={() => { setShowingCard(false); clearCard(); }} activeOpacity={0.8}>
            <Text style={TYPOGRAPHY.badge}>Close</Text>
          </TouchableOpacity>
        </View>
      )}

      {!isMyTurn && !showingCard && (
        <View style={styles.waitingTurn}>
          <Text style={TYPOGRAPHY.bodyMedium}>{current ? `Waiting for ${current.name}…` : 'Waiting for a player…'}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { padding: SPACING.lg },
  livesRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  hearts: { flexDirection: 'row', gap: 6 },
  heart: { fontSize: 26 },
  ringWrapper: { alignItems: 'center', marginVertical: SPACING.sm },
  bottleWrapper: { alignItems: 'center', marginVertical: SPACING.lg },
  waitingForHost: { alignItems: 'center', marginVertical: SPACING.lg },
  choiceWrapper: { alignItems: 'center', padding: SPACING.lg },
  choiceRow: { gap: SPACING.md, marginVertical: SPACING.lg },
  choiceBtn: {
    width: '80%',
    height: 56,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.medium,
  },
  btnDare: { backgroundColor: COLORS.teal, borderWidth: 2, borderColor: '#FFF' },
  btnDrink: { backgroundColor: COLORS.coral },
  btnLocked: { backgroundColor: COLORS.textSecondary, opacity: 0.6 },
  cardWrapper: { alignItems: 'center', marginVertical: SPACING.lg },
  cardBack: {
    width: 260,
    height: 380,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.indigo,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.strong,
  },
  cardFront: {
    width: 260,
    height: 380,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    ...SHADOW.strong,
  },
  closeCard: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    ...SHADOW.light,
  },
  waitingTurn: { alignItems: 'center', marginTop: SPACING.lg },
  waitingIcon: { fontSize: 48, marginBottom: SPACING.md },
});
