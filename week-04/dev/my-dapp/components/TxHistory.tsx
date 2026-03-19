import type { TxRecord } from "@/types/counter";

interface TxHistoryProps {
  history: TxRecord[];
}

export function TxHistory({ history }: TxHistoryProps) {
  if (history.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-gray-100">
      <h3 className="text-sm font-bold text-gray-500 mb-4 px-2">최근 트랜잭션</h3>
      
      <ul className="space-y-1">
        {history.map((tx, idx) => (
          <li key={idx} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
            <div className="flex flex-col">
              <span className={`text-sm font-bold capitalize ${
                tx.action === 'increment' ? 'text-green-600' : 
                tx.action === 'decrement' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {tx.action}
              </span>
              <span className="text-xs font-medium text-gray-400">
                {tx.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
            
            <a 
              href={`https://sepolia.etherscan.io/tx/${tx.hash}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold rounded-lg transition-colors"
            >
              {tx.hash.slice(0, 6)}...{tx.hash.slice(-4)} ↗
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
