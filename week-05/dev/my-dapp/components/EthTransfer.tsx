'use client';

import { useEthTransfer } from '@/hooks/useEthTransfer';

export function EthTransfer() {
  const {
    toAddress,
    setToAddress,
    amount,
    setAmount,
    balance,
    handleSend,
    isSendPending,
    isConfirming,
    isDisabled,
    hash,
    errorMessage,
    history,
  } = useEthTransfer();

  return (
    <div className="flex flex-col gap-6 mt-6">
      {/* --- 송금 카드 --- */}
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-lg font-extrabold text-gray-900">ETH 송금하기</h2>
          {/* 잔액 표시 영역 */}
          <div className="text-right">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">내 잔액</span>
            <span className="text-sm font-bold text-blue-600">
              {balance ? `${Number(balance.formatted).toFixed(4)} ETH` : '0.0000 ETH'}
            </span>
          </div>
        </div>
        
        <form onSubmit={handleSend} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1 ml-1 uppercase">To Address</label>
            <input
              type="text"
              placeholder="0x..."
              value={toAddress}
              onChange={(e) => setToAddress(e.target.value)}
              disabled={isSendPending || isConfirming}
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-2xl focus:ring-blue-500 focus:border-blue-500 block p-4 transition-colors disabled:opacity-50 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1 ml-1 uppercase">Amount (ETH)</label>
            <div className="relative">
              <input
                type="number"
                step="0.000000000000000001"
                placeholder="0.0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isSendPending || isConfirming}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-2xl font-bold rounded-2xl focus:ring-blue-500 focus:border-blue-500 block p-4 pr-16 transition-colors disabled:opacity-50 outline-none"
              />
              <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 font-bold">ETH</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isDisabled}
            className="mt-2 w-full flex items-center justify-center py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100 shadow-md"
          >
            {isSendPending ? '지갑에서 승인 대기 중...' : isConfirming ? '네트워크 처리 중...' : '전송하기'}
          </button>
        </form>

        {/* 상태 메시지 */}
        {(isSendPending || isConfirming || errorMessage) && (
          <div className="mt-4 p-4 rounded-xl text-sm font-medium bg-gray-50 border border-gray-100">
            {isSendPending && <span className="text-yellow-600 animate-pulse">지갑에서 서명을 진행해주세요...</span>}
            {isConfirming && <span className="text-blue-600 animate-pulse">블록에 기록되는 중입니다...</span>}
            {errorMessage && <span className="text-red-500 break-all">❌ 에러: {errorMessage}</span>}
          </div>
        )}
      </div>

      {/* --- [추가 과제] 트랜잭션 히스토리 카드 --- */}
      {history.length > 0 && (
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-md font-extrabold text-gray-900">최근 송금 내역</h3>
            <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded-md">{history.length}건</span>
          </div>
          <ul className="space-y-3">
            {history.map((tx, idx) => (
              <li key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                <div className="flex flex-col overflow-hidden mr-3">
                  <span className="text-xs font-bold text-gray-500 truncate">
                    To: {tx.to.slice(0, 6)}...{tx.to.slice(-4)}
                  </span>
                  <span className="text-xs font-medium text-gray-400 mt-0.5">
                    {tx.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="text-sm font-black text-red-500">- {tx.amount} ETH</span>
                  <a 
                    href={`https://sepolia.etherscan.io/tx/${tx.hash}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-[10px] font-bold text-blue-500 hover:text-blue-700 mt-1 bg-blue-50 px-2 py-0.5 rounded"
                  >
                    영수증 ↗
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
