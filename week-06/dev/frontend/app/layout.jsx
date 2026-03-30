import { Providers } from './providers';

export const metadata = {
  title: 'ETH Binary Options',
  description: 'Predict ETH price and win!',
};

// 🌟 여기를 수정했습니다! (타입스크립트 문법 제거)
export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, padding: 0 }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}