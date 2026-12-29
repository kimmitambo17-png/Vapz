import { Platform } from 'react-native';
import { Transport, TransportType, NetworkEvent, Player } from '@/constants/types';
import { savePlayer } from '@/db/storage';

function eventToJson(event: NetworkEvent): string {
  return JSON.stringify({ ...event, ts: Date.now() });
}

function jsonToEvent(raw: string): NetworkEvent | null {
  try {
    return JSON.parse(raw) as NetworkEvent;
  } catch {
    return null;
  }
}

// Lazy-load the native TCP socket module so Web/PC bundlers (which cannot resolve
// a native module) keep working. Only native mobile imports it.
let TcpModule: any = null;
if (Platform.OS !== 'web') {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    TcpModule = require('react-native-tcp-socket');
  } catch {
    TcpModule = null;
  }
}

const DEFAULT_TCP_PORT = 49152;

// ---------- Length-prefixed framing (TCP is a stream, not message-based) ----------
const ENC = new TextEncoder();
const DEC = new TextDecoder();

function frameEvent(event: NetworkEvent): Uint8Array {
  const payload = ENC.encode(eventToJson(event));
  const len = new Uint8Array(4);
  len[0] = (payload.length >>> 24) & 0xff;
  len[1] = (payload.length >>> 16) & 0xff;
  len[2] = (payload.length >>> 8) & 0xff;
  len[3] = payload.length & 0xff;
  const out = new Uint8Array(4 + payload.length);
  out.set(len, 0);
  out.set(payload, 4);
  return out;
}

// Buffers raw TCP chunks and emits complete, framed events.
export class EventFramer {
  private buffer = new Uint8Array(0);
  private onEvent: (e: NetworkEvent) => void;

  constructor(onEvent: (e: NetworkEvent) => void) {
    this.onEvent = onEvent;
  }

  feed(chunk: string | Uint8Array | ArrayBuffer) {
    const bytes = typeof chunk === 'string' ? ENC.encode(chunk)
      : chunk instanceof Uint8Array ? chunk
      : new Uint8Array(chunk);
    const buf = new Uint8Array(this.buffer.length + bytes.length);
    buf.set(this.buffer, 0);
    buf.set(bytes, this.buffer.length);
    this.buffer = buf;
    while (this.buffer.length >= 4) {
      const len =
        (this.buffer[0] << 24) | (this.buffer[1] << 16) | (this.buffer[2] << 8) | this.buffer[3];
      if (len < 0 || len > 1024 * 1024) {
        this.buffer = this.buffer.slice(1); // resync on garbage
        continue;
      }
      if (this.buffer.length < 4 + len) break;
      const raw = DEC.decode(this.buffer.slice(4, 4 + len));
      this.buffer = this.buffer.slice(4 + len);
      const parsed = jsonToEvent(raw);
      if (parsed) this.onEvent(parsed);
    }
  }

  reset() { this.buffer = new Uint8Array(0); }
}

// ============================================================================
// 1. TCP LAN Transport (Native Mobile — Host & Client)
// ============================================================================
export class TcpLanTransport implements Transport {
  type: TransportType = 'tcp-lan';
  private listeners = new Set<(e: NetworkEvent) => void>();
  private reconnectListeners = new Set<() => void>();
  private reconnectTimer: any = null;
  private socket: any = null;
  private server: any = null;
  private clients = new Set<any>();
  private isHost = false;
  private connecting = false;
  private connected = false;
  private framer: EventFramer | null = null;

  async connect({
    roomId,
    player,
    isHost,
  }: { roomId: string; player: Player; isHost: boolean }) {
    this.isHost = isHost;
    void roomId;

    await savePlayer(player);

    if (Platform.OS === 'web' || !TcpModule) {
      // Web/PC without the native module: degrade to a no-op stub so the UI still boots.
      this.connected = true;
      return;
    }

    this.framer = new EventFramer((e) => this.listeners.forEach((l) => l(e)));

    if (isHost) {
      this.startHostServer();
    } else {
      this.connectToHost();
    }
  }

  // ---------- Host side ----------
  private startHostServer() {
    if (!TcpModule) return;
    try {
      this.server = TcpModule.createServer((socket: any) => {
        this.clients.add(socket);
        socket.on('data', (data: any) => {
          if (this.framer) this.framer.feed(data);
        });
        socket.on('close', () => this.clients.delete(socket));
        socket.on('error', () => this.clients.delete(socket));
      });
      this.server.listen(DEFAULT_TCP_PORT, () => {
        // listening; clients reach us on the hotspot gateway IP + port
      });
      this.connected = true;
    } catch {
      this.connected = false;
    }
  }

  private async connectToHost() {
    if (this.connecting || !TcpModule) return;
    this.connecting = true;
    // On the hotspot the host is the LAN gateway; try the common gateway first,
    // then fall back to a reconnect loop that tries progressively.
    const candidates = ['192.168.43.1', '192.168.1.1', '10.0.0.1', '192.168.0.1'];
    let attempt = 0;
    const tryNext = () => {
      if (this.connected || this.connecting === false) return;
      const host = candidates[attempt % candidates.length];
      attempt += 1;
      this.connectSocket(host);
      if (!this.connected) {
        setTimeout(tryNext, 1500);
      }
    };
    tryNext();
  }

  private connectSocket(host: string) {
    if (!TcpModule) return;
    try {
      this.socket = TcpModule.createConnection(
        { port: DEFAULT_TCP_PORT, host, reconnect: true, connectTimeout: 1000 },
        () => {
          this.connected = true;
          this.connecting = false;
          this.reconnectListeners.forEach((l) => l());
        },
      );
      this.socket.on('data', (data: any) => {
        if (this.framer) this.framer.feed(data);
      });
      this.socket.on('close', () => {
        this.connected = false;
        this.connecting = true;
        setTimeout(() => this.connectToHost(), 1500);
      });
      this.socket.on('error', () => {
        this.connected = false;
      });
    } catch {
      this.connected = false;
      this.connecting = true;
      setTimeout(() => this.connectToHost(), 1500);
    }
  }

  // ---------- Client & Host send ----------
  async send(event: NetworkEvent) {
    const framed = frameEvent(event);
    if (this.isHost) {
      // Host broadcasts to every connected client.
      this.clients.forEach((s: any) => {
        try {
          s.write(framed);
        } catch {
          // swallow per-client write failures
        }
      });
    } else if (this.socket) {
      try {
        this.socket.write(framed);
      } catch {
        // write failed; reconnect loop will retry
      }
    }
    return Promise.resolve();
  }

  async broadcast(event: NetworkEvent) {
    return this.send(event);
  }

  onEvent(listener: (e: NetworkEvent) => void) { this.listeners.add(listener); }
  offEvent(listener: (e: NetworkEvent) => void) { this.listeners.delete(listener); }
  onReconnect(listener: () => void) { this.reconnectListeners.add(listener); }

  isConnected() { return this.connected; }

  async reconnect() {
    if (this.isHost) {
      if (this.server) {
        try { this.server.close(); } catch (err) { console.error('Vapz: server close failed', err); }
        this.server = null;
        this.clients = new Set();
      }
      this.startHostServer();
    } else {
      this.connecting = false;
      this.connected = false;
      if (this.socket) { try { this.socket.destroy(); } catch (err) { console.error('Vapz: socket destroy failed', err); } this.socket = null; }
      this.connectToHost();
    }
  }

  private clearReconnectTimer() {
    if (this.reconnectTimer) { clearInterval(this.reconnectTimer); this.reconnectTimer = null; }
  }

  async disconnect() {
    this.clearReconnectTimer();
    this.connecting = false;
    this.connected = false;
    if (this.socket) { try { this.socket.destroy(); } catch (err) { console.error('Vapz: socket destroy failed', err); } this.socket = null; }
    if (this.server) { try { this.server.close(); } catch (err) { console.error('Vapz: server close failed', err); } this.server = null; }
    this.clients.forEach((s: any) => { try { s.destroy(); } catch (err) { console.error('Vapz: client destroy failed', err); } });
    this.clients = new Set();
  }
}

// ============================================================================
// 2. BroadcastChannel Transport (Web / PC Dev)
// ============================================================================
export class BroadcastChannelTransport implements Transport {
  type: TransportType = 'broadcast-channel';
  private channel: BroadcastChannel | null = null;
  private roomId: string | null = null;
  private listeners = new Set<(e: NetworkEvent) => void>();
  private reconnectListeners = new Set<() => void>();

  async connect({ roomId, player }: { roomId: string; player: Player; isHost: boolean }) {
    this.roomId = roomId;
    this.openChannel();
    await this.broadcast({ type: 'player-joined', player } as NetworkEvent);
    await savePlayer(player);
  }

  private openChannel() {
    if (!this.roomId || typeof BroadcastChannel === 'undefined') return;
    try {
      this.channel?.close();
      this.channel = new BroadcastChannel(`vapz-room-${this.roomId}`);
      this.channel.onmessage = (ev) => {
        const parsed = jsonToEvent(ev.data);
        if (parsed) this.listeners.forEach((l) => l(parsed));
      };
      this.channel.onmessageerror = () => {
        this.openChannel();
      };
    } catch {
      this.channel = null;
    }
  }

  async disconnect() {
    if (this.channel) {
      try {
        this.channel.close();
      } catch {
        this.channel = null;
      }
      this.channel = null;
    }
  }

  send(event: NetworkEvent) {
    if (!this.channel) return Promise.resolve();
    try {
      this.channel.postMessage(eventToJson(event));
    } catch {
      this.openChannel();
    }
    return Promise.resolve();
  }

  broadcast(event: NetworkEvent) {
    return this.send(event);
  }

  onEvent(listener: (e: NetworkEvent) => void) { this.listeners.add(listener); }
  offEvent(listener: (e: NetworkEvent) => void) { this.listeners.delete(listener); }
  onReconnect(listener: () => void) { this.reconnectListeners.add(listener); }

  isConnected() { return this.channel !== null; }

  async reconnect() {
    this.openChannel();
    this.reconnectListeners.forEach((listener) => listener());
  }
}

// ============================================================================
// 3. Mock In-Memory Transport (Pure in-memory, single-tab dev)
// ============================================================================
export class MockTransport implements Transport {
  type: TransportType = 'mock';
  private listeners = new Set<(e: NetworkEvent) => void>();
  private reconnectListeners = new Set<() => void>();
  private static bus = new Map<string, Set<(e: NetworkEvent) => void>>();
  private roomId = '';

  async connect({ roomId, player }: { roomId: string; player: Player; isHost: boolean }) {
    this.roomId = roomId;
    let subs = MockTransport.bus.get(roomId);
    if (!subs) { subs = new Set(); MockTransport.bus.set(roomId, subs); }
    subs.add((ev) => this.listeners.forEach((l) => l(ev)));
    await this.broadcast({ type: 'player-joined', player } as NetworkEvent);
    await savePlayer(player);
  }

  async disconnect() {
    MockTransport.bus.delete(this.roomId);
  }

  send(event: NetworkEvent) { return this.broadcast(event); }

  broadcast(event: NetworkEvent) {
    const subs = MockTransport.bus.get(this.roomId);
    if (subs) subs.forEach((cb) => cb(event));
    return Promise.resolve();
  }

  onEvent(listener: (e: NetworkEvent) => void) { this.listeners.add(listener); }
  offEvent(listener: (e: NetworkEvent) => void) { this.listeners.delete(listener); }
  onReconnect(listener: () => void) { this.reconnectListeners.add(listener); }

  isConnected() { return true; }
  async reconnect() {
    // In-memory transport has no persistent connection to restore.
    return;
  }
}

// ============================================================================
// Factory
// ============================================================================
export function createTransport(type: TransportType = Platform.OS === 'web' ? 'broadcast-channel' : 'mock'): Transport {
  switch (type) {
    case 'tcp-lan': return new TcpLanTransport();
    case 'broadcast-channel': return new BroadcastChannelTransport();
    case 'mock': return new MockTransport();
    default: return new MockTransport();
  }
}
