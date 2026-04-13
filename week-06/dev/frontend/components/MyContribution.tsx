"use client";

import { useAccount, useReadContract } from "wagmi";
import { formatEther } from "viem";
import { MILESTONE_FUNDING_ABI } from "@/config/contract";

export default function MyContribution({ contractAddress }: { contractAddress: `0x${string}` }) {
  const { address } = useAccount();

  const { data: contribution } = useReadContract({
    address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "contributions",
    args: address ? [address] : undefined,
  });
  const { data: totalFunded } = useReadContract({ address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "totalFunded" });
  const { data: hasRefunded } = useReadContract({
    address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "hasRefunded",
    args: address ? [address] : undefined,
  });
  const { data: creatorAddr } = useReadContract({ address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "creator" });

  if (!address) return null;

  const myAmount = contribution ?? 0n;
  const total = totalFunded ?? 0n;
  const votingPower = total > 0n ? Number((myAmount * 10000n) / total) / 100 : 0;
  const isCreator = address.toLowerCase() === creatorAddr?.toLowerCase();

  return (
    <div className="bg-gray-900 rounded-xl p-5">
      <h2 className="text-sm font-bold mb-3 text-gray-400">내 정보</h2>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-gray-500 text-sm">역할</span>
          <div className="flex gap-2">
            {isCreator && <span className="px-2 py-0.5 bg-yellow-900/30 text-yellow-400 text-xs rounded-full font-medium">크리에이터</span>}
            {myAmount > 0n && <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 text-xs rounded-full font-medium">후원자</span>}
            {!isCreator && myAmount === 0n && <span className="text-gray-600 text-xs">미참여</span>}
          </div>
        </div>
        {myAmount > 0n && (
          <>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">내 기여금</span>
              <span className="font-mono font-medium">{formatEther(myAmount)} ETH</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">투표 가중치</span>
              <span className="font-mono text-blue-400">{votingPower}%</span>
            </div>
            {hasRefunded && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">환불</span>
                <span className="text-green-400">완료</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
