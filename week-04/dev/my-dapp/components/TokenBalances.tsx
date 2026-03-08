'use client';

import { useReadContract, useAccount } from 'wagmi';
import { formatEther } from 'viem';
import { CONTRACTS } from '@/config/contracts';

const erc20Abi = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const;

export function TokenBalances() {
  const { address, isConnected } = useAccount();

  const { data: bayBalance, isLoading: bayLoading } = useReadContract({
    address: CONTRACTS.BAY_TOKEN as `0x${string}`,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: isConnected && !!address },
  });

  const { data: starBalance, isLoading: starLoading } = useReadContract({
    address: CONTRACTS.STAR_TOKEN as `0x${string}`,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: isConnected && !!address },
  });

  if (!isConnected) return null;

  const fmt = (val: bigint | undefined, loading: boolean) => {
    if (loading) return '...';
    if (val === undefined) return '0';
    return Number(formatEther(val)).toLocaleString();
  };

  return (
    <div className="bg-[#3a3a3c] border border-[#4a4a4c] rounded-lg p-4">
      <h2 className="text-sm font-semibold text-[#ddd] mb-2 tracking-tight">보유 토큰</h2>
      <div className="grid grid-cols-2 gap-2">
        <div className="border border-[#4a4a4c] rounded-md bg-[#333335] px-3 py-2.5">
          <p className="text-[10px] text-[#F5A623] font-medium mb-0.5">BAY</p>
          <p className="text-base font-bold text-white">{fmt(bayBalance, bayLoading)}</p>
        </div>
        <div className="border border-[#4a4a4c] rounded-md bg-[#333335] px-3 py-2.5">
          <p className="text-[10px] text-[#F5A623] font-medium mb-0.5">STAR</p>
          <p className="text-base font-bold text-white">{fmt(starBalance, starLoading)}</p>
        </div>
      </div>
    </div>
  );
}
