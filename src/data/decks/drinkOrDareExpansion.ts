import { Card } from '@/constants/types';

const card = (id: string, text: string, category: string, intensity: Card['intensity']): Card => ({
  id,
  text,
  category,
  deck: 'drink-or-dare',
  intensity,
  custom: false,
});

export const drinkOrDareExpansion: Card[] = [
  card('dodx-001', 'Balance a book on your head for one full turn', 'Dares', 'Chill'),
  card('dodx-002', 'Do your best runway walk across the room and back', 'Dares', 'Wild'),
  card('dodx-003', 'Name five animals while acting like each one', 'Dares', 'Chill'),
  card('dodx-004', 'Tell a two-sentence story using three words chosen by the group', 'Dares', 'Wild'),
  card('dodx-005', 'Hold a dance pose until someone else copies it', 'Dares', 'Chill'),
  card('dodx-006', 'Mime making breakfast for a very impatient customer', 'Dares', 'Wild'),
  card('dodx-007', 'Say the alphabet backward as far as you can manage', 'Dares', 'Spicy'),
  card('dodx-008', 'Give a dramatic review of the nearest chair', 'Dares', 'Chill'),
  card('dodx-009', 'Make a new group cheer in under fifteen seconds', 'Group Forfeits', 'Wild'),
  card('dodx-010', 'The table picks a sound; everyone makes it together on three', 'Group Forfeits', 'Chill'),
  card('dodx-011', 'Choose a teammate for a synchronized five-second dance', 'Group Forfeits', 'Wild'),
  card('dodx-012', 'Everyone points to the person most likely to tell a long story', 'Group Forfeits', 'Chill'),
  card('dodx-013', 'The group gives you a harmless nickname for one round', 'Group Forfeits', 'Spicy'),
  card('dodx-014', 'Trade seats with the person who has the brightest shoes', 'Group Forfeits', 'Chill'),
  card('dodx-015', 'Everyone freeze in place until the next player says go', 'Group Forfeits', 'Wild'),
  card('dodx-016', 'Pick a partner and perform a synchronized bow', 'Group Forfeits', 'Chill'),
  card('dodx-017', 'Name three breakfast foods before the group counts to five', 'Quick-Fire', 'Wild'),
  card('dodx-018', 'Answer the next question using only one-word replies', 'Quick-Fire', 'Chill'),
  card('dodx-019', 'List four things that can roll without repeating a letter', 'Quick-Fire', 'Spicy'),
  card('dodx-020', 'Do three different victory poses in five seconds', 'Quick-Fire', 'Wild'),
  card('dodx-021', 'Say a color, an animal, and a city without pausing', 'Quick-Fire', 'Chill'),
  card('dodx-022', 'Name five things found in a kitchen before the timer ends', 'Quick-Fire', 'Spicy'),
  card('dodx-023', 'Switch between a whisper and a shout for three words', 'Quick-Fire', 'Wild'),
  card('dodx-024', 'Point to something round, soft, and noisy in that order', 'Quick-Fire', 'Chill'),
];
