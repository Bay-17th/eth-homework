'use client';

import { useAccount, useSwitchChain } from 'wagmi';
import { sepolia, mainnet } from 'wagmi/chains';

const SUPPORTED_CHAINS = [sepolia, mainnet];

export default function NetworkSwitcher() {
  const { isConnected, chain: currentChain } = useAccount();
  const { switchChain, isPending } = useSwitchChain();

  if (!isConnected) return null;

  return (
    <div className="p-6 border rounded-2xl bg-gray-900 text-white w-full max-w-md shadow-xl">
      <h2 className="text-xl font-bold mb-4">네트워크 전환</h2>

      <p className="text-sm text-gray-400 mb-3">
        현재 네트워크: <span className="text-blue-400 font-semibold">{currentChain?.name ?? '알 수 없음'}</span>
      </p>

      <div className="flex flex-col gap-2">
        {SUPPORTED_CHAINS.map((chain) => (
          <button
            key={chain.id}
            onClick={() => switchChain({ chainId: chain.id })}
            disabled={isPending || currentChain?.id === chain.id}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
              currentChain?.id === chain.id
                ? 'bg-blue-600 cursor-default'
                : 'bg-gray-800 hover:bg-gray-700 disabled:bg-gray-700'
            }`}
          >
            {chain.name}
            {currentChain?.id === chain.id && ' (현재)'}
            {isPending && currentChain?.id !== chain.id && ' ...'}
          </button>
        ))}
      </div>
    </div>
  );
}
