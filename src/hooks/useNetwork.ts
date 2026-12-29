import { useEffect, useRef, useCallback } from 'react';
import { createTransport } from '@/services/network/transport';
import { Transport, TransportType, NetworkEvent, Player } from '@/constants/types';

export function useNetwork(
  type: TransportType,
  config: { roomId: string; player: Player; isHost: boolean },
  onEvent: (e: NetworkEvent) => void,
  onReconnect?: () => void,
) {
  const transportRef = useRef<Transport | null>(null);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    const transport = createTransport(type);
    transportRef.current = transport;
    transport.onEvent((e) => onEventRef.current(e));
    if (onReconnect) transport.onReconnect(onReconnect);

    transport.connect(config).catch(console.error);
    return () => {
      transport.disconnect().catch(console.error);
      transportRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, config.roomId, config.player.id, config.isHost]);

  const send = useCallback((e: NetworkEvent) => transportRef.current?.send(e), []);
  const broadcast = useCallback((e: NetworkEvent) => transportRef.current?.broadcast(e), []);
  const isConnected = useCallback(() => transportRef.current?.isConnected() ?? false, []);
  const reconnect = useCallback(() => transportRef.current?.reconnect(), []);

  return { send, broadcast, isConnected, reconnect, transport: transportRef.current };
}
