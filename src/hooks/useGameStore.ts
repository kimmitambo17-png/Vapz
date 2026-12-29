import { create } from 'zustand';
import { Player, Room, GameId, Card, GameSettings, ImpostorWordPair, NetworkEvent } from '@/constants/types';
import { getRecentlyPlayedCardIds, recordPlayedCard } from '@/db/storage';

let currentBroadcast: ((e: NetworkEvent) => Promise<void>) | null = null;

/** Call this from the root layout once the transport is ready so game `broadcast()` calls actually transmit. */
export function setBroadcast(fn: (e: NetworkEvent) => Promise<void>) {
  currentBroadcast = fn;
}

const DEFAULT_SETTINGS: GameSettings = {
  includeCustomCards: true,
  intensityFilters: ['Chill', 'Wild', 'Spicy'],
  cardBackTheme: 'vapor',
  playedHistoryCooldownDays: 14,
};

interface GameState {
  room: Room | null;
  roomId: string | null;
  player: Player | null;
  isHost: boolean;
  connectedPlayers: Player[];
  gameId: GameId | null;
  settings: GameSettings;
  deck: Card[];
  drawnCard: Card | null;
  currentTurnPlayerId: string | null;
  votes: Record<string, string>; // voterId -> targetId
  voteRevealed: boolean;
  voteTally: Record<string, number>;
  impostorRoles: Record<string, string>;
  impostorFellows: string[]; // fellow impostor ids visible only to impostors
  charadesResults: Record<string, 'got-it' | 'passed'>;
  playerChoices: Record<string, 'truth' | 'dare'>;
  charadesRegion: 'Kenya' | 'Global' | null;
  charadesCategory: string | null;
  impostorWordPair: ImpostorWordPair | null;
  timerSeconds: number;
  status: 'waiting' | 'playing' | 'finished';
  bottleAngle: number;
  bottleSpinning: boolean;
  lives: Record<string, number>;
  shuffleQueues: Record<string, string[]>;

  setRoom: (room: Room) => void;
  setRoomId: (id: string | null) => void;
  setPlayer: (p: Player) => void;
  setIsHost: (h: boolean) => void;
  addPlayer: (p: Player) => void;
  removePlayer: (id: string) => void;
  updatePlayer: (id: string, patch: Partial<Player>) => void;
  setGame: (gameId: GameId) => void;
  setSettings: (s: Partial<GameSettings>) => void;
  setDeck: (cards: Card[]) => void;
  drawCard: (card: Card) => void;
  drawFromQueue: <T extends { id: string }>(items: T[], scopeKey: string, cooldownDays: number) => Promise<T>;
  resetShuffleQueues: () => void;
  clearCard: () => void;
  setTurn: (id: string | null) => void;
  setChoice: (playerId: string, choice: 'truth' | 'dare') => void;
  castVote: (voterId: string, targetId: string) => void;
  revealVotes: (votesOverride?: Record<string, string>) => void;
  resetVotes: () => void;
  setRoles: (roles: Record<string, string>, wordPair?: ImpostorWordPair | null, fellows?: string[]) => void;
  setCharadesSelection: (region: 'Kenya' | 'Global', category: string | null) => void;
  addCharadesResult: (word: string, result: 'got-it' | 'passed') => void;
  setTimer: (seconds: number) => void;
  setStatus: (s: 'waiting' | 'playing' | 'finished') => void;
  spinBottle: (angle: number) => void;
  stopBottle: () => void;
  setLives: (id: string, lives: number) => void;
  broadcast: (e: NetworkEvent) => Promise<void>;
  handleEvent: (e: NetworkEvent) => void;
  reset: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  room: null,
  roomId: null,
  player: null,
  isHost: false,
  connectedPlayers: [],
  gameId: null,
  settings: DEFAULT_SETTINGS,
  deck: [],
  drawnCard: null,
  currentTurnPlayerId: null,
  votes: {},
  voteRevealed: false,
  voteTally: {},
  impostorRoles: {},
  impostorFellows: [],
  charadesResults: {},
  playerChoices: {},
  charadesRegion: null,
  charadesCategory: null,
  impostorWordPair: null,
  timerSeconds: 0,
  status: 'waiting',
  bottleAngle: 0,
  bottleSpinning: false,
  lives: {},
  shuffleQueues: {},

  setRoom: (room) => set({ room }),
  setRoomId: (id: string | null) => set({ roomId: id }),
  setPlayer: (p) => set({ player: p }),
  setIsHost: (h) => set({ isHost: h }),
  addPlayer: (p) => set((s) => ({ connectedPlayers: [...s.connectedPlayers.filter((x) => x.id !== p.id), p] })),
  removePlayer: (id) => set((s) => ({ connectedPlayers: s.connectedPlayers.filter((x) => x.id !== id) })),
  updatePlayer: (id, patch) => set((s) => ({
    connectedPlayers: s.connectedPlayers.map((x) => x.id === id ? { ...x, ...patch } : x),
  })),
  setGame: (gameId) => set({
    gameId,
    status: 'playing',
    votes: {},
    voteRevealed: false,
    voteTally: {},
    impostorRoles: {},
    impostorWordPair: null,
    charadesResults: {},
    charadesRegion: null,
    charadesCategory: null,
    currentTurnPlayerId: null,
    bottleSpinning: false,
    drawnCard: null,
    lives: {},
  }),
  setSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),
  setDeck: (deck) => set({ deck }),
  drawCard: (card) => set({ drawnCard: card }),
  drawFromQueue: async <T extends { id: string }>(items: T[], scopeKey: string, cooldownDays: number): Promise<T> => {
    const itemById = new Map(items.map((item) => [item.id, item]));
    const availableIds = [...itemById.keys()];
    if (availableIds.length === 0) throw new Error(`Cannot draw from an empty card pool: ${scopeKey}`);

    let queue = (get().shuffleQueues[scopeKey] ?? []).filter((id) => itemById.has(id));
    if (queue.length === 0) {
      let recentlyPlayed = new Set<string>();
      try {
        recentlyPlayed = await getRecentlyPlayedCardIds(scopeKey, cooldownDays);
      } catch (error) {
        console.error('Vapz: failed to load recent card history; continuing with the session queue', error);
      }
      const currentQueue = (get().shuffleQueues[scopeKey] ?? []).filter((id) => itemById.has(id));
      if (currentQueue.length > 0) {
        queue = currentQueue;
      } else {
        const freshIds = availableIds.filter((id) => !recentlyPlayed.has(id));
        const candidates = freshIds.length > 0 ? freshIds : availableIds;
        queue = [...candidates];
        for (let index = queue.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [queue[index], queue[swapIndex]] = [queue[swapIndex], queue[index]];
        }
      }
    }

    const [selectedId, ...remainingIds] = queue;
    const selected = itemById.get(selectedId);
    if (!selected) throw new Error(`Card queue contains an unknown ID for ${scopeKey}: ${selectedId}`);
    set((state) => ({ shuffleQueues: { ...state.shuffleQueues, [scopeKey]: remainingIds } }));
    try {
      await recordPlayedCard(scopeKey, selectedId);
    } catch (error) {
      console.error('Vapz: failed to persist played card history', error);
    }
    return selected;
  },
  resetShuffleQueues: () => set({ shuffleQueues: {} }),
  clearCard: () => set({ drawnCard: null }),
  setTurn: (id) => set({ currentTurnPlayerId: id }),
  setChoice: (playerId, choice) => set((s) => ({ playerChoices: { ...s.playerChoices, [playerId]: choice } })),
  castVote: (voterId, targetId) => set((s) => ({ votes: { ...s.votes, [voterId]: targetId } })),
  resetVotes: () => set({ votes: {}, voteRevealed: false, voteTally: {} }),
  revealVotes: (votesOverride?: Record<string, string>) => {
    const { votes } = get();
    const source = votesOverride ?? votes;
    const tally: Record<string, number> = {};
    Object.values(source).forEach((t) => { tally[t] = (tally[t] || 0) + 1; });
    set({ voteRevealed: true, voteTally: tally });
  },
  setRoles: (roles, wordPair, fellows) => set({ impostorRoles: roles, impostorWordPair: wordPair ?? null, impostorFellows: fellows ?? [] }),
  // NOTE: setRoles type is (roles, wordPair, fellows) so wordPair must be undefined, not null.
  setCharadesSelection: (region, category) => set({ charadesRegion: region, charadesCategory: category }),
  addCharadesResult: (word, result) => set((s) => ({ charadesResults: { ...s.charadesResults, [word]: result } })),
  setTimer: (seconds) => set({ timerSeconds: seconds }),
  setStatus: (status) => set({ status }),
  spinBottle: (angle) => {
    set({ bottleAngle: angle, bottleSpinning: true });
    setTimeout(() => set({ bottleSpinning: false }), 2400);
  },
  stopBottle: () => set({ bottleSpinning: false }),
  setLives: (id, lives) => set((s) => ({ lives: { ...s.lives, [id]: lives } })),
  broadcast: (e) => {
    if (currentBroadcast) return currentBroadcast(e);
    return Promise.resolve();
  },
  handleEvent: (e) => {
    const { removePlayer, addPlayer, updatePlayer, setGame, setDeck, setTurn, setChoice, castVote, revealVotes, resetVotes, setRoles, setPlayer, setRoomId, setStatus, addCharadesResult, setLives, spinBottle } = get();
    switch (e.type) {
      case 'player-joined': addPlayer(e.player); break;
      case 'player-left': removePlayer(e.playerId); break;
      case 'game-selected': setGame(e.gameId); break;
      case 'seat-assigned': updatePlayer(e.playerId, { seatAngle: e.angle }); break;
      case 'bottle-spin': spinBottle(e.angle); setTurn(e.targetPlayerId); break;
      case 'choice-made': setChoice(e.playerId, e.choice); setTurn(e.playerId); break;
      case 'card-drawn': setDeck([e.card]); set(() => ({ drawnCard: e.card })); break;
      case 'dare-submitted': break;
      case 'lives-updated': setLives(e.playerId, e.lives); break;
      case 'vote-cast': castVote(e.voterId, e.targetId); break;
      case 'vote-reveal': revealVotes(e.votes as unknown as Record<string, string>); break;
      case 'vote-reset': resetVotes(); break;
      case 'impostor-reveal':
        // Host authoritative full map: only the moderator gets the whole map.
        if (get().player?.isHost) setRoles(e.roles, e.wordPair ?? undefined, Object.entries(e.roles).filter(([, r]) => r === 'Impostor').map(([id]) => id));
        break;
      case 'impostor-role-assigned': {
        // Each guest gets only their own role + fellow impostors.
        if (e.playerId !== get().player?.id) break;
        const fellows = e.fellowImpostors?.filter((id) => id !== e.playerId) ?? [];
        setRoles({ [e.playerId]: e.role }, e.wordPair ?? null, fellows);
        break;
      }
      case 'charades-result': addCharadesResult(e.word, e.result); break;
      case 'sync-state': {
        // Host broadcasts full state so guests can recover after reconnect.
        if (e.state?.player) setPlayer(e.state.player);
        if (e.state?.connectedPlayers) set({ connectedPlayers: e.state.connectedPlayers });
        if (e.state?.roomId) setRoomId(e.state.roomId);
        if (e.state?.gameId) setGame(e.state.gameId);
        if (e.state?.impostorRoles) setRoles(e.state.impostorRoles, e.state.impostorWordPair ?? undefined, e.state.impostorFellows ?? []);
        if (e.state?.votes) set({ votes: e.state.votes, voteRevealed: Boolean(e.state.voteRevealed) });
        if (e.state?.status) setStatus(e.state.status);
        if (e.state?.deck) setDeck(e.state.deck);
        if (e.state?.drawnCard) set(() => ({ drawnCard: e.state.drawnCard }));
        break;
      }
      case 'reconnect': break;
    }
  },
  reset: () => set({
    room: null, roomId: null, player: null, isHost: false, connectedPlayers: [], gameId: null,
    settings: DEFAULT_SETTINGS, deck: [], drawnCard: null, currentTurnPlayerId: null,
    votes: {}, voteRevealed: false, voteTally: {}, impostorRoles: {}, impostorFellows: [], impostorWordPair: null, charadesResults: {},
    playerChoices: {}, charadesRegion: null, charadesCategory: null,
    timerSeconds: 0, status: 'waiting', bottleAngle: 0, bottleSpinning: false,     lives: {}, shuffleQueues: {},
  }),
}));
