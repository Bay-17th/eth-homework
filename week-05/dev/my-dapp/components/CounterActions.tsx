import type { CounterAction } from '@/types/counter';

interface CounterActionsProps {
  handleAction: (action: CounterAction) => void;
  isPending: boolean;
  isConfirming: boolean;
}

export function CounterActions({
  handleAction,
  isPending,
  isConfirming,
}: CounterActionsProps) {
  const isDisabled = isPending || isConfirming;

  return (
    <section className="mt-4 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-black/5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">카운터 제어</h2>
        <span className="text-xs text-gray-400">탭해서 실행</span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => handleAction('increment')}
          disabled={isDisabled}
          className="group flex min-h-[96px] flex-col items-center justify-center rounded-[22px] bg-gradient-to-b from-green-50 to-green-100 px-2 py-4 text-green-700 shadow-sm ring-1 ring-green-200 transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
        >
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-2xl font-black shadow-sm">
            +
          </div>
          <span className="text-base font-bold">+1</span>
          <span className="mt-0.5 text-xs font-medium text-green-600">증가</span>
        </button>

        <button
          type="button"
          onClick={() => handleAction('decrement')}
          disabled={isDisabled}
          className="group flex min-h-[96px] flex-col items-center justify-center rounded-[22px] bg-gradient-to-b from-red-50 to-red-100 px-2 py-4 text-red-700 shadow-sm ring-1 ring-red-200 transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
        >
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-2xl font-black shadow-sm">
            −
          </div>
          <span className="text-base font-bold">-1</span>
          <span className="mt-0.5 text-xs font-medium text-red-600">감소</span>
        </button>

        <button
          type="button"
          onClick={() => handleAction('reset')}
          disabled={isDisabled}
          className="group flex min-h-[96px] flex-col items-center justify-center rounded-[22px] bg-gradient-to-b from-gray-50 to-gray-100 px-2 py-4 text-gray-700 shadow-sm ring-1 ring-gray-200 transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
        >
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-lg font-black shadow-sm">
            ↺
          </div>
          <span className="text-base font-bold">Reset</span>
          <span className="mt-0.5 text-xs font-medium text-gray-500">초기화</span>
        </button>
      </div>
    </section>
  );
}
