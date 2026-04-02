"use client";

import { useState } from "react";
import { usePublicClient, useWriteContract } from "wagmi";

import {
  arenaEscrowAbi,
  arenaEscrowAddress,
  getArenaRoomKey,
  isArenaContractConfigured,
  parseMatchPotToWei,
} from "@/lib/arena-contract";
import { arenaChain } from "@/lib/wagmi";

type RoomContractAction = "create" | "join" | null;

function assertHash(hash: `0x${string}` | null): `0x${string}` {
  if (!hash) {
    throw new Error("지갑이 트랜잭션 해시를 반환하지 않았습니다.");
  }

  return hash as `0x${string}`;
}

export function useRoomContractActions() {
  const publicClient = usePublicClient({ chainId: arenaChain.id });
  const { writeContractAsync } = useWriteContract();
  const [pendingAction, setPendingAction] = useState<RoomContractAction>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  async function withReceipt(
    action: RoomContractAction,
    writer: () => Promise<`0x${string}`>,
  ) {
    if (!publicClient) {
      throw new Error("Sepolia 퍼블릭 클라이언트가 아직 준비되지 않았습니다.");
    }

    setPendingAction(action);
    setErrorText(null);

    try {
      const hash = await writer();
      await publicClient.waitForTransactionReceipt({ hash });
      return hash;
    } catch (error) {
      setErrorText(error instanceof Error ? error.message : "컨트랙트 호출에 실패했습니다.");
      throw error;
    } finally {
      setPendingAction(null);
    }
  }

  return {
    contractEnabled: isArenaContractConfigured(),
    contractAddress: arenaEscrowAddress,
    pendingAction,
    errorText,
    createRoomOnchain: async (roomId: string, stakeEth: string) => {
      const contractAddress = arenaEscrowAddress;

      if (!contractAddress) {
        throw new Error("컨트랙트 주소가 설정되지 않았습니다.");
      }

      return withReceipt("create", async () =>
        assertHash(
          await writeContractAsync({
            abi: arenaEscrowAbi,
            address: contractAddress,
            args: [getArenaRoomKey(roomId)],
            chainId: arenaChain.id,
            functionName: "createRoom",
            value: parseMatchPotToWei(`${stakeEth} ETH`),
          }),
        ),
      );
    },
    joinRoomOnchain: async (roomId: string, stakeEth: string) => {
      const contractAddress = arenaEscrowAddress;

      if (!contractAddress) {
        throw new Error("컨트랙트 주소가 설정되지 않았습니다.");
      }

      return withReceipt("join", async () =>
        assertHash(
          await writeContractAsync({
            abi: arenaEscrowAbi,
            address: contractAddress,
            args: [getArenaRoomKey(roomId)],
            chainId: arenaChain.id,
            functionName: "joinRoom",
            value: parseMatchPotToWei(`${stakeEth} ETH`),
          }),
        ),
      );
    },
  };
}
