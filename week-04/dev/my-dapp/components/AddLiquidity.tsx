'use client';

import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { useState, useEffect } from 'react';
import lpAbi from '../abi/LiquidityProvider.json';
import { CONTRACTS } from '@/config/contracts';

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

type Step = 'approve0' | 'approve1' | 'mint';

const stepInfo: Record<Step, { label: string; desc: string }> = {
  approve0: { label: 'BAY 허가', desc: 'Token A 사용 승인' },
  approve1: { label: 'STAR 허가', desc: 'Token B 사용 승인' },
  mint: { label: '유동성 공급', desc: 'LP 포지션 생성' },
};

export function AddLiquidity() {
  const [tokenA, setTokenA] = useState<string>(CONTRACTS.BAY_TOKEN);
  const [tokenB, setTokenB] = useState<string>(CONTRACTS.STAR_TOKEN);
  const [amount, setAmount] = useState('1000');
  const [step, setStep] = useState<Step>('approve0');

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

  const [mintHash, setMintHash] = useState<`0x${string}` | undefined>();

  useEffect(() => {
    if (receipt && hash) {
      if (step === 'approve0') {
        reset();
        setStep('approve1');
      } else if (step === 'approve1') {
        reset();
        setStep('mint');
      } else if (step === 'mint') {
        setMintHash(hash);
      }
    }
  }, [receipt, hash, step, reset]);

  const error = writeError || receiptError;

  const handleClick = () => {
    if (step === 'approve0') {
      writeContract({
        address: tokenA as `0x${string}`,
        abi: erc20Abi,
        functionName: 'approve',
        args: [CONTRACTS.LIQUIDITY_PROVIDER, parseEther(amount)],
      });
    } else if (step === 'approve1') {
      writeContract({
        address: tokenB as `0x${string}`,
        abi: erc20Abi,
        functionName: 'approve',
        args: [CONTRACTS.LIQUIDITY_PROVIDER, parseEther(amount)],
      });
    } else {
      writeContract({
        address: CONTRACTS.LIQUIDITY_PROVIDER,
        abi: lpAbi,
        functionName: 'addLiquidity',
        args: [
          tokenA as `0x${string}`,
          tokenB as `0x${string}`,
          3000,
          parseEther(amount),
          parseEther(amount),
        ],
      });
    }
  };

  const info = stepInfo[step];
  const stepNum = step === 'approve0' ? 1 : step === 'approve1' ? 2 : 3;

  return (
    <div className="bg-[#3a3a3c] border border-[#4a4a4c] rounded-lg p-4">
      <h2 className="text-sm font-semibold text-[#ddd] mb-3 tracking-tight">유동성 추가</h2>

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
        className="w-full px-3 py-2 bg-[#333335] border border-[#4a4a4c] rounded-md text-xs font-mono text-[#ccc] mb-2 focus:outline-none focus:ring-1 focus:ring-[#F5A623] focus:border-[#F5A623]"
      />

      <label className="block text-[10px] font-medium text-[#F5A623] mb-1">각 토큰 수량</label>
      <input
        value={amount}
        onChange={e => setAmount(e.target.value)}
        className="w-full px-3 py-2 bg-[#333335] border border-[#4a4a4c] rounded-md text-xs text-[#ccc] mb-3 focus:outline-none focus:ring-1 focus:ring-[#F5A623] focus:border-[#F5A623]"
      />

      <div className="flex items-center gap-1.5 mb-3">
        {[1, 2, 3].map(n => (
          <div key={n} className="flex items-center gap-1.5">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${n < stepNum ? 'bg-[#F5A623] text-[#2c2c2e]' : n === stepNum ? 'border-[1.5px] border-[#F5A623] text-[#F5A623]' : 'border-[1.5px] border-[#555] text-[#666]'}`}>
              {n < stepNum ? '✓' : n}
            </div>
            {n < 3 && <div className={`w-6 h-px ${n < stepNum ? 'bg-[#F5A623]' : 'bg-[#555]'}`} />}
          </div>
        ))}
      </div>

      <button
        onClick={handleClick}
        disabled={isPending || isConfirming || !!mintHash}
        className="w-full py-2.5 bg-[#F5A623] hover:bg-[#e09515] text-[#2c2c2e] text-sm font-semibold rounded-md transition-colors disabled:bg-[#4a4a4c] disabled:text-[#777] disabled:cursor-not-allowed"
      >
        {isPending ? '서명 대기 중...' : isConfirming ? '트랜잭션 확인 중...' : info.label}
      </button>
      <p className="text-[10px] text-[#888] mt-1.5 text-center">{info.desc}</p>

      {error && (
        <div className="mt-2 p-2.5 bg-[#3a2020] border border-[#5a3030] rounded-md">
          <p className="text-xs text-[#ff6b6b]">오류 발생</p>
          <p className="text-[10px] text-[#cc8888] mt-0.5 break-all">
            {(error as Error).message?.slice(0, 200)}
          </p>
        </div>
      )}

      {mintHash && (
        <div className="mt-2 p-2.5 bg-[#333335] border border-[#4a4a4c] rounded-md">
          <p className="text-xs text-[#ddd]">유동성 공급 완료</p>
          <p className="text-[10px] text-[#888] font-mono mt-0.5 break-all">TX: {mintHash}</p>
        </div>
      )}
    </div>
  );
}
