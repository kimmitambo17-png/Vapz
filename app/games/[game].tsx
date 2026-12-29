import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Charades } from '@/games/charades';
import { TruthOrDare } from '@/games/truth-or-dare';
import { DrinkOrDare } from '@/games/drink-or-dare';
import { Impostor } from '@/games/impostor';
import { MostLikelyTo } from '@/games/most-likely-to';

const GAMES: Record<string, React.ComponentType<any>> = {
  'charades': Charades,
  'truth-or-dare': TruthOrDare,
  'drink-or-dare': DrinkOrDare,
  'impostor': Impostor,
  'most-likely-to': MostLikelyTo,
};

export default function GameRoute() {
  const { game } = useLocalSearchParams<{ game: string }>();
  const Comp = GAMES[game ?? ''];
  if (!Comp) return <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text>Unknown game: {game ?? ''}</Text></SafeAreaView>;
  return <Comp />;
}
