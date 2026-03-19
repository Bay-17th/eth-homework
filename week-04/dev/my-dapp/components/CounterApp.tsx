'use client';

import { useAccount } from 'wagmi';
import { useCounter } from '@/hooks/useCounter';
import { CounterDisplay } from './CounterDisplay';
import { CounterActions } from './CounterActions';
import { TransactionStatus } from './TransactionStatus';
import { TxHistory } from './TxHistory';

export function CounterApp() {
  const { isConnected } = useAccount();
  
  const { 
    count, 
    isReadLoading, 
    handleAction, 
    isWritePending, 
    isConfirming, 
    isConfirmed, 
    errorMessage, 
    history 
  } = useCounter(isConnected);

  // 지갑 미연결 시 렌더링하지 않음
  if (!isConnected) return null;

  return (
    <div className="mt-8 p-6 bg-white rounded-xl shadow-md space-y-6 text-gray-800">
      <h2 className="text-xl font-bold">Counter 컨트랙트</h2>

      {/* 현재 카운트 표시 */}
      <CounterDisplay 
        count={count} 
        isLoading={isReadLoading} 
      />

      {/* 증가, 감소, 초기화 버튼 */}
      <CounterActions 
        handleAction={handleAction} 
        isPending={isWritePending} 
        isConfirming={isConfirming} 
      />

      {/* 트랜잭션 진행 상황 알림판 */}
      <TransactionStatus 
        isPending={isWritePending}
        isConfirming={isConfirming}
        isConfirmed={isConfirmed}
        errorMessage={errorMessage}
      />

      {/* 과거 트랜잭션 기록 리스트 */}
      <TxHistory 
        history={history} 
      />
    </div>
  );
}
