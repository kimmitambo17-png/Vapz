import React, { useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore } from '@/hooks/useGameStore';
import { Card } from '@/constants/types';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { SpinningBottle } from '@/components/bottle/SpinningBottle';
import { SeatRing } from '@/components/seatring/SeatRing';
import { FlipCard } from '@/components/cards/FlipCard';
import { truthOrDareCards, droppedDareDeck } from '@/data/decks/truthOrDare';
import { CategoryArt } from '@/constants/categoryArt';
import { truthOrDareKenya } from '@/data/decks/truthOrDareKenya';
import { friendGroupPromptExpansion, truthOrDareExpansion } from '@/data/decks/truthOrDareExpansion';
import { getInstalledPackCards } from '@/services/packSync';
import { reshuffleDeck } from '@/utils/deal';

export function TruthOrDare() {
  const { player, isHost, connectedPlayers, drawnCard, clearCard, drawCard, drawFromQueue, broadcast, updatePlayer, spinBottle, settings, setChoice: setStoreChoice, playerChoices, addPlayer, setIsHost, setPlayer } = useGameStore();

  // Single-device dev test path: seed mock players so the game can be played end-to-end on one phone.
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
  const [choice, setChoice] = React.useState<'truth' | 'dare' | null>(null);
  const [cardFlipped, setCardFlipped] = React.useState(false);
  const [source, setSource] = React.useState<'app' | 'friends' | null>(null);
  const [promptError, setPromptError] = React.useState<string | null>(null);
  const [packCards, setPackCards] = React.useState<Card[]>([]);

  React.useEffect(() => {
    let active = true;
    void getInstalledPackCards('truth-or-dare').then((installedCards) => {
      if (active) setPackCards(installedCards);
    }).catch((error: unknown) => console.error('Vapz: failed to load Truth or Dare packs', error));
    return () => { active = false; };
  }, []);

  const mySeat = connectedPlayers.find((p) => p.id === player?.id);
  const currentTurnPlayerId = useGameStore((state) => state.currentTurnPlayerId);
  const bottleSpinning = useGameStore((state) => state.bottleSpinning);
  const targetPlayer = connectedPlayers.find((p) => p.id === currentTurnPlayerId);

  const assignSeat = useCallback((angle: number) => {
    if (!player) return;
    updatePlayer(player.id, { seatAngle: angle });
    broadcast({ type: 'seat-assigned', playerId: player.id, angle } as any);
  }, [player, broadcast, updatePlayer]);

  const pickTruth = useCallback(() => {
    setChoice('truth');
    setStoreChoice(player?.id ?? '', 'truth');
    if (player) broadcast({ type: 'choice-made', playerId: player.id, choice: 'truth' });
  }, [player, broadcast, setStoreChoice]);

  const pickDare = useCallback(() => {
    setChoice('dare');
    setStoreChoice(player?.id ?? '', 'dare');
    if (player) broadcast({ type: 'choice-made', playerId: player.id, choice: 'dare' });
  }, [player, broadcast, setStoreChoice]);

  const isMyTurn = player?.id === currentTurnPlayerId;

  const drawPrompt = async (promptSource: 'app' | 'friends') => {
    if (!choice) return;
    const allCards = [...truthOrDareCards, ...truthOrDareKenya, ...truthOrDareExpansion, ...droppedDareDeck, ...friendGroupPromptExpansion, ...packCards];
    const scope = `truth-or-dare|${promptSource}`;
    const sourceCards = promptSource === 'friends'
      ? allCards.filter((card) =>
        choice === 'truth'
          ? card.category === 'Friend Group Truths'
          : card.category === 'Friend Group' || card.category === 'Friend Group Dares')
      : allCards.filter((card) => card.category === (choice === 'truth' ? 'Truths' : 'Dares'));
    const filteredCards = sourceCards.filter((card) => settings.intensityFilters.includes(card.intensity));
    const cards = filteredCards.length > 0 ? filteredCards : sourceCards;
    if (cards.length === 0) {
      setPromptError('No prompts available for this choice yet.');
      return;
    }
    // Shuffle the whole filtered pool (categories included) with Fisher-Yates
    // so category ordering and opening cards are fresh each round.
    const shuffled = reshuffleDeck(cards, scope);
    const categories = [...new Set(shuffled.map((card) => card.category))];
    const category = categories[Math.floor(Math.random() * categories.length)];
    if (!category) return;
    const categoryCards = shuffled.filter((card) => card.category === category);
    let card: Card;
    try {
      card = await drawFromQueue(categoryCards, `${scope}|${category}`, settings.playedHistoryCooldownDays);
    } catch (error) {
      console.error('Vapz: failed to draw a Truth or Dare prompt', error);
      setPromptError('Could not load a prompt. Try again.');
      return;
    }
    setPromptError(null);
    setSource(promptSource);
    setCardFlipped(false);
    setShowingCard(true);
    drawCard(card);
    void broadcast({ type: 'card-drawn', card });
  };

  return (
    <SafeAreaView style={baseStyles.screen}>
      <View style={styles.header}>
        <Text style={TYPOGRAPHY.headingMedium}>Truth or Dare</Text>
        <Text style={TYPOGRAPHY.bodyMedium}>Spinning bottle decides who plays.</Text>
      </View>

      {/* Seat ring */}
      <View style={styles.ringWrapper}>
        <SeatRing
          players={connectedPlayers.map((p) => ({ ...p, angle: p.seatAngle ?? 0 }))}
          myPlayerId={player?.id ?? null}
          isHost={isHost}
          onSeatSelect={assignSeat}
          selectedAngle={mySeat?.seatAngle ?? null}
        />
      </View>

      {/* Bottle (host only spins) */}
      {isHost && (
        <View style={styles.bottleWrapper}>
          <SpinningBottle
            players={connectedPlayers.map((p) => ({ id: p.id, name: p.name, angle: p.seatAngle ?? 0 }))}
            targetPlayerId={useGameStore.getState().currentTurnPlayerId}
            spinning={bottleSpinning}
            onSpin={() => {
              const t = connectedPlayers[Math.floor(Math.random() * connectedPlayers.length)];
              if (!t) return;
              spinBottle(t.seatAngle ?? 0);
              useGameStore.getState().setTurn(t.id);
              broadcast({ type: 'bottle-spin', angle: t.seatAngle ?? 0, targetPlayerId: t.id });
            }}
          />
        </View>
      )}
      {!isHost && (
        <View style={styles.waitingForHost}>
          <Text style={TYPOGRAPHY.bodyMedium}>Waiting for host to spin the bottle…</Text>
        </View>
      )}

      {/* Choices visible to everyone */}
      <View style={styles.choicesWrapper}>
        <Text style={TYPOGRAPHY.headingSmall}>Choices made</Text>
        {connectedPlayers.length === 0 ? (
          <Text style={TYPOGRAPHY.bodySmall}>No players yet.</Text>
        ) : (
          connectedPlayers.map((p) => {
            const c = playerChoices[p.id];
            return (
              <View key={p.id} style={styles.choicePill}>
                <Text style={TYPOGRAPHY.bodyMedium}>{p.name}</Text>
                {c === 'truth' ? (
                  <Text style={[TYPOGRAPHY.badge, { color: COLORS.teal }]}>Truth</Text>
                ) : c === 'dare' ? (
                  <Text style={[TYPOGRAPHY.badge, { color: COLORS.coral }]}>Dare</Text>
                ) : (
                  <Text style={[TYPOGRAPHY.badge, { color: COLORS.textSecondary }]}>—</Text>
                )}
              </View>
            );
          })
        )}
      </View>

      {isHost && !choice && connectedPlayers.length > 0 && (
        <View style={styles.hostPrompt}>
          <Text style={TYPOGRAPHY.bodySmall}>Spin the bottle to pick who goes next.</Text>
        </View>
      )}

      {/* Choice UI on the chosen player's phone */}
      {isMyTurn && !showingCard && (
        <View style={styles.choiceWrapper}>
          <Text style={TYPOGRAPHY.headingLarge}>Your turn, {player?.name}!</Text>
          <View style={styles.choiceRow}>
            <TouchableOpacity style={[styles.choiceBtn, styles.btnTruth]} onPress={pickTruth} activeOpacity={0.8}>
              <Text style={TYPOGRAPHY.headingMedium}>TRUTH</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.choiceBtn, styles.btnDare]} onPress={pickDare} activeOpacity={0.8}>
              <Text style={TYPOGRAPHY.headingMedium}>DARE</Text>
            </TouchableOpacity>
          </View>
          <Text style={TYPOGRAPHY.bodySmall}>Tap TRUTH or DARE, then pick your source.</Text>
          {promptError && <Text style={TYPOGRAPHY.bodySmall}>{promptError}</Text>}
          {choice && !showingCard && (
            <View style={styles.sourceRow}>
              <TouchableOpacity style={styles.sourceButton} onPress={() => drawPrompt('app')}>
                <Text style={TYPOGRAPHY.badge}>App prompt</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.sourceButton} onPress={() => drawPrompt('friends')}>
                <Text style={TYPOGRAPHY.badge}>Friend Group</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {showingCard && drawnCard && (
        <View style={styles.cardWrapper}>
          <FlipCard
            front={<View style={styles.cardBack}><Text style={TYPOGRAPHY.badge}>FLIP TO REVEAL</Text></View>}
            back={<View style={styles.cardFront}>
              <Text style={styles.promptTier}>{drawnCard.tier ?? (drawnCard.intensity === 'Chill' ? 'Chill' : drawnCard.intensity === 'Wild' ? 'Party' : 'Bold')}</Text>
              <View style={{ alignItems: 'center', marginBottom: SPACING.md }}><CategoryArt category={drawnCard.category} size={64} /></View>
              <Text style={[TYPOGRAPHY.headingMedium, { textAlign: 'center' }]}>{source === 'friends' ? `Friend Group: ${drawnCard.text}` : drawnCard.text}</Text>
            </View>}
            isFlipped={cardFlipped}
          />
          <TouchableOpacity style={styles.closeCard} onPress={() => setCardFlipped((flipped) => !flipped)}>
            <Text style={TYPOGRAPHY.badge}>{cardFlipped ? 'Show prompt' : 'Flip card'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeCard} onPress={() => { setShowingCard(false); clearCard(); }} activeOpacity={0.8}>
            <Text style={TYPOGRAPHY.badge}>Close</Text>
          </TouchableOpacity>
        </View>
      )}

      {!isMyTurn && !showingCard && (
        <View style={styles.waitingTurn}>
          <Text style={TYPOGRAPHY.bodyMedium}>{targetPlayer ? `Waiting for ${targetPlayer.name}…` : 'Waiting for a player…'}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { padding: SPACING.lg },
  ringWrapper: { alignItems: 'center', marginVertical: SPACING.sm },
  bottleWrapper: { alignItems: 'center', marginVertical: SPACING.lg },
  waitingForHost: { alignItems: 'center', marginVertical: SPACING.lg },
  choiceWrapper: { alignItems: 'center', padding: SPACING.lg },
  choicesWrapper: { marginHorizontal: SPACING.lg, marginTop: SPACING.md },
  choicePill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, marginTop: SPACING.xs,
    ...SHADOW.light,
  },
  hostPrompt: { alignItems: 'center', marginTop: SPACING.md },
  choiceRow: { flexDirection: 'row', gap: SPACING.md, marginVertical: SPACING.lg },
  sourceRow: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
  sourceButton: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.pill, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  choiceBtn: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.medium,
  },
  btnTruth: { backgroundColor: COLORS.teal, borderWidth: 3, borderColor: '#FFF' },
  btnDare: { backgroundColor: COLORS.coral },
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
  promptTier: { color: COLORS.coral, fontWeight: '700', marginBottom: SPACING.md },
  closeCard: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    ...SHADOW.light,
  },
  waitingTurn: { alignItems: 'center', marginTop: SPACING.lg },
});
