"use client";

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther } from "viem";
import { RAFFLE_ADDRESS, RAFFLE_ABI } from "@/config/wagmi";

export function ClaimRefund() {
  const { address, isConnected } = useAccount();

  const { data: winnerDrawn } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "winnerDrawn",
  });

  const { data: winner } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "winner",
  });

  const { data: prizeClaimed } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "prizeClaimed",
  });

  const { data: cancelled } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "cancelled",
  });

  const { data: myTickets } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "ticketCount",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: ticketPrice } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "ticketPrice",
  });

  const { data: prizePool } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "getPrizePool",
  });

  const {
    writeContract: claim,
    data: claimTxHash,
    isPending: isClaimPending,
    error: claimError,
  } = useWriteContract();

  const {
    writeContract: refund,
    data: refundTxHash,
    isPending: isRefundPending,
    error: refundError,
  } = useWriteContract();

  const { isLoading: isClaimConfirming, isSuccess: isClaimSuccess } = useWaitForTransactionReceipt({ hash: claimTxHash });
  const { isLoading: isRefundConfirming, isSuccess: isRefundSuccess } = useWaitForTransactionReceipt({ hash: refundTxHash });

  if (!isConnected || !address) return null;

  const isWinner = winnerDrawn && winner && address.toLowerCase() === winner.toLowerCase();
  const canRefund = cancelled && myTickets && myTickets > 0n;

  if (!isWinner && !canRefund) return null;

  return (
    <div className="space-y-3">
      {/* Claim Prize */}
      {isWinner && !prizeClaimed && (
        <div className="bg-yellow-900/30 border border-yellow-600/50 rounded-xl p-4 space-y-3">
          <p className="text-yellow-300 font-bold text-center">축하합니다! 당첨되셨습니다!</p>
          {prizePool && (
            <p className="text-center text-2xl font-bold text-yellow-200">
              {formatEther(prizePool)} ETH
            </p>
          )}
          <button
            onClick={() =>
              claim({
                address: RAFFLE_ADDRESS,
                abi: RAFFLE_ABI,
                functionName: "claimPrize",
              })
            }
            disabled={isClaimPending || isClaimConfirming}
            className="w-full py-3 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-black font-bold disabled:opacity-50 transition-colors"
          >
            {isClaimPending || isClaimConfirming ? "처리 중..." : "상금 수령"}
          </button>
          {isClaimSuccess && <p className="text-green-400 text-sm text-center">상금 수령 완료!</p>}
          {claimError && <p className="text-red-400 text-sm text-center">수령 실패</p>}
        </div>
      )}

      {/* Refund */}
      {canRefund && (
        <div className="bg-red-900/20 border border-red-700/50 rounded-xl p-4 space-y-3">
          <p className="text-red-300 text-sm text-center">래플이 취소되었습니다.</p>
          {myTickets && ticketPrice && (
            <p className="text-center text-lg font-bold">
              환불 금액: {formatEther(myTickets * ticketPrice)} ETH
            </p>
          )}
          <button
            onClick={() =>
              refund({
                address: RAFFLE_ADDRESS,
                abi: RAFFLE_ABI,
                functionName: "refund",
              })
            }
            disabled={isRefundPending || isRefundConfirming}
            className="w-full py-2 rounded-xl bg-red-700 hover:bg-red-600 font-medium disabled:opacity-50 transition-colors"
          >
            {isRefundPending || isRefundConfirming ? "처리 중..." : "환불 받기"}
          </button>
          {isRefundSuccess && <p className="text-green-400 text-sm text-center">환불 완료!</p>}
          {refundError && <p className="text-red-400 text-sm text-center">환불 실패</p>}
        </div>
      )}
    </div>
  );
}
