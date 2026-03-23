interface CounterDisplayProps {
  count?: bigint;
  isLoading: boolean;
}

export function CounterDisplay({ count, isLoading }: CounterDisplayProps) {
  return (
    <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-6 text-white shadow-[0_20px_50px_rgba(15,23,42,0.35)]">
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="absolute -bottom-10 -left-8 h-32 w-32 rounded-full bg-violet-500/20 blur-3xl" />

      <div className="relative z-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="mt-1 text-sm font-semibold text-white/80">
              Total Count
            </h2>
          </div>

          <div className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/70 backdrop-blur">
            Live
          </div>
        </div>

        <div className="flex items-end justify-center gap-2 py-5">
          <span className="text-sm font-medium text-white/50">현재 값</span>
          <div className="min-w-[120px] text-center text-[56px] font-black leading-none tracking-[-0.04em]">
            {isLoading ? (
              <span className="animate-pulse text-white/30">--</span>
            ) : (
              count?.toString() ?? '0'
            )}
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
          <p className="text-xs leading-5 text-white/70">
            컨트랙트에 저장된 카운터 값을 실시간으로 표시합니다.
          </p>
        </div>
      </div>
    </section>
  );
}
