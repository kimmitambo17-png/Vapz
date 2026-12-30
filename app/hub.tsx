import React, { useEffect } from 'react';
import { FlatList, StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useGameStore } from '@/hooks/useGameStore';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { GameId } from '@/constants/types';
import { saveRoom } from '@/db/storage';

const GAMES: { id: GameId; title: string; subtitle: string; icon: string; gradient: string[] }[] = [
  { id: 'charades', title: 'Charades', subtitle: 'Hold on forehead', icon: '🎭', gradient: [COLORS.coral, COLORS.berry] },
  { id: 'truth-or-dare', title: 'Truth or Dare', subtitle: 'Spinning bottle', icon: '🎲', gradient: [COLORS.teal, COLORS.indigo] },
  { id: 'drink-or-dare', title: 'Drink or Dare', subtitle: '2 lives + bail-out', icon: '🥤', gradient: [COLORS.yellow, COLORS.orange] },
  { id: 'impostor', title: 'Impostor', subtitle: 'Roles + voting', icon: '🕵️', gradient: [COLORS.indigo, COLORS.berry] },
  { id: 'most-likely-to', title: 'Most Likely To', subtitle: 'Secret ballots', icon: '🏆', gradient: [COLORS.berry, COLORS.indigo] },
  { id: 'act-it-out', title: 'Act It Out', subtitle: 'Pass the phone, act it out', icon: '🎭', gradient: [COLORS.coral, COLORS.coralDark] },
];

export default function Hub() {
  const router = useRouter();
  const { roomId, isHost, connectedPlayers, gameId, setGame, broadcast, settings, setSettings, room } = useGameStore();

  useEffect(() => {
    if (!isHost && gameId) router.replace(`/games/${gameId}`);
  }, [gameId, isHost, router]);

  // Persist the room whenever the host picks a game so a reconnect can restore it.
  React.useEffect(() => {
    if (!isHost || !roomId || !room) return;
    void saveRoom({
      ...room,
      gameId: gameId ?? undefined,
      status: gameId ? 'playing' : 'waiting',
    });
  }, [isHost, roomId, room, gameId]);

  return (
    <SafeAreaView style={baseStyles.screen}>
      <View style={styles.container}>
        {isHost ? (
          <View style={styles.hostView}>
            <Text style={TYPOGRAPHY.headingLarge}>Pick the next game</Text>
            <Text style={TYPOGRAPHY.bodyMedium}>{connectedPlayers.length} player{connectedPlayers.length !== 1 ? 's' : ''} connected</Text>
            <FlatList
              data={GAMES}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.gameCard, { borderColor: COLORS.indigo, borderWidth: 2 }]}
                  onPress={() => {
                    setGame(item.id);
                    void broadcast({ type: 'game-selected', gameId: item.id });
                    router.push(item.id === 'act-it-out' ? '/act-it-out' : `/games/${item.id}`);
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.emoji}>{item.icon}</Text>
                  <View style={styles.textCol}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.subtitle}>{item.subtitle}</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
            <View style={styles.settingsToggle}>
              <TouchableOpacity style={styles.toggleRow} onPress={() => setSettings({ includeCustomCards: !settings.includeCustomCards })}>
                <Text style={TYPOGRAPHY.bodyMedium}>Include Custom Cards</Text>
                <Text style={TYPOGRAPHY.badge}>{settings.includeCustomCards ? 'ON' : 'OFF'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.playerView}>
            <Text style={TYPOGRAPHY.headingLarge}>Waiting for Host…</Text>
            <Text style={TYPOGRAPHY.bodyMedium}>{connectedPlayers.length} player{connectedPlayers.length !== 1 ? 's' : ''} in the room</Text>
            <View style={styles.waitingCard}>
              <Text style={styles.waitingIcon}>🍾</Text>
              <Text style={TYPOGRAPHY.bodyMedium}>The host will pick a game soon.</Text>
              <Text style={TYPOGRAPHY.bodySmall}>Your screen will light up when it&apos;s your turn.</Text>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: SPACING.lg },
  hostView: { gap: SPACING.md },
  playerView: { gap: SPACING.md, alignItems: 'center', justifyContent: 'center', flex: 1 },
  gameCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOW.medium,
  },
  emoji: { fontSize: 32, marginRight: SPACING.md, width: 44 },
  textCol: { flex: 1 },
  title: { fontWeight: '800', fontSize: 17, color: COLORS.textPrimary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary },
  waitingCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOW.light,
    marginTop: SPACING.lg,
    width: '80%',
  },
  waitingIcon: { fontSize: 48, marginBottom: SPACING.md },
  settingsToggle: { marginTop: SPACING.md },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    ...SHADOW.light,
  },
});
