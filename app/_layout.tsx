import "fast-text-encoding";
import React from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { initDb, getRoom } from '@/db/storage';
import { useGameStore, setBroadcast } from '@/hooks/useGameStore';
import { createTransport } from '@/services/network/transport';
import { TransportType, NetworkEvent } from '@/constants/types';

export default function RootLayout() {
  const { player, roomId, isHost, handleEvent, setIsHost } =
    useGameStore();
  const transportRef = React.useRef<any>(null);
  const roomIdRef = React.useRef<string>('');
  const playerIdRef = React.useRef<string>('');

  // Choose the active environment transport.
  const transportType: TransportType =
    Platform.OS === 'web' ? 'broadcast-channel' : 'tcp-lan';

  React.useEffect(() => {
    initDb().then(() => console.log('Vapz: SQLite/storage initialized'));
  }, []);

  // Wire the transport once and (re)connect the local player whenever the
  // room/player/host identity changes. Refs prevent reconnect loops when the
  // store re-renders for unrelated reasons.
  React.useEffect(() => {
    const transport = createTransport(transportType);
    transportRef.current = transport;
    setBroadcast((e) => transport.broadcast(e));

    transport.onEvent((e) => {
      handleEvent(e);
    });

    const connectPlayer = async () => {
      if (!player) return;
      // Skip reconnect when nothing changed.
      if (playerIdRef.current === player.id && roomIdRef.current === roomId) return;
      const room = roomId || player.id;
      roomIdRef.current = room;
      playerIdRef.current = player.id;
      await transport
        .connect({ roomId: room, player, isHost })
        .catch((err: Error) => console.error('Vapz transport connect failed:', err));
      setIsHost(isHost);
      // Announce our presence so the host lobby updates (guest side). Host
      // announcing itself is harmless (addPlayer dedupes by id).
      try {
        await transport.broadcast({ type: 'player-joined', player } as NetworkEvent);
      } catch (err) {
        console.error('Vapz: failed to broadcast player-joined', err);
      }

      // If this device was already in a room, restore it so a crash/relaunch
      // doesn't lose the night. Also push full state so guests can resync.
      if (roomId) {
        try {
          const room = await getRoom(roomId);
          if (room && room.players.some((p) => p.id === player.id)) {
            void transport.broadcast({ type: 'sync-state', state: {
              player,
              connectedPlayers: room.players,
              roomId,
              gameId: room.gameId,
              status: room.status,
              impostorRoles: room.gameState?.impostorRoles,
              impostorWordPair: room.gameState?.impostorWordPair,
              impostorFellows: room.gameState?.impostorFellows,
              votes: room.gameState?.votes,
              voteRevealed: room.gameState?.voteRevealed,
            } } as NetworkEvent);
          }
        } catch (err) {
          console.error('Vapz: failed to restore room', err);
        }
      }
    };

    connectPlayer();

    return () => {
      transport.disconnect().catch(console.error);
      transportRef.current = null;
      setBroadcast(() => Promise.resolve());
    };
    // Re-create the transport only when its type changes; reconnect is driven
    // by player/roomId/isHost via the effect above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transportType, player, roomId, isHost, setBroadcast, handleEvent, setIsHost]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom', contentStyle: { backgroundColor: '#FFF7F2' } }}>
          <Stack.Screen name="index" options={{ title: 'Home' }} />
          <Stack.Screen name="create" options={{ title: 'Create Room' }} />
          <Stack.Screen name="join" options={{ title: 'Join Room' }} />
          <Stack.Screen name="host" options={{ title: 'Host Room' }} />
          <Stack.Screen name="player" options={{ title: 'Player' }} />
          <Stack.Screen name="hub" options={{ title: 'Game Hub' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="decks" options={{ title: 'Custom Cards & Decks' }} />
          <Stack.Screen name="roster" options={{ title: 'Saved Players' }} />
          <Stack.Screen name="games/[game]" options={{ title: 'Game' }} />
        </Stack>
        <StatusBar style="dark" animated />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

