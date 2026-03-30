"use client";

import * as React from 'react';
import {
  RainbowKitProvider,
  getDefaultConfig,
} from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { sepolia } from 'wagmi/chains';

// 🌟 WalletConnect 프로젝트 ID가 필요합니다. (클라우드에서 무료 발급 가능, 없으면 임시 문자열 사용)
const projectId = 'c5928702efa8ed692d6f1be26be4ae84';

const config = getDefaultConfig({
  appName: 'ETH Binary Prediction',
  projectId: projectId,
  chains: [sepolia],
  ssr: true, // 🌟 Next.js 환경에서 하이드레이션 에러를 막는 핵심 옵션!
});

const queryClient = new QueryClient();

export function Providers({ children }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}