import { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '@/hooks/useGameStore';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import type { Player as PlayerData } from '@/constants/types';
import { savePlayer, saveRoom } from '@/db/storage';
import { impactAsync } from '@/utils/haptics';
import { QRCode } from '@/components/qr/QRCode';

export default function Create() {
  const router = useRouter();
  const { setPlayer, setIsHost, setRoomId, setRoom, addPlayer } = useGameStore();
  const [hotspotOn, setHotspotOn] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [roomName, setRoomName] = useState('');
  const [code, setCode] = useState('');

  const handleHost = () => {
    impactAsync('Light');
    setHotspotOn(true);
    setCode(Math.floor(1000 + Math.random() * 9000).toString());
  };

  const pickGame = () => {
    if (!code) return alert('Please set up the room first.');
    if (!playerName) return alert('Please enter your name first.');
    impactAsync('Light');
    const me: PlayerData = {
      id: `p-${Date.now()}`,
      name: playerName.trim(),
      connected: true,
      isHost: true,
    };
    setPlayer(me);
    setIsHost(true);
    setRoomId(code);
    addPlayer(me);
    setRoom({
      id: code,
      name: roomName.trim() || 'Game Night',
      hostId: me.id,
      players: [me],
      gameState: {},
      createdAt: Date.now(),
      status: 'waiting',
    });
    savePlayer(me);
    void saveRoom({
      id: code,
      name: roomName.trim() || 'Game Night',
      hostId: me.id,
      players: [me],
      gameState: {},
      createdAt: Date.now(),
      status: 'waiting',
    });
    router.push('/hub');
  };

  const handleHotspot = () => {
    if (!playerName) return alert('Please enter your name first.');
    handleHost();
  };

  return (
    <SafeAreaView style={baseStyles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <LinearGradient colors={[COLORS.coral, COLORS.berry]} style={styles.headerGradient}>
          <View style={styles.header}>
            <Text style={TYPOGRAPHY.headingLarge}>Create Room</Text>
            <Text style={styles.sub}>You&apos;re the host — pick your night.</Text>
          </View>
        </LinearGradient>

        <View style={styles.form}>
          <Text style={TYPOGRAPHY.label}>Room Name</Text>
          <TextInput style={styles.input} placeholder="e.g. Friday Night Vibes" value={roomName} onChangeText={setRoomName} />
          <Text style={TYPOGRAPHY.label}>Your Name</Text>
          <TextInput style={styles.input} placeholder="Enter your name" value={playerName} onChangeText={setPlayerName} />
        </View>

        <View style={styles.hotspotRow}>
          <TouchableOpacity style={[styles.hotspotCard, hotspotOn && styles.hotspotActive]} onPress={handleHotspot} activeOpacity={0.85}>
            <Text style={[TYPOGRAPHY.badge, { color: hotspotOn ? COLORS.green : COLORS.textSecondary }]}>
              {hotspotOn ? '✓ Hotspot ON' : 'Turn ON Mobile Hotspot'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.hotspotCard, { backgroundColor: '#EDEDED' }]} onPress={handleHost} activeOpacity={0.85}>
            <Text style={TYPOGRAPHY.badge}>Skip (Dev)</Text>
          </TouchableOpacity>
        </View>
        <Text style={[TYPOGRAPHY.bodySmall, styles.helperText]}>Keep mobile data OFF for full offline LAN.</Text>

        <View style={styles.qrBox}>
          <View style={styles.qrContent}>
            <Text style={TYPOGRAPHY.headingMedium}>{code}</Text>
            <Text style={TYPOGRAPHY.bodyMedium}>4-Digit Room Code</Text>
            <QRCode value={code} size={200} />
            <Text style={TYPOGRAPHY.bodySmall}>Friends scan this or type the code</Text>
          </View>
        </View>

        <View style={styles.players}>
          <Text style={TYPOGRAPHY.headingMedium}>Connected Players</Text>
          <View style={styles.playerRow}>
            <Text style={TYPOGRAPHY.bodyMedium}>{playerName || 'You'}</Text>
            <Text style={TYPOGRAPHY.badge}>HOST</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.pickButton} onPress={pickGame} activeOpacity={0.85}>
          <Text style={TYPOGRAPHY.button}>Pick Game</Text>
        </TouchableOpacity>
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
  hotspotRow: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.lg },
  helperText: { marginTop: SPACING.sm },
  hotspotCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  hotspotActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  qrBox: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.xl, padding: SPACING.lg, ...SHADOW.strong, marginBottom: SPACING.lg },
  qrContent: { alignItems: 'center' },
  qrPlaceholder: {
    width: 180,
    height: 180,
    backgroundColor: '#EEE',
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.md,
  },
  players: { marginBottom: SPACING.xl },
  playerRow: {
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
  pickButton: {
    backgroundColor: COLORS.indigo,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    ...SHADOW.medium,
  },
});
