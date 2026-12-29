export const COLORS = {
  coral: '#C84332',
  coralDark: '#A93628',
  teal: '#28756F',
  tealDark: '#205E59',
  yellow: '#D39B25',
  yellowDark: '#AE7918',
  berry: '#A5465D',
  berryDark: '#853449',
  indigo: '#57466E',
  indigoDark: '#443653',
  lime: '#788454',
  orange: '#C85F2D',

  // Semantic
  green: '#47765C',
  greenDark: '#365D48',
  orangeSem: '#D99A36',
  red: '#B83F38',
  redDark: '#96302A',

  // Neutrals
  background: '#FBF4ED',
  surface: '#FFFCF8',
  surfaceElevated: '#F3EAE1',
  surfaceCard: '#FFFCF8',
  textPrimary: '#332A26',
  textSecondary: '#71675F',
  textOnDark: '#FFFFFF',
  border: '#E7D9CE',
  shadow: 'rgba(65, 43, 32, 0.12)',

  // Intensity tags
  chill: '#47765C',
  wild: '#AE7918',
  spicy: '#B83F38',

  // Gradients
  gradientAmbient: ['#F5D7C6', '#F3E6D1', '#F8D8C8'],
  gradientSunrise: ['#C84332', '#C85F2D'],
  gradientOcean: ['#28756F', '#315C75'],
  gradientBerry: ['#A5465D', '#74445F'],
  gradientForest: ['#426B56', '#788454'],
  gradientVapor: ['#9A713B', '#A5465D'],
} as const;

export const INTENSITY_COLORS: Record<string, string> = {
  Chill: COLORS.chill,
  Wild: COLORS.wild,
  Spicy: COLORS.spicy,
};

export const SPACING = { xs: 8, sm: 12, md: 16, lg: 24, xl: 32, xxl: 48 };
export const BORDER_RADIUS = { sm: 8, md: 14, lg: 20, xl: 28, pill: 999 };
export const SHADOW = {
  light: { shadowColor: '#49362C', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 2 },
  medium: { shadowColor: '#49362C', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 4 },
  strong: { shadowColor: '#49362C', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.14, shadowRadius: 16, elevation: 8 },
};

export const ANIMATION = {
  flipDuration: 600,
  bottleSpinDuration: 3000,
  cardSwipeDuration: 250,
  microInteraction: 150,
};

export const GRADIENTS: Record<string, string[]> = {
  sunrise: [...COLORS.gradientSunrise],
  ocean: [...COLORS.gradientOcean],
  berry: [...COLORS.gradientBerry],
  forest: [...COLORS.gradientForest],
  vapor: [...COLORS.gradientVapor],
};
