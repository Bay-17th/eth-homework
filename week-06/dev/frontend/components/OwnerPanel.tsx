"use client";

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { RAFFLE_ADDRESS, RAFFLE_ABI } from "@/config/wagmi";

export function OwnerPanel() {
  const { address } = useAccount();

  const { data: owner } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "owner",
  });

  const { data: winnerDrawn } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "winnerDrawn",
  });

  const { data: cancelled } = useReadContract({
    address: RAFFLE_ADDRESS,
    abi: RAFFLE_ABI,
    functionName: "cancelled",
  });

  const {
    writeContract: drawWinner,
    data: drawTxHash,
    isPending: isDrawPending,
    error: drawError,
  } = useWriteContract();

  const {
    writeContract: cancelRaffle,
    data: cancelTxHash,
    isPending: isCancelPending,
    error: cancelError,
  } = useWriteContract();

  const { isLoading: isDrawConfirming, isSuccess: isDrawSuccess } = useWaitForTransactionReceipt({ hash: drawTxHash });
  const { isLoading: isCancelConfirming, isSuccess: isCancelSuccess } = useWaitForTransactionReceipt({ hash: cancelTxHash });

  // owner가 아닌 경우 렌더링 안 함
  if (!address || !owner || address.toLowerCase() !== owner.toLowerCase()) return null;

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 space-y-3">
      <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">오너 패널</p>

      {/* Draw Winner */}
      {!winnerDrawn && !cancelled && (
        <button
          onClick={() =>
            drawWinner({
              address: RAFFLE_ADDRESS,
              abi: RAFFLE_ABI,
              functionName: "drawWinner",
            })
          }
          disabled={isDrawPending || isDrawConfirming}
          className="w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-sm font-medium transition-colors"
        >
          {isDrawPending || isDrawConfirming ? "처리 중..." : "당첨자 추첨"}
        </button>
      )}
      {isDrawSuccess && <p className="text-green-400 text-xs text-center">추첨 완료!</p>}
      {drawError && (
        <p className="text-red-400 text-xs text-center">
          {drawError.message.includes("RaffleNotEnded")
            ? "아직 래플이 종료되지 않았습니다."
            : "추첨 실패"}
        </p>
      )}

      {/* Cancel */}
      {!winnerDrawn && !cancelled && (
        <button
          onClick={() =>
            cancelRaffle({
              address: RAFFLE_ADDRESS,
              abi: RAFFLE_ABI,
              functionName: "cancel",
            })
          }
          disabled={isCancelPending || isCancelConfirming}
          className="w-full py-2 rounded-lg bg-red-900/50 hover:bg-red-800/50 border border-red-700/50 disabled:opacity-50 text-sm font-medium text-red-300 transition-colors"
        >
          {isCancelPending || isCancelConfirming ? "처리 중..." : "래플 취소"}
        </button>
      )}
      {isCancelSuccess && <p className="text-green-400 text-xs text-center">취소 완료</p>}
      {cancelError && <p className="text-red-400 text-xs text-center">취소 실패</p>}
    </div>
  );
}
