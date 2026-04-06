'use client';

import { useEffect } from 'react';
import { 
  useReadContract, 
  useWriteContract, 
  useWaitForTransactionReceipt,
  useAccount
} from 'wagmi';

import { COUNTER_ADDRESS, COUNTER_ABI } from '@/config/constants';

export function Counter() {
  const { isConnected } = useAccount();

  const { data: count, refetch: refetchCount } = useReadContract({
    address: COUNTER_ADDRESS,
    abi: COUNTER_ABI,
    functionName: 'count',
  });

  const { data: hash, writeContract, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isConfirmed) {
      refetchCount();
    }
  }, [isConfirmed, refetchCount]);

  const handleIncrement = () => {
    writeContract({ address: COUNTER_ADDRESS, abi: COUNTER_ABI, functionName: 'increment' });
  };

  const handleDecrement = () => {
    writeContract({ address: COUNTER_ADDRESS, abi: COUNTER_ABI, functionName: 'decrement' });
  };

  if (!isConnected) return null; // 지갑 미연결 시 숨김 처리

  return (
    <div className="p-6 mt-6 bg-white border border-gray-200 rounded-xl shadow-sm">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Counter 연동</h2>
      
      <div className="mb-6">
        <p className="text-gray-600 text-sm">현재 카운트</p>
        <p className="text-4xl font-extrabold text-blue-600">
          {count !== undefined ? count.toString() : '로딩 중...'}
        </p>
      </div>

      <div className="flex gap-3 mb-4">
        <button
          onClick={handleIncrement}
          disabled={isPending || isConfirming}
          className="px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isPending ? '승인 대기 중...' : '증가 (+)'}
        </button>
        <button
          onClick={handleDecrement}
          disabled={isPending || isConfirming}
          className="px-4 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isPending ? '승인 대기 중...' : '감소 (-)'}
        </button>
      </div>

      {/* 트랜잭션 상태 표시 */}
      <div className="mt-4 space-y-2">
        {hash && (
          <p className="text-sm text-gray-500 break-all">
            트랜잭션: <a href={`https://sepolia.etherscan.io/tx/${hash}`} target="_blank" rel="noreferrer" className="text-blue-500 underline">Etherscan에서 보기</a>
          </p>
        )}
        {isConfirming && <p className="text-sm font-medium text-yellow-600 animate-pulse">⏳ 블록체인에 기록 중... (Pending)</p>}
        {isConfirmed && <p className="text-sm font-medium text-green-600">✅ 완료되었습니다! (Success)</p>}
      </div>

      {/* 에러 처리 */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">
            <strong>오류:</strong> {(error as any).shortMessage || error.message}
          </p>
        </div>
      )}
    </div>
  );
}