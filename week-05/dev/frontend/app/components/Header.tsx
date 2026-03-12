import { CustomConnectButton } from "./CustomConnectButton";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
        <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Week 5 dApp
        </h1>
        <CustomConnectButton />
      </div>
    </header>
  );
}
