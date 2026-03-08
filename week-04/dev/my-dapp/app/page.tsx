import { WalletConnect } from '@/components/WalletConnect';
import { CreatePool } from '@/components/CreatePool';
import { AddLiquidity } from '@/components/AddLiquidity';
import { Swap } from '@/components/Swap';
import { TokenBalances } from '@/components/TokenBalances';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#2c2c2e] py-10 px-4">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-center gap-3 mb-6">
          <img src="/chick.png" alt="" className="w-14 h-14" />
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Bay-17th dApp
            </h1>
            <p className="text-[#999] text-xs">
              Uniswap V3 on Sepolia
            </p>
            <p className="text-[#F5A623] text-[10px] font-medium">
              @summersurf0452
            </p>
          </div>
        </div>

        <div className="flex justify-center mb-6">
          <WalletConnect />
        </div>

        <div className="space-y-3">
          <TokenBalances />
          <CreatePool />
          <AddLiquidity />
          <Swap />
        </div>

      </div>
    </main>
  );
}
