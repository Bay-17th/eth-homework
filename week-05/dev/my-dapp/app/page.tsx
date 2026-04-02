import { WalletConnect } from '@/components/WalletConnect';
import { CounterApp } from '@/components/CounterApp';
import { EthTransfer } from '@/components/EthTransfer';

// ============================================================
// 메인 페이지
// ============================================================
// 이 페이지는 서버 컴포넌트입니다.
// 클라이언트 전용 기능(지갑 연결 등)은 WalletConnect 컴포넌트에서 처리합니다.
export default function Home() {
  return (
    <main className="min-h-screen p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center text-blue-700">Bay-17th dApp</h1>

      <div className="space-y-8">
        {/* 지갑 연결 컴포넌트 */}
        <section>
          <WalletConnect />
        </section>

        {/* ETH 전송 기능 */}
        <section>
          <EthTransfer />
        </section>

        {/* 기존 카운터 앱 */}
        <section>
          <CounterApp />
        </section>
      </div>
    </main>
  );
}
