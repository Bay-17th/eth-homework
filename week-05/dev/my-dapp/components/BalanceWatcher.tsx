'use client';

import { useEffect, useRef, useState } from 'react';
import { useAccount, useBalance } from 'wagmi';
import { formatEther } from 'viem';

export default function BalanceWatcher() {
  const { address, isConnected } = useAccount();
  const { data: balance } = useBalance({
    address,
    query: {
      enabled: isConnected,
      refetchInterval: 10_000, // 10초마다 잔액 갱신
    },
  });

  const prevBalance = useRef<bigint | undefined>();
  const [diff, setDiff] = useState<string | null>(null);

  useEffect(() => {
    if (balance?.value !== undefined && prevBalance.current !== undefined) {
      const change = balance.value - prevBalance.current;
      if (change !== 0n) {
        const sign = change > 0n ? '+' : '';
        setDiff(`${sign}${formatEther(change)} ETH`);
        const timer = setTimeout(() => setDiff(null), 5000);
        return () => clearTimeout(timer);
      }
    }
    prevBalance.current = balance?.value;
  }, [balance?.value]);

  if (!isConnected) return null;

  return (
    <div className="p-6 border rounded-2xl bg-gray-900 text-white w-full max-w-md shadow-xl">
      <h2 className="text-xl font-bold mb-3">잔액 모니터</h2>

      <div className="text-3xl font-black text-blue-400">
        {balance ? `${Number(balance.formatted).toFixed(6)} ${balance.symbol}` : '로딩 중...'}
      </div>

      {diff && (
        <p
          className={`mt-2 text-sm font-semibold animate-pulse ${
            diff.startsWith('+') ? 'text-green-400' : 'text-red-400'
          }`}
        >
          {diff}
        </p>
      )}

      <p className="text-xs text-gray-500 mt-3">10초마다 자동 갱신</p>
    </div>
  );
}
