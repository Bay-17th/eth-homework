export function SiteFooter() {
  return (
    <footer className="app-shell mt-auto border-t border-[var(--border)] py-5">
      <div className="flex flex-col gap-2 text-sm text-[var(--muted)] md:flex-row md:items-center md:justify-between">
        <p>Sepolia에서 예약금을 걸고 누구나 참가할 수 있는 간단한 PvP 방 시스템</p>
        <p className="font-mono text-xs uppercase tracking-[0.18em]">wallet connect / reserve / join</p>
      </div>
    </footer>
  );
}
