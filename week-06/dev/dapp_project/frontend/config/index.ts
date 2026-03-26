import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Memorial NFT',
  projectId: 'YOUR_PROJECT_ID', // 나중에 실제 배포 시 WalletConnect에서 발급받아 입력
  chains: [sepolia],
  ssr: true, // Next.js App Router를 위한 설정
});