import React from 'react';
import { ArrowLeft, ArrowRight, Play, RotateCcw } from 'lucide-react';
import { ACTS } from './constants';

interface ActTopNavProps {
  activeAct: number;
  viewAllActs: boolean;
  onSelectAct: (actId: number) => void;
  onReplayOverture: () => void;
}

export const ActTopNav: React.FC<ActTopNavProps> = ({
  activeAct,
  viewAllActs,
  onSelectAct,
  onReplayOverture,
}) => {
  return (
    <nav
      className="px-4 sm:px-8 py-3.5 bg-[#15111E]/90 flex items-center justify-between gap-4 overflow-x-auto"
      aria-label="剧场分幕导航"
    >
      <div className="flex items-center gap-1.5 sm:gap-2" role="tablist">
        {ACTS.map((act) => {
          const isCurrent = !viewAllActs && activeAct === act.id;
          return (
            <button
              key={act.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => onSelectAct(act.id)}
              className={`px-3 sm:px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-[#282236] text-[#E5C17B] font-medium border border-[#E5C17B]/40'
                  : 'text-[#A29AB0] hover:text-[#F5EFE6] hover:bg-[#1E1929] border border-transparent'
              }`}
            >
              <span className="font-mono text-[11px] opacity-75 mr-1.5">0{act.id + 1}</span>
              <span>{act.name}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onReplayOverture}
        className="hidden lg:inline-flex items-center gap-1.5 text-xs text-[#9E95AC] hover:text-[#E5C17B] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Play className="w-3.5 h-3.5" aria-hidden="true" />
        <span>重演揭晓序幕</span>
      </button>
    </nav>
  );
};

interface ActBottomNavProps {
  activeAct: number;
  onPrev: () => void;
  onNext: () => void;
  onRetake: () => void;
}

export const ActBottomNav: React.FC<ActBottomNavProps> = ({
  activeAct,
  onPrev,
  onNext,
  onRetake,
}) => {
  return (
    <div className="pt-6 border-t border-[#272133] flex items-center justify-between gap-4">
      <button
        type="button"
        disabled={activeAct === 0}
        onClick={onPrev}
        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#332B42] text-sm text-[#C8C0D4] hover:border-[#E5C17B] hover:text-[#E5C17B] disabled:opacity-35 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>上一幕</span>
      </button>

      <span className="text-xs font-mono text-[#8E869B] tabular-nums">
        {ACTS[activeAct].code} · {ACTS[activeAct].name} ({activeAct + 1}/5)
      </span>

      {activeAct < ACTS.length - 1 ? (
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#E5C17B] text-[#14111B] text-sm font-semibold hover:bg-[#EED091] transition-colors cursor-pointer"
        >
          <span>
            进入{ACTS[activeAct + 1].code}：{ACTS[activeAct + 1].name}
          </span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onRetake}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl border border-[#E5C17B]/50 text-[#E5C17B] text-sm font-medium hover:bg-[#E5C17B]/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>再演一场</span>
        </button>
      )}
    </div>
  );
};
