import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '@/hooks/useGameStore';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { globalcards } from '@/data/decks/global';
import { kenya50Cards } from '@/data/decks/kenya50';
import { getCards, getDecks, getSetting } from '@/db/storage';
import { Card } from '@/constants/types';
import { impactAsync } from '@/utils/haptics';
import { CategoryArt } from '@/constants/categoryArt';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Accelerometer } from 'expo-sensors';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Region = 'Kenya' | 'Global';
type TiltDirection = 'none' | 'up' | 'down';
type Sensitivity = 'Low' | 'Medium' | 'High';

const regionCards: Record<Region, Card[]> = {
  Kenya: kenya50Cards,
  Global: globalcards,
};

const DEFAULT_TIMER_SECONDS = 60;
const TIMER_SETTING = 'charades-round-timer-seconds';
const SENSITIVITY_SETTING = 'charades-tilt-sensitivity';
const NSFW_SETTING = 'charades-allow-nsfw';
const TIMER_OPTIONS = [30, 45, 60, 90, 120] as const;
const EMPTY_DECK_MESSAGE = 'Coming soon / empty deck';

export function Charades() {
  const { charadesResults, addCharadesResult, setTimer, setStatus, settings, setSettings, setCharadesSelection, drawFromQueue } = useGameStore();
  const [step, setStep] = useState<'region' | 'category' | 'playing' | 'setup'>('region');
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [timerSeconds, setTimerSeconds] = useState<number>(DEFAULT_TIMER_SECONDS);
  const [tiltSensitivity, setTiltSensitivity] = useState<Sensitivity>('Medium');
  const [allowNsfw, setAllowNsfw] = useState<boolean>(false);
  const [customCards, setCustomCards] = useState<Card[]>([]);
  const [packCards, setPackCards] = useState<Card[]>([]);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [roundActive, setRoundActive] = useState(false);
  const wordRef = useRef('');
  const hintRef = useRef('');
  const roundDeckRef = useRef<Card[]>([]);
  const roundScopeRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextRoundRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const baselineRef = useRef<{ x: number; y: number; z: number } | null>(null);
  const tiltStateRef = useRef<TiltDirection>('none');
  const tiltTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialIncludeCustomCards = useRef(settings.includeCustomCards);

  const thresholdForSensitivity = useMemo(() => {
    switch (tiltSensitivity) {
      case 'Low': return 7;
      case 'High': return 4;
      default: return 5.5;
    }
  }, [tiltSensitivity]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getSetting('includeCustomCards', initialIncludeCustomCards.current),
      getSetting('playedHistoryCooldownDays', settings.playedHistoryCooldownDays),
      getCards({ customOnly: true }),
      getCards(),
      getDecks(),
      AsyncStorage.getItem(TIMER_SETTING).then((v) => (v ? setTimerSeconds(Number(v)) : undefined)),
      AsyncStorage.getItem(SENSITIVITY_SETTING).then((v) => (v ? setTiltSensitivity(v as Sensitivity) : undefined)),
      AsyncStorage.getItem(NSFW_SETTING).then((v) => setAllowNsfw(v === 'true')),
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
    const cards = [...builtInCards, ...installedCards, ...(settings.includeCustomCards ? customCards : [])];
    return allowNsfw ? cards : cards.filter((card) => card.nsfw !== true);
  }, [selectedRegion, settings.includeCustomCards, customCards, packCards, allowNsfw]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const card of cardsForRegion) counts.set(card.category, (counts.get(card.category) ?? 0) + 1);
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [cardsForRegion]);

  const persistTimer = useCallback(async (seconds: number) => {
    await AsyncStorage.setItem(TIMER_SETTING, String(seconds));
  }, []);
  const persistSensitivity = useCallback(async (s: Sensitivity) => {
    await AsyncStorage.setItem(SENSITIVITY_SETTING, s);
  }, []);

  const endRound = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRoundActive(false);
    setStatus('finished');
    impactAsync('Medium');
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
    baselineRef.current = null;
    tiltStateRef.current = 'none';
    setRoundActive(true);
    setTimeLeft(timerSeconds);
    setTimer(timerSeconds);
    setStatus('playing');
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const next = Math.max(0, useGameStore.getState().timerSeconds - 1);
      setTimer(next);
      setTimeLeft(next);
      if (next <= 3 && next > 0) impactAsync('Light');
      if (next === 0) {
        impactAsync('Medium');
        endRound();
      }
    }, 1000);
    impactAsync('Light');
  }, [drawFromQueue, settings.playedHistoryCooldownDays, setTimer, setStatus, endRound, timerSeconds]);

  const addResult = useCallback((result: 'got-it' | 'passed') => {
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;
    setRoundActive(false);
    setStatus('finished');
    addCharadesResult(wordRef.current, result);
    impactAsync('Medium');
    if (result === 'got-it') impactAsync('Light');
    if (nextRoundRef.current) clearTimeout(nextRoundRef.current);
    nextRoundRef.current = setTimeout(startRound, 800);
  }, [setStatus, startRound, addCharadesResult]);

  const handleCorrect = useCallback(() => addResult('got-it'), [addResult]);
  const handlePass = useCallback(() => addResult('passed'), [addResult]);
  const handlePause = useCallback(() => {
    if (!roundActive) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRoundActive(false);
  }, [roundActive]);
  const handleRecalibrate = useCallback(() => {
    baselineRef.current = null;
    tiltStateRef.current = 'none';
    impactAsync('Light');
  }, []);

  const updateTilt = useCallback(({ x, y, z }: { x: number; y: number; z: number }) => {
    if (!roundActive) return;
    if (!baselineRef.current) {
      baselineRef.current = { x, y, z };
      return;
    }
    const b = baselineRef.current;
    const dx = x - b.x;
    const dy = y - b.y;
    const dz = z - b.z;
    // Magnitude of deviation from neutral forehead baseline.
    const deviation = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const threshold = thresholdForSensitivity * 0.9;
    let dir: TiltDirection = 'none';
    if (deviation > threshold) {
      // Forward/down tilt (forehead down) -> Correct; backward/up tilt -> Pass.
      // x/y/z is the raw accelerometer; we compare against the calibrated baseline.
      if (Math.abs(dy) > Math.abs(dz)) dir = dy < 0 ? 'down' : 'up';
      else dir = dz > 0 ? 'down' : 'up';
    }
    if (dir !== 'none' && dir !== tiltStateRef.current) {
      tiltStateRef.current = dir;
      if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
      tiltTimerRef.current = setTimeout(() => {
        if (tiltStateRef.current === dir) {
          if (dir === 'down') handleCorrect();
          else handlePass();
          tiltStateRef.current = 'none';
          baselineRef.current = { x, y, z }; // re-baseline after a trigger
        }
      }, 300);
    } else if (dir === 'none') {
      tiltStateRef.current = 'none';
      if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
    }
  }, [roundActive, thresholdForSensitivity, handleCorrect, handlePass]);

  const sensorsSupported = Platform.OS !== 'web';

  useEffect(() => {
    let subscription: { remove: () => void } | null = null;
    if (step === 'playing' && sensorsSupported) {
      (async () => {
        try {
          await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        } catch {
          await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.DEFAULT);
        }
      })();
      Accelerometer.setUpdateInterval(50);
      subscription = Accelerometer.addListener(updateTilt);
    }
    return () => {
      subscription?.remove();
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      if (nextRoundRef.current) clearTimeout(nextRoundRef.current);
      nextRoundRef.current = null;
      (async () => {
        try { await ScreenOrientation.unlockAsync(); } catch { /* ignore */ }
      })();
    };
  }, [step, sensorsSupported, updateTilt]);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (nextRoundRef.current) clearTimeout(nextRoundRef.current);
    void ScreenOrientation.unlockAsync().catch(() => undefined);
  }, []);

  const chooseRegion = (region: Region) => {
    setSelectedRegion(region);
    setStep('category');
  };

  const startWithCategory = (category: string | null) => {
    if (!selectedRegion || !preferencesLoaded) return;
    const cards = category ? cardsForRegion.filter((card) => card.category === category) : cardsForRegion;
    if (cards.length === 0) {
      setLoadError(EMPTY_DECK_MESSAGE);
      return;
    }
    roundDeckRef.current = cards;
    roundScopeRef.current = `charades|${selectedRegion}|${category ?? 'All Categories'}`;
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
                    <View style={styles.regionArtWrap}>
                      <CategoryArt category={region === 'Kenya' ? 'Kenya @ 50' : 'Global'} size={44} />
                    </View>
                    <View>
                      <Text style={styles.regionTitle}>{region === 'Kenya' ? 'Kenya @ 50' : 'Global'}</Text>
                      <Text style={styles.regionDescription}>
                        {region === 'Kenya' ? 'Animals, celebrities, food, Sheng, Nairobi and more' : 'Movies, TV, music, sports, celebrities, superheroes, landmarks, jobs and more'}
                      </Text>
                      <Text style={styles.cardCount}>{regionCardCount(region)} cards</Text>
                    </View>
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
                <TouchableOpacity style={[styles.categoryCardColumn, styles.shuffleCard]} onPress={() => startWithCategory(null)} activeOpacity={0.82}>
                  <View style={styles.categoryArtWrap}>
                    <CategoryArt category="All Categories" size={64} />
                  </View>
                  <View style={styles.categoryTextCol}>
                    <Text style={styles.categoryTitle}>All Categories / Shuffle</Text>
                    <Text style={styles.categoryHint}>{cardsForRegion.length} cards · Mix every category</Text>
                  </View>
                </TouchableOpacity>
                {categories.map(([category, count]) => (
                  <TouchableOpacity key={category} style={styles.categoryCardColumn} onPress={() => startWithCategory(category)} activeOpacity={0.82}>
                    <View style={styles.categoryArtWrap}>
                      <CategoryArt category={category} size={64} />
                    </View>
                    <View style={styles.categoryTextCol}>
                      <Text style={styles.categoryTitle}>{category}</Text>
                      <Text style={styles.categoryHint}>{count} cards</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        {step === 'setup' && selectedRegion && (
          <>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => setStep('category')} style={styles.backButton}>
                <Text style={styles.backText}>‹ Back to deck</Text>
              </TouchableOpacity>
              <Text style={TYPOGRAPHY.headingMedium}>Round Setup</Text>
              <Text style={TYPOGRAPHY.bodyMedium}>Pick timer length and tilt feel before starting.</Text>
            </View>
            <View style={styles.setupCard}>
              <Text style={TYPOGRAPHY.label}>Round Timer</Text>
              <View style={styles.timerRow}>
                {TIMER_OPTIONS.map((sec) => (
                  <TouchableOpacity key={sec} style={[styles.timerBtn, timerSeconds === sec && styles.timerActive]} onPress={() => { setTimerSeconds(sec); void persistTimer(sec); }} activeOpacity={0.8}>
                    <Text style={styles.timerBtnText}>{sec}s</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={TYPOGRAPHY.label}>Tilt Sensitivity</Text>
              <View style={styles.timerRow}>
                {(['Low', 'Medium', 'High'] as const).map((s) => (
                  <TouchableOpacity key={s} style={[styles.timerBtn, tiltSensitivity === s && styles.timerActive]} onPress={() => { setTiltSensitivity(s); void persistSensitivity(s); }} activeOpacity={0.8}>
                    <Text style={styles.timerBtnText}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.timerRow}>
                <TouchableOpacity style={[styles.timerBtn, allowNsfw && styles.timerActive]} onPress={() => { setAllowNsfw((v) => { const next = !v; void AsyncStorage.setItem(NSFW_SETTING, String(next)); return next; }); }} activeOpacity={0.8}>
                  <Text style={[styles.timerBtnText, allowNsfw && styles.timerBtnTextActive]}>{allowNsfw ? 'NSFW: On' : 'NSFW: Off'}</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.startSetupRound} onPress={() => { setStep('playing'); startRound(); }} activeOpacity={0.85}>
                <Text style={TYPOGRAPHY.button}>Start Round</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {step === 'playing' && selectedRegion && (
          <>
            <View style={styles.header}>
              <TouchableOpacity onPress={handlePause} style={styles.pauseBtn} activeOpacity={0.8}>
                <Text style={TYPOGRAPHY.headingMedium}>||</Text>
              </TouchableOpacity>
              <Text style={TYPOGRAPHY.headingMedium}>
                Charades — {selectedRegion === 'Kenya' ? 'Kenya @ 50' : 'Global'}
              </Text>
            </View>
            <View style={styles.setupMini}>
              <Text style={TYPOGRAPHY.bodySmall}>{timerSeconds}s round · {tiltSensitivity} tilt</Text>
              <TouchableOpacity style={styles.recalibrateBtn} onPress={handleRecalibrate} activeOpacity={0.8}>
                <Text style={TYPOGRAPHY.bodySmall}>Recalibrate</Text>
              </TouchableOpacity>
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
                <Text style={TYPOGRAPHY.headingMedium}>↓ Correct</Text>
                <Text style={TYPOGRAPHY.bodySmall}>Tilt down</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.zone, styles.zoneUp]} onPress={handlePass} activeOpacity={0.7}>
                <Text style={TYPOGRAPHY.headingMedium}>↑ Pass</Text>
                <Text style={TYPOGRAPHY.bodySmall}>Tilt up</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pauseZone} onPress={handlePause} activeOpacity={0.7}>
                <Text style={TYPOGRAPHY.headingMedium}>|| Pause</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.recalibrateZone} onPress={handleRecalibrate} activeOpacity={0.7}>
              <Text style={TYPOGRAPHY.bodySmall}>Recalibrate neutral</Text>
            </TouchableOpacity>
            {!roundActive && (
              <TouchableOpacity style={styles.nextRound} onPress={() => setStep('setup')} activeOpacity={0.8}>
                <Text style={TYPOGRAPHY.button}>New Round</Text>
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
  regionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
    ...SHADOW.medium,
  },
  regionArtWrap: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.light,
  },
  regionTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800' },
  regionDescription: { color: COLORS.textSecondary, marginTop: SPACING.xs },
  cardCount: { color: COLORS.indigo, fontSize: 13, fontWeight: '700' },
  loader: { marginTop: SPACING.lg },
  error: { color: COLORS.coral, textAlign: 'center', marginHorizontal: SPACING.lg },
  categoryList: { paddingHorizontal: SPACING.lg, gap: SPACING.md },
  categoryCardColumn: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.md,
    ...SHADOW.medium,
  },
  shuffleCard: { backgroundColor: COLORS.surfaceElevated },
  categoryArtWrap: {
    width: 80,
    height: 80,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.light,
  },
  categoryTextCol: { alignItems: 'center', gap: SPACING.xs },
  categoryTitle: { color: COLORS.textPrimary, fontWeight: '700', textAlign: 'center', fontSize: 17 },
  categoryHint: { color: COLORS.textSecondary, fontSize: 12, textAlign: 'center', fontWeight: '600' },
  backButton: { alignSelf: 'flex-start', paddingVertical: SPACING.xs },
  backText: { color: COLORS.indigo, fontWeight: '700' },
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
  pauseZone: { flex: 1, backgroundColor: COLORS.textSecondary, borderRadius: BORDER_RADIUS.lg, paddingVertical: SPACING.lg, alignItems: 'center', ...SHADOW.medium },
  recalibrateZone: { alignItems: 'center', marginTop: SPACING.xs },
  summary: { padding: SPACING.lg },
  results: { marginTop: SPACING.md },
  nextRound: { alignSelf: 'center', backgroundColor: COLORS.indigo, borderRadius: BORDER_RADIUS.pill, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, marginTop: SPACING.md },
  resultRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, marginBottom: SPACING.sm, ...SHADOW.light },
  got: { borderLeftWidth: 4, borderLeftColor: COLORS.green },
  passed: { borderLeftWidth: 4, borderLeftColor: COLORS.orange },
  word: { fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  badge: { fontSize: 11, fontWeight: '800', color: COLORS.indigo },
  setupCard: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginHorizontal: SPACING.lg, ...SHADOW.medium },
  setupMini: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
  timerRow: { flexDirection: 'row', gap: SPACING.sm, justifyContent: 'center', marginBottom: SPACING.md },
  timerBtn: { backgroundColor: COLORS.surfaceElevated, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderWidth: 1, borderColor: COLORS.border },
  timerActive: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  timerBtnText: { color: COLORS.textSecondary, fontWeight: '700' },
  timerBtnTextActive: { color: COLORS.textOnDark },
  startSetupRound: { backgroundColor: COLORS.coral, borderRadius: BORDER_RADIUS.pill, paddingVertical: SPACING.md, alignItems: 'center', ...SHADOW.medium, marginTop: SPACING.md },
  pauseBtn: { alignSelf: 'flex-start', paddingVertical: SPACING.xs },
  recalibrateBtn: { paddingVertical: SPACING.xs },
});
