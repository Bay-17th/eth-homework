"use client";

import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import { RAFFLE_ADDRESS, RAFFLE_ABI } from "@/config/wagmi";

function TimeLeft({ deadline }: { deadline: bigint }) {
  const now = BigInt(Math.floor(Date.now() / 1000));
  const diff = deadline > now ? Number(deadline - now) : 0;

  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  if (diff === 0) return <span className="text-red-400">마감됨</span>;

  return (
    <span className="font-mono">
      {days > 0 && `${days}일 `}
      {String(hours).padStart(2, "0")}:{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
    </span>
  );
}

export function RaffleInfo() {
  const { data, isLoading, error } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "getRaffleInfo",
  });

  if (!RAFFLE_ADDRESS) {
    return (
      <div className="bg-yellow-900/30 border border-yellow-700 rounded-xl p-4 text-yellow-300 text-sm">
        컨트랙트 주소가 설정되지 않았습니다. .env.local에 NEXT_PUBLIC_RAFFLE_ADDRESS를 설정해주세요.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-6 bg-gray-800 rounded" />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-red-400 text-sm">
        래플 정보를 불러올 수 없습니다. 네트워크를 확인해주세요.
      </div>
    );
  }

  const [ticketPrice, maxTickets, soldTickets, deadline, prizePool, winnerDrawn, prizeClaimed, cancelled, winner] = data;

  const progress = Number(soldTickets) / Number(maxTickets);
  const statusBadge = cancelled
    ? { label: "취소됨", color: "bg-red-900 text-red-300" }
    : winnerDrawn
    ? prizeClaimed
      ? { label: "완료", color: "bg-gray-700 text-gray-300" }
      : { label: "당첨자 선정됨", color: "bg-purple-900 text-purple-300" }
    : { label: "진행중", color: "bg-green-900 text-green-300" };

  return (
    <div className="space-y-4">
      {/* Status Badge */}
      <div className="flex items-center gap-2">
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusBadge.color}`}>
          {statusBadge.label}
        </span>
      </div>

      {/* Prize Pool */}
      <div className="bg-gradient-to-br from-yellow-900/30 to-orange-900/30 border border-yellow-700/50 rounded-xl p-4 text-center">
        <p className="text-xs text-yellow-400 mb-1">총 상금 풀</p>
        <p className="text-4xl font-bold text-yellow-300">
          {formatEther(prizePool)} ETH
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-800/50 rounded-xl p-3">
          <p className="text-xs text-gray-400">티켓 가격</p>
          <p className="text-lg font-semibold">{formatEther(ticketPrice)} ETH</p>
        </div>
        <div className="bg-gray-800/50 rounded-xl p-3">
          <p className="text-xs text-gray-400">남은 시간</p>
          <p className="text-lg font-semibold">
            <TimeLeft deadline={deadline} />
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>티켓 판매</span>
          <span>{soldTickets.toString()} / {maxTickets.toString()}</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(progress * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Winner Info */}
      {winnerDrawn && winner !== "0x0000000000000000000000000000000000000000" && (
        <div className={`rounded-xl p-3 border ${prizeClaimed ? "bg-gray-800/50 border-gray-700" : "bg-purple-900/30 border-purple-700/50"}`}>
          <p className="text-xs text-gray-400 mb-1">당첨자</p>
          <p className="font-mono text-sm break-all">{winner}</p>
          {prizeClaimed && <p className="text-xs text-green-400 mt-1">상금 수령 완료</p>}
        </div>
      )}
    </div>
  );
}
