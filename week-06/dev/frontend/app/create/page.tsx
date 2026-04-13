"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { FACTORY_ADDRESS, FACTORY_ABI } from "@/config/contract";

interface MilestoneInput {
  description: string;
  percentage: string;
}

export default function CreatePage() {
  const router = useRouter();
  const { isConnected } = useAccount();

  const [goal, setGoal] = useState("");
  const [daysFromNow, setDaysFromNow] = useState("7");
  const [milestones, setMilestones] = useState<MilestoneInput[]>([
    { description: "", percentage: "30" },
    { description: "", percentage: "30" },
    { description: "", percentage: "40" },
  ]);

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const totalPercentage = milestones.reduce((sum, m) => sum + (parseInt(m.percentage) || 0), 0);
  const isValid = goal && parseFloat(goal) > 0 && totalPercentage === 100 && milestones.every((m) => m.description.trim());

  const addMilestone = () => {
    setMilestones([...milestones, { description: "", percentage: "0" }]);
  };

  const removeMilestone = (index: number) => {
    if (milestones.length <= 1) return;
    setMilestones(milestones.filter((_, i) => i !== index));
  };

  const updateMilestone = (index: number, field: keyof MilestoneInput, value: string) => {
    const updated = [...milestones];
    updated[index] = { ...updated[index], [field]: value };
    setMilestones(updated);
  };

  const handleCreate = () => {
    if (!isValid) return;

    const deadlineTimestamp = BigInt(Math.floor(Date.now() / 1000) + parseInt(daysFromNow) * 86400);

    writeContract({
      address: FACTORY_ADDRESS,
      abi: FACTORY_ABI,
      functionName: "createProject",
      args: [
        parseEther(goal),
        deadlineTimestamp,
        milestones.map((m) => m.description),
        milestones.map((m) => BigInt(parseInt(m.percentage))),
      ],
    });
  };

  if (isSuccess) {
    setTimeout(() => router.push("/"), 2000);
  }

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

      <main className="max-w-xl mx-auto px-4 py-8">
        <Link href="/" className="text-gray-400 hover:text-white text-sm mb-6 inline-block">
          &larr; 목록으로
        </Link>

        <h2 className="text-2xl font-bold mb-2">새 프로젝트 생성</h2>
        <p className="text-gray-400 text-sm mb-8">마일스톤 기반 크라우드펀딩 프로젝트를 만들어보세요.</p>

        {!isConnected ? (
          <div className="rounded-2xl border border-gray-800 p-12 text-center bg-gray-900/50">
            <p className="text-gray-400 mb-4">지갑을 연결해야 프로젝트를 생성할 수 있습니다</p>
            <ConnectButton />
          </div>
        ) : (
          <div className="space-y-6">
            {/* 목표 금액 */}
            <div className="bg-gray-900 rounded-xl p-5 space-y-4">
              <h3 className="font-bold">기본 정보</h3>
              <div>
                <label className="text-gray-400 text-sm block mb-1">목표 금액 (ETH)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="1.0"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">펀딩 기간 (일)</label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={daysFromNow}
                  onChange={(e) => setDaysFromNow(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* 마일스톤 설정 */}
            <div className="bg-gray-900 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold">마일스톤 설정</h3>
                <span className={`text-sm font-mono ${totalPercentage === 100 ? "text-green-400" : "text-red-400"}`}>
                  합계: {totalPercentage}%
                </span>
              </div>

              <div className="space-y-3">
                {milestones.map((ms, i) => (
                  <div key={i} className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 text-sm font-medium">마일스톤 #{i + 1}</span>
                      {milestones.length > 1 && (
                        <button
                          onClick={() => removeMilestone(i)}
                          className="text-gray-600 hover:text-red-400 text-sm transition-colors"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="마일스톤 설명 (예: 프로토타입 개발)"
                      value={ms.description}
                      onChange={(e) => updateMilestone(i, "description", e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                    />
                    <div className="flex items-center gap-2">
                      <label className="text-gray-500 text-xs">자금 비율</label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={ms.percentage}
                        onChange={(e) => updateMilestone(i, "percentage", e.target.value)}
                        className="w-20 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white text-center focus:outline-none focus:border-blue-500"
                      />
                      <span className="text-gray-500 text-sm">%</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={addMilestone}
                className="w-full py-2 border border-dashed border-gray-600 rounded-lg text-gray-400 hover:text-white hover:border-gray-400 text-sm transition-colors"
              >
                + 마일스톤 추가
              </button>
            </div>

            {/* 생성 버튼 */}
            <button
              onClick={handleCreate}
              disabled={!isValid || isPending || isConfirming}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-xl font-bold text-lg transition-colors"
            >
              {isPending ? "서명 대기 중..." : isConfirming ? "트랜잭션 확인 중..." : "프로젝트 생성"}
            </button>

            {isSuccess && (
              <div className="bg-green-900/20 border border-green-800 rounded-xl p-4 text-center">
                <p className="text-green-400 font-medium">프로젝트가 생성되었습니다!</p>
                <p className="text-gray-400 text-sm mt-1">메인 페이지로 이동합니다...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-900/20 border border-red-800 rounded-xl p-4">
                <p className="text-red-400 text-sm">{error.message.split("\n")[0]}</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
