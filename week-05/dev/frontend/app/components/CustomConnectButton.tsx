"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useDisconnect } from "wagmi";

export function CustomConnectButton() {
  const { disconnect } = useDisconnect();

  return (
    <ConnectButton.Custom>
      {({ account, chain, openConnectModal, openChainModal, mounted }) => {
        const connected = mounted && account && chain;

        return (
          <div className="flex items-center gap-3">
            {connected ? (
              <>
                <button
                  onClick={openChainModal}
                  className="rounded-lg bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                  {chain.unsupported ? "네트워크 변경 필요" : chain.name}
                </button>

                <button
                  onClick={() => {
                    if (window.confirm("연결을 해제하겠습니까?")) {
                      disconnect();
                    }
                  }}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  {account.displayName}
                </button>
              </>
            ) : (
              <button
                onClick={openConnectModal}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
              >
                지갑 연결
              </button>
            )}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}
