import Counter from '@/components/Counter';
import CustomConnectButton from '@/components/CustomConnectButton';
import SendETH from '@/components/SendETH';
import NetworkSwitcher from '@/components/NetworkSwitcher';
import BalanceWatcher from '@/components/BalanceWatcher';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <h1 className="text-3xl font-bold">Bay-17th dApp</h1>
          <CustomConnectButton />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <BalanceWatcher />
          <NetworkSwitcher />
          <SendETH />
          <Counter />
        </div>
      </div>
    </main>
  );
}
