'use client';

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { useEffect } from 'react';

const COUNTER_CONTRACT_ADDRESS = "0xACC73605c9828A6aB07836aE83EdfecBCA7a0A6F";

// [요구사항 1] 컨트랙트 ABI 프로젝트에 추가
const COUNTER_ABI = [
  {
    type: 'function',
    name: 'number', 
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'increment',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'decrement',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
] as const;

export default function Counter() {
  const { address: userAddress } = useAccount();

  // [요구사항 2] useReadContract로 count 값 표시
  const { data: count, refetch } = useReadContract({
    address: COUNTER_CONTRACT_ADDRESS as `0x${string}`,
    abi: COUNTER_ABI,
    functionName: 'number', 
  });

  // [요구사항 3] useWriteContract로 increment/decrement 호출
  const { data: hash, writeContract, isPending: isWritePending, error: writeError } = useWriteContract();

  // [요구사항 4] 트랜잭션 상태(confirming, success) 확인 및 표시
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  // 트랜잭션이 성공하면 카운트 값을 다시 불러오기 (화면 자동 새로고침)
  useEffect(() => {
    if (isSuccess) {
      refetch();
    }
  }, [isSuccess, refetch]);

  // 증가 버튼 클릭 함수
  const handleIncrement = () => {
    if (!userAddress) return alert('지갑을 먼저 연결해주세요!');
    writeContract({
      address: COUNTER_CONTRACT_ADDRESS as `0xACC73605c9828A6aB07836aE83EdfecBCA7a0A6F`,
      abi: COUNTER_ABI,
      functionName: 'increment',
    });
  };

  // 감소 버튼 클릭 함수
  const handleDecrement = () => {
    if (!userAddress) return alert('지갑을 먼저 연결해주세요!');
    writeContract({
      address: COUNTER_CONTRACT_ADDRESS as `0xACC73605c9828A6aB07836aE83EdfecBCA7a0A6F`,
      abi: COUNTER_ABI,
      functionName: 'decrement',
    });
  };

  return (
    <div className="p-8 border rounded-2xl bg-gray-900 text-white w-96 flex flex-col items-center gap-6 shadow-xl">
      <h2 className="text-2xl font-bold">🔢 스마트 카운터</h2>
      
      {/* 현재 카운트 값 표시 */}
      <div className="text-5xl font-black text-blue-400">
        {count !== undefined ? count.toString() : '...'}
      </div>

      <div className="flex gap-4 w-full">
        <button
          onClick={handleDecrement}
          disabled={isWritePending || isConfirming}
          className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-600 px-4 py-3 rounded-lg font-bold transition-colors"
        >
          - 감소
        </button>
        <button
          onClick={handleIncrement}
          disabled={isWritePending || isConfirming}
          className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 px-4 py-3 rounded-lg font-bold transition-colors"
        >
          + 증가
        </button>
      </div>

      {/* [요구사항 4] 상태 표시 영역 & [추가 과제] 에러 메시지 표시 */}
      <div className="w-full text-center text-sm min-h-[40px] flex flex-col justify-center">
        {isWritePending && <p className="text-yellow-400 animate-pulse">📝 지갑에서 서명을 기다리는 중... (Pending)</p>}
        {isConfirming && <p className="text-orange-400 animate-pulse">⏳ 블록체인에 기록 중... (Confirming)</p>}
        {isSuccess && <p className="text-green-400 font-bold">✅ 트랜잭션 성공! (Success)</p>}
        
        {/* 추가 과제: 에러 메시지 친화적 표시 */}
        {writeError && (
          <p className="text-red-400 mt-2 text-xs">
            ❌ 오류: {writeError.message.includes('User rejected') ? '사용자가 서명을 거부했습니다.' : '트랜잭션에 실패했습니다.'}
          </p>
        )}
      </div>
    </div>
  );
}