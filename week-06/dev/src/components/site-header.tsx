"use client";

import Link from "next/link";

import { ConnectWalletButton } from "@/components/connect-wallet-button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[rgba(252,247,240,0.82)] backdrop-blur-xl">
      <div className="app-shell flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <Link className="flex items-center gap-4" href="/">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)] text-lg font-semibold text-[var(--paper)] shadow-[0_14px_32px_rgba(11,106,115,0.22)]">
            B
          </div>
          <div>
            <p className="eyebrow">Block Arena</p>
            <p className="mt-1 text-sm text-[var(--muted)]">지갑 연결 → 방 생성 → 다른 유저 참가</p>
          </div>
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <ConnectWalletButton />
        </div>
      </div>
    </header>
  );
}
