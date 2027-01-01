import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { impactAsync } from '@/utils/haptics';
import { ACT_IT_OUT_PROMPTS, filterActItOutPrompts } from '@/data/decks/act-it-out';
import { dealCards } from '@/utils/deal';

const SLIDE_COUNT_OPTIONS = [5, 10, 15] as const;
const SECONDS_OPTIONS = [30, 45, 60] as const;

const SETTING_SLIDE_COUNT = 'act-it-out-slide-count';
const SETTING_SECONDS_PER_SLIDE = 'act-it-out-seconds-per-slide';
const SETTING_ALLOW_NSFW = 'act-it-out-allow-nsfw';

type Phase = 'setup' | 'active' | 'summary';

const readNumber = (value: string | null, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export function ActItOut() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('setup');
  const [slideCount, setSlideCount] = useState<number>(10);
  const [secondsPerSlide, setSecondsPerSlide] = useState<number>(45);
  const [allowNsfw, setAllowNsfw] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number>(SECONDS_OPTIONS[0]);
  const [results, setResults] = useState<Record<string, 'got' | 'missed'>>({});

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const orientationLockedRef = useRef(false);
  const exitingRef = useRef(false);

  const prompts = useMemo(
    () => filterActItOutPrompts(ACT_IT_OUT_PROMPTS, allowNsfw),
    [allowNsfw],
  );
  const hasPrompts = prompts.length > 0;
  // Per-round shuffled deck — starts fresh on every start/play-again.
  const [roundPrompts, setRoundPrompts] = useState<typeof prompts>([]);
  const currentPrompt = roundPrompts[currentIndex];

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const advance = useCallback((result: 'got' | 'missed') => {
    if (exitingRef.current) return;
    clearTimer();
    if (currentPrompt) {
      setResults((prev) => ({ ...prev, [currentPrompt.label]: result }));
    }
    if (currentIndex + 1 >= slideCount) {
      setPhase('summary');
      impactAsync('Medium');
      return;
    }
    setCurrentIndex(currentIndex + 1);
    setTimeLeft(secondsPerSlide);
    impactAsync('Light');
  }, [clearTimer, currentPrompt, currentIndex, secondsPerSlide, slideCount]);

  const handleTap = useCallback(() => {
    if (phase !== 'active' || exitingRef.current) return;
    advance('got');
  }, [advance, phase]);

  const handleExit = useCallback(() => {
    exitingRef.current = true;
    clearTimer();
    setPhase('setup');
    setCurrentIndex(0);
    setTimeLeft(secondsPerSlide);
    orientationLockedRef.current = false;
    void ScreenOrientation.unlockAsync().catch(() => undefined);
    void StatusBar.setHidden(false);
    router.back();
  }, [clearTimer, router, secondsPerSlide]);

  useEffect(() => {
    if (phase !== 'active') return;
    clearTimer();
    setTimeLeft(secondsPerSlide);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          advance('missed');
          return secondsPerSlide;
        }
        return prev - 1;
      });
    }, 1000);
    return clearTimer;
  }, [advance, clearTimer, currentIndex, phase, secondsPerSlide]);

  // Lock to landscape only when the round actually starts; restore portrait on teardown.
  useEffect(() => {
    if (phase !== 'active') return;
    let locked = false;
    (async () => {
      try {
        void StatusBar.setHidden(true);
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        locked = true;
        orientationLockedRef.current = true;
      } catch {
        void StatusBar.setHidden(true);
        try { await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.DEFAULT); } catch { /* ignore */ }
        locked = true;
        orientationLockedRef.current = true;
      }
    })();
    return () => {
      clearTimer();
      if (locked) {
        orientationLockedRef.current = false;
        void ScreenOrientation.unlockAsync().catch(() => undefined);
        void StatusBar.setHidden(false);
      }
    };
  }, [phase, clearTimer]);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(SETTING_SLIDE_COUNT).then((value) => value && setSlideCount(readNumber(value, 10))),
      AsyncStorage.getItem(SETTING_SECONDS_PER_SLIDE).then((value) => value && setSecondsPerSlide(readNumber(value, 45))),
      AsyncStorage.getItem(SETTING_ALLOW_NSFW).then((value) => value !== null && setAllowNsfw(value === 'true')),
    ]).catch((error: unknown) => console.error('Vapz: failed to restore Act It Out settings', error));
  }, []);

  // Restoring portrait when the screen leaves the game (component unmount,
  // including system back) must not leave a landscape lock behind.
  useEffect(() => () => {
    orientationLockedRef.current = false;
    void ScreenOrientation.unlockAsync().catch(() => undefined);
    void StatusBar.setHidden(false);
  }, []);

  useEffect(() => {
    AsyncStorage.multiSet([
      [SETTING_SLIDE_COUNT, String(slideCount)],
      [SETTING_SECONDS_PER_SLIDE, String(secondsPerSlide)],
      [SETTING_ALLOW_NSFW, String(allowNsfw)],
    ]).catch((error: unknown) => console.error('Vapz: failed to save Act It Out settings', error));
  }, [allowNsfw, secondsPerSlide, slideCount]);

  const startGame = useCallback(async () => {
    if (!hasPrompts) return;
    // Always re-apply the NSFW filter from the current toggle so the round
    // never deals NSFW prompts when the user has them Off, even if a previous
    // round had them On and left cards in the seen-history.
    const activePrompts = allowNsfw
      ? ACT_IT_OUT_PROMPTS
      : ACT_IT_OUT_PROMPTS.filter((p) => !p.nsfw);
    const scope = `act-it-out|${allowNsfw ? 'nsfw' : 'clean'}`;
    setRoundPrompts(dealCards(activePrompts, scope, { count: slideCount }));
    setCurrentIndex(0);
    setResults({});
    setPhase('active');
    setTimeLeft(secondsPerSlide);
    impactAsync('Light');
    // Landscape + immersive UI only once the round is actually live. Locking in
    // the effect above fires after this handler mounts the play screen, so
    // setup stays portrait until then.
    try {
      void StatusBar.setHidden(true);
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
      orientationLockedRef.current = true;
    } catch {
      void StatusBar.setHidden(true);
      try { await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.DEFAULT); } catch { /* ignore */ }
      orientationLockedRef.current = true;
    }
  }, [hasPrompts, allowNsfw, slideCount, secondsPerSlide]);

  const playAgain = useCallback(() => {
    startGame();
  }, [startGame]);

  // "Back" from setup returns to the deck-level setup; restart also reshuffles.
  useEffect(() => {
    if (phase === 'setup') setRoundPrompts([]);
  }, [phase]);

  const gotCount = Object.values(results).filter((r) => r === 'got').length;
  const missedCount = Object.values(results).filter((r) => r === 'missed').length;

  return (
    <SafeAreaView style={baseStyles.screen}>
      <View style={styles.container}>
        {phase === 'setup' && (
          <View style={styles.card}>
            <Text style={TYPOGRAPHY.headingMedium}>Act It Out</Text>
            <Text style={TYPOGRAPHY.bodyMedium}>
              Pass the phone. One player acts out a prompt while the rest guess. Tap the screen when guessed.
            </Text>

            {!hasPrompts && (
              <View style={styles.emptyState}>
                <Text style={TYPOGRAPHY.bodyMedium}>No prompts loaded yet.</Text>
              </View>
            )}

            <View style={styles.field}>
              <Text style={TYPOGRAPHY.label}>Slides</Text>
              <View style={styles.optionsRow}>
                {SLIDE_COUNT_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option}
                    accessibilityRole="button"
                    style={[styles.option, slideCount === option && styles.optionActive]}
                    onPress={() => setSlideCount(option)}
                  >
                    <Text style={[styles.optionText, slideCount === option && styles.optionTextActive]}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={TYPOGRAPHY.label}>Seconds per slide</Text>
              <View style={styles.optionsRow}>
                {SECONDS_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option}
                    accessibilityRole="button"
                    style={[styles.option, secondsPerSlide === option && styles.optionActive]}
                    onPress={() => setSecondsPerSlide(option)}
                  >
                    <Text style={[styles.optionText, secondsPerSlide === option && styles.optionTextActive]}>{option}s</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              style={[styles.option, allowNsfw && styles.optionActive]}
              onPress={() => setAllowNsfw((value) => !value)}
            >
              <Text style={[styles.optionText, allowNsfw && styles.optionTextActive]}>
                Allow NSFW prompts: {allowNsfw ? 'On' : 'Off'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              style={[styles.primaryButton, !hasPrompts && styles.disabledButton]}
              onPress={startGame}
              disabled={!hasPrompts}
            >
              <Text style={TYPOGRAPHY.button}>{hasPrompts ? 'Start Game' : 'No prompts loaded'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              style={styles.secondaryButton}
              onPress={() => router.back()}
            >
              <Text style={TYPOGRAPHY.button}>Back</Text>
            </TouchableOpacity>
          </View>
        )}

        {phase === 'active' && currentPrompt && (
          <TouchableOpacity
            style={styles.activeContainer}
            onPress={handleTap}
            activeOpacity={1}
          >
            <TouchableOpacity
              style={styles.exitBtn}
              onPress={handleExit}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
            >
              <Text style={styles.exitText}>×</Text>
            </TouchableOpacity>
            <View style={styles.promptCard}>
              <Text style={styles.promptText}>{currentPrompt.label}</Text>
            </View>
            <Text style={styles.timerText}>{timeLeft}s</Text>
          </TouchableOpacity>
        )}

        {phase === 'summary' && (
          <View style={[styles.card, styles.summaryCard]}>
            <Text style={TYPOGRAPHY.headingMedium}>Round Complete</Text>
            <View style={styles.statRow}>
              <Text style={TYPOGRAPHY.bodyMedium}>Slides completed</Text>
              <Text style={TYPOGRAPHY.headingLarge}>{Math.min(slideCount, currentIndex + 1)}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={TYPOGRAPHY.bodyMedium}>Got it</Text>
              <Text style={TYPOGRAPHY.headingLarge}>{gotCount}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={TYPOGRAPHY.bodyMedium}>Missed / Timed out</Text>
              <Text style={TYPOGRAPHY.headingLarge}>{missedCount}</Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.primaryButton}
              onPress={playAgain}
            >
              <Text style={TYPOGRAPHY.button}>Play Again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.secondaryButton}
              onPress={() => router.back()}
            >
              <Text style={TYPOGRAPHY.button}>Back</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: SPACING.lg },
  card: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.medium,
  },
  activeContainer: {
    flex: 1,
    backgroundColor: COLORS.indigo,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    position: 'relative',
  },
  exitBtn: {
    position: 'absolute',
    top: SPACING.lg,
    right: SPACING.lg,
    zIndex: 20,
    elevation: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exitText: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  promptCard: {
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: 'rgba(255,255,255,0.1)',
    width: '100%',
  },
  promptText: { fontSize: 36, fontWeight: '900', color: '#fff', textAlign: 'center' },
  timerText: { fontSize: 48, fontWeight: '900', color: '#fff', marginTop: SPACING.lg },
  emptyState: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: BORDER_RADIUS.md,
  },
  field: { marginTop: SPACING.md, gap: SPACING.sm },
  optionsRow: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  option: {
    flex: 1,
    minWidth: 88,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
  },
  optionActive: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  optionText: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '600' },
  optionTextActive: { color: COLORS.textOnDark },
  primaryButton: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.coralDark,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    ...SHADOW.medium,
  },
  secondaryButton: {
    marginTop: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  disabledButton: { opacity: 0.45 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: SPACING.md },
  summaryCard: { alignItems: 'center' },
});
