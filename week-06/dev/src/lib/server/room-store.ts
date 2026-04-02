import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { getAgentPreset } from "@/lib/agent-presets";
import { getRaceChallengeById, pickRaceChallenge } from "@/lib/server/challenge-bank";
import { runFightWithGPT } from "@/lib/server/openai-battle";
import type { CreateFightRoomInput, FightRoom } from "@/lib/room-types";

const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(STORE_DIR, "fight-rooms.json");

let mutationQueue = Promise.resolve();

async function ensureStoreDirectory() {
  await mkdir(STORE_DIR, { recursive: true });
}

async function readRoomsFromDisk() {
  try {
    const raw = await readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) ? (parsed as FightRoom[]) : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

async function writeRooms(rooms: FightRoom[]) {
  await ensureStoreDirectory();

  const tempFile = `${STORE_FILE}.tmp`;
  const payload = `${JSON.stringify(rooms, null, 2)}\n`;

  await writeFile(tempFile, payload, "utf8");
  await rename(tempFile, STORE_FILE);
}

async function queueMutation<T>(callback: () => Promise<T>) {
  const nextOperation = mutationQueue.then(callback, callback);
  mutationQueue = nextOperation.then(
    () => undefined,
    () => undefined,
  );

  return nextOperation;
}

export async function listFightRooms() {
  return readRoomsFromDisk();
}

export async function createFightRoom(input: CreateFightRoomInput) {
  return queueMutation(async () => {
    const rooms = await readRoomsFromDisk();
    const challenge = pickRaceChallenge(input.id);

    if (rooms.some((room) => room.id === input.id)) {
      throw new Error("Room already exists.");
    }

    const nextRoom: FightRoom = {
      id: input.id,
      title: input.title,
      chain: "Sepolia",
      stakeEth: input.stakeEth,
      status: "Open",
      creatorWallet: input.creatorWallet,
      challengerWallet: null,
      createdAt: new Date().toISOString(),
      reservationTx: input.reservationTx,
      joinTx: null,
      challengeId: challenge.id,
      challengeTitle: challenge.title,
      challengePrompt: challenge.prompt,
      creatorAgentId: null,
      creatorPrompt: null,
      challengerAgentId: null,
      challengerPrompt: null,
      fightStartedAt: null,
      creatorFinalAnswer: null,
      challengerFinalAnswer: null,
      creatorDurationMs: null,
      challengerDurationMs: null,
      revealedAnswer: null,
      creatorBattleOutput: null,
      challengerBattleOutput: null,
      judgeModel: null,
      winnerWallet: null,
      fightSummary: null,
    };

    await writeRooms([nextRoom, ...rooms]);
    return nextRoom;
  });
}

export async function joinFightRoom(
  roomId: string,
  challengerWallet: string,
  joinTx: string,
) {
  return queueMutation(async () => {
    const rooms = await readRoomsFromDisk();
    let updatedRoom: FightRoom | null = null;

    const nextRooms = rooms.map((room) => {
      if (room.id !== roomId) {
        return room;
      }

      if (room.status !== "Open") {
        throw new Error("Room is no longer open.");
      }

      if (room.creatorWallet.toLowerCase() === challengerWallet.toLowerCase()) {
        throw new Error("Creator cannot join own room.");
      }

      updatedRoom = {
        ...room,
        status: "Matched",
        challengerWallet,
        joinTx,
        challengeId: room.challengeId,
        challengeTitle: room.challengeTitle,
        challengePrompt: room.challengePrompt,
        creatorAgentId: null,
        creatorPrompt: null,
        challengerAgentId: null,
        challengerPrompt: null,
        fightStartedAt: null,
        creatorFinalAnswer: null,
        challengerFinalAnswer: null,
        creatorDurationMs: null,
        challengerDurationMs: null,
        revealedAnswer: null,
        creatorBattleOutput: null,
        challengerBattleOutput: null,
        judgeModel: null,
        winnerWallet: null,
        fightSummary: null,
      };

      return updatedRoom;
    });

    if (!updatedRoom) {
      throw new Error("Room not found.");
    }

    await writeRooms(nextRooms);
    return updatedRoom;
  });
}

export async function submitFightConfiguration(
  roomId: string,
  fighterWallet: string,
  agentId: string,
  prompt: string,
) {
  return queueMutation(async () => {
    const rooms = await readRoomsFromDisk();
    let updatedRoom: FightRoom | null = null;

    const nextRooms = rooms.map((room) => {
      if (room.id !== roomId) {
        return room;
      }

      if (room.status !== "Matched" || !room.challengerWallet) {
        throw new Error("Fight is not ready for this room.");
      }

      const normalizedWallet = fighterWallet.toLowerCase();
      const isCreator = room.creatorWallet.toLowerCase() === normalizedWallet;
      const isChallenger = room.challengerWallet.toLowerCase() === normalizedWallet;

        if (!isCreator && !isChallenger) {
          throw new Error("Only matched players can submit a configuration.");
        }

      if (isCreator && room.creatorAgentId) {
        throw new Error("Creator configuration already submitted.");
      }

      if (isChallenger && room.challengerAgentId) {
        throw new Error("Challenger configuration already submitted.");
      }

      const nextRoom: FightRoom = {
        ...room,
        creatorAgentId: isCreator ? agentId : room.creatorAgentId,
        creatorPrompt: isCreator ? prompt : room.creatorPrompt,
        challengerAgentId: isChallenger ? agentId : room.challengerAgentId,
        challengerPrompt: isChallenger ? prompt : room.challengerPrompt,
      };

      updatedRoom = nextRoom;
      return nextRoom;
    });

    if (!updatedRoom) {
      throw new Error("Room not found.");
    }

    await writeRooms(nextRooms);
    return updatedRoom;
  });
}

export async function startFight(roomId: string) {
  return queueMutation(async () => {
    const rooms = await readRoomsFromDisk();
    const room = rooms.find((candidateRoom) => candidateRoom.id === roomId);

    if (!room) {
      throw new Error("Room not found.");
    }

      if (room.status !== "Matched" || !room.challengerWallet) {
        throw new Error("Fight is not ready for this room.");
      }

    if (room.fightStartedAt) {
      return room;
    }

      if (!room.creatorAgentId || !room.creatorPrompt || !room.challengerAgentId || !room.challengerPrompt || !room.challengerWallet) {
        throw new Error("Both players must choose an agent and submit a prompt first.");
      }

      const challenge = getRaceChallengeById(room.challengeId);

      if (!challenge) {
        throw new Error("Challenge definition is missing.");
      }

      const creatorAgent = getAgentPreset(room.creatorAgentId);
      const challengerAgent = getAgentPreset(room.challengerAgentId);

    if (!creatorAgent || !challengerAgent) {
      throw new Error("Selected agent preset is invalid.");
    }

      const battleResult = await runFightWithGPT({
        creatorAgent,
        creatorPrompt: room.creatorPrompt,
        challengerAgent,
        challengerPrompt: room.challengerPrompt,
        challengeTitle: room.challengeTitle,
        challengePrompt: room.challengePrompt,
        expectedAnswer: challenge.expectedAnswer,
      });

      const finalizedRoom: FightRoom = {
        ...room,
        fightStartedAt: new Date().toISOString(),
        creatorFinalAnswer: battleResult.creatorFinalAnswer,
        challengerFinalAnswer: battleResult.challengerFinalAnswer,
        creatorDurationMs: battleResult.creatorDurationMs,
        challengerDurationMs: battleResult.challengerDurationMs,
        revealedAnswer: challenge.expectedAnswer,
        creatorBattleOutput: battleResult.creatorReasoning,
        challengerBattleOutput: battleResult.challengerReasoning,
        judgeModel: battleResult.judgeModel,
        winnerWallet:
        battleResult.winner === "creator"
          ? room.creatorWallet
          : battleResult.winner === "challenger"
            ? room.challengerWallet
            : null,
      fightSummary: battleResult.summary,
    };

    const persistedRooms = rooms.map((existingRoom) =>
      existingRoom.id === finalizedRoom.id ? finalizedRoom : existingRoom,
    );

    await writeRooms(persistedRooms);
    return finalizedRoom;
  });
}
