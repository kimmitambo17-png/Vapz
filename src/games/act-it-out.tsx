import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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

const SLIDE_COUNT_OPTIONS = [5, 10, 15] as const;
const SECONDS_OPTIONS = [30, 45, 60] as const;
const HANDOFF_SECONDS = 3;

const SETTING_SLIDE_COUNT = 'act-it-out-slide-count';
const SETTING_SECONDS_PER_SLIDE = 'act-it-out-seconds-per-slide';
const SETTING_ALLOW_NSFW = 'act-it-out-allow-nsfw';

type Phase = 'setup' | 'handoff' | 'active' | 'summary';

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
  const [skips, setSkips] = useState(0);
  const [handoffCount, setHandoffCount] = useState(HANDOFF_SECONDS);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const orientationLockedRef = useRef(false);

  const prompts = useMemo(
    () => filterActItOutPrompts(ACT_IT_OUT_PROMPTS, allowNsfw),
    [allowNsfw],
  );
  const hasPrompts = prompts.length > 0;
  const currentPrompt = prompts[currentIndex];
  const finished = currentIndex >= slideCount;

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const startCountdown = useCallback(() => {
    if (!hasPrompts || finished) return;
    clearTimer();
    setTimeLeft(secondsPerSlide);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          setPhase('handoff');
          setHandoffCount(HANDOFF_SECONDS);
          return 1; // Keep showing 1 until handoff phase starts
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearTimer, finished, hasPrompts, secondsPerSlide]);

  const beginSlide = useCallback((index: number) => {
    setCurrentIndex(index);
    setPhase('active');
    setTimeLeft(secondsPerSlide);
    impactAsync('Light');
  }, [secondsPerSlide]);

  const nextSlide = useCallback(() => {
    clearTimer();
    if (currentIndex + 1 >= slideCount) {
      setPhase('summary');
      impactAsync('Medium');
      return;
    }
    setCurrentIndex(currentIndex + 1);
    setPhase('handoff');
    setHandoffCount(HANDOFF_SECONDS);
    impactAsync('Light');
  }, [clearTimer, currentIndex, slideCount]);

  const handleGuessed = useCallback(() => {
    if (phase !== 'active') return;
    nextSlide();
  }, [nextSlide, phase]);

  const handleSkip = useCallback(() => {
    if (phase !== 'active') return;
    setSkips((count) => count + 1);
    nextSlide();
  }, [nextSlide, phase]);

  useEffect(() => {
    if (phase !== 'handoff') return;
    if (handoffCount <= 0) {
      beginSlide(currentIndex);
      return;
    }
    const id = setTimeout(() => setHandoffCount((count) => count - 1), 1000);
    return () => clearTimeout(id);
  }, [beginSlide, currentIndex, handoffCount, phase]);

  useEffect(() => {
    if (phase !== 'active') return;
    startCountdown();
    return clearTimer;
  }, [clearTimer, currentIndex, phase, secondsPerSlide, startCountdown]);

  useEffect(() => {
    (async () => {
      try {
        if (orientationLockedRef.current) return;
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        orientationLockedRef.current = true;
      } catch {
        // Orientation lock unavailable; continue in the current orientation.
      }
    })();
    return () => {
      clearTimer();
      if (orientationLockedRef.current) {
        orientationLockedRef.current = false;
        void ScreenOrientation.unlockAsync().catch(() => undefined);
      }
    };
  }, [clearTimer]);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(SETTING_SLIDE_COUNT).then((value) => value && setSlideCount(readNumber(value, 10))),
      AsyncStorage.getItem(SETTING_SECONDS_PER_SLIDE).then((value) => value && setSecondsPerSlide(readNumber(value, 45))),
      AsyncStorage.getItem(SETTING_ALLOW_NSFW).then((value) => value !== null && setAllowNsfw(value === 'true')),
    ]).catch((error: unknown) => console.error('Vapz: failed to restore Act It Out settings', error));
  }, []);

  useEffect(() => {
    AsyncStorage.multiSet([
      [SETTING_SLIDE_COUNT, String(slideCount)],
      [SETTING_SECONDS_PER_SLIDE, String(secondsPerSlide)],
      [SETTING_ALLOW_NSFW, String(allowNsfw)],
    ]).catch((error: unknown) => console.error('Vapz: failed to save Act It Out settings', error));
  }, [allowNsfw, secondsPerSlide, slideCount]);

  const startGame = useCallback(() => {
    if (!hasPrompts) return;
    setSkips(0);
    setCurrentIndex(0);
    setPhase('handoff');
    setHandoffCount(HANDOFF_SECONDS);
    impactAsync('Light');
  }, [hasPrompts]);

  const playAgain = useCallback(() => {
    startGame();
  }, [startGame]);

  const handleBack = useCallback(() => {
    clearTimer();
    setPhase('setup');
    setHandoffCount(HANDOFF_SECONDS);
    setTimeLeft(secondsPerSlide);
    void ScreenOrientation.unlockAsync().catch(() => undefined);
    orientationLockedRef.current = false;
    router.back();
  }, [clearTimer, router, secondsPerSlide]);

  const progress = Math.min(100, Math.round((currentIndex / slideCount) * 100));
  const timeLeftRatio = secondsPerSlide > 0 ? timeLeft / secondsPerSlide : 0;

  return (
    <SafeAreaView style={baseStyles.screen}>
      <View style={styles.container}>
        {phase === 'setup' && (
          <View style={styles.card}>
            <Text style={TYPOGRAPHY.headingMedium}>Act It Out</Text>
            <Text style={TYPOGRAPHY.bodyMedium}>
              Pass the phone. One player acts out a prompt while the rest guess. The phone flips to the next person after each reveal.
            </Text>

            {!hasPrompts && (
              <View style={styles.emptyState}>
                <Text style={TYPOGRAPHY.bodyMedium}>No prompts loaded yet.</Text>
                <Text style={TYPOGRAPHY.bodySmall}>
                  Paste ACT_IT_OUT_PROMPTS into src/data/decks/act-it-out.ts to start playing.
                </Text>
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
              onPress={handleBack}
            >
              <Text style={TYPOGRAPHY.button}>Back</Text>
            </TouchableOpacity>
          </View>
        )}

        {phase === 'handoff' && (
          <View style={[styles.card, styles.handoffCard]}>
            <Text style={TYPOGRAPHY.label}>
              {currentIndex + 1} of {slideCount}
            </Text>
            <Text style={TYPOGRAPHY.headingMedium}>Pass the phone</Text>
            <Text style={TYPOGRAPHY.bodyMedium}>
              Don't peek. Tap reveal when the next player has the phone.
            </Text>
            {currentPrompt?.nsfw && <Text style={styles.nsfwBadge}>NSFW</Text>}
            <Text style={styles.countdown}>{handoffCount}</Text>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.primaryButton}
              onPress={() => {
                if (currentIndex + 1 >= slideCount) {
                  setPhase('summary');
                  impactAsync('Medium');
                  return;
                }
                beginSlide(currentIndex + 1);
              }}
            >
              <Text style={TYPOGRAPHY.button}>Tap to Reveal</Text>
            </TouchableOpacity>
          </View>
        )}

        {phase === 'active' && currentPrompt && (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={TYPOGRAPHY.label}>
                Slide {currentIndex + 1} of {slideCount}
              </Text>
              <Text style={TYPOGRAPHY.label}>{progress}% complete</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(100, timeLeftRatio * 100))}%` }]} />
            </View>
            <View style={styles.promptCard}>
              <Text style={TYPOGRAPHY.headingLarge}>{currentPrompt.label}</Text>
              {currentPrompt.nsfw && <Text style={styles.nsfwBadge}>NSFW</Text>}
            </View>
            <View style={styles.timerRow}>
              <Text style={styles.timerText}>{timeLeft}s</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                accessibilityRole="button"
                style={[styles.actionButton, styles.skipButton]}
                onPress={handleSkip}
              >
                <Text style={TYPOGRAPHY.button}>Skip</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                style={[styles.actionButton, styles.guessedButton]}
                onPress={handleGuessed}
              >
                <Text style={TYPOGRAPHY.button}>Guessed / Next</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {phase === 'summary' && (
          <View style={[styles.card, styles.summaryCard]}>
            <Text style={TYPOGRAPHY.headingMedium}>Round Complete</Text>
            <View style={styles.statRow}>
              <Text style={TYPOGRAPHY.bodyMedium}>Slides completed</Text>
              <Text style={TYPOGRAPHY.headingLarge}>{Math.min(slideCount, currentIndex + 1)}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={TYPOGRAPHY.bodyMedium}>Skips used</Text>
              <Text style={TYPOGRAPHY.headingLarge}>{skips}</Text>
            </View>
            <Text style={TYPOGRAPHY.bodySmall}>
              {currentPrompt ? 'The next prompt was skipped past.' : 'Nice work.'}
            </Text>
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
              onPress={handleBack}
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
  handoffCard: { alignItems: 'center' },
  summaryCard: { alignItems: 'center' },
  emptyState: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: BORDER_RADIUS.md,
  },
  nsfwBadge: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    backgroundColor: COLORS.red,
    borderRadius: BORDER_RADIUS.pill,
    ...TYPOGRAPHY.badge,
  },
  countdown: { fontSize: 56, fontWeight: '800', color: COLORS.textPrimary, marginVertical: SPACING.lg },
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
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.md },
  progressTrack: {
    height: 8,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceElevated,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  progressFill: { height: '100%', backgroundColor: COLORS.coral },
  promptCard: {
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.background,
  },
  timerRow: { alignItems: 'center', marginVertical: SPACING.md },
  timerText: { fontSize: 28, fontWeight: '700', color: COLORS.textPrimary },
  actions: { flexDirection: 'row', gap: SPACING.md },
  actionButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    ...SHADOW.medium,
  },
  skipButton: { backgroundColor: COLORS.surfaceElevated, borderWidth: StyleSheet.hairlineWidth, borderColor: COLORS.border },
  guessedButton: { backgroundColor: COLORS.tealDark },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: SPACING.md },
});