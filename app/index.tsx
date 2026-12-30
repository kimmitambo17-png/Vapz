import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  BookOpenText,
  Clapperboard,
  Dices,
  Drama,
  GlassWater,
  ScanSearch,
  Trophy,
  UsersRound,
  Wifi,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GameCard } from '@/components/cards/GameCard';
import { StatusPill } from '@/components/layout/StatusPill';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { TYPOGRAPHY } from '@/constants/theme';
import { GameId } from '@/constants/types';
import { impactAsync } from '@/utils/haptics';

const GAMES: {
  id: GameId;
  title: string;
  subtitle: string;
  icon: typeof Drama;
  gradient: readonly string[];
  badge?: string;
}[] = [
  { id: 'charades', title: 'Charades', subtitle: 'Act it out, beat the clock', icon: Drama, gradient: ['#BF4736', '#963642'], badge: 'Kenya @ 50' },
  { id: 'truth-or-dare', title: 'Truth or Dare', subtitle: 'Let the bottle choose', icon: Dices, gradient: ['#28756F', '#315C75'] },
  { id: 'drink-or-dare', title: 'Drink or Dare', subtitle: 'Dare it or use a life', icon: GlassWater, gradient: ['#C36E24', '#A94334'] },
  { id: 'impostor', title: 'Impostor', subtitle: 'Find the impostors', icon: ScanSearch, gradient: ['#5B4B76', '#473B61'] },
  { id: 'most-likely-to', title: 'Most Likely To', subtitle: 'Vote, then reveal', icon: Trophy, gradient: ['#A54657', '#74445F'] },
  { id: 'act-it-out', title: 'Act It Out', subtitle: 'Pass the phone, act it out', icon: Drama, gradient: ['#BF4736', '#963642'] },
];

export default function Home() {
  const router = useRouter();

  const open = (path: '/create' | '/join' | '/decks' | '/roster') => {
    impactAsync('Medium');
    router.push(path);
  };

  return (
    <View style={styles.page}>
      <LinearGradient colors={COLORS.gradientAmbient} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.phoneFrame}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <LinearGradient colors={COLORS.gradientSunrise} style={styles.hero}>
              <StatusPill status="offline" onSettingsPress={() => router.push('/settings')} />
              <View style={styles.brand}>
                <Text style={styles.logo}>VAPZ</Text>
                <Text style={styles.tagline}>High Vibes. Zero Data.</Text>
              </View>
            </LinearGradient>

            <Text style={styles.sectionTitle}>Play together</Text>
            <View style={styles.primaryActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => open('/create')}
                style={({ pressed }) => [styles.actionCard, styles.hostButton, pressed && styles.pressed]}
              >
                <View style={styles.actionIcon}>
                  <Wifi size={23} color={COLORS.textOnDark} strokeWidth={2} />
                </View>
                <View style={styles.actionCopy}>
                  <Text style={styles.actionTitle}>Create Room (Host)</Text>
                  <Text style={styles.actionSubtitle}>Host via Hotspot • No Data</Text>
                </View>
                <Clapperboard size={19} color="rgba(255,255,255,0.82)" strokeWidth={1.8} />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => open('/join')}
                style={({ pressed }) => [styles.actionCard, styles.joinButton, pressed && styles.pressed]}
              >
                <View style={styles.actionIcon}>
                  <ScanSearch size={23} color={COLORS.textOnDark} strokeWidth={2} />
                </View>
                <View style={styles.actionCopy}>
                  <Text style={styles.actionTitle}>Join Room (Player)</Text>
                  <Text style={styles.actionSubtitle}>Scan QR or enter 4-digit code</Text>
                </View>
              </Pressable>
            </View>

            <View style={styles.gamesHeading}>
              <Text style={styles.sectionTitle}>Choose a game</Text>
              <Text style={styles.gameCount}>6 ways to play</Text>
            </View>
            <View style={styles.gamesGrid}>
              {GAMES.map((game) => (
                <GameCard
                  key={game.id}
                  title={game.title}
                  subtitle={game.subtitle}
                  icon={game.icon}
                  gradient={game.gradient}
                  badge={game.badge}
                  onPress={() => router.push(game.id === 'act-it-out' ? '/act-it-out' : `/games/${game.id}`)}
                />
              ))}
            </View>

            <View style={styles.utilityRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => open('/decks')}
                style={({ pressed }) => [styles.utilityCard, pressed && styles.pressed]}
              >
                <BookOpenText size={21} color={COLORS.coral} strokeWidth={1.9} />
                <Text style={styles.utilityText}>Custom Cards & Decks</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => open('/roster')}
                style={({ pressed }) => [styles.utilityCard, pressed && styles.pressed]}
              >
                <UsersRound size={21} color={COLORS.teal} strokeWidth={1.9} />
                <Text style={styles.utilityText}>Saved Players</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.background },
  safeArea: { flex: 1, backgroundColor: 'transparent' },
  phoneFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    ...SHADOW.strong,
  },
  scroll: { padding: SPACING.lg, paddingBottom: SPACING.xl },
  hero: {
    minHeight: 176,
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.xl,
  },
  brand: { marginTop: SPACING.lg },
  logo: { color: COLORS.textOnDark, fontSize: 40, fontWeight: '700', letterSpacing: 1.5 },
  tagline: { color: 'rgba(255,255,255,0.94)', fontSize: 14, fontWeight: '500', marginTop: 4 },
  sectionTitle: { ...TYPOGRAPHY.headingMedium, color: COLORS.textPrimary },
  primaryActions: { gap: SPACING.sm, marginTop: SPACING.md, marginBottom: SPACING.xl },
  actionCard: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    ...SHADOW.medium,
  },
  hostButton: { backgroundColor: COLORS.coralDark },
  joinButton: { backgroundColor: COLORS.tealDark },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  actionCopy: { flex: 1, gap: 4 },
  actionTitle: { color: COLORS.textOnDark, fontSize: 15, fontWeight: '600' },
  actionSubtitle: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '500' },
  pressed: { transform: [{ scale: 0.975 }] },
  gamesHeading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: SPACING.md },
  gameCount: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '500' },
  gamesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  utilityRow: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.sm },
  utilityCard: {
    flex: 1,
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
    ...SHADOW.light,
  },
  utilityText: { flex: 1, color: COLORS.textPrimary, fontSize: 13, fontWeight: '600', lineHeight: 17 },
});
