import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StatusBar,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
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
import AsyncStorage from '@react-native-async-storage/async-storage';

type Region = 'Kenya' | 'Global';
type GameDuration = '30s' | '60s' | '90s' | '120s';

const regionCards: Record<Region, Card[]> = {
  Kenya: kenya50Cards,
  Global: globalcards,
};

const DEFAULT_TIMER_SECONDS = 60;
const TIMER_SETTING = 'charades-round-timer-seconds';
const NSFW_SETTING = 'charades-allow-nsfw';
const TIMER_OPTIONS = [30, 45, 60, 90, 120] as const;
const EMPTY_DECK_MESSAGE = 'Coming soon / empty deck';

export function Charades() {
  const {
    charadesResults,
    addCharadesResult,
    setTimer,
    setStatus,
    settings,
    setSettings,
    setCharadesSelection,
    drawFromQueue,
  } = useGameStore();

  const durationOptions = ['30s', '60s', '90s', '120s'] as const;
  const DEFAULT_DURATION = '60s';

  const [step, setStep] = useState<'region' | 'category' | 'duration' | 'playing' | 'setup'>('region');
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [timerSeconds, setTimerSeconds] = useState<number>(DEFAULT_TIMER_SECONDS);
  const [chosenDuration, setChosenDuration] = useState<GameDuration>(DEFAULT_DURATION);
  const [allowNsfw, setAllowNsfw] = useState<boolean>(false);
  const [customCards, setCustomCards] = useState<Card[]>([]);
  const [packCards, setPackCards] = useState<Card[]>([]);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [roundActive, setRoundActive] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const wordRef = useRef('');
  const hintRef = useRef('');
  const roundDeckRef = useRef<Card[]>([]);
  const roundScopeRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextRoundRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialIncludeCustomCards = useRef(settings.includeCustomCards);
  const roundDurationRef = useRef<number>(DEFAULT_TIMER_SECONDS);
  const mountDebounceRef = useRef<{ active: boolean; timer: ReturnType<typeof setTimeout> | null }>({ active: false, timer: null });
  const exitingRef = useRef(false);

  const setMountDebounce = useCallback((active: boolean) => {
    if (mountDebounceRef.current.timer) clearTimeout(mountDebounceRef.current.timer);
    if (active) {
      mountDebounceRef.current.active = true;
      mountDebounceRef.current.timer = setTimeout(() => {
        mountDebounceRef.current.active = false;
      }, 250);
    } else {
      mountDebounceRef.current.active = false;
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      getSetting('includeCustomCards', initialIncludeCustomCards.current),
      getSetting('playedHistoryCooldownDays', settings.playedHistoryCooldownDays),
      getCards({ customOnly: true }),
      getCards(),
      getDecks(),
      AsyncStorage.getItem(TIMER_SETTING).then((v) => (v ? setTimerSeconds(Number(v)) : undefined)),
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
    let cards = [...builtInCards, ...installedCards, ...(settings.includeCustomCards ? customCards : [])];
    if (!allowNsfw) cards = cards.filter((card) => card.category !== 'Dirty Talk');
    return cards;
  }, [selectedRegion, settings.includeCustomCards, customCards, packCards, allowNsfw]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const card of cardsForRegion) counts.set(card.category, (counts.get(card.category) ?? 0) + 1);
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [cardsForRegion]);

  const persistTimer = useCallback(async (seconds: number) => {
    await AsyncStorage.setItem(TIMER_SETTING, String(seconds));
  }, []);

  const endRound = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRoundActive(false);
    setStatus('finished');
    impactAsync('Medium');
  }, [setStatus]);

  const durationToSeconds = useMemo(() => {
    const map: Record<GameDuration, number> = {
      '30s': 30,
      '60s': 60,
      '90s': 90,
      '120s': 120,
    };
    return map;
  }, []);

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
    setMountDebounce(true);
    const durationSecs = durationToSeconds[chosenDuration];
    roundDurationRef.current = durationSecs;
    setTimeLeft(durationSecs);
    setTimer(durationSecs);
    setStatus('playing');
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (roundDurationRef.current <= 1) {
        impactAsync('Medium');
        endRound();
        return;
      }
      roundDurationRef.current -= 1;
      setTimer(roundDurationRef.current);
      setTimeLeft(roundDurationRef.current);
      if (roundDurationRef.current <= 3) impactAsync('Light');
    }, 1000);
    impactAsync('Light');
  }, [chosenDuration, drawFromQueue, durationToSeconds, settings.playedHistoryCooldownDays, setTimer, setStatus, endRound, setMountDebounce]);

  const addResult = useCallback((result: 'got-it' | 'passed') => {
    if (!timerRef.current || exitingRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;
    setRoundActive(false);
    addCharadesResult(wordRef.current, result);
    if (result === 'got-it') {
      impactAsync('Medium');
      impactAsync('Light');
      setFeedback('correct');
    } else {
      impactAsync('Medium');
      impactAsync('Light');
      setFeedback('wrong');
    }
    if (nextRoundRef.current) clearTimeout(nextRoundRef.current);
    nextRoundRef.current = setTimeout(() => {
      setFeedback(null);
      startRound();
    }, 1200);
  }, [startRound, addCharadesResult]);

  const handleCorrect = useCallback(() => {
    if (!roundActive || mountDebounceRef.current.active) return;
    addResult('got-it');
  }, [addResult, roundActive]);

  const handlePass = useCallback(() => {
    if (!roundActive || mountDebounceRef.current.active) return;
    addResult('passed');
  }, [addResult, roundActive]);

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
    setStep('duration');
  };

  const regionCardCount = (region: Region) => regionCards[region].length +
    packCards.filter((card) => card.region === region).length +
    (settings.includeCustomCards ? customCards.length : 0);

  // Immersive landscape: hide status bar + lock orientation when the round is active.
  useEffect(() => {
    let locked = false;
    const hideStatusBar = () => {
      void StatusBar.setHidden(true);
    };
    (async () => {
      if (step !== 'playing') return;
      try {
        hideStatusBar();
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        locked = true;
      } catch {
        hideStatusBar();
        try { await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.DEFAULT); } catch { /* ignore */ }
        locked = true;
      }
    })();
    return () => {
      if (locked) {
        void ScreenOrientation.unlockAsync().then(() => undefined).catch(() => undefined);
      }
      void StatusBar.setHidden(false);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      if (nextRoundRef.current) clearTimeout(nextRoundRef.current);
      nextRoundRef.current = null;
    };
  }, [step]);

  if (step === 'playing') {
    const exitGame = () => {
      exitingRef.current = true;
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      if (nextRoundRef.current) clearTimeout(nextRoundRef.current);
      nextRoundRef.current = null;
      setRoundActive(false);
      setFeedback(null);
      setStep('region');
      void ScreenOrientation.unlockAsync().catch(() => undefined);
      void StatusBar.setHidden(false);
    };

    return (
      <LinearGradient colors={[COLORS.indigo, COLORS.berry]} style={styles.playingRoot}>
        {feedback === null && (
          <>
            <View style={styles.tapZones}>
              <TouchableOpacity style={styles.tapZoneLeft} onPress={handlePass} activeOpacity={0.4} />
              <TouchableOpacity style={styles.tapZoneRight} onPress={handleCorrect} activeOpacity={0.4} />
            </View>
            <View style={styles.hud}>
              <View style={styles.timer}>
                <Text style={[TYPOGRAPHY.headingLarge, { color: '#fff' }]}>{timeLeft}</Text>
                <Text style={[TYPOGRAPHY.bodySmall, { color: 'rgba(255,255,255,0.8)' }]}>seconds left</Text>
              </View>
              <TouchableOpacity onPress={exitGame} style={styles.exitBtn} hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }} activeOpacity={0.8}>
                <Text style={styles.exitText}>×</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.cardStack} pointerEvents="none">
              <View style={styles.wordCard}>
                <Text style={styles.wordText}>{wordRef.current}</Text>
                {hintRef.current ? <Text style={styles.wordHint}>{hintRef.current}</Text> : null}
              </View>
            </View>
          </>
        )}
        {feedback === 'correct' && (
          <View style={styles.feedbackOverlayCorrect}>
            <Text style={styles.feedbackText}>Correct</Text>
          </View>
        )}
        {feedback === 'wrong' && (
          <View style={styles.feedbackOverlayWrong}>
            <Text style={styles.feedbackText}>Wrong</Text>
          </View>
        )}
        {!roundActive && feedback === null && (
          <View style={styles.summaryContainer}>
            <View style={styles.summaryCard}>
              <Text style={TYPOGRAPHY.headingMedium}>Round Summary</Text>
              <View style={styles.results}>
                {Object.entries(charadesResults).map(([word, result]) => (
                  <View key={word} style={[styles.resultRow, result === 'got-it' ? styles.got : styles.passed]}>
                    <Text style={styles.word}>{word}</Text>
                    <Text style={styles.badge}>{result === 'got-it' ? 'Got It' : 'Passed'}</Text>
                  </View>
                ))}
                {Object.keys(charadesResults).length === 0 ? <Text style={TYPOGRAPHY.bodySmall}>Play a round to see results.</Text> : null}
              </View>
            </View>
          </View>
        )}
      </LinearGradient>
    );
  }

  return (
    <View style={styles.root}>
      <SafeAreaView style={baseStyles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          {step === 'region' ? (
            <View>
              <View style={styles.header}>
                <Text style={TYPOGRAPHY.headingMedium}>Choose a Charades deck</Text>
                <Text style={TYPOGRAPHY.bodyMedium}>Pick a region to see its categories</Text>
              </View>
              {loadError ? <Text style={styles.error}>{loadError}</Text> : null}
              {!preferencesLoaded ? (
                <ActivityIndicator color={COLORS.coral} style={styles.loader} />
              ) : (
                <View style={styles.regionOptions}>
                  {(['Kenya', 'Global'] as const).map((region) => (
                    <TouchableOpacity key={region} style={styles.regionCard} onPress={() => chooseRegion(region)} activeOpacity={0.82}>
                      <View style={styles.regionArtWrap}>
                        <CategoryArt category={region === 'Kenya' ? 'Kenya @ 50' : 'Global'} size={44} />
                      </View>
                      <View style={styles.regionBody}>
                        <Text style={styles.regionTitle}>{region === 'Kenya' ? 'Kenya @ 50' : 'Global'}</Text>
                        <Text style={styles.regionDescription} numberOfLines={2} ellipsizeMode="tail">
                          {region === 'Kenya' ? 'Animals, celebrities, food, Sheng, Nairobi and more' : 'Movies, TV, music, sports, celebrities, superheroes, landmarks, jobs and more'}
                        </Text>
                        <Text style={styles.cardCount}>{regionCardCount(region)} cards</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ) : null}

          {step === 'category' && selectedRegion ? (
            <View>
              <View style={styles.header}>
                <TouchableOpacity onPress={() => setStep('region')} style={styles.backButton}>
                  <Text style={styles.backText}>‹ Deck regions</Text>
                </TouchableOpacity>
                <Text style={TYPOGRAPHY.headingMedium}>{selectedRegion === 'Kenya' ? 'Kenya @ 50' : 'Global'} categories</Text>
                <Text style={TYPOGRAPHY.bodyMedium}>Choose one category or shuffle the full deck</Text>
              </View>
              {loadError ? <Text style={styles.error}>{loadError}</Text> : null}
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
                      <Text style={styles.categoryHint} numberOfLines={1} ellipsizeMode="tail">{cardsForRegion.length} cards · Mix every category</Text>
                    </View>
                  </TouchableOpacity>
                  {categories.map(([category, count]) => (
                    <TouchableOpacity key={category} style={styles.categoryCardColumn} onPress={() => startWithCategory(category)} activeOpacity={0.82}>
                      <View style={styles.categoryArtWrap}>
                        <CategoryArt category={category} size={64} />
                      </View>
                      <View style={styles.categoryTextCol}>
                        <Text style={styles.categoryTitle}>{category}</Text>
                        <Text style={styles.categoryHint} numberOfLines={1} ellipsizeMode="tail">{count} cards</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ) : null}

          {step === 'duration' && selectedRegion ? (
            <View>
              <View style={styles.header}>
                <TouchableOpacity onPress={() => setStep('category')} style={styles.backButton}>
                  <Text style={styles.backText}>‹ Back to categories</Text>
                </TouchableOpacity>
                <Text style={TYPOGRAPHY.headingMedium}>Round Duration</Text>
                <Text style={TYPOGRAPHY.bodyMedium}>Select total timer length for the round.</Text>
              </View>
              <View style={styles.setupCard}>
                <Text style={TYPOGRAPHY.label}>Duration</Text>
                <View style={styles.timerRow}>
                  {durationOptions.map((dur) => (
                    <TouchableOpacity
                      key={dur}
                      style={[styles.timerBtn, chosenDuration === dur && styles.timerActive]}
                      onPress={() => setChosenDuration(dur)}
                    >
                      <Text style={[styles.timerBtnText, chosenDuration === dur && styles.timerBtnTextActive]}>{dur}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity style={styles.startSetupRound} onPress={() => setStep('setup')} activeOpacity={0.85}>
                  <Text style={TYPOGRAPHY.button}>Continue to Setup</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}

          {step === 'setup' && selectedRegion ? (
            <View>
              <View style={styles.header}>
                <TouchableOpacity onPress={() => setStep('category')} style={styles.backButton}>
                  <Text style={styles.backText}>‹ Back to deck</Text>
                </TouchableOpacity>
                <Text style={TYPOGRAPHY.headingMedium}>Round Setup</Text>
                <Text style={TYPOGRAPHY.bodyMedium}>Pick timer length and NSFW toggle before starting.</Text>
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
                <View style={styles.timerRow}>
                  <TouchableOpacity style={[styles.timerBtn, allowNsfw && styles.timerActive]} onPress={() => { setAllowNsfw((v) => { const next = !v; void AsyncStorage.setItem(NSFW_SETTING, String(next)); return next; }); }} activeOpacity={0.8}>
                    <Text style={[styles.timerBtnText, allowNsfw && styles.timerBtnTextActive]}>{allowNsfw ? 'NSFW: On' : 'NSFW: Off'}</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity style={styles.startSetupRound} onPress={() => { setStep('playing'); startRound(); }} activeOpacity={0.85}>
                  <Text style={TYPOGRAPHY.button}>Start Round</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.surface },
  fill: { ...StyleSheet.absoluteFillObject },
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
  regionBody: { flex: 1 },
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
  hud: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, marginBottom: SPACING.sm },
  pauseBtn: { alignSelf: 'flex-start', paddingVertical: SPACING.xs },
  playingRoot: { flex: 1, paddingHorizontal: SPACING.md, justifyContent: 'center' },
  cardStack: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  wordCard: {
    width: '100%',
    minHeight: 220,
    maxHeight: 400,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 0,
    paddingHorizontal: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 0,
  },
  setupCard: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginHorizontal: SPACING.lg, ...SHADOW.medium },
  setupMini: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
  timerRow: { flexDirection: 'row', gap: SPACING.sm, justifyContent: 'center', marginBottom: SPACING.md },
  timerBtn: { backgroundColor: COLORS.surfaceElevated, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderWidth: 1, borderColor: COLORS.border },
  timerActive: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  timerBtnText: { color: COLORS.textSecondary, fontWeight: '700' },
  timerBtnTextActive: { color: COLORS.textOnDark },
  startSetupRound: { backgroundColor: COLORS.coral, borderRadius: BORDER_RADIUS.pill, paddingVertical: SPACING.md, alignItems: 'center', ...SHADOW.medium, marginTop: SPACING.md },
  controls: { flexDirection: 'row', gap: SPACING.sm, justifyContent: 'center', marginTop: SPACING.md },
  tapZones: { ...StyleSheet.absoluteFillObject, flexDirection: 'row', zIndex: 1 },
  tapZoneLeft: { flex: 1 },
  tapZoneRight: { flex: 1 },
  exitBtn: { zIndex: 10, elevation: 10, backgroundColor: 'rgba(0,0,0,0.3)', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  exitText: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  feedbackOverlayCorrect: { ...StyleSheet.absoluteFillObject, backgroundColor: '#22c55e', justifyContent: 'center', alignItems: 'center', zIndex: 20 },
  feedbackOverlayWrong: { ...StyleSheet.absoluteFillObject, backgroundColor: '#ef4444', justifyContent: 'center', alignItems: 'center', zIndex: 20 },
  feedbackText: { color: '#fff', fontSize: 64, fontWeight: '900' },
  wordText: { fontSize: 48, fontWeight: '900', color: '#fff', textAlign: 'center' },
  wordHint: { color: 'rgba(255,255,255,0.8)', fontSize: 16, marginTop: 12, textAlign: 'center' },
  nextRound: { alignSelf: 'center', backgroundColor: COLORS.indigo, borderRadius: BORDER_RADIUS.pill, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, marginTop: SPACING.md },
  summaryContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.lg },
  summaryCard: { backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, width: '85%', ...SHADOW.medium },
  summary: { padding: SPACING.lg },
  results: { marginTop: SPACING.md },
  resultRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, marginBottom: SPACING.sm, ...SHADOW.light },
  got: { borderLeftWidth: 4, borderLeftColor: COLORS.green },
  passed: { borderLeftWidth: 4, borderLeftColor: COLORS.orange },
  word: { fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  badge: { fontSize: 11, fontWeight: '800', color: COLORS.indigo },
});