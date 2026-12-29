import { Platform } from 'react-native';

type FeedbackStyle = 'Light' | 'Medium';

export function impactAsync(style: FeedbackStyle) {
  if (Platform.OS === 'web') return;

  try {
    const Haptics = require('expo-haptics') as typeof import('expo-haptics');
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle[style]).catch((error) => {
      console.error('Vapz: haptics failed', error);
    });
  } catch (error) {
    console.error('Vapz: haptics failed', error);
  }
}
