'use client';

import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { useState } from 'react';
import lpAbi from '../abi/LiquidityProvider.json';
import { CONTRACTS } from '@/config/contracts';

export function CreatePool() {
  const [tokenA, setTokenA] = useState<string>(CONTRACTS.BAY_TOKEN);
  const [tokenB, setTokenB] = useState<string>(CONTRACTS.STAR_TOKEN);

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const handleCreatePool = () => {
    writeContract({
      address: CONTRACTS.LIQUIDITY_PROVIDER,
      abi: lpAbi,
      functionName: 'createPool',
      args: [tokenA as `0x${string}`, tokenB as `0x${string}`, 3000],
    });
  };

  return (
    <div className="bg-[#3a3a3c] border border-[#4a4a4c] rounded-lg p-4">
      <h2 className="text-sm font-semibold text-[#ddd] mb-3 tracking-tight">풀 생성</h2>

      <label className="block text-[10px] font-medium text-[#F5A623] mb-1">Token A</label>
      <input
        value={tokenA}
        onChange={e => setTokenA(e.target.value)}
        className="w-full px-3 py-2 bg-[#333335] border border-[#4a4a4c] rounded-md text-xs font-mono text-[#ccc] mb-2 focus:outline-none focus:ring-1 focus:ring-[#F5A623] focus:border-[#F5A623]"
      />

      <label className="block text-[10px] font-medium text-[#F5A623] mb-1">Token B</label>
      <input
        value={tokenB}
        onChange={e => setTokenB(e.target.value)}
        className="w-full px-3 py-2 bg-[#333335] border border-[#4a4a4c] rounded-md text-xs font-mono text-[#ccc] mb-3 focus:outline-none focus:ring-1 focus:ring-[#F5A623] focus:border-[#F5A623]"
      />

      <button
        onClick={handleCreatePool}
        disabled={isPending || isConfirming}
        className="w-full py-2.5 bg-[#F5A623] hover:bg-[#e09515] text-[#2c2c2e] text-sm font-semibold rounded-md transition-colors disabled:bg-[#4a4a4c] disabled:text-[#777] disabled:cursor-not-allowed"
      >
        {isPending ? '서명 대기 중...' : isConfirming ? '처리 중...' : '풀 생성'}
      </button>

      {isSuccess && (
        <div className="mt-2 p-2.5 bg-[#333335] border border-[#4a4a4c] rounded-md">
          <p className="text-xs text-[#ddd]">풀이 생성되었습니다</p>
          <p className="text-[10px] text-[#888] font-mono mt-0.5 break-all">TX: {hash}</p>
        </div>
      )}
    </div>
  );
}
