import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '@/hooks/useGameStore';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { globalcards } from '@/data/decks/global';
import { kenyacards } from '@/data/decks/kenya50';
import { globalCharadesExpansion, kenyaCharadesExpansion } from '@/data/decks/charadesExpansion';
import { getCards, getDecks, getSetting } from '@/db/storage';
import { Card } from '@/constants/types';
import { impactAsync } from '@/utils/haptics';

type Region = 'Kenya' | 'Global';
type PickerStep = 'region' | 'category' | 'playing';

const regionCards: Record<Region, Card[]> = {
  Kenya: [...kenyacards, ...kenyaCharadesExpansion],
  Global: [...globalcards, ...globalCharadesExpansion],
};

export function Charades() {
  const { charadesResults, addCharadesResult, setTimer, setStatus, settings, setSettings, setCharadesSelection, drawFromQueue } = useGameStore();
  const [step, setStep] = useState<PickerStep>('region');
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [customCards, setCustomCards] = useState<Card[]>([]);
  const [packCards, setPackCards] = useState<Card[]>([]);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [roundActive, setRoundActive] = useState(false);
  const wordRef = useRef('');
  const hintRef = useRef('');
  const roundDeckRef = useRef<Card[]>([]);
  const roundScopeRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextRoundRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialIncludeCustomCards = useRef(settings.includeCustomCards);

  useEffect(() => {
    let active = true;
    Promise.all([
      getSetting('includeCustomCards', initialIncludeCustomCards.current),
      getSetting('playedHistoryCooldownDays', settings.playedHistoryCooldownDays),
      getCards({ customOnly: true }),
      getCards(),
      getDecks(),
    ]).then(([includeCustomCards, playedHistoryCooldownDays, savedCustomCards, storedCards, installedDecks]) => {
      if (!active) return;
      setSettings({ includeCustomCards, playedHistoryCooldownDays });
      setCustomCards(savedCustomCards);
      const packRegions = new Map(
        installedDecks.filter((deck) => deck.games.includes('charades')).map((deck) => [deck.id, deck.region]),
      );
      setPackCards(storedCards
        .filter((card) => packRegions.has(card.deck))
        .map((card) => ({ ...card, region: packRegions.get(card.deck) })));
    }).catch((error: unknown) => {
      console.error('Vapz: failed to load Charades preferences or custom cards', error);
      if (active) setLoadError('Saved cards could not be loaded. Built-in decks are still available.');
    }).finally(() => {
      if (active) setPreferencesLoaded(true);
    });
    return () => { active = false; };
  }, [setSettings, settings.playedHistoryCooldownDays]);

  const cardsForRegion = useMemo(() => {
    if (!selectedRegion) return [];
    const builtInCards = regionCards[selectedRegion];
    const installedCards = packCards.filter((card) => card.region === selectedRegion);
    return [...builtInCards, ...installedCards, ...(settings.includeCustomCards ? customCards : [])];
  }, [selectedRegion, settings.includeCustomCards, customCards, packCards]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const card of cardsForRegion) counts.set(card.category, (counts.get(card.category) ?? 0) + 1);
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [cardsForRegion]);

  const endRound = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRoundActive(false);
    setStatus('finished');
  }, [setStatus]);

  const startRound = useCallback(async () => {
    const cards = roundDeckRef.current;
    if (cards.length === 0) return;
    try {
      const card = await drawFromQueue(cards, roundScopeRef.current, settings.playedHistoryCooldownDays);
      wordRef.current = card.text;
      hintRef.current = card.hint ?? '';
    } catch (error) {
      console.error('Vapz: failed to draw a Charades card', error);
      setLoadError('A card could not be drawn. Please return to the deck picker and try again.');
      setRoundActive(false);
      return;
    }
    setRoundActive(true);
    setTimeLeft(60);
    setTimer(60);
    setStatus('playing');
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const next = Math.max(0, useGameStore.getState().timerSeconds - 1);
      setTimer(next);
      setTimeLeft(next);
      if (next === 0) endRound();
    }, 1000);
    impactAsync('Light');
  }, [drawFromQueue, settings.playedHistoryCooldownDays, setTimer, setStatus, endRound]);

  const addResult = useCallback((result: 'got-it' | 'passed') => {
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;
    setRoundActive(false);
    setStatus('finished');
    addCharadesResult(wordRef.current, result);
    impactAsync('Medium');
    if (nextRoundRef.current) clearTimeout(nextRoundRef.current);
    nextRoundRef.current = setTimeout(startRound, 800);
  }, [setStatus, startRound, addCharadesResult]);

  const handleCorrect = useCallback(() => addResult('got-it'), [addResult]);
  const handlePass = useCallback(() => addResult('passed'), [addResult]);

  useEffect(() => {
    if (step !== 'playing' || Platform.OS === 'web') return;
    let subscription: { remove: () => void } | null = null;
    try {
      const { Accelerometer } = require('expo-sensors') as typeof import('expo-sensors');
      Accelerometer.setUpdateInterval(100);
      subscription = Accelerometer.addListener(({ z }) => {
        const dz = z - 9.81;
        if (dz > 6) handleCorrect();
        else if (dz < -6) handlePass();
      });
    } catch (error) {
      console.error('Vapz: accelerometer unavailable', error);
    }
    return () => {
      subscription?.remove();
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [step, handleCorrect, handlePass]);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (nextRoundRef.current) clearTimeout(nextRoundRef.current);
  }, []);

  const chooseRegion = (region: Region) => {
    setSelectedRegion(region);
    setStep('category');
  };

  const startWithCategory = (category: string | null) => {
    if (!selectedRegion || !preferencesLoaded) return;
    const cards = category ? cardsForRegion.filter((card) => card.category === category) : cardsForRegion;
    if (cards.length === 0) return;
    roundDeckRef.current = cards;
    roundScopeRef.current = `charades|${selectedRegion}|${category ?? 'All Categories'}`;
    setSelectedCategory(category);
    setCharadesSelection(selectedRegion, category);
    setStep('playing');
    startRound();
  };

  const score = Object.values(charadesResults).filter((result) => result === 'got-it').length;
  const regionCardCount = (region: Region) => regionCards[region].length +
    packCards.filter((card) => card.region === region).length +
    (settings.includeCustomCards ? customCards.length : 0);

  return (
    <SafeAreaView style={baseStyles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {step === 'region' && (
          <>
            <View style={styles.header}>
              <Text style={TYPOGRAPHY.headingMedium}>Choose a Charades deck</Text>
              <Text style={TYPOGRAPHY.bodyMedium}>Pick a region to see its categories</Text>
            </View>
            {loadError && <Text style={styles.error}>{loadError}</Text>}
            {!preferencesLoaded ? (
              <ActivityIndicator color={COLORS.coral} style={styles.loader} />
            ) : (
              <View style={styles.regionOptions}>
                {(['Kenya', 'Global'] as const).map((region) => (
                  <TouchableOpacity key={region} style={styles.regionCard} onPress={() => chooseRegion(region)} activeOpacity={0.82}>
                    <Text style={styles.regionTitle}>{region === 'Kenya' ? 'Kenya @ 50' : 'Global'}</Text>
                    <Text style={styles.regionDescription}>
                      {region === 'Kenya' ? 'Sheng, culture, food, sports and everyday life' : 'Movies, music, actions, throwbacks and more'}
                    </Text>
                    <Text style={styles.cardCount}>{regionCardCount(region)} cards</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        {step === 'category' && selectedRegion && (
          <>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => setStep('region')} style={styles.backButton}>
                <Text style={styles.backText}>‹ Deck regions</Text>
              </TouchableOpacity>
              <Text style={TYPOGRAPHY.headingMedium}>{selectedRegion === 'Kenya' ? 'Kenya @ 50' : 'Global'} categories</Text>
              <Text style={TYPOGRAPHY.bodyMedium}>Choose one category or shuffle the full deck</Text>
            </View>
            {loadError && <Text style={styles.error}>{loadError}</Text>}
            {!preferencesLoaded ? (
              <ActivityIndicator color={COLORS.coral} style={styles.loader} />
            ) : (
              <View style={styles.categoryList}>
                <TouchableOpacity style={[styles.categoryCard, styles.shuffleCard]} onPress={() => startWithCategory(null)} activeOpacity={0.82}>
                  <View>
                    <Text style={styles.categoryTitle}>All Categories / Shuffle</Text>
                    <Text style={styles.categoryHint}>Mix every category in this deck</Text>
                  </View>
                  <Text style={styles.cardCount}>{cardsForRegion.length}</Text>
                </TouchableOpacity>
                {categories.map(([category, count]) => (
                  <TouchableOpacity key={category} style={styles.categoryCard} onPress={() => startWithCategory(category)} activeOpacity={0.82}>
                    <Text style={styles.categoryTitle}>{category}</Text>
                    <Text style={styles.cardCount}>{count}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        {step === 'playing' && selectedRegion && (
          <>
            <View style={styles.header}>
              <Text style={TYPOGRAPHY.headingMedium}>
                Charades — {selectedRegion === 'Kenya' ? 'Kenya @ 50' : 'Global'}
              </Text>
              <Text style={TYPOGRAPHY.bodyMedium}>
                {selectedCategory ?? 'All Categories / Shuffle'} · {Platform.OS === 'web' ? 'Use the buttons to score or pass' : 'Hold the phone on your forehead'}
              </Text>
            </View>
            <Text style={[TYPOGRAPHY.bodyMedium, styles.score]}>Score: {score}</Text>
            <View style={styles.timer}>
              <Text style={TYPOGRAPHY.headingLarge}>{timeLeft}</Text>
              <Text style={TYPOGRAPHY.bodySmall}>seconds left</Text>
            </View>
            <LinearGradient colors={[COLORS.indigo, COLORS.berry]} style={styles.wordCard}>
              <Text style={styles.wordText}>{wordRef.current}</Text>
              {hintRef.current ? <Text style={styles.wordHint}>{hintRef.current}</Text> : null}
            </LinearGradient>
            <View style={styles.controls}>
              <TouchableOpacity style={[styles.zone, styles.zoneDown]} onPress={handleCorrect} activeOpacity={0.7}>
                <Text style={TYPOGRAPHY.headingMedium}>{Platform.OS === 'web' ? 'Got It' : '↓ Tilt Down'}</Text>
                <Text style={TYPOGRAPHY.bodySmall}>Correct +1 pt</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.zone, styles.zoneUp]} onPress={handlePass} activeOpacity={0.7}>
                <Text style={TYPOGRAPHY.headingMedium}>{Platform.OS === 'web' ? 'Pass' : '↑ Tilt Up'}</Text>
                <Text style={TYPOGRAPHY.bodySmall}>Pass / Skip</Text>
              </TouchableOpacity>
            </View>
            {!roundActive && (
              <TouchableOpacity style={styles.nextRound} onPress={startRound} activeOpacity={0.8}>
                <Text style={TYPOGRAPHY.button}>Start Next Round</Text>
              </TouchableOpacity>
            )}
            <View style={styles.summary}>
              <Text style={TYPOGRAPHY.headingMedium}>Round Summary</Text>
              <View style={styles.results}>
                {Object.entries(charadesResults).map(([word, result]) => (
                  <View key={word} style={[styles.resultRow, result === 'got-it' ? styles.got : styles.passed]}>
                    <Text style={styles.word}>{word}</Text>
                    <Text style={styles.badge}>{result === 'got-it' ? 'Got It' : 'Passed'}</Text>
                  </View>
                ))}
                {Object.keys(charadesResults).length === 0 && <Text style={TYPOGRAPHY.bodySmall}>Play a round to see results.</Text>}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: SPACING.xl },
  header: { padding: SPACING.lg, alignItems: 'center', gap: SPACING.xs },
  regionOptions: { paddingHorizontal: SPACING.lg, gap: SPACING.md },
  regionCard: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, ...SHADOW.medium },
  regionTitle: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '800' },
  regionDescription: { color: COLORS.textSecondary, marginTop: SPACING.xs },
  cardCount: { color: COLORS.indigo, fontSize: 13, fontWeight: '700' },
  categoryList: { paddingHorizontal: SPACING.lg, gap: SPACING.sm },
  categoryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOW.light,
  },
  shuffleCard: { backgroundColor: COLORS.surfaceElevated },
  categoryTitle: { color: COLORS.textPrimary, fontWeight: '700' },
  categoryHint: { color: COLORS.textSecondary, fontSize: 12, marginTop: SPACING.xs },
  backButton: { alignSelf: 'flex-start', paddingVertical: SPACING.xs },
  backText: { color: COLORS.indigo, fontWeight: '700' },
  loader: { marginTop: SPACING.lg },
  error: { color: COLORS.coral, textAlign: 'center', marginHorizontal: SPACING.lg },
  score: { textAlign: 'center' },
  timer: { alignItems: 'center', marginVertical: SPACING.md },
  wordCard: {
    width: '88%',
    minHeight: 190,
    alignSelf: 'center',
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.lg,
    padding: SPACING.lg,
    ...SHADOW.medium,
  },
  wordText: { fontSize: 30, fontWeight: '900', color: COLORS.textOnDark, textAlign: 'center' },
  wordHint: { color: COLORS.textOnDark, fontSize: 14, marginTop: SPACING.sm, opacity: 0.9, textAlign: 'center' },
  controls: { flexDirection: 'row', gap: SPACING.md, paddingHorizontal: SPACING.md },
  zone: { flex: 1, backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', ...SHADOW.medium },
  zoneDown: { borderColor: COLORS.green, borderWidth: 2 },
  zoneUp: { borderColor: COLORS.orange, borderWidth: 2 },
  summary: { padding: SPACING.lg },
  results: { marginTop: SPACING.md },
  nextRound: { alignSelf: 'center', backgroundColor: COLORS.indigo, borderRadius: BORDER_RADIUS.pill, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, marginTop: SPACING.md },
  resultRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, marginBottom: SPACING.sm, ...SHADOW.light },
  got: { borderLeftWidth: 4, borderLeftColor: COLORS.green },
  passed: { borderLeftWidth: 4, borderLeftColor: COLORS.orange },
  word: { fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  badge: { fontSize: 11, fontWeight: '800', color: COLORS.indigo },
});
