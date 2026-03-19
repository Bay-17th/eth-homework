interface TransactionStatusProps {
  isPending: boolean;
  isConfirming: boolean;
  isConfirmed: boolean;
  errorMessage?: string | null;
}

export function TransactionStatus({
  isPending,
  isConfirming,
  isConfirmed,
  errorMessage,
}: TransactionStatusProps) {
  if (!isPending && !isConfirming && !isConfirmed && !errorMessage) return null;

  return (
    <div className="mt-4 flex flex-col gap-2">
      {isPending && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-center gap-3 animate-pulse">
          <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
          <p className="text-sm font-medium text-yellow-700">지갑에서 서명을 기다리는 중...</p>
        </div>
      )}
      
      {isConfirming && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-3 animate-pulse">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          <p className="text-sm font-medium text-blue-700">블록에 기록되는 중입니다...</p>
        </div>
      )}
      
      {isConfirmed && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <p className="text-sm font-bold text-green-700">트랜잭션 완료!</p>
        </div>
      )}
      
      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-xs font-bold text-red-500 mb-1">에러 발생</p>
          <p className="text-sm text-red-700 break-words">{errorMessage}</p>
        </div>
      )}
    </div>
  );
}
