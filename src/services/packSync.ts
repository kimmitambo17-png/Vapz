import { Card, DeckCategory, GameId } from '@/constants/types';
import { getCards, getDecks, saveCard, saveDeck } from '@/db/storage';

export const PACKS_MANIFEST_URL = process.env['EXPO_PUBLIC_PACKS_MANIFEST_URL'] ?? '';

export type RemotePackCard = {
  id: string;
  text: string;
  category: string;
  intensity: Card['intensity'];
  hint?: string;
};

export type PackableGameId = Exclude<GameId, 'impostor'>;

export type RemoteDeckPack = {
  id: string;
  name: string;
  region: 'Kenya' | 'Global';
  games: PackableGameId[];
  description: string;
  icon?: string;
  kind?: 'community' | 'seasonal';
  cards: RemotePackCard[];
};

export type PackDownloadResult = {
  configured: boolean;
  packsAdded: number;
  cardsAdded: number;
  packsSkipped: number;
};

const GAME_IDS: PackableGameId[] = ['charades', 'truth-or-dare', 'drink-or-dare', 'most-likely-to'];
const INTENSITIES: Card['intensity'][] = ['Chill', 'Wild', 'Spicy'];
const ID_PATTERN = /^[a-z0-9][a-z0-9_-]{1,63}$/i;
const MAX_PACKS = 100;
const MAX_CARDS_PER_PACK = 2000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== 'string' || value.trim().length === 0 || value.length > maxLength) {
    throw new Error(`Invalid pack manifest: "${field}" must be a non-empty string under ${maxLength + 1} characters.`);
  }
  return value.trim();
}

function parseRemoteDeckPack(value: unknown, index: number): RemoteDeckPack {
  if (!isRecord(value)) throw new Error(`Invalid pack manifest: packs[${index}] must be an object.`);
  const id = requiredText(value['id'], `packs[${index}].id`, 64);
  if (!ID_PATTERN.test(id)) throw new Error(`Invalid pack manifest: pack ID "${id}" contains unsupported characters.`);
  const region = value['region'];
  if (region !== 'Kenya' && region !== 'Global') throw new Error(`Invalid pack manifest: "${id}" has an unsupported region.`);
  if (!Array.isArray(value['games']) || value['games'].length === 0 || !value['games'].every((game) => GAME_IDS.includes(game as PackableGameId))) {
    throw new Error(`Invalid pack manifest: "${id}" must list at least one supported game.`);
  }
  if (value['description'] !== undefined && typeof value['description'] !== 'string') {
    throw new Error(`Invalid pack manifest: "${id}" description must be text.`);
  }
  if (value['icon'] !== undefined && typeof value['icon'] !== 'string') {
    throw new Error(`Invalid pack manifest: "${id}" icon must be text.`);
  }
  const description = typeof value['description'] === 'string' ? value['description'].trim().slice(0, 300) : '';
  if (!Array.isArray(value['cards']) || value['cards'].length === 0 || value['cards'].length > MAX_CARDS_PER_PACK) {
    throw new Error(`Invalid pack manifest: "${id}" must contain between 1 and ${MAX_CARDS_PER_PACK} cards.`);
  }

  const cards = value['cards'].map((candidate, cardIndex): RemotePackCard => {
    if (!isRecord(candidate)) throw new Error(`Invalid pack manifest: "${id}" card ${cardIndex + 1} must be an object.`);
    const cardId = requiredText(candidate['id'], `${id}.cards[${cardIndex}].id`, 64);
    if (!ID_PATTERN.test(cardId)) throw new Error(`Invalid pack manifest: card ID "${cardId}" contains unsupported characters.`);
    const intensity = candidate['intensity'];
    if (!INTENSITIES.includes(intensity as Card['intensity'])) {
      throw new Error(`Invalid pack manifest: "${id}" card "${cardId}" has an unsupported intensity.`);
    }
    if (candidate['hint'] !== undefined && (typeof candidate['hint'] !== 'string' || candidate['hint'].length > 180)) {
      throw new Error(`Invalid pack manifest: "${id}" card "${cardId}" has an invalid hint.`);
    }
    return {
      id: cardId,
      text: requiredText(candidate['text'], `${id}.cards[${cardIndex}].text`, 180),
      category: requiredText(candidate['category'], `${id}.cards[${cardIndex}].category`, 80),
      intensity: intensity as Card['intensity'],
      hint: typeof candidate['hint'] === 'string' ? candidate['hint'].trim() : undefined,
    };
  });

  const kind = value['kind'];
  if (kind !== undefined && kind !== 'community' && kind !== 'seasonal') {
    throw new Error(`Invalid pack manifest: "${id}" has an unsupported pack kind.`);
  }
  return {
    id,
    name: requiredText(value['name'], `${id}.name`, 120),
    region,
    games: [...new Set(value['games'] as PackableGameId[])],
    description,
    icon: typeof value['icon'] === 'string' ? value['icon'].slice(0, 24) : undefined,
    kind: kind as RemoteDeckPack['kind'],
    cards,
  };
}

function parseManifest(payload: unknown): RemoteDeckPack[] {
  if (!isRecord(payload) || !Array.isArray(payload['packs']) || payload['packs'].length > MAX_PACKS) {
    throw new Error(`Invalid pack manifest: expected an object with at most ${MAX_PACKS} packs.`);
  }
  return payload['packs'].map(parseRemoteDeckPack);
}

export async function downloadRemoteDeckPacks(
  manifestUrl: string = PACKS_MANIFEST_URL,
  fetcher: typeof fetch = fetch,
): Promise<PackDownloadResult> {
  if (!manifestUrl.trim()) return { configured: false, packsAdded: 0, cardsAdded: 0, packsSkipped: 0 };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  let response: Response;
  try {
    response = await fetcher(manifestUrl, { headers: { Accept: 'application/json' }, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
  if (!response.ok) throw new Error(`Pack download failed with HTTP ${response.status}.`);
  const packs = parseManifest(await response.json());
  const existingDecks = await getDecks();
  const existingCards = await getCards();
  const deckIds = new Set(existingDecks.map((deck) => deck.id));
  const cardIds = new Set(existingCards.map((card) => card.id));
  const seenPackIds = new Set<string>();
  let packsAdded = 0;
  let cardsAdded = 0;
  let packsSkipped = 0;

  for (const pack of packs) {
    const deckId = `pack-${pack.id}`;
    if (seenPackIds.has(pack.id) || deckIds.has(deckId)) {
      packsSkipped += 1;
      continue;
    }
    seenPackIds.add(pack.id);
    const deck: DeckCategory = {
      id: deckId,
      name: pack.name,
      region: pack.region,
      games: pack.games,
      description: pack.description || `${pack.kind === 'seasonal' ? 'Seasonal' : 'Community'} offline card pack.`,
      icon: pack.icon ?? '🃏',
    };
    await saveDeck(deck);
    deckIds.add(deckId);
    packsAdded += 1;

    const seenCardIds = new Set<string>();
    for (const remoteCard of pack.cards) {
      const cardId = `${deckId}:${remoteCard.id}`;
      if (seenCardIds.has(remoteCard.id) || cardIds.has(cardId)) continue;
      seenCardIds.add(remoteCard.id);
      const card: Card = {
        ...remoteCard,
        id: cardId,
        deck: deckId,
        region: pack.region,
        custom: false,
      };
      await saveCard(card);
      cardIds.add(cardId);
      cardsAdded += 1;
    }
  }

  return { configured: true, packsAdded, cardsAdded, packsSkipped };
}

export async function getInstalledPackCards(game: GameId, region?: Card['region']): Promise<Card[]> {
  const decks = (await getDecks()).filter((deck) =>
    deck.id.startsWith('pack-') && deck.games.includes(game) && (!region || deck.region === region));
  const cards = await Promise.all(decks.map((deck) => getCards({ deck: deck.id })));
  return cards.flat().map((card) => ({
    ...card,
    region: decks.find((deck) => deck.id === card.deck)?.region,
  }));
}
