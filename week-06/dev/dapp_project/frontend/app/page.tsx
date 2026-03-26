// frontend/app/page.tsx
'use client';

import GallerySection from '@/component/GallerySection';
import MintSection from '@/component/MintSection';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <main className="flex min-h-screen flex-col items-center p-10 bg-gray-50 text-gray-800">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg text-center">
        
        {/* 헤더 부분 */}
        <h1 className="text-3xl font-bold mb-2 text-slate-800">추모 NFT 갤러리 🕊️</h1>
        <p className="text-gray-500 mb-8 text-sm">소중한 존재와의 기억을 블록체인에 영구히 기록하세요.</p>

        {/* 지갑 연결 버튼 */}
        <div className="flex justify-center mb-6">
          <ConnectButton />
        </div>

        {/* 지갑이 연결되면 아래 우리가 쪼갠 컴포넌트들을 보여줍니다 */}
        {isConnected && (
          <>
            <MintSection />
            <GallerySection />
          </>
        )}

      </div>
    </main>
  );
}