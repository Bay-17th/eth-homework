// frontend/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers'; // 방금 만든 설정 파일 불러오기

export const metadata: Metadata = {
  title: '추모 NFT 갤러리',
  description: '소중한 기억을 영구히 기록하세요.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        {/* Providers로 전체 앱을 감싸주기! */}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}