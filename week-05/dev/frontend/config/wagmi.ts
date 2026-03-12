import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

// WalletConnect Cloud에서 발급받은 Project ID로 교체하세요
// https://cloud.walletconnect.com
const WALLETCONNECT_PROJECT_ID = 'YOUR_PROJECT_ID';

export const config = getDefaultConfig({
  appName: 'Week 5 dApp',
  projectId: WALLETCONNECT_PROJECT_ID,
  chains: [sepolia],
});
