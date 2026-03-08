'use client';

import { useWriteContract, useWaitForTransactionReceipt, useAccount } from 'wagmi';
import { parseEther } from 'viem';
import { useState, useEffect } from 'react';
import { CONTRACTS } from '@/config/contracts';

const swapRouterAbi = [{
  name: 'exactInputSingle',
  type: 'function',
  stateMutability: 'payable',
  inputs: [{
    name: 'params',
    type: 'tuple',
    components: [
      { name: 'tokenIn', type: 'address' },
      { name: 'tokenOut', type: 'address' },
      { name: 'fee', type: 'uint24' },
      { name: 'recipient', type: 'address' },
      { name: 'amountIn', type: 'uint256' },
      { name: 'amountOutMinimum', type: 'uint256' },
      { name: 'sqrtPriceLimitX96', type: 'uint160' },
    ],
  }],
  outputs: [{ name: 'amountOut', type: 'uint256' }],
}] as const;

const erc20Abi = [{
  name: 'approve',
  type: 'function',
  stateMutability: 'nonpayable',
  inputs: [
    { name: 'spender', type: 'address' },
    { name: 'amount', type: 'uint256' },
  ],
  outputs: [{ name: '', type: 'bool' }],
}] as const;

type Step = 'approve' | 'swap';

export function Swap() {
  const { address } = useAccount();
  const [tokenIn, setTokenIn] = useState<string>(CONTRACTS.BAY_TOKEN);
  const [tokenOut, setTokenOut] = useState<string>(CONTRACTS.STAR_TOKEN);
  const [amountIn, setAmountIn] = useState('100');
  const [step, setStep] = useState<Step>('approve');
  const [swapHash, setSwapHash] = useState<`0x${string}` | undefined>();

  const {
    writeContract,
    data: hash,
    isPending,
    error: writeError,
    reset,
  } = useWriteContract();

  const {
    data: receipt,
    isLoading: isConfirming,
    error: receiptError,
  } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (receipt && hash) {
      if (step === 'approve') {
        reset();
        setStep('swap');
      } else if (step === 'swap') {
        setSwapHash(hash);
      }
    }
  }, [receipt, hash, step, reset]);

  const handleApprove = () => {
    writeContract({
      address: tokenIn as `0x${string}`,
      abi: erc20Abi,
      functionName: 'approve',
      args: [CONTRACTS.SWAP_ROUTER, parseEther(amountIn)],
    });
  };

  const handleSwap = () => {
    if (!address) return;

    writeContract({
      address: CONTRACTS.SWAP_ROUTER,
      abi: swapRouterAbi,
      functionName: 'exactInputSingle',
      args: [{
        tokenIn: tokenIn as `0x${string}`,
        tokenOut: tokenOut as `0x${string}`,
        fee: 3000,
        recipient: address,
        amountIn: parseEther(amountIn),
        amountOutMinimum: 0n,
        sqrtPriceLimitX96: 0n,
      }],
    });
  };

  const error = writeError || receiptError;

  return (
    <div className="bg-[#3a3a3c] border border-[#4a4a4c] rounded-lg p-4">
      <h2 className="text-sm font-semibold text-[#ddd] mb-3 tracking-tight">스왑</h2>

      <label className="block text-[10px] font-medium text-[#F5A623] mb-1">From</label>
      <input
        value={tokenIn}
        onChange={e => setTokenIn(e.target.value)}
        className="w-full px-3 py-2 bg-[#333335] border border-[#4a4a4c] rounded-md text-xs font-mono text-[#ccc] mb-2 focus:outline-none focus:ring-1 focus:ring-[#F5A623] focus:border-[#F5A623]"
      />

      <div className="flex justify-center my-1.5">
        <div className="w-6 h-6 bg-[#333335] border border-[#4a4a4c] rounded flex items-center justify-center text-[#F5A623] text-xs">
          ↓
        </div>
      </div>

      <label className="block text-[10px] font-medium text-[#F5A623] mb-1">To</label>
      <input
        value={tokenOut}
        onChange={e => setTokenOut(e.target.value)}
        className="w-full px-3 py-2 bg-[#333335] border border-[#4a4a4c] rounded-md text-xs font-mono text-[#ccc] mb-2 focus:outline-none focus:ring-1 focus:ring-[#F5A623] focus:border-[#F5A623]"
      />

      <label className="block text-[10px] font-medium text-[#F5A623] mb-1">수량</label>
      <input
        value={amountIn}
        onChange={e => setAmountIn(e.target.value)}
        className="w-full px-3 py-2 bg-[#333335] border border-[#4a4a4c] rounded-md text-xs text-[#ccc] mb-3 focus:outline-none focus:ring-1 focus:ring-[#F5A623] focus:border-[#F5A623]"
      />

      {step === 'approve' ? (
        <button
          onClick={handleApprove}
          disabled={isPending || isConfirming}
          className="w-full py-2.5 bg-[#F5A623] hover:bg-[#e09515] text-[#2c2c2e] text-sm font-semibold rounded-md transition-colors disabled:bg-[#4a4a4c] disabled:text-[#777] disabled:cursor-not-allowed"
        >
          {isPending ? '서명 대기 중...' : isConfirming ? '트랜잭션 확인 중...' : '토큰 허가'}
        </button>
      ) : (
        <button
          onClick={handleSwap}
          disabled={isPending || isConfirming || !!swapHash}
          className="w-full py-2.5 bg-[#F5A623] hover:bg-[#e09515] text-[#2c2c2e] text-sm font-semibold rounded-md transition-colors disabled:bg-[#4a4a4c] disabled:text-[#777] disabled:cursor-not-allowed"
        >
          {isPending ? '서명 대기 중...' : isConfirming ? '트랜잭션 확인 중...' : '스왑'}
        </button>
      )}
      <p className="text-[10px] text-[#888] mt-1.5 text-center">
        {step === 'approve' ? '토큰 사용 승인 필요' : '토큰 교환 실행'}
      </p>

      {error && (
        <div className="mt-2 p-2.5 bg-[#3a2020] border border-[#5a3030] rounded-md">
          <p className="text-xs text-[#ff6b6b]">오류 발생</p>
          <p className="text-[10px] text-[#cc8888] mt-0.5 break-all">
            {(error as Error).message?.slice(0, 200)}
          </p>
        </div>
      )}

      {swapHash && (
        <div className="mt-2 p-2.5 bg-[#333335] border border-[#4a4a4c] rounded-md">
          <p className="text-xs text-[#ddd]">스왑 완료</p>
          <p className="text-[10px] text-[#888] font-mono mt-0.5 break-all">TX: {swapHash}</p>
        </div>
      )}
    </div>
  );
}
