"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { RaffleInfo } from "@/components/RaffleInfo";
import { BuyTicket } from "@/components/BuyTicket";
import { ClaimRefund } from "@/components/ClaimRefund";
import { OwnerPanel } from "@/components/OwnerPanel";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-yellow-400">RafflePool</h1>
            <p className="text-xs text-gray-400">ETH 래플 • Sepolia</p>
          </div>
          <ConnectButton />
        </div>
      </header>

      {/* Main */}
      <main className="max-w-lg mx-auto px-4 py-8 space-y-6">
        {/* Raffle Info Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-sm text-gray-400 font-medium mb-4">래플 정보</h2>
          <RaffleInfo />
        </div>

        {/* Claim / Refund - 해당 유저에게만 표시 */}
        <ClaimRefund />

        {/* Buy Ticket Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-sm text-gray-400 font-medium mb-4">티켓 구매</h2>
          <BuyTicket />
        </div>

        {/* Owner Panel */}
        <OwnerPanel />

        {/* How It Works */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-sm text-gray-400 font-medium mb-4">이용 방법</h2>
          <ol className="space-y-2 text-sm text-gray-300">
            <li className="flex gap-2">
              <span className="text-yellow-400 font-bold">1.</span>
              지갑을 연결하고 티켓을 구매하세요. (ETH)
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400 font-bold">2.</span>
              마감 또는 매진 후 오너가 당첨자를 추첨합니다.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400 font-bold">3.</span>
              당첨되면 전체 상금 풀을 수령할 수 있습니다!
            </li>
          </ol>
        </div>
      </main>
    </div>
  );
}
