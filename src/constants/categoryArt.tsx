import Svg, { Circle, Ellipse, Line, Path, Polyline, Rect } from 'react-native-svg';

// All artwork components share the same signature so Metro bundles them like any
// other JS module (no assetExts config required), and they render crisply at any size.
type ArtProps = { size?: number; color?: string };

const DEFAULT_COLOR = '#57466E';

export const ArtMatatu = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="4" y="12" width="40" height="20" rx="4" />
    <Circle cx="12" cy="34" r="4" fill={color} />
    <Circle cx="36" cy="34" r="4" fill={color} />
    <Line x1="10" y1="16" x2="10" y2="24" />
    <Line x1="22" y1="16" x2="22" y2="24" />
    <Line x1="34" y1="16" x2="34" y2="24" />
    <Path d="M6 28 L44 28" />
  </Svg>
);

export const ArtTvMusic = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="6" y="10" width="32" height="22" rx="3" />
    <Rect x="18" y="36" width="12" height="2" />
    <Circle cx="14" cy="16" r="2" fill={color} />
    <Circle cx="20" cy="16" r="2" fill={color} />
    <Circle cx="26" cy="16" r="2" fill={color} />
    <Circle cx="32" cy="16" r="2" fill={color} />
  </Svg>
);

export const ArtFoodKibanda = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M10 22 Q14 14 22 22 T34 22" />
    <Ellipse cx="22" cy="28" rx="12" ry="6" />
    <Line x1="14" y1="28" x2="30" y2="28" />
    <Rect x="20" y="34" width="8" height="6" rx="2" />
  </Svg>
);

export const ArtSportsIcons = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="24" cy="24" r="14" />
    <Polyline points="12,18 24,24 36,18" />
    <Path d="M24 10 L24 38" />
  </Svg>
);

export const ArtCampusHostel = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="10" y="14" width="28" height="20" rx="3" />
    <Line x1="16" y1="18" x2="24" y2="26" />
    <Line x1="24" y1="18" x2="32" y2="26" />
    <Rect x="20" y="36" width="8" height="4" />
  </Svg>
);

export const ArtShengMtaa = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="8" y="22" width="14" height="14" rx="2" />
    <Rect x="26" y="14" width="14" height="14" rx="2" />
    <Rect x="17" y="30" width="14" height="10" rx="2" />
  </Svg>
);

export const ArtMovies = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="6" y="10" width="14" height="28" rx="2" />
    <Rect x="28" y="6" width="14" height="8" rx="1" />
    <Rect x="28" y="18" width="14" height="6" rx="1" />
    <Rect x="28" y="30" width="14" height="8" rx="1" />
  </Svg>
);

export const ArtTvStreaming = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="6" y="12" width="36" height="24" rx="3" />
    <Polyline points="16,24 22,30 28,24" />
    <Rect x="16" y="40" width="16" height="2" />
  </Svg>
);

export const ArtMusicArtists = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M14 38 Q24 10 34 38" />
    <Circle cx="24" cy="16" r="5" fill={color} />
    <Line x1="24" y1="22" x2="24" y2="34" />
  </Svg>
);

export const ArtViralMoments = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="10" y="10" width="28" height="34" rx="4" />
    <Line x1="24" y1="16" x2="24" y2="22" />
    <Circle cx="24" cy="14" r="2" fill={color} />
    <Line x1="24" y1="28" x2="24" y2="34" />
    <Circle cx="20" cy="30" r="2" fill={color} />
    <Circle cx="28" cy="30" r="2" fill={color} />
  </Svg>
);

export const ArtActionsActs = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="24" cy="14" r="6" />
    <Line x1="24" y1="20" x2="24" y2="32" />
    <Line x1="24" y1="28" x2="14" y2="36" />
    <Line x1="24" y1="28" x2="34" y2="36" />
    <Line x1="24" y1="32" x2="18" y2="42" />
    <Line x1="24" y1="32" x2="30" y2="42" />
  </Svg>
);

export const ArtSciFiGaming = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="10" y="14" width="28" height="20" rx="4" />
    <Circle cx="16" cy="24" r="4" fill={color} />
    <Circle cx="32" cy="24" r="4" fill={color} />
    <Line x1="22" y1="32" x2="26" y2="32" />
    <Polyline points="14,14 34,14 34,34 14,34" />
  </Svg>
);

export const ArtThrowbacks = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="10" y="14" width="28" height="20" rx="3" />
    <Circle cx="16" cy="20" r="3" fill={color} />
    <Circle cx="32" cy="20" r="3" fill={color} />
    <Rect x="20" y="30" width="8" height="6" rx="2" />
    <Line x1="14" y1="10" x2="34" y2="10" />
  </Svg>
);

export const ArtFoodEveryday = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="20" cy="20" r="8" />
    <Line x1="24" y1="16" x2="30" y2="22" />
    <Path d="M10 38 Q14 30 22 38 T34 38" />
    <Line x1="22" y1="38" x2="22" y2="42" />
  </Svg>
);

export const ArtMoviesTv = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="8" y="10" width="32" height="28" rx="3" />
    <Circle cx="16" cy="16" r="3" fill={color} />
    <Circle cx="32" cy="16" r="3" fill={color} />
    <Rect x="20" y="40" width="8" height="2" />
  </Svg>
);

export const ArtMusicLiveShows = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="10" y="12" width="28" height="24" rx="3" />
    <Line x1="14" y1="12" x2="14" y2="36" />
    <Line x1="24" y1="12" x2="24" y2="36" />
    <Line x1="34" y1="12" x2="34" y2="36" />
    <Line x1="12" y1="36" x2="36" y2="36" />
  </Svg>
);

export const ArtInternetMoments = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="24" cy="24" r="14" />
    <Circle cx="24" cy="24" r="8" stroke={color} strokeWidth="3.5" fill="none" />
    <Path d="M24 14 L24 34" />
    <Path d="M14 24 L34 24" />
  </Svg>
);

export const ArtEverydayActions = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="20" cy="16" r="5" />
    <Line x1="20" y1="21" x2="20" y2="33" />
    <Line x1="20" y1="25" x2="12" y2="33" />
    <Line x1="20" y1="25" x2="28" y2="33" />
    <Line x1="20" y1="33" x2="14" y2="42" />
    <Line x1="20" y1="33" x2="26" y2="42" />
  </Svg>
);

export const ArtSportsGames = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="24" cy="24" r="12" />
    <Line x1="24" y1="12" x2="24" y2="36" />
    <Line x1="12" y1="24" x2="36" y2="24" />
    <Circle cx="16" cy="16" r="3" fill={color} />
    <Circle cx="32" cy="32" r="3" fill={color} />
  </Svg>
);

export const ArtFoodObjects = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M14 28 L22 14 L30 28 Z" />
    <Line x1="22" y1="28" x2="22" y2="38" />
    <Rect x="16" y="38" width="12" height="4" rx="2" />
  </Svg>
);

export const ArtDefault = ({ size = 48, color = DEFAULT_COLOR }: ArtProps) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="24" cy="24" r="18" />
    <Line x1="24" y1="10" x2="24" y2="16" />
    <Line x1="16" y1="30" x2="32" y2="30" />
    <Line x1="20" y1="26" x2="28" y2="26" />
  </Svg>
);

type ArtEntry = { component: React.ComponentType<ArtProps>; color: string; label: string };

export const CATEGORY_ART: Record<string, ArtEntry> = {
  'Matatu & Commute Culture': { component: ArtMatatu, color: '#C85F2D', label: 'Matatu & Commute Culture' },
  'TV, Music & Pop': { component: ArtTvMusic, color: '#A5465D', label: 'TV, Music & Pop' },
  'Food & Kibanda': { component: ArtFoodKibanda, color: '#AE7918', label: 'Food & Kibanda' },
  'Sports & Icons': { component: ArtSportsIcons, color: '#28756F', label: 'Sports & Icons' },
  'Campus & Hostel Life': { component: ArtCampusHostel, color: '#788454', label: 'Campus & Hostel Life' },
  'Sheng & Mtaa': { component: ArtShengMtaa, color: '#57466E', label: 'Sheng & Mtaa' },
  Movies: { component: ArtMovies, color: '#B83F38', label: 'Movies' },
  'TV & Streaming': { component: ArtTvStreaming, color: '#C84332', label: 'TV & Streaming' },
  'Music & Artists': { component: ArtMusicArtists, color: '#9A713B', label: 'Music & Artists' },
  'Viral Moments': { component: ArtViralMoments, color: '#A5465D', label: 'Viral Moments' },
  'Actions & Acts': { component: ArtActionsActs, color: '#47765C', label: 'Actions & Acts' },
  'Sci-Fi & Gaming': { component: ArtSciFiGaming, color: '#57466E', label: 'Sci-Fi & Gaming' },
  Throwbacks: { component: ArtThrowbacks, color: '#AE7918', label: 'Throwbacks' },
  'Food & Everyday Objects': { component: ArtFoodEveryday, color: '#D39B25', label: 'Food & Everyday Objects' },
  'Movies & TV': { component: ArtMoviesTv, color: '#B83F38', label: 'Movies & TV' },
  'Music & Live Shows': { component: ArtMusicLiveShows, color: '#9A713B', label: 'Music & Live Shows' },
  'Internet Moments': { component: ArtInternetMoments, color: '#C85F2D', label: 'Internet Moments' },
  'Everyday Actions': { component: ArtEverydayActions, color: '#47765C', label: 'Everyday Actions' },
  'Sports & Games': { component: ArtSportsGames, color: '#28756F', label: 'Sports & Games' },
  'Food & Objects': { component: ArtFoodObjects, color: '#D39B25', label: 'Food & Objects' },
  'Dares': { component: ArtActionsActs, color: '#C84332', label: 'Dares' },
  Truths: { component: ArtMusicArtists, color: '#28756F', label: 'Truths' },
  'Friend Group': { component: ArtShengMtaa, color: '#57466E', label: 'Friend Group' },
  'Friend Group Truths': { component: ArtShengMtaa, color: '#788454', label: 'Friend Group Truths' },
  'Friend Group Dares': { component: ArtShengMtaa, color: '#C84332', label: 'Friend Group Dares' },
  'Group Forfeits': { component: ArtActionsActs, color: '#AE7918', label: 'Group Forfeits' },
  Drink: { component: ArtFoodObjects, color: '#A5465D', label: 'Drink' },
  'Drink Options': { component: ArtFoodObjects, color: '#A5465D', label: 'Drink Options' },
  DEFAULT: { component: ArtDefault, color: DEFAULT_COLOR, label: 'Category' },
} as const;

export function getCategoryArt(category: string | null | undefined): ArtEntry {
  if (!category) return CATEGORY_ART['DEFAULT'];
  const entry = CATEGORY_ART[category];
  if (entry) return entry;
  // looser match: handle category variants with trailing words
  const key = Object.keys(CATEGORY_ART).find((k) => category.toLowerCase().includes(k.toLowerCase()));
  return key ? CATEGORY_ART[key] : CATEGORY_ART['DEFAULT'];
}

export function CategoryArt({ category, size = 56 }: { category: string | null | undefined; size?: number }) {
  const entry = getCategoryArt(category);
  const Component = entry.component;
  return <Component size={size} color={entry.color} />;
}
