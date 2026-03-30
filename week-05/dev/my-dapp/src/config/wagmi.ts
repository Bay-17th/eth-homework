import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { http } from 'wagmi'
import { mainnet, sepolia } from 'wagmi/chains'

export const walletConnectProjectId =
  import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ?? 'your-actual-project-id'

export const isWalletConnectProjectIdConfigured =
  walletConnectProjectId !== 'your-actual-project-id'

export const config = getDefaultConfig({
  appName: 'Week 5 RainbowKit Wallet',
  projectId: walletConnectProjectId,
  chains: [sepolia, mainnet],
  transports: {
    [sepolia.id]: http(),
    [mainnet.id]: http(),
  },
})
