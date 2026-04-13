import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { sepolia, hardhat } from "wagmi/chains";

export const config = getDefaultConfig({
  appName: "MilestoneFunding",
  projectId: "YOUR_WALLETCONNECT_PROJECT_ID", // https://cloud.walletconnect.com
  chains: [sepolia],
  ssr: true,
});
