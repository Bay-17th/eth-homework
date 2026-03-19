'use client';

import { useState, useEffect } from 'react';
import { useAccount, useSendTransaction, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, isAddress } from 'viem';

interface TxRecord {
  hash: string;
  to: string;
  amount: string;
  status: 'pending' | 'confirming' | 'success' | 'failed';
  timestamp: number;
}

export default function SendETH() {
  const { isConnected } = useAccount();
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [txHistory, setTxHistory] = useState<TxRecord[]>([]);

  const {
    data: hash,
    sendTransaction,
    isPending,
    error: sendError,
    reset,
  } = useSendTransaction();

  const { isLoading: isConfirming, isSuccess, isError: isTxError } = useWaitForTransactionReceipt({
    hash,
  });

  // 트랜잭션 히스토리 업데이트
  useEffect(() => {
    if (hash && isPending) {
      setTxHistory((prev) => [
        { hash, to, amount, status: 'pending', timestamp: Date.now() },
        ...prev,
      ]);
    }
  }, [hash]);

  useEffect(() => {
    if (hash && isConfirming) {
      setTxHistory((prev) =>
        prev.map((tx) => (tx.hash === hash ? { ...tx, status: 'confirming' } : tx))
      );
    }
  }, [isConfirming, hash]);

  useEffect(() => {
    if (hash && isSuccess) {
      setTxHistory((prev) =>
        prev.map((tx) => (tx.hash === hash ? { ...tx, status: 'success' } : tx))
      );
      setTo('');
      setAmount('');
    }
  }, [isSuccess, hash]);

  useEffect(() => {
    if (hash && isTxError) {
      setTxHistory((prev) =>
        prev.map((tx) => (tx.hash === hash ? { ...tx, status: 'failed' } : tx))
      );
    }
  }, [isTxError, hash]);

  const handleSend = () => {
    if (!isAddress(to)) return alert('올바른 주소를 입력해주세요.');
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return alert('올바른 금액을 입력해주세요.');
    reset();
    sendTransaction({
      to: to as `0x${string}`,
      value: parseEther(amount),
    });
  };

  const statusLabel = (status: TxRecord['status']) => {
    switch (status) {
      case 'pending': return '⏳ 서명 대기';
      case 'confirming': return '🔄 확인 중';
      case 'success': return '✅ 완료';
      case 'failed': return '❌ 실패';
    }
  };

  if (!isConnected) return null;

  return (
    <div className="p-6 border rounded-2xl bg-gray-900 text-white w-full max-w-md flex flex-col gap-4 shadow-xl">
      <h2 className="text-xl font-bold">ETH 전송</h2>

      <div className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="받는 주소 (0x...)"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 focus:border-blue-500 focus:outline-none text-sm"
        />
        <input
          type="text"
          placeholder="금액 (ETH)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 focus:border-blue-500 focus:outline-none text-sm"
        />
        <button
          onClick={handleSend}
          disabled={isPending || isConfirming}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-3 rounded-lg font-bold transition-colors"
        >
          {isPending ? '서명 대기 중...' : isConfirming ? '확인 중...' : '전송'}
        </button>
      </div>

      {/* 현재 트랜잭션 상태 */}
      <div className="text-sm min-h-[24px]">
        {isPending && <p className="text-yellow-400 animate-pulse">지갑에서 서명을 기다리는 중...</p>}
        {isConfirming && <p className="text-orange-400 animate-pulse">블록체인에서 확인 중...</p>}
        {isSuccess && <p className="text-green-400 font-bold">전송 완료!</p>}
        {sendError && (
          <p className="text-red-400 text-xs">
            {sendError.message.includes('User rejected') ? '사용자가 서명을 거부했습니다.' : '전송에 실패했습니다.'}
          </p>
        )}
      </div>

      {/* 트랜잭션 히스토리 */}
      {txHistory.length > 0 && (
        <div className="mt-2 border-t border-gray-700 pt-3">
          <h3 className="text-sm font-semibold mb-2 text-gray-400">트랜잭션 히스토리</h3>
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
            {txHistory.map((tx) => (
              <div key={tx.hash} className="text-xs bg-gray-800 rounded-lg p-3 flex flex-col gap-1">
                <div className="flex justify-between">
                  <span className="text-gray-400">
                    {new Date(tx.timestamp).toLocaleTimeString()}
                  </span>
                  <span>{statusLabel(tx.status)}</span>
                </div>
                <p className="text-gray-300">
                  To: {tx.to.slice(0, 6)}...{tx.to.slice(-4)} | {tx.amount} ETH
                </p>
                <a
                  href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  Etherscan에서 보기
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
