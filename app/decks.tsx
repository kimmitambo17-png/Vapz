import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, View, Text, ScrollView, TouchableOpacity, TextInput, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Trash2 } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { Card, DeckCategory } from '@/constants/types';
import { globalcards } from '@/data/decks/global';
import { kenyacards } from '@/data/decks/kenya50';
import { saveCard, getCards, getDecks, deleteCard } from '@/db/storage';
import { impactAsync } from '@/utils/haptics';
import { downloadRemoteDeckPacks } from '@/services/packSync';
import { kenyaCharadesExpansion, globalCharadesExpansion } from '@/data/decks/charadesExpansion';

export default function Decks() {
  const router = useRouter();
  const [tab, setTab] = useState<'built-in' | 'custom'>('built-in');
  const [text, setText] = useState('');
  const [category, setCategory] = useState('General');
  const [intensity, setIntensity] = useState<'Chill' | 'Wild' | 'Spicy'>('Chill');
  const [cards, setCards] = useState<Card[]>([]);
  const [packCards, setPackCards] = useState<Card[]>([]);
  const [packs, setPacks] = useState<DeckCategory[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [packMessage, setPackMessage] = useState('');

  const allCards: Card[] = [...kenyacards, ...globalcards, ...kenyaCharadesExpansion, ...globalCharadesExpansion];

  const loadCustom = async () => {
    try {
      const [saved, storedCards, storedDecks] = await Promise.all([
        getCards({ customOnly: true }),
        getCards(),
        getDecks(),
      ]);
      const downloadedPacks = storedDecks.filter((deck) => deck.id.startsWith('pack-'));
      const packIds = new Set(downloadedPacks.map((deck) => deck.id));
      setCards(saved);
      setPacks(downloadedPacks);
      setPackCards(storedCards.filter((card) => packIds.has(card.deck)));
    } catch (error) {
      console.error('Vapz: failed to load saved decks', error);
      setPackMessage('Saved decks could not be loaded.');
    } finally {
      setLoaded(true);
    }
  };

  const downloadPacks = async () => {
    setDownloading(true);
    setPackMessage('');
    try {
      const result = await downloadRemoteDeckPacks();
      if (!result.configured) {
        setPackMessage('Pack downloads are not configured. Set EXPO_PUBLIC_PACKS_MANIFEST_URL to enable them.');
      } else {
        setPackMessage(`${result.cardsAdded} cards added from ${result.packsAdded} packs. ${result.packsSkipped} already-installed packs skipped.`);
      }
      await loadCustom();
    } catch (error) {
      console.error('Vapz: community pack download failed', error);
      setPackMessage(error instanceof Error ? error.message : 'Pack download failed.');
    } finally {
      setDownloading(false);
    }
  };

  const addCustom = async () => {
    if (!text.trim()) {
      if (Platform.OS === 'web') window.alert('Please enter card text.');
      else Alert.alert('Oops', 'Please enter card text.');
      return;
    }
    const card: Card = {
      id: `custom-${Date.now()}`,
      text: text.trim(),
      category,
      deck: 'custom',
      intensity,
      custom: true,
      createdBy: 'You',
      createdAt: Date.now(),
    };
    setText('');
    impactAsync('Light');
    await saveCard(card);
    const saved = await getCards({ customOnly: true });
    setCards(saved);
    const message = `${card.text} — ${card.category} (${card.intensity}).`;
    if (Platform.OS === 'web') window.alert(`Custom card created! ${message}`);
    else Alert.alert('Custom card created!', message);
  };

  const deleteCustom = async (_id: string) => {
    const confirmed = Platform.OS === 'web'
      ? window.confirm('Delete card? Are you sure?')
      : await new Promise<boolean>((resolve) => {
        Alert.alert('Delete card?', 'Are you sure?', [
          { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Delete', style: 'destructive', onPress: () => resolve(true) },
        ]);
      });
    if (!confirmed) return;
    impactAsync('Light');
    await deleteCard(_id);
    const saved = await getCards({ customOnly: true });
    setCards(saved);
  };

  React.useEffect(() => {
    loadCustom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const data = tab === 'custom' ? cards.filter((c) => c.custom) : [...allCards, ...packCards];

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
        <Text style={TYPOGRAPHY.headingLarge}>Custom Cards & Decks</Text>
        <Text style={TYPOGRAPHY.bodyMedium}>Create, edit, and categorize your own cards for any game.</Text>

        <TouchableOpacity style={styles.downloadButton} onPress={downloadPacks} disabled={downloading} activeOpacity={0.85}>
          <Text style={TYPOGRAPHY.button}>{downloading ? 'Checking for Packs...' : 'Download New Packs'}</Text>
          <Text style={styles.downloadNote}>Optional • Uses data</Text>
        </TouchableOpacity>
        {packMessage ? <Text style={styles.packMessage}>{packMessage}</Text> : null}
        {packs.length > 0 && (
          <View style={styles.packList}>
            <Text style={TYPOGRAPHY.headingMedium}>Downloaded Packs</Text>
            {packs.map((pack) => (
              <View key={pack.id} style={styles.packRow}>
                <View style={styles.cardTextCol}>
                  <Text style={styles.cardText}>{pack.name}</Text>
                  <Text style={TYPOGRAPHY.bodySmall}>{pack.region} · {packCards.filter((card) => card.deck === pack.id).length} cards</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.tabs}>
          <TouchableOpacity style={[styles.tab, tab === 'built-in' && styles.tabActive]} onPress={() => setTab('built-in')}>
            <Text style={styles.tabText}>Built-in Decks</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, tab === 'custom' && styles.tabActive]} onPress={() => setTab('custom')}>
            <Text style={styles.tabText}>Custom Cards</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Text style={TYPOGRAPHY.label}>New Card Text</Text>
          <TextInput style={styles.input} placeholder="e.g. Invent a terrible band name" value={text} onChangeText={setText} />
          <View style={styles.row}>
            <Text style={TYPOGRAPHY.label}>Category</Text>
            <TextInput style={styles.inputSmall} placeholder="General" value={category} onChangeText={setCategory} />
          </View>
          <View style={styles.row}>
            <Text style={TYPOGRAPHY.label}>Intensity</Text>
            <View style={styles.intensityRow}>
              {(['Chill', 'Wild', 'Spicy'] as const).map((i) => (
                <TouchableOpacity key={i} style={[styles.intensityBtn, intensity === i && styles.intensityActive]} onPress={() => setIntensity(i)}>
                  <Text style={styles.intensityText}>{i}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={addCustom} activeOpacity={0.85}>
            <Text style={TYPOGRAPHY.button}>+ Add Custom Card</Text>
          </TouchableOpacity>
        </View>

        <Text style={TYPOGRAPHY.headingMedium}>Your Cards ({data.length})</Text>
        {!loaded ? (
          <View style={styles.empty}><Text style={TYPOGRAPHY.bodySmall}>Loading…</Text></View>
        ) : (
          <FlatList
            data={data}
            keyExtractor={(i) => i.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.cardRow}>
                <View style={styles.cardTextCol}>
                  <Text style={styles.cardText}>{item.text}</Text>
                  <Text style={TYPOGRAPHY.bodySmall}>{item.category} · {item.intensity}</Text>
                </View>
                {item.custom && (
                  <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Delete ${item.text}`} onPress={() => deleteCustom(item.id)} style={styles.deleteBtn}>
                    <Trash2 size={18} color={COLORS.red} strokeWidth={1.8} />
                  </TouchableOpacity>
                )}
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
  tabs: { flexDirection: 'row', gap: SPACING.md, marginVertical: SPACING.md },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: BORDER_RADIUS.pill,
  },
  tabActive: { backgroundColor: COLORS.indigo },
  tabText: { fontWeight: '800', color: COLORS.textSecondary },
  form: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, ...SHADOW.medium },
  input: { backgroundColor: COLORS.surfaceElevated, borderRadius: BORDER_RADIUS.md, padding: SPACING.sm, marginTop: 4 },
  inputSmall: { backgroundColor: COLORS.surfaceElevated, borderRadius: BORDER_RADIUS.md, padding: SPACING.sm, flex: 1, marginLeft: SPACING.md },
  row: { marginBottom: SPACING.md },
  intensityRow: { flexDirection: 'row', gap: SPACING.sm },
  intensityBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  intensityActive: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  intensityText: { color: COLORS.textSecondary, fontWeight: '700' },
  addBtn: {
    backgroundColor: COLORS.coral,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    ...SHADOW.medium,
  },
  downloadButton: {
    backgroundColor: COLORS.teal,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOW.light,
  },
  downloadNote: { color: COLORS.textOnDark, fontSize: 12, marginTop: SPACING.xs },
  packMessage: { color: COLORS.textSecondary, marginTop: SPACING.xs },
  packList: { gap: SPACING.sm },
  packRow: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, ...SHADOW.light },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOW.light,
  },
  cardTextCol: { flex: 1 },
  cardText: { fontWeight: '700', color: COLORS.textPrimary },
  deleteBtn: { padding: SPACING.sm },
  empty: { padding: SPACING.md },
});
