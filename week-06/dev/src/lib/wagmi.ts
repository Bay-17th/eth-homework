import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { sepolia } from "wagmi/chains";

export const arenaChain = sepolia;

const rpcUrl = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL;
const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

if (!rpcUrl) {
  throw new Error("NEXT_PUBLIC_SEPOLIA_RPC_URL is required.");
}

if (!walletConnectProjectId) {
  throw new Error("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is required.");
}

export const wagmiConfig = getDefaultConfig({
  appName: "Block Arena",
  projectId: walletConnectProjectId,
  chains: [arenaChain],
  ssr: true,
  transports: {
    [arenaChain.id]: http(rpcUrl),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
