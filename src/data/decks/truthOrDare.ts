import { Card, DeckCategory } from '@/constants/types';

export const truthOrDareDeck: DeckCategory = {
  id: 'truth-or-dare',
  name: 'Truth or Dare',
  region: 'Global',
  games: ['truth-or-dare'],
  description: 'Truth, dares, and drop-a-dare friends.',
  icon: '🎲',
};

export const truthOrDareCards: Card[] = [
  { id: 'tod-001', text: 'What is your most embarrassing childhood memory?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-002', text: 'What is a secret talent you have?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-003', text: 'What is the worst haircut you have ever had?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Wild', custom: false },
  { id: 'tod-004', text: 'What do you do when no one is watching?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Wild', custom: false },
  { id: 'tod-005', text: 'What is your most embarrassing crush?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Spicy', custom: false },
  { id: 'tod-006', text: 'What is a lie you once told that got you in trouble?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Spicy', custom: false },
  { id: 'tod-007', text: 'What is the most unrealistic thing you have done?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Wild', custom: false },
  { id: 'tod-008', text: 'What is your current biggest fear?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-009', text: 'What is your most pointless skill?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-010', text: 'What is the last thing you googled?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Spicy', custom: false },
  { id: 'tod-011', text: 'What is one thing you would never do?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-012', text: 'What is a weird food combination you like?', category: 'Truths', deck: 'truth-or-dare', intensity: 'Chill', custom: false },

  { id: 'tod-013', text: 'Dance around the room for 10 seconds.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-014', text: 'Text your best friend that you love them.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Spicy', custom: false },
  { id: 'tod-015', text: 'Speak in a British accent for the next 30 seconds.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Wild', custom: false },
  { id: 'tod-016', text: 'Flamingo standing for 30 seconds.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Wild', custom: false },
  { id: 'tod-017', text: 'Do your best impression of someone in this room.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-018', text: 'Take a selfie with a random object you see.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-019', text: 'Do 10 jumping jacks while narrating a movie.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-020', text: 'Let the person next to you give you a makeover for 60 seconds.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Spicy', custom: false },
  { id: 'tod-021', text: 'Send a message that makes everyone giggle.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Wild', custom: false },
  { id: 'tod-022', text: 'Do a 20-second zombie walk.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-023', text: 'Name 5 things that are blue, then act surprised.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'tod-024', text: 'Answer the next 3 questions only in rhymes.', category: 'Dares', deck: 'truth-or-dare', intensity: 'Spicy', custom: false },
];

export const droppedDareDeck: Card[] = [
  { id: 'dd-001', text: 'Drop-a-Dare: asked by the table', category: 'Friend Group', deck: 'truth-or-dare', intensity: 'Wild', custom: false },
  { id: 'dd-002', text: 'Drop-a-Dare: shout your worst habit', category: 'Friend Group', deck: 'truth-or-dare', intensity: 'Spicy', custom: false },
  { id: 'dd-003', text: 'Drop-a-Dare: race someone to finish a sentence', category: 'Friend Group', deck: 'truth-or-dare', intensity: 'Chill', custom: false },
  { id: 'dd-004', text: 'Drop-a-Dare: do the wave at the top of your voice', category: 'Friend Group', deck: 'truth-or-dare', intensity: 'Wild', custom: false },
];
