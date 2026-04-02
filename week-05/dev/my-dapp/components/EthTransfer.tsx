'use client';

import { useState } from 'react';
import { 
  useSendTransaction, 
  useWaitForTransactionReceipt, 
  useAccount 
} from 'wagmi';
import { parseEther, isAddress } from 'viem';

export function EthTransfer() {
  const { isConnected } = useAccount();
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');

  // ============================================================
  // ETH 전송 Hook (useSendTransaction)
  // ============================================================
  const { 
    data: hash, 
    error, 
    isPending: isSignPending, 
    sendTransaction 
  } = useSendTransaction();

  // ============================================================
  // 트랜잭션 확정 대기 Hook (useWaitForTransactionReceipt)
  // ============================================================
  const { isLoading: isConfirming, isSuccess: isConfirmed } = 
    useWaitForTransactionReceipt({
      hash,
    });

  const handleSend = () => {
    if (!to || !amount) return;
    if (!isAddress(to)) {
      alert('올바른 지갑 주소를 입력해주세요.');
      return;
    }

    sendTransaction({
      to: to as `0x${string}`,
      value: parseEther(amount),
    });
  };

  if (!isConnected) return null;

  return (
    <div className="p-4 mt-4 border rounded shadow-sm flex flex-col gap-4 bg-white">
      <h2 className="text-xl font-bold">ETH 전송하기</h2>
      
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          받는 주소
        </label>
        <input
          type="text"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="0x..."
          className="w-full p-2 border rounded font-mono text-sm"
          disabled={isSignPending || isConfirming}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          금액 (ETH)
        </label>
        <input
          type="number"
          step="0.0001"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.0"
          className="w-full p-2 border rounded font-mono text-sm"
          disabled={isSignPending || isConfirming}
        />
      </div>

      <button
        onClick={handleSend}
        disabled={!to || !amount || isSignPending || isConfirming}
        className="w-full py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 disabled:bg-gray-400"
      >
        {isSignPending ? '지갑에서 서명 대기 중...' : 
         isConfirming ? '트랜잭션 확정 중...' : 'ETH 전송'}
      </button>

      {/* 상태 표시 */}
      {hash && (
        <div className="mt-2 text-xs">
          <p className="text-gray-500 truncate">Tx Hash: {hash}</p>
          <a 
            href={`https://sepolia.etherscan.io/tx/${hash}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            Etherscan에서 보기
          </a>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-500 mt-1">
          에러: {error.message.includes('User rejected the request') 
            ? '사용자가 서명을 거절했습니다.' 
            : '전송 중 오류가 발생했습니다.'}
        </p>
      )}

      {isConfirmed && (
        <p className="text-sm text-green-600 font-bold mt-1 text-center">
          전송 성공! 🎉
        </p>
      )}
    </div>
  );
}
