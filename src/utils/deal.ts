import { shuffle } from '@/utils/shuffle';

/**
 * Session-scoped seen-card memory.
 *
 * Keyed by the "scope" of a round (e.g. `charades|Kenya|All Categories`,
 * `truth-or-dare|Global|Truths`). Entries live in memory only for the current
 * app session, so a fresh launch starts clean. When the unseen portion of the
 * filtered pool shrinks below the requested batch size, the history is reset
 * and reshuffled so a round can never stall or run dry.
 */
const seenByScope = new Map<string, Set<string>>();

/** Stable key for a card — prefers its id, falls back to normalized text. */
export function cardKey(card: { id?: string; text?: string }): string {
  if (card?.id) return String(card.id);
  return String(card?.text ?? '').trim().toLowerCase();
}

function resetScope(scope: string): Set<string> {
  const seen = new Set<string>();
  seenByScope.set(scope, seen);
  return seen;
}

export function getSeenIds(scope: string): Set<string> {
  let seen = seenByScope.get(scope);
  if (!seen) {
    seen = new Set<string>();
    seenByScope.set(scope, seen);
  }
  return seen;
}

/** Forget everything for a scope (used when a deck/category changes). */
export function clearSeenForScope(scope: string): void {
  seenByScope.delete(scope);
}

/** Clear all session history (e.g. app restart is implicit; exposed for debugging). */
export function clearAllSeen(): void {
  seenByScope.clear();
}

export type DealOptions = {
  /** How many cards to deal for this round (for batch deals). */
  count?: number;
  /** If true, never recycle seen cards and let callers handle empty pools. */
  preferUnseen?: boolean;
  /** If provided, only cards whose key is in `allowedKeys` are eligible. */
  allowKeys?: Set<string>;
};

/**
 * Deal a fresh, shuffled batch from a filtered pool. Keeps unseen-first
 * behavior; when the unseen pool is exhausted (or too small for the batch)
 * it recycles the seen history and reshuffles the whole pool.
 *
 * Returns an empty array only when the input pool itself is empty.
 */
export function dealCards<T extends { id?: string; text?: string }>(
  pool: readonly T[],
  scope: string,
  options: DealOptions = {},
): T[] {
  if (!pool || pool.length === 0) return [];

  const { count, preferUnseen = true, allowKeys } = options;
  const uniquePool = Array.from(
    new Map(pool.map((card) => [cardKey(card), card] as const)).values(),
  );
  if (uniquePool.length === 0) return [];

  const filtered = allowKeys ? uniquePool.filter((card) => allowKeys.has(cardKey(card))) : uniquePool;
  if (filtered.length === 0) return [];

  const batchSize = Math.max(1, count ?? 1);
  const eligible = filtered;
  const seen = getSeenIds(scope);

  const unseen = eligible.filter((card) => !seen.has(cardKey(card)));
  let poolToUse: T[];
  let recycle = false;

  if (preferUnseen && unseen.length > 0 && unseen.length >= Math.min(batchSize, eligible.length)) {
    poolToUse = unseen;
  } else if (unseen.length > 0 && unseen.length < Math.min(batchSize, eligible.length)) {
    // Not enough unseen cards for a full batch — recycle to avoid a stall.
    poolToUse = eligible;
    recycle = true;
  } else {
    // Everything has been seen (or there were no unseen cards).
    poolToUse = eligible;
    recycle = true;
  }

  if (recycle) {
    // Fresh session history for this scope so the new round is fully unseen.
    resetScope(scope);
  }

  const batch = shuffle(poolToUse).slice(0, batchSize);

  // Record what we just handed out so the next round treats it as seen.
  const store = getSeenIds(scope);
  for (const card of batch) store.add(cardKey(card));

  return batch;
}

/**
 * Full reshuffle of a filtered pool (used for "Play Again"/restart paths
 * where the caller wants the entire deck shuffled but not necessarily a batch).
 * Also resets that scope's seen history so the replay starts unseen.
 */
export function reshuffleDeck<T extends { id?: string; text?: string }>(
  pool: readonly T[],
  scope: string,
  options: { allowKeys?: Set<string> } = {},
): T[] {
  if (!pool || pool.length === 0) return [];
  const uniquePool = Array.from(
    new Map(pool.map((card) => [cardKey(card), card] as const)).values(),
  );
  const filtered = options.allowKeys ? uniquePool.filter((card) => options.allowKeys?.has(cardKey(card))) : uniquePool;
  resetScope(scope);
  return shuffle(filtered);
}