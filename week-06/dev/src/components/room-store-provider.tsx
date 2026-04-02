"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import type { CreateFightRoomInput, FightRoom } from "@/lib/room-types";

type RoomStoreContextValue = {
  rooms: FightRoom[];
  hydrated: boolean;
  refreshRooms: () => Promise<void>;
  createRoomRecord: (input: CreateFightRoomInput) => Promise<FightRoom>;
  joinRoomRecord: (roomId: string, challengerWallet: string, joinTx: string) => Promise<FightRoom>;
  submitFightSetupRecord: (
    roomId: string,
    fighterWallet: string,
    agentId: string,
    prompt: string,
  ) => Promise<FightRoom>;
  startFightRecord: (roomId: string) => Promise<FightRoom>;
};

const RoomStoreContext = createContext<RoomStoreContextValue | null>(null);

async function readJson<T>(response: Response) {
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? `Request failed with status ${response.status}.`);
  }

  return response.json() as Promise<T>;
}

async function requestJson<T>(input: RequestInfo, init?: RequestInit) {
  const response = await fetch(input, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  return readJson<T>(response);
}

function upsertRoom(currentRooms: FightRoom[], nextRoom: FightRoom) {
  const roomIndex = currentRooms.findIndex((room) => room.id === nextRoom.id);

  if (roomIndex === -1) {
    return [nextRoom, ...currentRooms];
  }

  return currentRooms.map((room, index) => (index === roomIndex ? nextRoom : room));
}

export function RoomStoreProvider({ children }: { children: React.ReactNode }) {
  const [rooms, setRooms] = useState<FightRoom[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const refreshRooms = useCallback(async () => {
    const nextRooms = await requestJson<FightRoom[]>("/api/rooms");
    setRooms(nextRooms);
    setHydrated(true);
  }, []);

  useEffect(() => {
    let active = true;

    void requestJson<FightRoom[]>("/api/rooms").then((nextRooms) => {
      if (!active) {
        return;
      }

      setRooms(nextRooms);
      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<RoomStoreContextValue>(
    () => ({
      rooms,
      hydrated,
      refreshRooms,
      createRoomRecord: async (input) => {
        const room = await requestJson<FightRoom>("/api/rooms", {
          method: "POST",
          body: JSON.stringify(input),
        });

        setRooms((currentRooms) => upsertRoom(currentRooms, room));
        return room;
      },
      joinRoomRecord: async (roomId, challengerWallet, joinTx) => {
        const room = await requestJson<FightRoom>(`/api/rooms/${roomId}/join`, {
          method: "POST",
          body: JSON.stringify({ challengerWallet, joinTx }),
        });

        setRooms((currentRooms) => upsertRoom(currentRooms, room));
        return room;
      },
      submitFightSetupRecord: async (roomId, fighterWallet, agentId, prompt) => {
        const room = await requestJson<FightRoom>(`/api/rooms/${roomId}/fight`, {
          method: "POST",
          body: JSON.stringify({ fighterWallet, agentId, prompt }),
        });

        setRooms((currentRooms) => upsertRoom(currentRooms, room));
        return room;
      },
      startFightRecord: async (roomId) => {
        const room = await requestJson<FightRoom>(`/api/rooms/${roomId}/fight`, {
          method: "POST",
          body: JSON.stringify({ action: "start" }),
        });

        setRooms((currentRooms) => upsertRoom(currentRooms, room));
        return room;
      },
    }),
    [hydrated, refreshRooms, rooms],
  );

  return <RoomStoreContext.Provider value={value}>{children}</RoomStoreContext.Provider>;
}

export function useRoomStore() {
  const context = useContext(RoomStoreContext);

  if (!context) {
    throw new Error("useRoomStore must be used inside RoomStoreProvider");
  }

  return context;
}
