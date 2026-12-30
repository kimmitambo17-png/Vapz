export type Player = {
  id: string;
  name: string;
  avatarColor?: string;
  seatAngle?: number; // degrees on the seat ring
  connected: boolean;
  isHost: boolean;
  lives?: number;
};

export type Room = {
  id: string; // 4-digit code
  name: string;
  hostId: string;
  players: Player[];
  gameId?: string;
  gameState: any;
  createdAt: number;
  status: 'waiting' | 'playing' | 'finished';
};

export type GameId = 'charades' | 'truth-or-dare' | 'drink-or-dare' | 'impostor' | 'most-likely-to' | 'act-it-out';

export type RoomContext = {
  roomId: string;
  isHost: boolean;
};

export type Card = {
  id: string;
  text: string;
  category: string;
  deck: string;
  region?: 'Kenya' | 'Global';
  hint?: string;
  intensity: 'Chill' | 'Wild' | 'Spicy';
  tier?: 'Chill' | 'Party' | 'Bold';
  nsfw?: boolean;
  custom: boolean;
  createdBy?: string;
  createdAt?: number;
};

export type ImpostorWordPair = {
  id: string;
  category: string;
  crewWord: string;
  impostorWord: string;
};

export type DeckCategory = {
  id: string;
  name: string;
  region: 'Kenya' | 'Global';
  games: GameId[];
  description: string;
  icon: string;
};

export type GameSettings = {
  includeCustomCards: boolean;
  intensityFilters: ('Chill' | 'Wild' | 'Spicy')[];
  cardBackTheme: string;
  playedHistoryCooldownDays: number;
  teams?: boolean;
  anonymousVotes?: boolean;
  roundCount?: number;
  stakes?: 'Drink' | 'Dare' | 'Points Only';
  redemptionMode?: boolean;
};

export type NetworkEvent =
  | { type: 'player-joined'; player: Player }
  | { type: 'player-left'; playerId: string }
  | { type: 'game-selected'; gameId: GameId }
  | { type: 'seat-assigned'; playerId: string; angle: number }
  | { type: 'bottle-spin'; angle: number; targetPlayerId: string }
  | { type: 'choice-made'; playerId: string; choice: 'truth' | 'dare' }
  | { type: 'card-drawn'; card: Card }
  | { type: 'dare-submitted'; playerId: string; text: string }
  | { type: 'lives-updated'; playerId: string; lives: number }
  | { type: 'vote-cast'; voterId: string; targetId: string }
  | { type: 'vote-reveal'; votes: Record<string, number> }
  | { type: 'vote-reset' }
  | { type: 'impostor-reveal'; roles: Record<string, string>; wordPair?: ImpostorWordPair }
  | { type: 'impostor-role-assigned'; playerId: string; role: string; wordPair?: ImpostorWordPair; fellowImpostors?: string[] }
  | { type: 'charades-result'; word: string; result: 'got-it' | 'passed' }
  | { type: 'sync-state'; state: any }
  | { type: 'reconnect'; playerId: string };

export type TransportType = 'tcp-lan' | 'broadcast-channel' | 'mock';

export type Transport = {
  type: TransportType;
  connect: (config: { roomId: string; player: Player; isHost: boolean }) => Promise<void>;
  disconnect: () => Promise<void>;
  send: (event: NetworkEvent) => Promise<void>;
  broadcast: (event: NetworkEvent) => Promise<void>;
  onEvent: (listener: (event: NetworkEvent) => void) => void;
  offEvent: (listener: (event: NetworkEvent) => void) => void;
  onReconnect: (listener: () => void) => void;
  isConnected: () => boolean;
  reconnect: () => Promise<void>;
};

export type SeatPosition = {
  angle: number; // degrees, 0 = top (12 o'clock), clockwise
  label: string;
};
