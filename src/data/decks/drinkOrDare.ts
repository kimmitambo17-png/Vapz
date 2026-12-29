import { Card, DeckCategory } from '@/constants/types';

export const drinkOrDareDeck: DeckCategory = {
  id: 'drink-or-dare',
  name: 'Drink or Dare',
  region: 'Global',
  games: ['drink-or-dare'],
  description: 'Dares with a two-lives bail-out mechanic.',
  icon: '🥤',
};

export const drinkOrDareCards: Card[] = [
  { id: 'dod-001', text: 'Do 15 push-ups', category: 'Dares', deck: 'drink-or-dare', intensity: 'Wild', custom: false },
  { id: 'dod-002', text: 'Speak in a fake accent for one full round', category: 'Dares', deck: 'drink-or-dare', intensity: 'Chill', custom: false },
  { id: 'dod-003', text: 'Do your best robot dance for 20 seconds', category: 'Dares', deck: 'drink-or-dare', intensity: 'Wild', custom: false },
  { id: 'dod-004', text: 'Posture straight and hold for 30 seconds', category: 'Dares', deck: 'drink-or-dare', intensity: 'Chill', custom: false },
  { id: 'dod-005', text: 'Name every city in Africa in 60 seconds', category: 'Dares', deck: 'drink-or-dare', intensity: 'Spicy', custom: false },
  { id: 'dod-006', text: 'Whisper a compliment to the person on your left', category: 'Dares', deck: 'drink-or-dare', intensity: 'Chill', custom: false },
  { id: 'dod-007', text: 'Do a slow-motion version of your next task', category: 'Dares', deck: 'drink-or-dare', intensity: 'Chill', custom: false },
  { id: 'dod-008', text: 'Take a 10-second selfie with sunglasses', category: 'Dares', deck: 'drink-or-dare', intensity: 'Chill', custom: false },
  { id: 'dod-009', text: 'Do a 30-second silent stand-up joke', category: 'Dares', deck: 'drink-or-dare', intensity: 'Spicy', custom: false },
  { id: 'dod-010', text: 'Walk like a penguin to the door and back', category: 'Dares', deck: 'drink-or-dare', intensity: 'Wild', custom: false },
  { id: 'dod-011', text: 'Do the cha-cha for 15 seconds', category: 'Dares', deck: 'drink-or-dare', intensity: 'Chill', custom: false },
  { id: 'dod-012', text: 'Read the previous card aloud in a news anchor voice', category: 'Dares', deck: 'drink-or-dare', intensity: 'Chill', custom: false },

  { id: 'dod-013', text: 'Bail out — drink one sip of your drink (if allowed)', category: 'Drink Options', deck: 'drink-or-dare', intensity: 'Chill', custom: false },
  { id: 'dod-014', text: 'Bail out — take a sip and lose a life', category: 'Drink Options', deck: 'drink-or-dare', intensity: 'Wild', custom: false },
  { id: 'dod-015', text: 'Bail out — no sip, but the group cheers you out', category: 'Drink Options', deck: 'drink-or-dare', intensity: 'Chill', custom: false },
];

export const droppedDareDeck2: Card[] = [
  { id: 'dd2-001', text: 'Drop-a-Dare: make a 10-second wish for the room', category: 'Friend Group', deck: 'drink-or-dare', intensity: 'Wild', custom: false },
  { id: 'dd2-002', text: 'Drop-a-Dare: hold a pose for 30 seconds', category: 'Friend Group', deck: 'drink-or-dare', intensity: 'Chill', custom: false },
];
