import { Card, DeckCategory } from '@/constants/types';

export const globalDeck: DeckCategory = {
  id: 'global',
  name: 'Global',
  region: 'Global',
  games: ['charades'],
  description: 'Universal actions, objects, places, and pop culture for any crowd.',
  icon: '🌍',
};

export const globalcards: Card[] = [
  { id: 'g-001', text: 'Brushing teeth', category: 'The Basics (Everyday Actions & Objects)', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-002', text: 'Opening a can', category: 'The Basics (Everyday Actions & Objects)', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-003', text: 'Chicken wings', category: 'The Basics (Everyday Actions & Objects)', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-004', text: 'Surfing a wave', category: 'The Basics (Everyday Actions & Objects)', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-005', text: 'Balancing on a beam', category: 'The Basics (Everyday Actions & Objects)', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-006', text: 'Spinning a balloon', category: 'The Basics (Everyday Actions & Objects)', deck: 'global', intensity: 'Chill', custom: false },

  { id: 'g-007', text: 'Eiffel Tower', category: 'Countries & Landmarks', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-008', text: 'Great Wall of China', category: 'Countries & Landmarks', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-009', text: 'Pyramids of Egypt', category: 'Countries & Landmarks', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-010', text: 'Sydney Opera House', category: 'Countries & Landmarks', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-011', text: 'Amazon Rainforest', category: 'Countries & Landmarks', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-012', text: 'Grand Canyon', category: 'Countries & Landmarks', deck: 'global', intensity: 'Chill', custom: false },

  { id: 'g-013', text: 'Inception', category: 'Movies', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-014', text: 'Titanic', category: 'Movies', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-015', text: 'The Matrix', category: 'Movies', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-016', text: 'Titanic sinking sound', category: 'Movies', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-017', text: 'Home Alone burglar trap', category: 'Movies', deck: 'global', intensity: 'Spicy', custom: false },
  { id: 'g-018', text: 'Crying in the rain (movie)', category: 'Movies', deck: 'global', intensity: 'Chill', custom: false },

  { id: 'g-019', text: 'Stranger Things', category: 'TV Shows & Anime', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-020', text: 'Naruto', category: 'TV Shows & Anime', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-021', text: 'Big Bang Theory laugh track', category: 'TV Shows & Anime', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-022', text: 'Sesame Street', category: 'TV Shows & Anime', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-023', text: 'Dragon Ball energy', category: 'TV Shows & Anime', deck: 'global', intensity: 'Wild', custom: false },

  { id: 'g-024', text: 'Google CEO', category: 'Celebrities & Public Figures', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-025', text: 'Basketball star', category: 'Celebrities & Public Figures', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-026', text: 'Award show host', category: 'Celebrities & Public Figures', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-027', text: 'Singer walking red carpet', category: 'Celebrities & Public Figures', deck: 'global', intensity: 'Spicy', custom: false },
  { id: 'g-028', text: 'Famous opera singer', category: 'Celebrities & Public Figures', deck: 'global', intensity: 'Chill', custom: false },

  { id: 'g-029', text: 'Pizza making', category: 'Foods & Drinks', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-030', text: 'Latte foam art', category: 'Foods & Drinks', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-031', text: 'Spicy curry bite', category: 'Foods & Drinks', deck: 'global', intensity: 'Spicy', custom: false },
  { id: 'g-032', text: 'Ice cream falling off cone', category: 'Foods & Drinks', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-033', text: 'Burger and fries', category: 'Foods & Drinks', deck: 'global', intensity: 'Chill', custom: false },

  { id: 'g-034', text: 'DJ mixing tracks', category: 'Music', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-035', text: 'Singing in the shower', category: 'Music', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-036', text: 'Guitar solo', category: 'Music', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-037', text: 'Losing your voice', category: 'Music', deck: 'global', intensity: 'Spicy', custom: false },

  { id: 'g-038', text: 'Octopus', category: 'Animals', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-039', text: 'T-Rex roar', category: 'Animals', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-040', text: 'Elephant trunk', category: 'Animals', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-041', text: 'Penguin waddle', category: 'Animals', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-042', text: 'Sloth eating', category: 'Animals', deck: 'global', intensity: 'Wild', custom: false },

  { id: 'g-043', text: 'Goal celebration', category: 'Sports & Games', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-044', text: 'Slam dunk', category: 'Sports & Games', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-045', text: 'Chess opening', category: 'Sports & Games', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-046', text: 'Blinking penalty in football', category: 'Sports & Games', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-047', text: 'Roller skating trick', category: 'Sports & Games', deck: 'global', intensity: 'Chill', custom: false },

  { id: 'g-048', text: 'Night shift nurse', category: 'Jobs & Roles', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-049', text: 'Airline pilot', category: 'Jobs & Roles', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-050', text: 'Firefighter', category: 'Jobs & Roles', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-051', text: 'Rock star backstage', category: 'Jobs & Roles', deck: 'global', intensity: 'Spicy', custom: false },
  { id: 'g-052', text: 'Librarian shushing', category: 'Jobs & Roles', deck: 'global', intensity: 'Wild', custom: false },

  { id: 'g-053', text: 'Chaos: flamingo dance', category: 'Hard / Chaos Mode', deck: 'global', intensity: 'Spicy', custom: false },
  { id: 'g-054', text: 'Chaos: eat without elbows', category: 'Hard / Chaos Mode', deck: 'global', intensity: 'Spicy', custom: false },
  { id: 'g-055', text: 'Chaos: 3-second sprint', category: 'Hard / Chaos Mode', deck: 'global', intensity: 'Spicy', custom: false },
  { id: 'g-056', text: 'Chaos: sing the alphabet', category: 'Hard / Chaos Mode', deck: 'global', intensity: 'Spicy', custom: false },

  { id: 'g-057', text: 'Spider-Man swinging', category: 'Superheroes & Fictional Characters', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-058', text: 'Batman brooding', category: 'Superheroes & Fictional Characters', deck: 'global', intensity: 'Chill', custom: false },
  { id: 'g-059', text: 'Harry Potter wand wave', category: 'Superheroes & Fictional Characters', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-060', text: 'Wolverine claws', category: 'Superheroes & Fictional Characters', deck: 'global', intensity: 'Wild', custom: false },
  { id: 'g-061', text: 'Wonder Woman lasso', category: 'Superheroes & Fictional Characters', deck: 'global', intensity: 'Chill', custom: false },
];
