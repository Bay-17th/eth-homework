"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

export function ConnectWalletButton() {
  return (
    <div className="min-w-[168px] [&_.ju367v9i]:!bg-transparent [&_.ju367v9i]:!shadow-none [&_.ju367v9i]:!px-0 [&_.ju367v9i]:!py-0 [&_.ju367va]:!font-inherit [&_.ju367va]:!rounded-full [&_.ju367va]:!bg-[var(--accent)] [&_.ju367va]:!text-[var(--paper)] [&_.ju367va]:!border-none [&_.ju367va]:!px-4 [&_.ju367va]:!py-3 [&_.ju367va]:!text-sm [&_.ju367va]:!font-semibold">
      <ConnectButton accountStatus="address" chainStatus="name" label="지갑 연결" showBalance={false} />
    </div>
  );
}
