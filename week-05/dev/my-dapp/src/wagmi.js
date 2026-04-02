import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { sepolia } from "wagmi/chains";

const WALLETCONNECT_PROJECT_ID = "6cf181bf2b529521b15d8a6dc8ad945d";

export const config = getDefaultConfig({
  appName: "ETH Transfer dApp",
  projectId: WALLETCONNECT_PROJECT_ID,
  chains: [sepolia],
  ssr: false,
});
