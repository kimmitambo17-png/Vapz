import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, View, Text, ScrollView, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, UsersRound } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { Player } from '@/constants/types';
import { impactAsync } from '@/utils/haptics';
import { getSetting, setSetting } from '@/db/storage';

function showRosterMessage(message: string) {
  if (Platform.OS === 'web') window.alert(message);
  else Alert.alert('Saved players', message);
}

export default function Roster() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getSetting<Player[]>('savedPlayers', [])
      .then((saved) => {
        if (active) setPlayers(Array.isArray(saved) ? saved : []);
      })
      .catch((error) => {
        console.error('Vapz: saved players could not be loaded', error);
        showRosterMessage('Saved players could not be loaded.');
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => { active = false; };
  }, []);

  const addPlayer = async () => {
    if (!name.trim()) {
      showRosterMessage('Please enter a name.');
      return;
    }
    const player: Player = { id: `roster-${Date.now()}`, name: name.trim(), connected: false, isHost: false };
    const next = [...players, player];
    try {
      await setSetting('savedPlayers', next);
      setPlayers(next);
      setName('');
    } catch (error) {
      console.error('Vapz: saved player could not be added', error);
      showRosterMessage('Player could not be saved.');
    }
    impactAsync('Light');
  };

  const removePlayer = async (id: string) => {
    const next = players.filter((player) => player.id !== id);
    try {
      await setSetting('savedPlayers', next);
      setPlayers(next);
    } catch (error) {
      console.error('Vapz: saved player could not be removed', error);
      showRosterMessage('Player could not be removed.');
    }
  };

  return (
    <SafeAreaView style={baseStyles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
          style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}
        >
          <ArrowLeft size={18} color={COLORS.textSecondary} strokeWidth={2} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Text style={TYPOGRAPHY.headingLarge}>Saved Players</Text>
        <Text style={TYPOGRAPHY.bodyMedium}>Your roster from previous nights.</Text>

        <View style={styles.form}>
          <TextInput style={styles.input} placeholder="Add a player name" value={name} onChangeText={setName} />
          <TouchableOpacity style={styles.addBtn} onPress={() => { void addPlayer(); }} activeOpacity={0.85}>
            <Text style={TYPOGRAPHY.button}>Add to Roster</Text>
          </TouchableOpacity>
        </View>

        {!loaded ? (
          <View style={styles.emptyState}><Text style={TYPOGRAPHY.bodySmall}>Loading players…</Text></View>
        ) : players.length === 0 ? (
          <View style={styles.emptyState}>
            <UsersRound size={20} color={COLORS.textSecondary} strokeWidth={1.8} />
            <Text style={TYPOGRAPHY.bodySmall}>No saved players yet</Text>
          </View>
        ) : (
          <FlatList
            data={players}
            keyExtractor={(i) => i.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.playerRow}>
                <View style={styles.dot} />
                <Text style={styles.playerName}>{item.name}</Text>
                <TouchableOpacity accessibilityRole="button" onPress={() => { void removePlayer(item.id); }} style={styles.removeBtn}>
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, paddingBottom: 120 },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, alignSelf: 'flex-start', marginBottom: SPACING.md, paddingVertical: SPACING.xs },
  backPressed: { opacity: 0.7 },
  backText: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '500' },
  form: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.lg, marginBottom: SPACING.xl },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.light,
  },
  addBtn: {
    backgroundColor: COLORS.teal,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOW.light,
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.teal, marginRight: SPACING.sm },
  playerName: { flex: 1, fontWeight: '700', color: COLORS.textPrimary },
  removeBtn: { padding: SPACING.sm },
  removeText: { color: COLORS.red, fontWeight: '600', fontSize: 12 },
  emptyState: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm, padding: SPACING.lg },
});
