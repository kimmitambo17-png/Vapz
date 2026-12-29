import { Platform } from 'react-native';
import type * as SQLite from 'expo-sqlite';
import { Card, DeckCategory, Player, Room, GameId } from '@/constants/types';

const DB_NAME = 'vapz.db';

// ---------- SQLite (native) ----------
let db: SQLite.SQLiteDatabase | null = null;
let useSqlite = false;
let cardColumnsMigrated = false;

export function getDb() {
  if (useSqlite && db) return db;
  if (Platform.OS !== 'web') {
    try {
      const SQLiteModule = require('expo-sqlite') as typeof import('expo-sqlite');
      db = SQLiteModule.openDatabaseSync(DB_NAME);
      useSqlite = true;
    } catch (error) {
      useSqlite = false;
      console.error('Vapz: SQLite initialization failed', error);
    }
  }
  return db;
}

export function isSqlite() {
  return useSqlite;
}

// ---------- localStorage fallback (web) ----------
const LS_PREFIX = 'vapz:';
const memoryStore = new Map<string, string>();

function readTable(table: string): Record<string, unknown>[] {
  const key = `${LS_PREFIX}table:${table}`;
  let raw: string | null = memoryStore.get(key) ?? null;
  try {
    if (typeof localStorage !== 'undefined') raw = localStorage.getItem(key) ?? raw;
  } catch (err) {
    console.error('Vapz: localStorage read failed', err);
  }
  if (!raw) return [];
  try {
    const rows = JSON.parse(raw);
    return Array.isArray(rows) ? rows : [];
  } catch (err) {
    console.error('Vapz: stored table data is invalid', err);
    return [];
  }
}

function writeTable(table: string, rows: Record<string, unknown>[]) {
  const key = `${LS_PREFIX}table:${table}`;
  const raw = JSON.stringify(rows);
  memoryStore.set(key, raw);
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, raw);
  } catch (err) {
    console.error('Vapz: localStorage write failed', err);
  }
}

function localExec(sql: string, params: unknown[]) {
  if (/^\s*CREATE\s+TABLE/i.test(sql)) return { changes: 0, lastInsertRowId: 0 };

  const insert = sql.match(/^\s*INSERT\s+OR\s+REPLACE\s+INTO\s+(\w+)\s*\(([^)]+)\)/i);
  if (insert) {
    const table = insert[1];
    const columns = insert[2].split(',').map((column) => column.trim());
    const row = Object.fromEntries(columns.map((column, index) => [column, params[index]]));
    const rows = readTable(table);
    const primaryKey = table === 'settings' ? 'key' : 'id';
    const index = rows.findIndex((existing) => existing[primaryKey] === row[primaryKey]);
    if (index >= 0) rows[index] = row;
    else rows.push(row);
    writeTable(table, rows);
    return { changes: 1, lastInsertRowId: 0 };
  }

  const remove = sql.match(/^\s*DELETE\s+FROM\s+(\w+)(?:\s+WHERE\s+(\w+)\s*=\s*\?)?/i);
  if (remove) {
    const table = remove[1];
    const rows = readTable(table);
    const filtered = remove[2]
      ? rows.filter((row) => row[remove[2]] !== params[0])
      : [];
    writeTable(table, filtered);
    return { changes: rows.length - filtered.length, lastInsertRowId: 0 };
  }

  throw new Error(`Unsupported Web storage statement: ${sql}`);
}

export async function exec(sql: string, params: any[] = []): Promise<any> {
  const database = getDb();
  if (database) {
    return database.runAsync(sql, params);
  }
  return localExec(sql, params);
}

export async function queryAll<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const database = getDb();
  if (database) {
    const result = await database.getAllAsync(sql, params);
    return result as T[];
  }

  const select = sql.match(/^\s*SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+))?\s*$/i);
  if (!select) throw new Error(`Unsupported Web storage query: ${sql}`);
  const [, projection, table, where = ''] = select;
  const rows = readTable(table).filter((row) => {
    let paramIndex = 0;
    for (const clause of where.split(/\s+AND\s+/i)) {
      if (!clause.trim()) continue;
      if (/^1\s*=\s*1$/.test(clause.trim())) continue;
      const equals = clause.match(/^\s*(\w+)\s*=\s*\?\s*$/);
      if (equals) {
        if (row[equals[1]] !== params[paramIndex++]) return false;
        continue;
      }
      const inList = clause.match(/^\s*(\w+)\s+IN\s*\(([^)]+)\)\s*$/i);
      if (inList) {
        const count = inList[2].split(',').length;
        const values = params.slice(paramIndex, paramIndex + count);
        paramIndex += count;
        if (!values.includes(row[inList[1]])) return false;
        continue;
      }
      throw new Error(`Unsupported Web storage filter: ${clause}`);
    }
    return true;
  });
  if (projection.trim() === '*') return rows as T[];
  const columns = projection.split(',').map((column) => column.trim());
  return rows.map((row) => Object.fromEntries(columns.map((column) => [column, row[column]])) as T);
}

export async function queryFirst<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await queryAll<T>(sql, params);
  return rows.length ? rows[0] : null;
}

// ---------- Schema ----------
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS decks (id TEXT PRIMARY KEY, name TEXT, region TEXT, games TEXT, description TEXT, icon TEXT)`,
  `CREATE TABLE IF NOT EXISTS cards (id TEXT PRIMARY KEY, text TEXT, category TEXT, deck TEXT, intensity TEXT, custom INTEGER, createdBy TEXT, createdAt INTEGER, region TEXT, hint TEXT)`,
  `CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, name TEXT, avatarColor TEXT, seatAngle REAL, connected INTEGER, isHost INTEGER, lives INTEGER)`,
  `CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, name TEXT, hostId TEXT, gameId TEXT, gameState TEXT, createdAt INTEGER, status TEXT)`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`,
];

export async function initDb() {
  const database = getDb();
  if (database) {
    for (const s of SCHEMA) await exec(s);
    if (!cardColumnsMigrated) {
      const columns = await database.getAllAsync<{ name: string }>('PRAGMA table_info(cards)');
      if (!columns.some((column) => column.name === 'region')) await database.runAsync('ALTER TABLE cards ADD COLUMN region TEXT');
      if (!columns.some((column) => column.name === 'hint')) await database.runAsync('ALTER TABLE cards ADD COLUMN hint TEXT');
      cardColumnsMigrated = true;
    }
    return;
  }
  // web: nothing to create; tables live in localStorage per-table
}

// ---------- Deck / Card storage ----------
export async function saveDeck(deck: DeckCategory) {
  await initDb();
  await exec(
    'INSERT OR REPLACE INTO decks (id,name,region,games,description,icon) VALUES (?,?,?,?,?,?)',
    [deck.id, deck.name, deck.region, JSON.stringify(deck.games), deck.description, deck.icon],
  );
}

export async function getDecks(): Promise<DeckCategory[]> {
  await initDb();
  const rows = await queryAll<{ id: string; name: string; region: string; games: string; description: string; icon: string }>('SELECT * FROM decks');
  if (rows.length) return rows.map(r => ({ ...r, region: r.region as 'Kenya' | 'Global', games: JSON.parse(r.games) as GameId[] }));
  return [];
}

export async function saveCard(card: Card) {
  await initDb();
  await exec(
    'INSERT OR REPLACE INTO cards (id,text,category,deck,intensity,custom,createdBy,createdAt,region,hint) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [card.id, card.text, card.category, card.deck, card.intensity, card.custom ? 1 : 0, card.createdBy ?? '', card.createdAt ?? Date.now(), card.region ?? null, card.hint ?? null],
  );
}

export async function getCards(filters?: { deck?: string; category?: string; intensity?: ('Chill' | 'Wild' | 'Spicy')[]; customOnly?: boolean }): Promise<Card[]> {
  await initDb();
  let sql = 'SELECT * FROM cards WHERE 1=1';
  const params: any[] = [];
  if (filters?.deck) { sql += ' AND deck = ?'; params.push(filters.deck); }
  if (filters?.category) { sql += ' AND category = ?'; params.push(filters.category); }
  if (filters?.intensity?.length) { sql += ' AND intensity IN (' + filters.intensity.map(() => '?').join(',') + ')'; params.push(...filters.intensity); }
  if (filters?.customOnly !== undefined) { sql += ' AND custom = ?'; params.push(filters.customOnly ? 1 : 0); }
  const rows = await queryAll<any>(sql, params);
  return rows.map((r: any) => ({ ...r, custom: r.custom === 1 }));
}

export async function deleteCard(id: string) {
  await initDb();
  await exec('DELETE FROM cards WHERE id = ?', [id]);
}

// ---------- Players / Rooms ----------
export async function savePlayer(player: Player) {
  await initDb();
  await exec(
    'INSERT OR REPLACE INTO players (id,name,avatarColor,seatAngle,connected,isHost,lives) VALUES (?,?,?,?,?,?,?)',
    [player.id, player.name, player.avatarColor, player.seatAngle ?? null, player.connected ? 1 : 0, player.isHost ? 1 : 0, player.lives ?? null],
  );
}

export async function getPlayers(): Promise<Player[]> {
  await initDb();
  const rows = await queryAll<any>('SELECT * FROM players');
  return rows.map(r => ({ ...r, connected: r.connected === 1, isHost: r.isHost === 1 }));
}

export async function saveRoom(room: Room) {
  await initDb();
  await exec(
    'INSERT OR REPLACE INTO rooms (id,name,hostId,gameId,gameState,createdAt,status) VALUES (?,?,?,?,?,?,?)',
    [room.id, room.name, room.hostId, room.gameId ?? null, JSON.stringify(room.gameState), room.createdAt, room.status],
  );
}

export async function getRoom(id: string): Promise<Room | null> {
  await initDb();
  const r = await queryFirst<any>('SELECT * FROM rooms WHERE id = ?', [id]);
  return r ? { ...r, gameState: JSON.parse(r.gameState || 'null') } : null;
}

// ---------- Settings ----------
export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  await initDb();
  const row = await queryFirst<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return row.value as unknown as T;
  }
}

export async function setSetting(key: string, value: any) {
  await initDb();
  await exec('INSERT OR REPLACE INTO settings (key,value) VALUES (?,?)', [key, JSON.stringify(value)]);
}

type PlayedHistoryEntry = { cardId: string; playedAt: number };
type PlayedHistory = Record<string, PlayedHistoryEntry[]>;
const PLAYED_HISTORY_SETTING = 'playedCardHistory';
const MAX_PLAYED_HISTORY_DAYS = 90;

export async function getRecentlyPlayedCardIds(scopeKey: string, cooldownDays: number): Promise<Set<string>> {
  const history = await getSetting<PlayedHistory>(PLAYED_HISTORY_SETTING, {});
  const configuredDays = await getSetting<number>('playedHistoryCooldownDays', cooldownDays);
  const validDays = Number.isFinite(configuredDays) ? configuredDays : cooldownDays;
  const days = Math.min(MAX_PLAYED_HISTORY_DAYS, Math.max(0, validDays));
  if (days === 0) return new Set();
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return new Set((history[scopeKey] ?? []).filter((entry) => entry.playedAt >= cutoff).map((entry) => entry.cardId));
}

export async function recordPlayedCard(scopeKey: string, cardId: string): Promise<void> {
  const history = await getSetting<PlayedHistory>(PLAYED_HISTORY_SETTING, {});
  const cutoff = Date.now() - MAX_PLAYED_HISTORY_DAYS * 24 * 60 * 60 * 1000;
  const entries = (history[scopeKey] ?? []).filter((entry) => entry.playedAt >= cutoff && entry.cardId !== cardId);
  entries.push({ cardId, playedAt: Date.now() });
  await setSetting(PLAYED_HISTORY_SETTING, { ...history, [scopeKey]: entries });
}

export async function clearPlayedCardHistory(): Promise<void> {
  await setSetting(PLAYED_HISTORY_SETTING, {});
}

// ---------- Reset ----------
export async function clearAll() {
  if (getDb()) {
    for (const t of ['cards', 'decks', 'players', 'rooms', 'settings']) await exec(`DELETE FROM ${t}`);
  } else {
    for (const t of ['cards', 'decks', 'players', 'rooms', 'settings']) writeTable(t, []);
  }
}
