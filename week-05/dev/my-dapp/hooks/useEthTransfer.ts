'use client';

import { useState, useEffect } from 'react';
import { useSendTransaction, useWaitForTransactionReceipt, useAccount, useBalance } from 'wagmi';
import { parseEther, isAddress, BaseError } from 'viem';
import type { TxTransfer } from '@/types/transfer';
import { getErrorMessage } from '@/utils/error';

export function useEthTransfer() {
  const { address } = useAccount();
  // [추가 과제] 내 지갑 잔액 실시간 가져오기 및 리패치 함수
  const { data: balance, refetch: refetchBalance } = useBalance({ address });

  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  // [추가 과제] 트랜잭션 히스토리 상태 관리
  const [history, setHistory] = useState<TxTransfer[]>([]);

  const { data: hash, isPending: isSendPending, sendTransaction, error: sendError } = useSendTransaction();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAddress(toAddress)) return alert('유효한 이더리움 주소가 아닙니다.');
    if (!amount || isNaN(Number(amount))) return alert('유효한 금액을 입력해주세요.');
    
    // 잔액 부족 방지 로직
    if (balance && parseEther(amount) > balance.value) {
      return alert('지갑에 잔액이 부족합니다!');
    }

    sendTransaction({
      to: toAddress as `0x${string}`,
      value: parseEther(amount),
    });
  };

  // [추가 과제] 트랜잭션이 블록에 확정(Confirmed)되었을 때의 액션
  useEffect(() => {
    if (isConfirmed && hash) {
      // 1. 잔액 변화 감지하여 최신화 (Refetch)
      refetchBalance();

      // 2. 히스토리 배열에 방금 보낸 내역 추가
      setHistory((prev) => [
        { hash, to: toAddress, amount, timestamp: new Date() },
        ...prev,
      ]);

      // 3. 입력 폼 초기화
      setToAddress('');
      setAmount('');
    }
  }, [isConfirmed, hash, refetchBalance]);

  const isDisabled = isSendPending || isConfirming || !toAddress || !amount;

  return {
    toAddress,
    setToAddress,
    amount,
    setAmount,
    balance,
    handleSend,
    isSendPending,
    isConfirming,
    isConfirmed,
    isDisabled,
    hash,
    errorMessage: getErrorMessage(sendError),
    history,
  }
}
