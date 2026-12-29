import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useGameStore } from '@/hooks/useGameStore';
import { clearPlayedCardHistory, getSetting, setSetting } from '@/db/storage';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { impactAsync } from '@/utils/haptics';

export default function Settings() {
  const router = useRouter();
  const { settings, setSettings } = useGameStore();

  const [customCards, setCustomCards] = useState(settings.includeCustomCards);
  const [theme, setTheme] = useState(settings.cardBackTheme);
  const [cooldownDays, setCooldownDays] = useState(settings.playedHistoryCooldownDays);
  const [historyMessage, setHistoryMessage] = useState('');

  const themes = ['vapor', 'ocean', 'sunrise', 'berry', 'forest'];

  const toggleCustomCards = () => {
    impactAsync('Light');
    const next = !customCards;
    setCustomCards(next);
    setSettings({ includeCustomCards: next });
  };

  const pickTheme = (name: string) => {
    impactAsync('Light');
    setTheme(name);
    setSettings({ cardBackTheme: name });
  };

  const pickCooldown = (days: number) => {
    setCooldownDays(days);
    setSettings({ playedHistoryCooldownDays: days });
  };

  useEffect(() => {
    const load = async () => {
      const [stored, storedCooldown] = await Promise.all([
        getSetting<boolean>('includeCustomCards', settings.includeCustomCards),
        getSetting<number>('playedHistoryCooldownDays', settings.playedHistoryCooldownDays),
      ]);
      setCustomCards(stored);
      setCooldownDays(storedCooldown);
      setSettings({ includeCustomCards: stored, playedHistoryCooldownDays: storedCooldown });
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const savePersistence = async () => {
    await setSetting('cardBackTheme', theme);
    await setSetting('includeCustomCards', customCards);
    await setSetting('playedHistoryCooldownDays', cooldownDays);
  };

  const resetPlayedHistory = async () => {
    try {
      await clearPlayedCardHistory();
      useGameStore.getState().resetShuffleQueues();
      setHistoryMessage('Played-card history reset.');
    } catch (error) {
      console.error('Vapz: failed to reset played-card history', error);
      setHistoryMessage('Played-card history could not be reset.');
    }
  };

  return (
    <SafeAreaView style={baseStyles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.form}>
          <Text style={TYPOGRAPHY.headingMedium}>Game Settings</Text>
          <Text style={TYPOGRAPHY.bodyMedium}>
            Toggle custom cards and pick your card back theme below.
          </Text>

          <View style={styles.toggleRow}>
            <View style={styles.toggleLabelCol}>
              <Text style={TYPOGRAPHY.label}>Include Custom Cards</Text>
              <Text style={TYPOGRAPHY.bodySmall}>
                Mix player-created cards into built-in decks.
              </Text>
            </View>
            <TouchableOpacity style={[styles.toggle, customCards && styles.toggleOn]} onPress={toggleCustomCards} activeOpacity={0.85}>
              <Text style={[TYPOGRAPHY.badge, { color: customCards ? COLORS.textOnDark : COLORS.textSecondary }]}>
                {customCards ? 'ON' : 'OFF'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cooldownBlock}>
            <Text style={TYPOGRAPHY.label}>Avoid recent cards</Text>
            <Text style={TYPOGRAPHY.bodySmall}>Prefer cards not played during this many days</Text>
            <View style={styles.cooldownRow}>
              {[0, 7, 14, 30].map((days) => (
                <TouchableOpacity
                  key={days}
                  style={[styles.cooldownButton, cooldownDays === days && styles.themeActive]}
                  onPress={() => pickCooldown(days)}
                >
                  <Text style={[styles.themeText, cooldownDays === days && { color: COLORS.textOnDark }]}>
                    {days === 0 ? 'Off' : `${days} days`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Text style={[TYPOGRAPHY.label, styles.sectionLabel]}>
            Card Back Theme
          </Text>
          <View style={styles.themeGrid}>
            {themes.map((name) => (
              <TouchableOpacity
                key={name}
                style={[styles.themeBtn, theme === name && styles.themeActive]}
                onPress={() => pickTheme(name)}
                activeOpacity={0.8}
              >
                <Text style={[styles.themeText, theme === name && { color: COLORS.textOnDark }]}>
                  {name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={savePersistence} activeOpacity={0.85}>
            <Text style={TYPOGRAPHY.button}>Save Settings</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.historySection}>
          <TouchableOpacity style={styles.resetHistoryButton} onPress={resetPlayedHistory} activeOpacity={0.85}>
            <Text style={[TYPOGRAPHY.button, { color: COLORS.red }]}>Reset Played History</Text>
          </TouchableOpacity>
          {historyMessage ? <Text style={TYPOGRAPHY.bodySmall}>{historyMessage}</Text> : null}
        </View>

        <View style={styles.navRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.85}>
            <Text style={[TYPOGRAPHY.button, { color: COLORS.textSecondary }]}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: SPACING.lg, paddingBottom: 120 },
  form: { gap: SPACING.md },
  toggleRow: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOW.light,
    marginBottom: SPACING.md,
  },
  toggleLabelCol: { flex: 1 },
  toggle: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  toggleOn: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  cooldownBlock: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, gap: SPACING.sm },
  cooldownRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  cooldownButton: { backgroundColor: COLORS.surfaceElevated, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderWidth: 1, borderColor: COLORS.border },
  sectionLabel: { marginTop: SPACING.sm, marginBottom: SPACING.sm },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  themeBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
  },
  themeActive: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  themeText: { fontWeight: '700', color: COLORS.textSecondary, fontSize: 13 },
  saveBtn: {
    backgroundColor: COLORS.coral,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.lg,
    ...SHADOW.medium,
  },
  navRow: { marginTop: SPACING.xl },
  historySection: { marginTop: SPACING.md, gap: SPACING.sm },
  resetHistoryButton: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.md, paddingVertical: SPACING.md, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  backBtn: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.light,
  },
});
