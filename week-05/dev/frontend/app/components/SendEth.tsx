'use client';

import { useState } from 'react';
import { useSendTransaction, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';

export function SendEth() {
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');

  const { sendTransaction, data: hash, isPending } = useSendTransaction();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendTransaction({ to: to as `0x${string}`, value: parseEther(amount) });
  };

  return (
    <div className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
        ETH 전송
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* 받는 주소 */}
        <div>
          <label
            htmlFor="to"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            받는 주소
          </label>
          <input
            id="to"
            type="text"
            placeholder="0x..."
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500"
          />
        </div>

        {/* 금액 */}
        <div>
          <label
            htmlFor="amount"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            금액 (ETH)
          </label>
          <input
            id="amount"
            type="text"
            placeholder="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500"
          />
        </div>

        {/* 전송 버튼 */}
        <button
          type="submit"
          disabled={!to || !amount || isPending}
          className="mt-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-700 dark:disabled:text-zinc-500"
        >
          {isPending ? '전송 중...' : '전송'}
        </button>
      </form>

      {/* 트랜잭션 상태 표시 */}
      <div className="mt-4 space-y-2">
        {hash && (
          <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800">
            <p className="text-xs text-zinc-500">트랜잭션 해시</p>
            <p className="mt-1 break-all font-mono text-xs text-zinc-700 dark:text-zinc-300">
              {hash}
            </p>
          </div>
        )}

        {isConfirming && (
          <div className="flex items-center gap-2 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400">
            트랜잭션 확인 중...
          </div>
        )}

        {isSuccess && (
          <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
            트랜잭션 완료!
          </div>
        )}
      </div>
    </div>
  );
}
