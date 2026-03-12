'use client';

import { useAccount, useBalance } from "wagmi";

export function BalanceCard() {
  const { address, isConnected } = useAccount();
  const { data: balance } = useBalance({ address });

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">내 잔액</p>
      <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-zinc-100">
        {isConnected && balance
          ? `${parseFloat(balance.formatted).toFixed(4)} ${balance.symbol}`
          : "— ETH"}
      </p>
      <p className="mt-1 text-sm text-zinc-400 dark:text-zinc-500">
        {isConnected && address ? address : "지갑을 연결해주세요"}
      </p>
    </div>
  );
}
