"use client";

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { MILESTONE_FUNDING_ABI } from "@/config/contract";

function ActionButton({
  label, loadingLabel, confirmingLabel, onClick, isPending, isConfirming, isSuccess, successLabel, error, variant = "blue",
}: {
  label: string; loadingLabel: string; confirmingLabel: string; onClick: () => void;
  isPending: boolean; isConfirming: boolean; isSuccess: boolean; successLabel: string;
  error: Error | null; variant?: "blue" | "green" | "red" | "yellow";
}) {
  const colors = { blue: "bg-blue-600 hover:bg-blue-700", green: "bg-green-600 hover:bg-green-700", red: "bg-red-600 hover:bg-red-700", yellow: "bg-yellow-600 hover:bg-yellow-700" };
  return (
    <div className="space-y-2">
      <button onClick={onClick} disabled={isPending || isConfirming}
        className={`w-full px-4 py-2.5 rounded-lg font-medium transition-colors disabled:bg-gray-700 disabled:text-gray-500 ${colors[variant]}`}>
        {isPending ? loadingLabel : isConfirming ? confirmingLabel : label}
      </button>
      {isSuccess && <p className="text-green-400 text-sm">{successLabel}</p>}
      {error && <p className="text-red-400 text-sm">{error.message.split("\n")[0]}</p>}
    </div>
  );
}

export default function ActionPanel({ contractAddress }: { contractAddress: `0x${string}` }) {
  const { address } = useAccount();

  const { data: projectInfo } = useReadContract({ address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "getProjectInfo" });
  const { data: creatorAddr } = useReadContract({ address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "creator" });
  const { data: contribution } = useReadContract({ address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName: "contributions", args: address ? [address] : undefined });

  const { writeContract: submitWrite, data: submitHash, isPending: submitPending, error: submitError } = useWriteContract();
  const { isLoading: submitConfirming, isSuccess: submitSuccess } = useWaitForTransactionReceipt({ hash: submitHash });

  const { writeContract: approveWrite, data: approveHash, isPending: approvePending, error: approveError } = useWriteContract();
  const { isLoading: approveConfirming, isSuccess: approveSuccess } = useWaitForTransactionReceipt({ hash: approveHash });

  const { writeContract: rejectWrite, data: rejectHash, isPending: rejectPending, error: rejectError } = useWriteContract();
  const { isLoading: rejectConfirming, isSuccess: rejectSuccess } = useWaitForTransactionReceipt({ hash: rejectHash });

  const { writeContract: finalizeWrite, data: finalizeHash, isPending: finalizePending, error: finalizeError } = useWriteContract();
  const { isLoading: finalizeConfirming, isSuccess: finalizeSuccess } = useWaitForTransactionReceipt({ hash: finalizeHash });

  const { writeContract: refundWrite, data: refundHash, isPending: refundPending, error: refundError } = useWriteContract();
  const { isLoading: refundConfirming, isSuccess: refundSuccess } = useWaitForTransactionReceipt({ hash: refundHash });

  if (!address || !projectInfo) return null;

  const [, , , , , state] = projectInfo;
  const isCreator = address.toLowerCase() === creatorAddr?.toLowerCase();
  const isFunder = contribution ? contribution > 0n : false;

  const call = (write: typeof submitWrite, functionName: string, args?: readonly unknown[]) => {
    write({ address: contractAddress, abi: MILESTONE_FUNDING_ABI, functionName, ...(args ? { args } : {}) } as Parameters<typeof write>[0]);
  };

  return (
    <div className="bg-gray-900 rounded-xl p-5 space-y-4">
      <h2 className="font-bold">액션</h2>

      {isCreator && state === 1 && (
        <ActionButton label="마일스톤 완료 제출" loadingLabel="서명 중..." confirmingLabel="확인 중..."
          onClick={() => call(submitWrite, "submitMilestone")}
          isPending={submitPending} isConfirming={submitConfirming} isSuccess={submitSuccess}
          successLabel="마일스톤 제출 완료!" error={submitError} variant="yellow" />
      )}

      {isFunder && state === 1 && (
        <div className="space-y-2">
          <p className="text-sm text-gray-400">마일스톤 투표</p>
          <div className="grid grid-cols-2 gap-2">
            <ActionButton label="찬성" loadingLabel="서명..." confirmingLabel="확인..."
              onClick={() => call(approveWrite, "vote", [true])}
              isPending={approvePending} isConfirming={approveConfirming} isSuccess={approveSuccess}
              successLabel="찬성!" error={approveError} variant="green" />
            <ActionButton label="반대" loadingLabel="서명..." confirmingLabel="확인..."
              onClick={() => call(rejectWrite, "vote", [false])}
              isPending={rejectPending} isConfirming={rejectConfirming} isSuccess={rejectSuccess}
              successLabel="반대!" error={rejectError} variant="red" />
          </div>
        </div>
      )}

      {state === 1 && (
        <ActionButton label="투표 결과 확정" loadingLabel="서명 중..." confirmingLabel="확인 중..."
          onClick={() => call(finalizeWrite, "finalizeMilestone")}
          isPending={finalizePending} isConfirming={finalizeConfirming} isSuccess={finalizeSuccess}
          successLabel="마일스톤 확정!" error={finalizeError} variant="blue" />
      )}

      {isFunder && (state === 3 || state === 0) && (
        <ActionButton label="환불 청구" loadingLabel="서명 중..." confirmingLabel="확인 중..."
          onClick={() => call(refundWrite, "claimRefund")}
          isPending={refundPending} isConfirming={refundConfirming} isSuccess={refundSuccess}
          successLabel="환불 완료!" error={refundError} variant="red" />
      )}

      {state === 2 && <p className="text-center text-purple-400 text-sm">프로젝트 완료!</p>}
    </div>
  );
}
