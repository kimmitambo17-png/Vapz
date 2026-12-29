import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '@/hooks/useGameStore';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import type { Player as PlayerData } from '@/constants/types';
import { savePlayer } from '@/db/storage';
import { impactAsync } from '@/utils/haptics';

export default function Player() {
  const router = useRouter();
  const { room, name } = useLocalSearchParams<{ room?: string; name?: string }>();
  const { connectedPlayers, setPlayer, setIsHost, addPlayer, setRoomId } = useGameStore();

  const [roomCode, setRoomCode] = React.useState((room as string) ?? '');
  const [playerName, setPlayerName] = React.useState((name as string) ?? '');

  const handleJoin = () => {
    impactAsync('Light');
    if (!/^\d{4}$/.test(roomCode)) {
      alert('Enter a valid 4-digit room code.');
      return;
    }
    if (!playerName.trim()) {
      alert('Please enter your name.');
      return;
    }
    const me: PlayerData = {
      id: `p-${Date.now()}`,
      name: playerName.trim(),
      connected: true,
      isHost: false,
    };
    setPlayer(me);
    setIsHost(false);
    setRoomId(roomCode);
    savePlayer(me);
    addPlayer(me);
    // The root layout wires the transport to the active room/player; navigating
    // to /hub re-evaluates the layout effect and connects the real transport.
    router.push('/hub');
  };

  return (
    <SafeAreaView style={baseStyles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <LinearGradient colors={[COLORS.teal, COLORS.indigo]} style={styles.headerGradient}>
          <View style={styles.header}>
            <Text style={TYPOGRAPHY.headingLarge}>Join Room</Text>
            <Text style={styles.sub}>Enter your friend&apos;s room code.</Text>
          </View>
        </LinearGradient>

        <View style={styles.form}>
          <Text style={TYPOGRAPHY.label}>Room Code</Text>
          <TextInput style={styles.codeInput} placeholder="1234" maxLength={4} value={roomCode} onChangeText={setRoomCode} keyboardType="numeric" />
          <Text style={TYPOGRAPHY.label}>Your Name</Text>
          <TextInput style={styles.input} placeholder="Enter your name" value={playerName} onChangeText={setPlayerName} />
        </View>

        <TouchableOpacity style={styles.qrButton} onPress={() => impactAsync('Light')} activeOpacity={0.85}>
          <Text style={TYPOGRAPHY.button}>Scan QR Code</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.joinButton} onPress={handleJoin} activeOpacity={0.85}>
          <Text style={TYPOGRAPHY.button}>Join Room</Text>
        </TouchableOpacity>

        <View style={styles.waitingCard}>
          <Text style={TYPOGRAPHY.headingMedium}>Waiting for Host…</Text>
          <Text style={TYPOGRAPHY.bodyMedium}>{connectedPlayers.length} player{connectedPlayers.length !== 1 ? 's' : ''} in the room</Text>
          <View style={styles.waitingIcon}><Text>🍾</Text></View>
          <Text style={TYPOGRAPHY.bodyMedium}>The host will pick a game soon.</Text>
          <Text style={TYPOGRAPHY.bodySmall}>Your screen will light up when it&apos;s your turn.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, paddingBottom: 120 },
  headerGradient: { padding: SPACING.lg, borderRadius: BORDER_RADIUS.xl, ...SHADOW.medium, marginBottom: SPACING.lg },
  header: {},
  sub: { color: 'rgba(255,255,255,0.9)', fontSize: 14, marginTop: 4, fontWeight: '500' },
  form: { gap: SPACING.md },
  label: { ...TYPOGRAPHY.label, marginBottom: 6 },
  codeInput: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.indigo,
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    ...SHADOW.light,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
    fontSize: 16,
    ...SHADOW.light,
  },
  qrButton: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.light,
    marginBottom: SPACING.md,
  },
  joinButton: {
    backgroundColor: COLORS.coral,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    ...SHADOW.medium,
  },
  waitingCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOW.light,
    marginTop: SPACING.lg,
    width: '80%',
    alignSelf: 'center',
  },
  waitingIcon: { fontSize: 48, marginBottom: SPACING.md },
});
