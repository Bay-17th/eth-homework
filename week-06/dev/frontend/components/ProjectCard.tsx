"use client";

import Link from "next/link";
import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import { MILESTONE_FUNDING_ABI, PROJECT_STATE, PROJECT_STATE_KO } from "@/config/contract";

export default function ProjectCard({ address }: { address: `0x${string}` }) {
  const { data } = useReadContract({
    address,
    abi: MILESTONE_FUNDING_ABI,
    functionName: "getProjectInfo",
  });

  if (!data) return <div className="animate-pulse bg-gray-800 rounded-xl h-36" />;

  const [creator, goal, deadline, totalFunded, , state, currentMilestone, milestoneCount] = data;
  const progress = goal > 0n ? Number((totalFunded * 100n) / goal) : 0;
  const stateLabel = PROJECT_STATE[state] ?? "Unknown";
  const deadlineDate = new Date(Number(deadline) * 1000);
  const isExpired = Date.now() > deadlineDate.getTime();

  const stateColor: Record<string, string> = {
    Funding: "text-blue-400 bg-blue-500/10",
    Active: "text-green-400 bg-green-500/10",
    Completed: "text-purple-400 bg-purple-500/10",
    Failed: "text-red-400 bg-red-500/10",
  };

  return (
    <Link href={`/project?address=${address}`}>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-600 transition-colors cursor-pointer space-y-4">
        {/* 상단 */}
        <div className="flex items-center justify-between">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${stateColor[stateLabel]}`}>
            {PROJECT_STATE_KO[stateLabel] ?? stateLabel}
          </span>
          <span className="text-gray-500 text-xs font-mono">
            {creator.slice(0, 6)}...{creator.slice(-4)}
          </span>
        </div>

        {/* 진행률 */}
        <div>
          <div className="flex justify-between items-end mb-2">
            <span className="text-lg font-bold font-mono">{formatEther(totalFunded)} ETH</span>
            <span className="text-gray-400 text-sm">/ {formatEther(goal)} ETH</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>

        {/* 하단 정보 */}
        <div className="flex justify-between text-xs text-gray-500">
          <span>마일스톤 {Number(currentMilestone)}/{Number(milestoneCount)}</span>
          <span className={isExpired ? "text-red-400" : ""}>
            {isExpired ? "마감됨" : `마감 ${deadlineDate.toLocaleDateString("ko-KR")}`}
          </span>
        </div>
      </div>
    </Link>
  );
}
