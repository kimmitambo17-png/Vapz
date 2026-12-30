import { Card, DeckCategory } from '@/constants/types';

// ============================================================================
// Decks
// ============================================================================

export const animalsDeck: DeckCategory = {
  id: 'animals',
  name: 'Animals',
  region: 'Kenya',
  games: ['charades'],
  description: 'Swahili wildlife and domestic animal cards with English hints.',
  icon: '🦁',
};

export const celebritiesDeck: DeckCategory = {
  id: 'celebrities',
  name: 'Celebrities',
  region: 'Kenya',
  games: ['charades'],
  description: 'Recognizable Kenyan musicians, comedians, actors, media hosts, and sports stars.',
  icon: '🌟',
};

export const landmarksDeck: DeckCategory = {
  id: 'landmarks',
  name: 'Landmarks',
  region: 'Global',
  games: ['charades'],
  description: 'Iconic Kenyan and world landmarks for heads-up and act-it-out rounds.',
  icon: '🏛️',
};

export const foodDeck: DeckCategory = {
  id: 'food',
  name: 'Food',
  region: 'Kenya',
  games: ['charades'],
  description: 'Staple Kenyan dishes and street foods for heads-up and act-it-out rounds.',
  icon: '🍖',
};

export const internetMomentsDeck: DeckCategory = {
  id: 'internet-moments',
  name: 'Internet Moments',
  region: 'Kenya',
  games: ['charades'],
  description: 'Viral clips, challenges, and catchphrases that dominated Kenyan feeds in 2026.',
  icon: '📱',
};

export const nairobiDeck: DeckCategory = {
  id: 'nairobi',
  name: 'Nairobi',
  region: 'Kenya',
  games: ['charades'],
  description: 'Iconic streets, buildings, monuments, and landmarks across Nairobi.',
  icon: '🏙️',
};

export const shengDeck: DeckCategory = {
  id: 'sheng',
  name: 'Sheng',
  region: 'Kenya',
  games: ['charades'],
  description: 'Everyday Kenyan Sheng slang, street terms, and recent expressions.',
  icon: '🗣️',
};

export const jujaDeck: DeckCategory = {
  id: 'juja',
  name: 'Juja',
  region: 'Kenya',
  games: ['charades'],
  description: 'Campus gates, hostels, bases, and hangout spots around Juja.',
  icon: '🎓',
};

export const kenya50Decks: DeckCategory[] = [
  animalsDeck,
  celebritiesDeck,
  landmarksDeck,
  foodDeck,
  internetMomentsDeck,
  nairobiDeck,
  shengDeck,
  jujaDeck,
];

// ============================================================================
// Cards
// ============================================================================

export const animalsCards: Card[] = [
  { id: 'an-001', text: 'Simba', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Lion' },
  { id: 'an-002', text: 'Chui', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Leopard' },
  { id: 'an-003', text: 'Ndovu', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Elephant' },
  { id: 'an-004', text: 'Kifaru', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Rhino' },
  { id: 'an-005', text: 'Nyati', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Buffalo' },
  { id: 'an-006', text: 'Twiga', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Giraffe' },
  { id: 'an-007', text: 'Pundamilia', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Zebra' },
  { id: 'an-008', text: 'Duma', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Cheetah' },
  { id: 'an-009', text: 'Fisi', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Hyena' },
  { id: 'an-010', text: 'Kiboko', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Hippo' },
  { id: 'an-011', text: 'Mamba', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Crocodile' },
  { id: 'an-012', text: 'Ngiri', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Warthog' },
  { id: 'an-013', text: 'Kima', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Monkey' },
  { id: 'an-014', text: 'Mbuni', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Ostrich' },
  { id: 'an-015', text: 'Tai', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Eagle' },
  { id: 'an-016', text: 'Ngamia', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Camel' },
  { id: 'an-017', text: 'Ng’ombe', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Cow' },
  { id: 'an-018', text: 'Mbuzi', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Goat' },
  { id: 'an-019', text: 'Kondoo', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Sheep' },
  { id: 'an-020', text: 'Kuku', category: 'Animals', deck: 'animals', intensity: 'Chill', custom: false, hint: 'Chicken' },
];

export const celebritiesCards: Card[] = [
  { id: 'ce-001', text: 'Sauti Sol', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-002', text: 'Nyashinski', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-003', text: 'Khaligraph Jones', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-004', text: 'Nikita Kering', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-005', text: 'Bensoul', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-006', text: 'Fena Gitu', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-007', text: 'Wakadinali', category: 'Celebrities', deck: 'celebrities', intensity: 'Wild', custom: false },
  { id: 'ce-008', text: 'Otile Brown', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-009', text: 'Nadia Mukami', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-010', text: 'Octopizzo', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-011', text: 'Eric Omondi', category: 'Celebrities', deck: 'celebrities', intensity: 'Wild', custom: false },
  { id: 'ce-012', text: 'Churchill', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false, hint: 'Daniel Ndambuki' },
  { id: 'ce-013', text: 'Elsa Majimbo', category: 'Celebrities', deck: 'celebrities', intensity: 'Wild', custom: false },
  { id: 'ce-014', text: 'Mammito', category: 'Celebrities', deck: 'celebrities', intensity: 'Wild', custom: false },
  { id: 'ce-015', text: 'Flaqo Raz', category: 'Celebrities', deck: 'celebrities', intensity: 'Wild', custom: false },
  { id: 'ce-016', text: 'Njugush', category: 'Celebrities', deck: 'celebrities', intensity: 'Wild', custom: false },
  { id: 'ce-017', text: 'Abel Mutua', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-018', text: "Lupita Nyong'o", category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-019', text: 'Edi Gathegi', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-020', text: 'Kate Actress', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false, hint: 'Catherine Kamau' },
  { id: 'ce-021', text: 'Jeff Koinange', category: 'Celebrities', deck: 'celebrities', intensity: 'Wild', custom: false },
  { id: 'ce-022', text: 'Maina Kageni', category: 'Celebrities', deck: 'celebrities', intensity: 'Wild', custom: false },
  { id: 'ce-023', text: 'Mwalimu Rachel', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-024', text: 'Joey Muthengi', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-025', text: 'Eliud Kipchoge', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-026', text: 'Faith Kipyegon', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-027', text: 'David Rudisha', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-028', text: 'Victor Wanyama', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-029', text: 'Michael Olunga', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
  { id: 'ce-030', text: 'Ferdinand Omanyala', category: 'Celebrities', deck: 'celebrities', intensity: 'Chill', custom: false },
];

export const landmarksCards: Card[] = [
  { id: 'lm-001', text: 'KICC', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false, hint: 'Kenyatta International Convention Centre' },
  { id: 'lm-002', text: 'Mount Kenya', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-003', text: 'Fort Jesus', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-004', text: 'Great Rift Valley', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-005', text: 'Lamu Old Town', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-006', text: 'Uhuru Gardens', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-007', text: 'Bomas of Kenya', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-008', text: 'Lake Nakuru', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-009', text: 'Maasai Mara', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-010', text: 'Mount Kilimanjaro', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-011', text: 'Victoria Falls', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-012', text: 'Table Mountain', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-013', text: 'Pyramids of Giza', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-014', text: 'Sphinx', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-015', text: 'Eiffel Tower', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-016', text: 'Big Ben', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-017', text: 'Colosseum', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-018', text: 'Leaning Tower of Pisa', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-019', text: 'Parthenon', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false, hint: 'Acropolis' },
  { id: 'lm-020', text: 'Statue of Liberty', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-021', text: 'Golden Gate Bridge', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-022', text: 'Hollywood Sign', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-023', text: 'Grand Canyon', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-024', text: 'Christ the Redeemer', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-025', text: 'Machu Picchu', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-026', text: 'Taj Mahal', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-027', text: 'Great Wall of China', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-028', text: 'Burj Khalifa', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-029', text: 'Sydney Opera House', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
  { id: 'lm-030', text: 'Stonehenge', category: 'Landmarks', deck: 'landmarks', intensity: 'Chill', custom: false },
];

export const foodCards: Card[] = [
  { id: 'fd-001', text: 'Ugali', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-002', text: 'Sukuma Wiki', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-003', text: 'Nyama Choma', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-004', text: 'Mutura', category: 'Food', deck: 'food', intensity: 'Wild', custom: false },
  { id: 'fd-005', text: 'Githeri', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-006', text: 'Pilau', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-007', text: 'Chapati', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-008', text: 'Mandazi', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-009', text: 'Mahamri', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-010', text: 'Viazi Karai', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-011', text: 'Bhajia', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-012', text: 'Samosa', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-013', text: 'Smokie Pasua', category: 'Food', deck: 'food', intensity: 'Wild', custom: false },
  { id: 'fd-014', text: 'Mayai Pasua', category: 'Food', deck: 'food', intensity: 'Wild', custom: false },
  { id: 'fd-015', text: 'Mahindi Choma', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-016', text: 'Mukimo', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-017', text: 'Matoke', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-018', text: 'Kachumbari', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-019', text: 'Mishkaki', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
  { id: 'fd-020', text: 'Kaimati', category: 'Food', deck: 'food', intensity: 'Chill', custom: false },
];

export const internetMomentsCards: Card[] = [
  { id: 'im-001', text: "IShowSpeed's Nairobi livestream", category: 'Internet Moments', deck: 'internet-moments', intensity: 'Chill', custom: false, hint: 'Safari car, rhino naming, CBD chaos' },
  { id: 'im-002', text: 'Bag ni ya nini?', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Chill', custom: false, hint: 'Alele mtoto' },
  { id: 'im-003', text: 'Kwa Mbae boy', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Chill', custom: false, hint: 'Umeelewa?' },
  { id: 'im-004', text: 'Majembe vs. Mbavu Destroyer', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Wild', custom: false },
  { id: 'im-005', text: 'Weka mawe', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Wild', custom: false },
  { id: 'im-006', text: 'Kunywa Brufen', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Chill', custom: false, hint: 'Mammito skit' },
  { id: 'im-007', text: 'Kenyans vs. South Africans', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Wild', custom: false, hint: 'Compass direction beef' },
  { id: 'im-008', text: 'Rob Finnerty Nairobi remarks', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Wild', custom: false },
  { id: 'im-009', text: 'Russian influencer filming backlash', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Spicy', custom: false },
  { id: 'im-010', text: "Kenyan Prince's apology", category: 'Internet Moments', deck: 'internet-moments', intensity: 'Wild', custom: false },
  { id: 'im-011', text: 'Hata simba hupatikana', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Chill', custom: false },
  { id: 'im-012', text: 'Siaka dance', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Chill', custom: false, hint: 'Mejja & Fik Fameica' },
  { id: 'im-013', text: 'Hatuwezi kukaa bila power!', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Wild', custom: false },
  { id: 'im-014', text: 'Mimi ndio Sifuna', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Chill', custom: false },
  { id: 'im-015', text: 'Buffalo milk memes', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Wild', custom: false },
  { id: 'im-016', text: 'Niko Kadi', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Chill', custom: false },
  { id: 'im-017', text: 'Bunge Heist', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Spicy', custom: false },
  { id: 'im-018', text: 'Nimejaa ngori', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Wild', custom: false },
  { id: 'im-019', text: 'Tuachie keys / Dontire', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Wild', custom: false },
  { id: 'im-020', text: 'Uhoro neneha / Manade', category: 'Internet Moments', deck: 'internet-moments', intensity: 'Spicy', custom: false },
];

export const nairobiCards: Card[] = [
  // Streets & Corridors
  { id: 'nb-001', text: 'Kenyatta Avenue', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-002', text: 'Moi Avenue', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-003', text: 'Tom Mboya Street', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-004', text: 'Kimathi Street', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-005', text: 'Mama Ngina Street', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-006', text: 'River Road', category: 'Nairobi', deck: 'nairobi', intensity: 'Wild', custom: false },
  { id: 'nb-007', text: 'Luthuli Avenue', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-008', text: 'Uhuru Highway', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-009', text: 'Haile Selassie Avenue', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-010', text: 'Ngong Road', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },

  // Buildings & Complexes
  { id: 'nb-011', text: 'KICC', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false, hint: 'Kenyatta International Convention Centre' },
  { id: 'nb-012', text: 'Parliament Buildings', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-013', text: 'Kenya National Archives', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-014', text: 'Kipande House', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-015', text: 'Jamia Mosque', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-016', text: 'Holy Family Basilica', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-017', text: "All Saints' Cathedral", category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-018', text: 'McMillan Memorial Library', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-019', text: 'Nairobi Railway Museum', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-020', text: 'City Market', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },

  // Landmarks, Monuments & Spaces
  { id: 'nb-021', text: 'Dedan Kimathi Statue', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-022', text: 'Tom Mboya Statue', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-023', text: 'Askari Monument', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-024', text: 'Jeevanjee Gardens', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-025', text: 'Uhuru Park', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-026', text: 'Uhuru Gardens', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-027', text: 'Bomas of Kenya', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-028', text: 'Nairobi National Park', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-029', text: 'Karura Forest', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
  { id: 'nb-030', text: 'Nyayo Monument', category: 'Nairobi', deck: 'nairobi', intensity: 'Chill', custom: false },
];

export const shengCards: Card[] = [
  { id: 'sh-001', text: 'Mbogi', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Crew / squad' },
  { id: 'sh-002', text: 'Mtaa', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Neighborhood / estate' },
  { id: 'sh-003', text: 'Tao', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Town / CBD' },
  { id: 'sh-004', text: 'Ndula', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Sneakers / shoes' },
  { id: 'sh-005', text: 'Mathree / Nganya', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Matatu / pimped bus' },
  { id: 'sh-006', text: 'Mboka', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Hustle / gig' },
  { id: 'sh-007', text: 'Chapaa', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Money' },
  { id: 'sh-008', text: 'Chwani', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: '50 shillings' },
  { id: 'sh-009', text: 'Kichele', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Cash / money' },
  { id: 'sh-010', text: 'Ngori', category: 'Sheng', deck: 'sheng', intensity: 'Wild', custom: false, hint: 'Trouble / drama' },
  { id: 'sh-011', text: 'Rieng', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Plan / vibe' },
  { id: 'sh-012', text: 'Jikata', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Bounce / leave' },
  { id: 'sh-013', text: 'Bonga', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Talk / chat' },
  { id: 'sh-014', text: 'Zaski', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Listen / pay attention' },
  { id: 'sh-015', text: 'Kuchongoa', category: 'Sheng', deck: 'sheng', intensity: 'Wild', custom: false, hint: 'Roast / banter' },
  { id: 'sh-016', text: 'Riba', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Stories / gossip' },
  { id: 'sh-017', text: 'Warena', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Fire / lit' },
  { id: 'sh-018', text: 'Freshi barida', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Solid / all good' },
  { id: 'sh-019', text: 'Kuomoka', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Glow up / make it' },
  { id: 'sh-020', text: 'Wire', category: 'Sheng', deck: 'sheng', intensity: 'Wild', custom: false, hint: 'Broke / out of cash' },
  { id: 'sh-021', text: 'Mzae', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Dad / older guy' },
  { id: 'sh-022', text: 'Mokoro', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Mom' },
  { id: 'sh-023', text: 'Arif', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Friend / buddy' },
  { id: 'sh-024', text: 'Bazenga', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Boss / OG' },
  { id: 'sh-025', text: 'Msupa', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Attractive girl' },
  { id: 'sh-026', text: 'Dinga', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Car / ride' },
  { id: 'sh-027', text: 'Keroma', category: 'Sheng', deck: 'sheng', intensity: 'Chill', custom: false, hint: 'Food' },
  { id: 'sh-028', text: 'Jaba', category: 'Sheng', deck: 'sheng', intensity: 'Wild', custom: false, hint: 'Miraa / khat' },
  { id: 'sh-029', text: 'Bleki', category: 'Sheng', deck: 'sheng', intensity: 'Wild', custom: false, hint: 'Pass out / zone out' },
  { id: 'sh-030', text: 'Wantam', category: 'Sheng', deck: 'sheng', intensity: 'Spicy', custom: false, hint: 'One term' },
];

export const jujaCards: Card[] = [
  { id: 'jj-001', text: 'Gate C', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-002', text: 'Destination', category: 'Juja', deck: 'juja', intensity: 'Wild', custom: false },
  { id: 'jj-003', text: 'Ankai', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-004', text: 'Kwa Jose', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-005', text: 'Iced Mint', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-006', text: 'Kwa Mathe', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-007', text: 'G Spot', category: 'Juja', deck: 'juja', intensity: 'Wild', custom: false },
  { id: 'jj-008', text: 'Icon', category: 'Juja', deck: 'juja', intensity: 'Wild', custom: false },
  { id: 'jj-009', text: 'Qejani', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-010', text: 'Gate A', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-011', text: 'Hostels', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-012', text: 'SCC', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-013', text: 'Tech House', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-014', text: 'Studeez', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-015', text: 'Containers', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-016', text: 'Kwa Jeff', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
  { id: 'jj-017', text: 'Motown', category: 'Juja', deck: 'juja', intensity: 'Wild', custom: false },
  { id: 'jj-018', text: 'Green Savannah', category: 'Juja', deck: 'juja', intensity: 'Chill', custom: false },
];

export const kenya50Cards: Card[] = [
  ...animalsCards,
  ...celebritiesCards,
  ...landmarksCards,
  ...foodCards,
  ...internetMomentsCards,
  ...nairobiCards,
  ...shengCards,
  ...jujaCards,
];

export const kenya50CardsByDeck: Record<string, Card[]> = {
  animals: animalsCards,
  celebrities: celebritiesCards,
  landmarks: landmarksCards,
  food: foodCards,
  'internet-moments': internetMomentsCards,
  nairobi: nairobiCards,
  sheng: shengCards,
  juja: jujaCards,
};
