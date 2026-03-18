import { createConfig, http } from "wagmi";
import { sepolia, mainnet } from "wagmi/chains";
import { injected } from "wagmi/connectors";

export const config = createConfig({
  chains: [sepolia, mainnet],
  connectors: [injected({ target: "metaMask" })],
  transports: {
    [sepolia.id]: http(),
    [mainnet.id]: http(),
  },
});
