'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useBalance } from 'wagmi';

export function WalletConnect() {
  const { address, isConnected } = useAccount();
  const { data: balance, isLoading: isBalanceLoading } = useBalance({
    address: address,
    query: { enabled: isConnected },
  });

  return (
    <div className="flex flex-col items-center gap-2">
      <ConnectButton />

      {isConnected && (
        <div className="w-full max-w-md bg-[#3a3a3c] border border-[#4a4a4c] rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#999]">지갑</span>
            <span className="text-xs font-mono text-[#ccc]">
              {address?.slice(0, 6)}...{address?.slice(-4)}
            </span>
          </div>
          <div className="flex justify-between items-center mt-1">
            <span className="text-xs text-[#999]">ETH</span>
            <span className="text-xs font-medium text-white">
              {isBalanceLoading
                ? '...'
                : `${Number(balance?.formatted ?? 0).toFixed(4)} ${balance?.symbol ?? 'ETH'}`
              }
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
