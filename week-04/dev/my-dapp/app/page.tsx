import { WalletConnect } from '@/components/WalletConnect';
import { Counter } from '@/components/Counter';

export default function Home() {
  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-gray-900">Bay-17th 과제</h1>

        {/* 1. 지갑 연결 컴포넌트 */}
        <WalletConnect />

        {/* 2. 카운터 컨트랙트 컴포넌트 */}
        <Counter />
      </div>
    </main>
  );
}