import React, { useCallback, useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '@/hooks/useGameStore';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { impactAsync } from '@/utils/haptics';
import { mostLikelyToCards } from '@/data/decks/mostLikelyTo';
import { mostLikelyToKenya } from '@/data/decks/mostLikelyToKenya';
import { getInstalledPackCards } from '@/services/packSync';
import { Card } from '@/constants/types';

const { width } = Dimensions.get('window');

export function MostLikelyTo() {
  const { player, isHost, connectedPlayers, votes, castVote, broadcast, revealVotes, resetVotes, drawnCard, drawCard, drawFromQueue, settings, addPlayer, setIsHost, setPlayer } = useGameStore();
  React.useEffect(() => {
    if (!__DEV__) return;
    if (connectedPlayers.length > 0) return;
    const me = player ?? { id: `dev-${Date.now()}`, name: 'You', connected: true, isHost: true };
    if (!player) { setPlayer(me); setIsHost(true); }
    const mocks = ['Alex', 'Sam', 'Riley'].map((n, i) => ({ id: `dev-mock-${i}`, name: n, connected: true, isHost: false }));
    mocks.forEach((m) => addPlayer(m as any));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const voteRevealed = useGameStore((state) => state.voteRevealed);
  const [myVote, setMyVote] = React.useState<string | null>(null);
  const [packCards, setPackCards] = React.useState<Card[]>([]);
  const [packCardsLoaded, setPackCardsLoaded] = React.useState(false);
  const prompt = drawnCard?.text ?? (player && !isHost ? 'Waiting for the host to choose a prompt…' : 'Choosing a prompt…');
  const availableCards = useMemo(() => [...mostLikelyToCards, ...mostLikelyToKenya, ...packCards], [packCards]);

  useEffect(() => {
    let active = true;
    void getInstalledPackCards('most-likely-to').then((installedCards) => {
      if (active) setPackCards(installedCards);
    }).catch((error: unknown) => console.error('Vapz: failed to load Most Likely To packs', error))
      .finally(() => { if (active) setPackCardsLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!packCardsLoaded || drawnCard || (player && !isHost)) return;
    let active = true;
    void drawFromQueue(availableCards, 'most-likely-to|Global|All Categories', settings.playedHistoryCooldownDays)
      .then((card) => {
        if (!active) return;
        drawCard(card);
        if (player) void broadcast({ type: 'card-drawn', card });
      })
      .catch((error: unknown) => console.error('Vapz: failed to draw a Most Likely To prompt', error));
    return () => { active = false; };
  }, [packCardsLoaded, availableCards, drawnCard, player, isHost, drawCard, drawFromQueue, settings.playedHistoryCooldownDays, broadcast]);

  const tally = useMemo(() => {
    const t: Record<string, number> = {};
    Object.values(votes).forEach((targetId) => {
      const name = connectedPlayers.find((p) => p.id === targetId)?.name ?? 'Unknown';
      t[name] = (t[name] || 0) + 1;
    });
    return t;
  }, [votes, connectedPlayers]);

  const maxVotes = Math.max(1, ...Object.values(tally));
  const winners = useMemo(() => {
    if (Object.values(tally).every((v) => v === 0)) return [];
    const max = Math.max(0, ...Object.values(tally));
    return Object.entries(tally)
      .filter(([, v]) => v === max)
      .map(([name]) => name);
  }, [tally]);

  const handleVote = useCallback((targetId: string) => {
    if (!player) return;
    castVote(player.id, targetId);
    void broadcast({ type: 'vote-cast', voterId: player.id, targetId });
    setMyVote(targetId);
    impactAsync('Light');
  }, [player, castVote, broadcast]);

  const reveal = useCallback(() => {
    void broadcast({ type: 'vote-reveal', votes: {} });
    revealVotes();
  }, [broadcast, revealVotes]);

  const nextPrompt = useCallback(async () => {
    resetVotes();
    setMyVote(null);
    if (player) await broadcast({ type: 'vote-reset' });
    const card = await drawFromQueue(availableCards, 'most-likely-to|Global|All Categories', settings.playedHistoryCooldownDays);
    drawCard(card);
    if (player) await broadcast({ type: 'card-drawn', card });
  }, [resetVotes, player, broadcast, drawCard, drawFromQueue, settings.playedHistoryCooldownDays, availableCards]);

  return (
    <SafeAreaView style={baseStyles.screen}>
      <View style={styles.header}>
        <Text style={TYPOGRAPHY.headingMedium}>Most Likely To</Text>
        <Text style={TYPOGRAPHY.bodyMedium}>Secret ballots on a grid of player names</Text>
      </View>

      <LinearGradient colors={[COLORS.berry, COLORS.indigo]} style={styles.promptCard}>
        <Text style={styles.promptText}>{prompt}</Text>
      </LinearGradient>

      {drawnCard && !voteRevealed && (
        <View style={styles.voterGrid}>
          {connectedPlayers.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[styles.voterCard, myVote === p.id && styles.votedCard]}
              activeOpacity={0.7}
              onPress={() => handleVote(p.id)}
            >
              <Text style={styles.voterName}>{p.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {isHost && !voteRevealed && (
        <TouchableOpacity style={styles.revealBtn} onPress={reveal} activeOpacity={0.85}>
          <Text style={TYPOGRAPHY.button}>Reveal Results</Text>
        </TouchableOpacity>
      )}

      {voteRevealed && (
        <View style={styles.chart}>
          {Object.entries(tally).map(([name, v]) => (
            <View key={name} style={styles.barRow}>
              <Text style={styles.barName}>{name}</Text>
              <View style={[styles.barTrack, { flex: 1 }]}>
                <View style={[styles.barFill, { width: `${Math.min(100, (v / maxVotes) * 100)}%` }]} />
              </View>
              <Text style={styles.barVal}>{v}</Text>
            </View>
          ))}
          {winners.length > 0 ? (
            <Text style={styles.winnerText}>🏆 {winners.join(', ')} is Most Likely To!</Text>
          ) : (
            <Text style={styles.winnerText}>No votes were cast.</Text>
          )}
          {(isHost || !player) && (
            <TouchableOpacity style={styles.revealBtn} onPress={nextPrompt} activeOpacity={0.85}>
              <Text style={TYPOGRAPHY.button}>Next Prompt</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { padding: SPACING.lg },
  promptCard: {
    marginHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.medium,
  },
  promptText: { fontSize: 22, fontWeight: '800', color: COLORS.textOnDark, textAlign: 'center' },
  startBtn: {
    backgroundColor: COLORS.indigo,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    ...SHADOW.medium,
  },
  voterGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: SPACING.lg, gap: SPACING.md },
  voterCard: {
    width: (width - 80) / 2,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOW.light,
  },
  votedCard: { borderWidth: 2, borderColor: COLORS.coral, backgroundColor: COLORS.surfaceElevated },
  voterName: { fontWeight: '700', color: COLORS.textPrimary },
  revealBtn: {
    backgroundColor: COLORS.teal,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    ...SHADOW.medium,
  },
  chart: { padding: SPACING.lg },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  barName: { width: 80, fontSize: 12, color: COLORS.textSecondary },
  barTrack: { height: 24, backgroundColor: COLORS.surfaceElevated, borderRadius: 12, flex: 1, overflow: 'hidden' },
  barFill: { position: 'absolute', left: 0, top: 0, height: '100%', backgroundColor: COLORS.berry, borderRadius: 12 },
  barVal: { fontSize: 12, fontWeight: '800', color: COLORS.textPrimary },
  winnerText: { marginTop: SPACING.lg, fontSize: 20, fontWeight: '900', color: COLORS.indigo, textAlign: 'center' },
});
