"use client";

import { useReadContract } from "wagmi";

import { arenaEscrowAbi, arenaEscrowAddress } from "@/lib/arena-contract";
import { arenaChain } from "@/lib/wagmi";

export function useRoomContractStats() {
  const enabled = Boolean(arenaEscrowAddress);
  const address = arenaEscrowAddress ?? "0x0000000000000000000000000000000000000000";

  const { data: totalRooms } = useReadContract({
    abi: arenaEscrowAbi,
    address,
    chainId: arenaChain.id,
    functionName: "totalRooms",
    query: { enabled },
  });

  const { data: openRoomsCount } = useReadContract({
    abi: arenaEscrowAbi,
    address,
    chainId: arenaChain.id,
    functionName: "openRoomsCount",
    query: { enabled },
  });

  const { data: totalJoinedRooms } = useReadContract({
    abi: arenaEscrowAbi,
    address,
    chainId: arenaChain.id,
    functionName: "totalJoinedRooms",
    query: { enabled },
  });

  return {
    totalRooms: typeof totalRooms === "bigint" ? totalRooms.toString() : "--",
    openRoomsCount: typeof openRoomsCount === "bigint" ? openRoomsCount.toString() : "--",
    totalJoinedRooms: typeof totalJoinedRooms === "bigint" ? totalJoinedRooms.toString() : "--",
  };
}
