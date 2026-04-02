'use client';

import { 
  useReadContract, 
  useWriteContract, 
  useWaitForTransactionReceipt, 
  useAccount 
} from 'wagmi';
import { counterAbi, COUNTER_CONTRACT_ADDRESS } from '../config/counterContract';
import { useEffect } from 'react';

export function CounterApp() {
  const { isConnected } = useAccount();

  // ============================================================
  // Step 2: 컨트랙트 상태 읽기 (useReadContract)
  // ============================================================
  const { 
    data: count, 
    refetch: refetchCount // 데이터를 수동으로 다시 불러오는 함수
  } = useReadContract({
    address: COUNTER_CONTRACT_ADDRESS,
    abi: counterAbi,
    functionName: 'count',
  });

  // ============================================================
  // Step 3: 컨트랙트 함수 호출 (useWriteContract)
  // ============================================================
  // writeContract: 트랜잭션을 발생시키는 함수
  // data (hash): 지갑에서 서명 완료 후 반환되는 트랜잭션 해시 (0x...)
  // isPending: 지갑에서 서명을 대기 중인지 여부
  const { data: hash, isPending: isSignPending, writeContract } = useWriteContract();

  const handleIncrement = () => {
    writeContract({
      address: COUNTER_CONTRACT_ADDRESS,
      abi: counterAbi,
      functionName: 'increment',
    });
  };

  const handleDecrement = () => {
    writeContract({
      address: COUNTER_CONTRACT_ADDRESS,
      abi: counterAbi,
      functionName: 'decrement',
    });
  };

  // ============================================================
  // Step 4: 트랜잭션 상태 표시 (useWaitForTransactionReceipt)
  // ============================================================
  // 블록체인 네트워크에 트랜잭션이 채굴(확정)되는 것을 기다립니다.
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash, // Step 3에서 얻은 해시를 넘겨줌
  });

  // 트랜잭션이 성공하면 최신 count 값을 다시 불러옵니다
  useEffect(() => {
    if (isConfirmed) {
      refetchCount();
    }
  }, [isConfirmed, refetchCount]);

  if (!isConnected) return <p>지갑을 먼저 연결해주세요.</p>;

  return (
    <div className="p-4 mt-4 border rounded shadow-sm flex flex-col items-center">
      <h2 className="text-xl font-bold mb-4">Counter App</h2>
      
      {/* 2번 화면 표시 */}
      <p className="text-3xl font-mono mb-4">
        {count !== undefined ? count.toString() : 'Loading...'}
      </p>

      {/* 3번 호출 버튼 */}
      <div className="flex gap-2 mb-4">
        <button 
          onClick={handleDecrement}
          disabled={isSignPending || isConfirming}
          className="px-4 py-2 bg-red-500 text-white rounded disabled:bg-gray-400"
        >
          - 감소
        </button>
        <button 
          onClick={handleIncrement}
          disabled={isSignPending || isConfirming}
          className="px-4 py-2 bg-blue-500 text-white rounded disabled:bg-gray-400"
        >
          + 증가
        </button>
      </div>

      {/* 4번 트랜잭션 상태 표시 */}
      {hash && <p className="text-sm text-gray-500 truncate w-48 text-center">Tx Hash: {hash}</p>}
      {isSignPending && <p className="text-sm text-yellow-600">Status: Pending (Signature)</p>}
      {isConfirming && <p className="text-sm text-blue-600">Status: Confirming... ⏳</p>}
      {isConfirmed && <p className="text-sm text-green-600">Status: Success! 🎉</p>}
    </div>
  );
}