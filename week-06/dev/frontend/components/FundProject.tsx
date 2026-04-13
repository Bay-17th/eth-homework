"use client";

import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { MILESTONE_FUNDING_ABI } from "@/config/contract";

export default function FundProject({ contractAddress }: { contractAddress: `0x${string}` }) {
  const [amount, setAmount] = useState("");
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const handleFund = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    writeContract({
      address: contractAddress,
      abi: MILESTONE_FUNDING_ABI,
      functionName: "fund",
      value: parseEther(amount),
    });
  };

  return (
    <div className="bg-gray-900 rounded-xl p-5 space-y-4">
      <h2 className="font-bold">후원하기</h2>
      <div className="space-y-2">
        <input
          type="number"
          step="0.01"
          min="0"
          placeholder="ETH 금액"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
        />
        <button
          onClick={handleFund}
          disabled={isPending || isConfirming || !amount}
          className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg font-medium transition-colors"
        >
          {isPending ? "서명 중..." : isConfirming ? "확인 중..." : "후원하기"}
        </button>
      </div>
      {isSuccess && <p className="text-green-400 text-sm">후원 완료!</p>}
      {error && <p className="text-red-400 text-sm">{error.message.split("\n")[0]}</p>}
    </div>
  );
}
