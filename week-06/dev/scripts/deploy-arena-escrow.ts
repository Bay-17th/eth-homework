import { network } from "hardhat";

const { viem } = await network.connect();

const [deployer] = await viem.getWalletClients();

if (!deployer) {
  throw new Error("No deployer account configured for Sepolia.");
}

console.log("Deploying BlockArenaEscrow from", deployer.account.address);

const contract = await viem.deployContract("BlockArenaEscrow");

console.log("BlockArenaEscrow deployed to:", contract.address);
console.log("Use this in your frontend env:");
console.log(`NEXT_PUBLIC_ARENA_ESCROW_ADDRESS=${contract.address}`);
