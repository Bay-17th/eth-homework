"use client";

import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther, parseEther } from "viem";
import { RAFFLE_ADDRESS, RAFFLE_ABI } from "@/config/wagmi";

export function BuyTicket() {
  const [amount, setAmount] = useState(1);
  const { address, isConnected } = useAccount();

  const { data: ticketPrice } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "ticketPrice",
  });

  const { data: isActive } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "isActive",
  });

  const { data: myTickets } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "ticketCount",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: maxTickets } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "maxTickets",
  });

  const { data: soldTickets } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "getParticipantCount",
  });

  const { writeContract, data: txHash, isPending, error: writeError, reset } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  const totalCost = ticketPrice ? ticketPrice * BigInt(amount) : 0n;
  const remaining = maxTickets && soldTickets ? Number(maxTickets) - Number(soldTickets) : 0;

  const handleBuy = () => {
    if (!ticketPrice || !isActive) return;
    reset();
    writeContract({
      address: RAFFLE_ADDRESS,
      abi: RAFFLE_ABI,
      functionName: "buyTicket",
      args: [BigInt(amount)],
      value: totalCost,
    });
  };

  if (!isConnected) {
    return (
      <div className="text-center text-gray-400 text-sm py-4">
        지갑을 연결하면 티켓을 구매할 수 있습니다.
      </div>
    );
  }

  if (!isActive) {
    return (
      <div className="text-center text-gray-400 text-sm py-4">
        래플이 진행 중이 아닙니다.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* My Tickets */}
      {myTickets !== undefined && myTickets > 0n && (
        <div className="bg-blue-900/30 border border-blue-700/50 rounded-xl p-3 text-center">
          <p className="text-xs text-blue-400">내 티켓</p>
          <p className="text-2xl font-bold text-blue-300">{myTickets.toString()}장</p>
          {maxTickets && soldTickets && (
            <p className="text-xs text-gray-400 mt-1">
              당첨 확률: {((Number(myTickets) / Number(soldTickets)) * 100).toFixed(1)}%
            </p>
          )}
        </div>
      )}

      {/* Ticket Amount Selector */}
      <div>
        <label className="block text-sm text-gray-400 mb-2">구매 수량</label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAmount(Math.max(1, amount - 1))}
            className="w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 text-xl font-bold transition-colors"
          >
            -
          </button>
          <span className="text-2xl font-bold w-12 text-center">{amount}</span>
          <button
            onClick={() => setAmount(Math.min(remaining, amount + 1))}
            className="w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 text-xl font-bold transition-colors"
          >
            +
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-1">남은 티켓: {remaining}장</p>
      </div>

      {/* Cost Summary */}
      {ticketPrice && (
        <div className="bg-gray-800/50 rounded-xl p-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">티켓 {amount}장</span>
            <span>{formatEther(totalCost)} ETH</span>
          </div>
        </div>
      )}

      {/* Buy Button */}
      <button
        onClick={handleBuy}
        disabled={isPending || isConfirming || !isActive}
        className="w-full py-3 rounded-xl font-bold text-lg bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isPending
          ? "지갑 확인 중..."
          : isConfirming
          ? "처리 중..."
          : `티켓 구매 (${formatEther(totalCost)} ETH)`}
      </button>

      {/* Status Messages */}
      {isSuccess && (
        <p className="text-green-400 text-sm text-center">
          티켓 구매 완료! 행운을 빕니다.
        </p>
      )}
      {writeError && (
        <p className="text-red-400 text-sm text-center break-words">
          {writeError.message.includes("RaffleNotActive")
            ? "래플이 활성 상태가 아닙니다."
            : writeError.message.includes("WrongAmount")
            ? "금액이 올바르지 않습니다."
            : writeError.message.includes("TicketsSoldOut")
            ? "티켓이 매진되었습니다."
            : writeError.message.includes("User rejected")
            ? "트랜잭션이 취소되었습니다."
            : "트랜잭션 실패: 다시 시도해주세요."}
        </p>
      )}
    </div>
  );
}
