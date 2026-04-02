import { isAddress, keccak256, parseEther, stringToHex, type Hex } from "viem";

const configuredAddress = process.env.NEXT_PUBLIC_ARENA_ESCROW_ADDRESS;

export const arenaEscrowAddress =
  configuredAddress && isAddress(configuredAddress) ? configuredAddress : null;

export const arenaEscrowAbi = [
  {
    type: "function",
    stateMutability: "view",
    name: "totalRooms",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    stateMutability: "view",
    name: "openRoomsCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    stateMutability: "view",
    name: "totalJoinedRooms",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    stateMutability: "payable",
    name: "createRoom",
    inputs: [{ name: "roomKey", type: "bytes32" }],
    outputs: [],
  },
  {
    type: "function",
    stateMutability: "payable",
    name: "joinRoom",
    inputs: [{ name: "roomKey", type: "bytes32" }],
    outputs: [],
  },
  {
    type: "function",
    stateMutability: "view",
    name: "getRoom",
    inputs: [{ name: "roomKey", type: "bytes32" }],
    outputs: [
      {
        components: [
          { name: "creator", type: "address" },
          { name: "challenger", type: "address" },
          { name: "stake", type: "uint256" },
          { name: "state", type: "uint8" },
        ],
        name: "",
        type: "tuple",
      },
    ],
  },
] as const;

export function getArenaRoomKey(roomId: string): Hex {
  return keccak256(stringToHex(roomId));
}

export function parseMatchPotToWei(pot: string) {
  return parseEther(pot.replace(" ETH", ""));
}

export function isArenaContractConfigured() {
  return arenaEscrowAddress !== null;
}
