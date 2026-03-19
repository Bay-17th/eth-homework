'use client';

import { useState, useEffect } from 'react';
import { 
  useReadContract, 
  useWriteContract, 
  useWaitForTransactionReceipt,
  useWatchContractEvent 
} from 'wagmi';
import { BaseError } from 'viem';
import { COUNTER_ABI, COUNTER_CONTRACT_ADDRESS } from '@/config/contracts';
import type { CounterAction, TxRecord } from '@/types/counter';

export function useCounter(isConnected: boolean) {
  const [history, setHistory] = useState<TxRecord[]>([]);

  // ============================================================
  // 1. Read (데이터 읽기)
  // ============================================================
  const { 
    data: count, 
    refetch: refetchCount, // 이벤트를 감지하면 수동으로 데이터를 다시 불러옵니다.
    isLoading: isReadLoading 
  } = useReadContract({
    address: COUNTER_CONTRACT_ADDRESS,
    abi: COUNTER_ABI,
    functionName: 'count',
    query: {
      enabled: isConnected, // 지갑이 연결되었을 때만 RPC 호출
    }
  });

  // ============================================================
  // 2. Write (트랜잭션 발생)
  // ============================================================
  const { 
    data: txHash, 
    isPending: isWritePending, 
    writeContract, 
    error: writeError 
  } = useWriteContract();

  // ============================================================
  // 3. Wait (트랜잭션 상태 추적)
  // ============================================================
  const { 
    isLoading: isConfirming, 
    isSuccess: isConfirmed 
  } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  useEffect(() => {
    if (isConfirmed) {
      refetchCount();
    }
  }, [isConfirmed, refetchCount]);

  // ============================================================
  // [추가 과제 1] 실시간 이벤트 리스닝 (RPC Polling 최적화)
  // ============================================================
  // 주기적으로 블록체인에 데이터를 요청하는 대신,
  // 이벤트가 발생했을 때만 데이터를 새로고침하여 불필요한 네트워크 비용을 줄입니다.
  useWatchContractEvent({
    address: COUNTER_CONTRACT_ADDRESS,
    abi: COUNTER_ABI,
    eventName: 'CountChanged',
    onLogs(logs) {
      console.log('Event received!', logs);
      refetchCount(); // 값이 변경되었으므로 화면 업데이트
    },
  });

  // ============================================================
  // 핸들러 함수
  // ============================================================
  const handleAction = (action: CounterAction) => {
    writeContract(
      {
        address: COUNTER_CONTRACT_ADDRESS,
        abi: COUNTER_ABI,
        functionName: action,
      },
      {
        // 성공 시 히스토리 배열에 추가
        onSuccess: (hash) => {
          setHistory((prev) => [
            { hash, action, timestamp: new Date() },
            ...prev
          ]);
        }
      }
    );
  };

  // ============================================================
  // [추가 과제 2] 에러 메시지 사용자 친화적 처리
  // ============================================================
  // 지갑에서 사용자가 거절했거나, 가스가 부족할 때 발생하는 raw 에러를
  // 사용자가 읽기 편한 짧은 메시지로 변환하여 가스비 낭비를 방지합니다.
  const getErrorMessage = (error: Error | null) => {
    if (!error) return null;
    if (error instanceof BaseError) {
      return error.shortMessage || "트랜잭션 실행 중 오류가 발생했습니다.";
    }
    return error.message;
  };

  return {
    count,
    isReadLoading,
    handleAction,
    isWritePending,
    isConfirming,
    isConfirmed,
    errorMessage: getErrorMessage(writeError),
    history,
  };
}
