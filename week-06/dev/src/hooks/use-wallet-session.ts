"use client";

import { useCallback, useMemo, useState } from "react";
import { formatUnits } from "viem";
import {
  useAccount,
  useBalance,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

import { arenaChain } from "@/lib/wagmi";

type BrowserEthereumProvider = {
  isMetaMask?: boolean;
  providers?: BrowserEthereumProvider[];
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

function getInjectedProvider() {
  if (typeof window === "undefined") {
    return null;
  }

  const ethereum = (window as Window & { ethereum?: BrowserEthereumProvider }).ethereum;

  if (!ethereum) {
    return null;
  }

  if (Array.isArray(ethereum.providers) && ethereum.providers.length > 0) {
    return (
      ethereum.providers.find((provider: BrowserEthereumProvider) => provider.isMetaMask) ??
      ethereum.providers[0] ??
      null
    );
  }

  return ethereum;
}

function shortenAddress(address: `0x${string}` | undefined) {
  if (!address) {
    return "";
  }

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatBalance(formatted: string | undefined) {
  if (!formatted) {
    return null;
  }

  const value = Number.parseFloat(formatted);

  if (Number.isNaN(value)) {
    return formatted;
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: value >= 1 ? 4 : 6,
  }).format(value);
}

export function useWalletSession() {
  const { address, chain, chainId, connector, isConnected } = useAccount();
  const {
    connectAsync,
    connectors,
    error: connectError,
    isPending: isConnecting,
  } = useConnect();
  const { disconnect } = useDisconnect();
  const {
    error: switchError,
    isPending: isSwitching,
    switchChain,
  } = useSwitchChain();
  const [manualErrorText, setManualErrorText] = useState<string | null>(null);

  const primaryConnector =
    connectors.find((connector) => connector.id === "metaMask") ??
    connectors.find((connector) => connector.name.toLowerCase().includes("metamask")) ??
    connectors.find((connector) => connector.id === "injected") ??
    connectors.find((connector) => connector.name.toLowerCase().includes("injected")) ??
    connectors[0];
  const isWrongChain = isConnected && chainId !== arenaChain.id;

  const { data: balance } = useBalance(
    address
      ? {
          address,
          chainId: arenaChain.id,
        }
      : undefined,
  );

  const errorText = manualErrorText ?? connectError?.message ?? switchError?.message ?? null;

  const connectWallet = useCallback(async () => {
    setManualErrorText(null);

    if (!primaryConnector) {
      setManualErrorText("브라우저 지갑을 찾지 못했습니다. MetaMask 확장을 확인하세요.");
      return;
    }

    const provider = getInjectedProvider();

    if (!provider) {
      setManualErrorText("브라우저에서 injected wallet을 찾지 못했습니다. MetaMask를 켜고 다시 시도하세요.");
      return;
    }

    try {
      await provider.request({ method: "eth_requestAccounts" });
      await connectAsync({ connector: primaryConnector });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes("Already processing eth_requestAccounts")) {
          setManualErrorText("MetaMask 승인 창이 이미 열려 있습니다. 확장 팝업을 확인하세요.");
          return;
        }

        setManualErrorText(error.message);
        return;
      }

      setManualErrorText("지갑 연결 요청에 실패했습니다.");
    }
  }, [connectAsync, primaryConnector]);

  const session = useMemo(
    () => ({
      address,
      addressLabel: shortenAddress(address),
      balanceLabel: balance
        ? formatBalance(formatUnits(balance.value, balance.decimals))
        : null,
      chainId,
      chainName: chain?.name ?? arenaChain.name,
      connectorName:
        connector?.name ??
        primaryConnector?.name ??
        "Injected wallet",
      errorText,
      hasConnector: Boolean(primaryConnector),
      isConnected,
      isConnecting,
      isSwitching,
      isWrongChain,
      nativeSymbol: balance?.symbol ?? arenaChain.nativeCurrency.symbol,
      connect: () => {
        void connectWallet();
      },
      disconnect: () => disconnect(),
      switchChain: () => switchChain({ chainId: arenaChain.id }),
    }),
    [
      address,
      balance,
      chainId,
      chain?.name,
      connectWallet,
      connector?.name,
      disconnect,
      errorText,
      isConnected,
      isConnecting,
      isSwitching,
      isWrongChain,
      primaryConnector,
      switchChain,
    ],
  );

  return session;
}
