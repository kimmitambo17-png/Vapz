import React from 'react';
import { StyleSheet, View, Text, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { impactAsync } from '@/utils/haptics';
import { QRScanner } from '@/components/qr/QRScanner';

export default function Join() {
  const router = useRouter();
  const [roomCode, setRoomCode] = React.useState('');
  const [playerName, setPlayerName] = React.useState('');
  const [scanning, setScanning] = React.useState(false);

  const handleJoin = () => {
    impactAsync('Light');
    if (!/^\d{4}$/.test(roomCode)) {
      alert('Enter a valid 4-digit room code.');
      return;
    }
    if (!playerName.trim()) {
      alert('Please enter your name first.');
      return;
    }
    router.push({ pathname: '/player', params: { room: roomCode, name: playerName.trim() } });
  };

  const handleScanned = (code: string) => {
    setScanning(false);
    if (!playerName.trim()) {
      setRoomCode(code);
      return;
    }
    router.push({ pathname: '/player', params: { room: code, name: playerName.trim() } });
  };

  if (scanning) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <QRScanner onScanned={handleScanned} />
      </SafeAreaView>
    );
  }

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

        <TouchableOpacity style={styles.qrButton} onPress={() => setScanning(true)} activeOpacity={0.85}>
          <Text style={TYPOGRAPHY.button}>Scan QR Code</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.joinButton} onPress={handleJoin} activeOpacity={0.85}>
          <Text style={TYPOGRAPHY.button}>Join Room</Text>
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
});
