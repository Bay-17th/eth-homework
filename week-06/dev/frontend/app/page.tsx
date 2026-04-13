"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useReadContract } from "wagmi";
import { FACTORY_ADDRESS, FACTORY_ABI } from "@/config/contract";
import ProjectCard from "@/components/ProjectCard";

export default function Home() {
  const { isConnected } = useAccount();

  const { data: projects, isLoading } = useReadContract({
    address: FACTORY_ADDRESS,
    abi: FACTORY_ABI,
    functionName: "getProjects",
  });

  const projectList = projects ?? [];

  return (
    <div className="min-h-screen">
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-xs font-bold">M</div>
            <span className="font-bold text-sm">MilestoneFunding</span>
          </Link>
          <div className="flex items-center gap-3">
            {isConnected && (
              <Link href="/create" className="px-3.5 py-1.5 bg-white/10 hover:bg-white/15 rounded-lg text-sm transition-colors">
                새 프로젝트
              </Link>
            )}
            <ConnectButton />
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-10">
        {/* 히어로 */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">
            후원자가{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">통제하는</span>{" "}
            크라우드펀딩
          </h2>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            마일스톤마다 후원자 투표를 통과해야 자금이 릴리즈됩니다
          </p>
          {!isConnected && (
            <div className="mt-6 flex justify-center">
              <ConnectButton />
            </div>
          )}
        </div>

        {/* 프로젝트 목록 */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-400">{projectList.length}개 프로젝트</h3>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => <div key={i} className="animate-pulse bg-gray-800/50 rounded-xl h-32" />)}
          </div>
        ) : projectList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-800 py-16 text-center">
            <p className="text-gray-500 mb-4">아직 프로젝트가 없습니다</p>
            {isConnected && (
              <Link href="/create" className="inline-block px-5 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors">
                첫 프로젝트 만들기
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {[...projectList].reverse().map((addr) => (
              <ProjectCard key={addr} address={addr as `0x${string}`} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
