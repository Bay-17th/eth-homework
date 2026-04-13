"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useReadContract } from "wagmi";
import { formatEther } from "viem";
import {
  MILESTONE_FUNDING_ABI,
  PROJECT_STATE,
  PROJECT_STATE_KO,
  MILESTONE_STATE,
  MILESTONE_STATE_KO,
} from "@/config/contract";
import Countdown from "@/components/Countdown";
import FundProject from "@/components/FundProject";
import ActionPanel from "@/components/ActionPanel";

function MilestoneCard({ contractAddress, index }: { contractAddress: `0x${string}`; index: number }) {
  const { data } = useReadContract({
    address: contractAddress,
    abi: MILESTONE_FUNDING_ABI,
    functionName: "getMilestone",
    args: [BigInt(index)],
  });

  if (!data) return <div className="animate-pulse bg-gray-800 rounded-lg h-16" />;

  const [description, percentage, milestoneState, votingDeadline, approveVotes, rejectVotes] = data;
  const stateLabel = MILESTONE_STATE[milestoneState] ?? "Unknown";
  const totalVotes = approveVotes + rejectVotes;
  const approveRate = totalVotes > 0n ? Number((approveVotes * 100n) / totalVotes) : 0;
  const isVoting = milestoneState === 1;
  const votingEnd = new Date(Number(votingDeadline) * 1000);

  const dotColor: Record<string, string> = {
    Pending: "bg-gray-600", Voting: "bg-yellow-400 animate-pulse", Approved: "bg-green-400", Rejected: "bg-red-400",
  };

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center pt-1">
        <div className={`w-2.5 h-2.5 rounded-full ${dotColor[stateLabel]}`} />
        <div className="w-px flex-1 bg-gray-800" />
      </div>
      <div className="flex-1 pb-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{description}</span>
          <span className="text-xs text-gray-500">{MILESTONE_STATE_KO[stateLabel]} · {Number(percentage)}%</span>
        </div>
        {isVoting && <p className="text-xs text-gray-500 mt-0.5">투표 마감 {votingEnd.toLocaleString("ko-KR")}</p>}
        {totalVotes > 0n && (
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 bg-gray-800 rounded-full h-1.5">
              <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${approveRate}%` }} />
            </div>
            <span className="text-[10px] text-gray-500 w-8 text-right">{approveRate}%</span>
          </div>
        )}
      </div>
    </div>
  );
}

function RoleBanner({ contractAddress }: { contractAddress: `0x${string}` }) {
  const { address } = useAccount();
  const { data: creatorAddr } = useReadContract({ address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "creator" });
  const { data: contribution } = useReadContract({
    address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "contributions",
    args: address ? [address] : undefined,
  });

  if (!address) return null;

  const isCreator = address.toLowerCase() === creatorAddr?.toLowerCase();
  const isFunder = contribution ? contribution > 0n : false;
  const { data: totalFunded } = useReadContract({ address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "totalFunded" });
  const votingPower = totalFunded && totalFunded > 0n && contribution ? Number((contribution * 10000n) / totalFunded) / 100 : 0;

  if (!isCreator && !isFunder) return null;

  return (
    <div className={`rounded-lg px-4 py-2.5 text-sm flex items-center justify-between ${isCreator ? "bg-yellow-500/5 border border-yellow-500/20" : "bg-blue-500/5 border border-blue-500/20"}`}>
      <span className={isCreator ? "text-yellow-400" : "text-blue-400"}>
        {isCreator ? "이 프로젝트의 크리에이터입니다" : `후원자 · ${formatEther(contribution!)} ETH 기여`}
      </span>
      {isFunder && !isCreator && <span className="text-gray-500 text-xs">투표 가중치 {votingPower}%</span>}
    </div>
  );
}

function ProjectDetail() {
  const searchParams = useSearchParams();
  const addr = searchParams.get("address") as `0x${string}` | null;
  const { isConnected } = useAccount();

  const { data: projectInfo, isLoading, error } = useReadContract({
    address: addr ?? "0x", abi: MILESTONE_FUNDING_ABI, functionName: "getProjectInfo",
  });
  const { data: milestoneCount } = useReadContract({
    address: addr ?? "0x", abi: MILESTONE_FUNDING_ABI, functionName: "getMilestoneCount",
  });

  if (!addr) return <p className="text-red-400 p-8">잘못된 주소입니다</p>;
  if (isLoading) return <div className="animate-pulse bg-gray-800 rounded-xl h-48 max-w-3xl mx-auto mt-8" />;
  if (error || !projectInfo) return <p className="text-red-400 p-8">프로젝트를 불러올 수 없습니다</p>;

  const [creator, goal, deadline, totalFunded, totalReleased, state, currentMilestone, msCount] = projectInfo;
  const progress = goal > 0n ? Number((totalFunded * 100n) / goal) : 0;
  const stateLabel = PROJECT_STATE[state] ?? "Unknown";
  const count = milestoneCount ? Number(milestoneCount) : 0;

  const stateColor: Record<string, string> = {
    Funding: "text-blue-400 bg-blue-500/10", Active: "text-green-400 bg-green-500/10",
    Completed: "text-purple-400 bg-purple-500/10", Failed: "text-red-400 bg-red-500/10",
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-5">
      <Link href="/" className="text-gray-500 hover:text-white text-sm inline-flex items-center gap-1">
        <span>&larr;</span> 목록
      </Link>

      {/* 역할 배너 */}
      {isConnected && <RoleBanner contractAddress={addr} />}

      {/* 상태 + 모금 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${stateColor[stateLabel]}`}>
            {PROJECT_STATE_KO[stateLabel]}
          </span>
          <span className="text-gray-600 text-xs font-mono">{creator.slice(0, 6)}...{creator.slice(-4)}</span>
        </div>

        <div>
          <div className="flex items-end justify-between mb-2">
            <div>
              <span className="text-2xl font-bold font-mono">{formatEther(totalFunded)}</span>
              <span className="text-gray-500 text-sm ml-1">/ {formatEther(goal)} ETH</span>
            </div>
            <span className="text-2xl font-bold text-gray-700">{Math.min(progress, 100)}%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-700" style={{ width: `${Math.min(progress, 100)}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center text-sm">
          <div>
            <p className="text-gray-600 text-xs">남은 시간</p>
            <p className="font-medium"><Countdown deadline={deadline} /></p>
          </div>
          <div>
            <p className="text-gray-600 text-xs">릴리즈됨</p>
            <p className="font-mono">{formatEther(totalReleased)} ETH</p>
          </div>
          <div>
            <p className="text-gray-600 text-xs">마일스톤</p>
            <p>{Number(currentMilestone)}/{Number(msCount)}</p>
          </div>
        </div>
      </div>

      {/* 구분선 */}
      <div className="border-t border-gray-800" />

      {/* 마일스톤 */}
      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-3">마일스톤</h3>
        {Array.from({ length: count }, (_, i) => (
          <MilestoneCard key={i} contractAddress={addr} index={i} />
        ))}
      </div>

      {/* 구분선 */}
      <div className="border-t border-gray-800" />

      {/* 액션 */}
      {isConnected ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FundProject contractAddress={addr} />
          <ActionPanel contractAddress={addr} />
        </div>
      ) : (
        <div className="text-center py-6">
          <p className="text-gray-500 text-sm mb-3">지갑을 연결하면 후원과 투표를 할 수 있습니다</p>
          <ConnectButton />
        </div>
      )}
    </div>
  );
}

export default function ProjectPage() {
  return (
    <div className="min-h-screen">
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-xs font-bold">M</div>
            <span className="font-bold text-sm">MilestoneFunding</span>
          </Link>
          <ConnectButton />
        </div>
      </nav>
      <Suspense fallback={<div className="animate-pulse bg-gray-800 rounded-xl h-48 max-w-3xl mx-auto mt-8" />}>
        <ProjectDetail />
      </Suspense>
    </div>
  );
}
