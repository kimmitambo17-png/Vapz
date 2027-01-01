import React, { useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore } from '@/hooks/useGameStore';
import { ImpostorWordPair } from '@/constants/types';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { impactAsync } from '@/utils/haptics';
import { shuffle } from '@/utils/shuffle';
import { impostorWordPairs } from '@/data/decks/impostorWords';
import { impostorWordPairsKenya } from '@/data/decks/impostorWordsKenya';
import { CategoryArt } from '@/constants/categoryArt';

export function Impostor() {
  const { player, isHost, connectedPlayers, broadcast, impostorRoles, impostorWordPair, votes, voteRevealed, castVote, revealVotes, resetVotes, setRoles, setStatus, impostorFellows, settings, drawFromQueue, addPlayer, setIsHost, setPlayer } = useGameStore();
  React.useEffect(() => {
    if (!__DEV__) return;
    if (connectedPlayers.length > 0) return;
    const me = player ?? { id: `dev-${Date.now()}`, name: 'You', connected: true, isHost: true };
    if (!player) { setPlayer(me); setIsHost(true); }
    const mocks = ['Alex', 'Sam', 'Riley'].map((n, i) => ({ id: `dev-mock-${i}`, name: n, connected: true, isHost: false }));
    mocks.forEach((m) => addPlayer(m as any));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [manualImpostors, setManualImpostors] = React.useState<number | null>(null);

  const recommended = Math.max(1, Math.round(connectedPlayers.length / 4));
  const impostorCount = manualImpostors ?? recommended;

  const startRoles = useCallback(async () => {
    let wordPair: ImpostorWordPair;
    try {
      wordPair = await drawFromQueue(
        [...impostorWordPairs, ...impostorWordPairsKenya],
        'impostor|Global|All',
        settings.playedHistoryCooldownDays,
      );
    } catch (error) {
      console.error('Vapz: failed to draw an Impostor word pair', error);
      return;
    }
    const ids = connectedPlayers.map((p) => p.id);
    const shuffled = shuffle(ids);
    const roles: Record<string, string> = {};
    shuffled.slice(0, impostorCount).forEach((id) => { roles[id] = 'Impostor'; });
    ids.forEach((id) => { if (!roles[id]) roles[id] = 'Crewmate'; });
    setRoles(roles, wordPair, Object.entries(roles).filter(([, r]) => r === 'Impostor').map(([id]) => id));
    // Broadcast each player only their own role so impostor identities stay secret.
    const impostorIds = Object.entries(roles).filter(([, r]) => r === 'Impostor').map(([id]) => id);
    for (const id of Object.keys(roles)) {
      void broadcast({
        type: 'impostor-role-assigned',
        playerId: id,
        role: roles[id],
        wordPair,
        fellowImpostors: roles[id] === 'Impostor' ? impostorIds.filter((x) => x !== id) : [],
      } as any);
    }
    setStatus('playing');
    impactAsync('Light');
  }, [connectedPlayers, impostorCount, setRoles, broadcast, setStatus, drawFromQueue, settings.playedHistoryCooldownDays]);

  const handleVote = useCallback((targetId: string) => {
    if (!player) return;
    broadcast({ type: 'vote-cast', voterId: player.id, targetId } as any);
    castVote(player.id, targetId);
    impactAsync('Light');
  }, [player, broadcast, castVote]);

  const revealVotesHandler = useCallback(() => {
    broadcast({ type: 'vote-reveal', votes } as any);
    revealVotes();
    setStatus('playing');
  }, [broadcast, revealVotes, votes, setStatus]);

  const tally = useMemo(() => {
    const t: Record<string, number> = {};
    Object.values(votes).forEach((targetId) => {
      const name = connectedPlayers.find((p) => p.id === targetId)?.name ?? 'Unknown';
      t[name] = (t[name] || 0) + 1;
    });
    return t;
  }, [votes, connectedPlayers]);

  const myRole = impostorRoles[player?.id ?? ''];
  // Fellows come from the assignment event, so crewmates never see any map.
  const fellowImpostors = connectedPlayers.filter((p) => impostorFellows.includes(p.id));
  const votesCastLocally = Boolean(votes[player?.id ?? '']);
  const playerHasVoted = votesCastLocally || voteRevealed;
  const showFullMap = isHost && Boolean(myRole) && !voteRevealed;

  return (
    <SafeAreaView style={baseStyles.screen}>
      <View style={styles.header}>
        <Text style={TYPOGRAPHY.headingMedium}>Impostor</Text>
        <Text style={TYPOGRAPHY.bodyMedium}>{connectedPlayers.length} players · recommended impostors: {recommended}</Text>
      </View>

      {/* Moderator setup: pick number of impostors, then deal roles to everyone */}
      {!myRole && isHost && (
        <View style={styles.rolesSetup}>
          <Text style={TYPOGRAPHY.headingMedium}>Moderator: deal roles</Text>
          <Text style={TYPOGRAPHY.bodyMedium}>Impostors needed: {impostorCount}</Text>
          <View style={styles.countRow}>
            {Array.from({ length: Math.max(recommended, 1) }).map((_, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.countBtn, manualImpostors === i + 1 && styles.countActive]}
                onPress={() => setManualImpostors(i + 1)}
                activeOpacity={0.8}
              >
                <Text style={TYPOGRAPHY.badge}>{i + 1}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.startBtn} onPress={startRoles} activeOpacity={0.85}>
            <Text style={TYPOGRAPHY.button}>Deal Roles</Text>
          </TouchableOpacity>
        </View>
      )}
      {!myRole && !isHost && (
        <View style={styles.rolesSetup}>
          <Text style={TYPOGRAPHY.headingMedium}>Waiting for the moderator to deal roles…</Text>
        </View>
      )}

      {/* Role reveal — each phone only ever shows its own role */}
      {myRole === 'Impostor' && (
        <View style={styles.roleCard}>
          <Text style={TYPOGRAPHY.headingLarge}>You are an Impostor!</Text>
          {impostorWordPair && (
            <View style={styles.wordBlock}>
              <Text style={styles.wordCategory}>{impostorWordPair.category}</Text>
              <Text style={styles.secretWord}>{impostorWordPair.impostorWord}</Text>
            </View>
          )}
          <Text style={TYPOGRAPHY.bodyMedium}>Coordinate with your fellow impostor(s):</Text>
          {fellowImpostors.length ? (
            fellowImpostors.map((p) => <Text key={p.id} style={TYPOGRAPHY.bodyLarge}>• {p.name}</Text>)
          ) : <Text style={TYPOGRAPHY.bodySmall}>You are the only impostor.</Text>}
        </View>
      )}

      {myRole === 'Crewmate' && (
        <View style={[styles.roleCard, styles.crewCard]}>
          <Text style={TYPOGRAPHY.headingLarge}>You are a Crewmate!</Text>
          {impostorWordPair && (
            <View style={styles.wordBlock}>
              <View style={{ alignItems: 'center', marginBottom: SPACING.sm }}>
                <CategoryArt category={impostorWordPair.category} size={52} />
              </View>
              <Text style={styles.wordCategory}>{impostorWordPair.category}</Text>
              <Text style={styles.secretWord}>{impostorWordPair.crewWord}</Text>
            </View>
          )}
          <Text style={TYPOGRAPHY.bodyMedium}>Watch the impostors. Vote wisely when the moderator starts.</Text>
        </View>
      )}

      {/* Moderator-only full map (after roles dealt) */}
      {showFullMap && myRole !== undefined && (
        <View style={styles.rolesSetup}>
          <TouchableOpacity style={styles.startBtn} onPress={() => void broadcast({ type: 'impostor-reveal', roles: impostorRoles, wordPair: impostorWordPair } as any)} activeOpacity={0.85}>
            <Text style={TYPOGRAPHY.button}>Show me everyone's roles</Text>
          </TouchableOpacity>
          <Text style={TYPOGRAPHY.bodySmall}>Moderator-only view. Keep your phone to yourself.</Text>
        </View>
      )}

      {/* Voting — moderator opens polls; every phone casts a secret vote */}
      {Boolean(myRole) && (
        <View style={styles.voteSection}>
          <Text style={TYPOGRAPHY.headingSmall}>Cast your secret vote</Text>
          {!playerHasVoted ? (
            <FlatList
              data={connectedPlayers.filter((p) => p.id !== player?.id)}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.voteRow} onPress={() => handleVote(item.id)} activeOpacity={0.7}>
                  <Text style={TYPOGRAPHY.bodyMedium}>{item.name}</Text>
                  <Text style={TYPOGRAPHY.badge}>Vote →</Text>
                </TouchableOpacity>
              )}
            />
          ) : voteRevealed ? null : (
            <Text style={TYPOGRAPHY.bodySmall}>Vote cast. Waiting for the moderator to reveal…</Text>
          )}
          {isHost && !voteRevealed && (
            <TouchableOpacity style={styles.revealBtn} onPress={revealVotesHandler} activeOpacity={0.85}>
              <Text style={TYPOGRAPHY.button}>Reveal Votes</Text>
            </TouchableOpacity>
          )}
          {voteRevealed && (
            <View style={styles.results}>
              {Object.entries(tally).map(([name, v]) => (
                <View key={name} style={styles.resultRow}>
                  <Text style={TYPOGRAPHY.bodyMedium}>{name}</Text>
                  <Text style={TYPOGRAPHY.badge}>{v} vote{v !== 1 ? 's' : ''}</Text>
                </View>
              ))}
              <TouchableOpacity style={[styles.revealBtn, { marginTop: SPACING.md }]} onPress={() => { void resetVotes(); }} activeOpacity={0.85}>
                <Text style={TYPOGRAPHY.button}>New Round</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { padding: SPACING.lg },
  rolesSetup: { alignItems: 'center', padding: SPACING.lg },
  countRow: { flexDirection: 'row', gap: SPACING.sm, marginVertical: SPACING.md },
  countBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  countActive: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  startBtn: {
    backgroundColor: COLORS.coral,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    ...SHADOW.medium,
    marginTop: SPACING.md,
  },
  roleCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    margin: SPACING.lg,
    ...SHADOW.medium,
  },
  crewCard: { borderWidth: 3, borderColor: COLORS.green },
  wordBlock: { marginVertical: SPACING.md, padding: SPACING.md, backgroundColor: COLORS.surfaceElevated, borderRadius: BORDER_RADIUS.md },
  wordCategory: { color: COLORS.textSecondary, fontSize: 12, marginBottom: SPACING.xs },
  secretWord: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '800' },
  privacyBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    alignSelf: 'flex-start',
  },
  voteSection: { padding: SPACING.lg },
  voteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
    ...SHADOW.light,
  },
  revealBtn: {
    backgroundColor: COLORS.indigo,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    ...SHADOW.medium,
    marginTop: SPACING.md,
  },
  results: { marginTop: SPACING.md },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
});
