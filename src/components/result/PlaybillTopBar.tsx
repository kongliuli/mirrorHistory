import React from 'react';
import { Layers, RotateCcw, Ticket } from 'lucide-react';
import type { AssessmentMatchResult } from '../../types';

interface PlaybillTopBarProps {
  matchResult: AssessmentMatchResult;
  isViewingEast: boolean;
  isViewingWest: boolean;
  showOverture: boolean;
  viewAllActs: boolean;
  onSelectFigure: (figureId: string) => void;
  onToggleViewAll: () => void;
  onOpenPoster: () => void;
  onRetake: () => void;
}

export const PlaybillTopBar: React.FC<PlaybillTopBarProps> = ({
  matchResult,
  isViewingEast,
  isViewingWest,
  showOverture,
  viewAllActs,
  onSelectFigure,
  onToggleViewAll,
  onOpenPoster,
  onRetake,
}) => {
  return (
    <div className="border-b border-[#272133] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 bg-[#0E0B14]/75">
      <div
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#1A1624] border border-[#2E273B]"
        role="tablist"
        aria-label="切换东西方灵魂剧目"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isViewingEast}
          onClick={() => onSelectFigure(matchResult.bestEast.figure.id)}
          className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer min-h-[40px] ${
            isViewingEast
              ? 'bg-[#E5C17B] text-[#14111B]'
              : 'text-[#B5ADC2] hover:text-[#F5EFE6]'
          }`}
        >
          东方剧目 · {matchResult.bestEast.figure.name}{' '}
          <span className="font-mono tabular-nums opacity-85">
            {matchResult.bestEast.matchPercent}%
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={isViewingWest}
          onClick={() => onSelectFigure(matchResult.bestWest.figure.id)}
          className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer min-h-[40px] ${
            isViewingWest
              ? 'bg-[#E5C17B] text-[#14111B]'
              : 'text-[#B5ADC2] hover:text-[#F5EFE6]'
          }`}
        >
          西方剧目 · {matchResult.bestWest.figure.name}{' '}
          <span className="font-mono tabular-nums opacity-85">
            {matchResult.bestWest.matchPercent}%
          </span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {!showOverture && (
          <button
            type="button"
            onClick={onToggleViewAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#342D42] bg-[#191523] text-xs sm:text-sm text-[#D6CEE0] hover:border-[#E5C17B] hover:text-[#E5C17B] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{viewAllActs ? '切回逐幕演播' : '展开全部五幕'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenPoster}
          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#E5C17B] text-[#14111B] text-xs sm:text-sm font-medium hover:bg-[#EED091] transition-colors whitespace-nowrap cursor-pointer"
        >
          <Ticket className="w-4 h-4" aria-hidden="true" />
          <span>生成对照海报</span>
        </button>

        <button
          type="button"
          onClick={onRetake}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#342D42] bg-transparent text-xs sm:text-sm text-[#B5ADC2] hover:text-[#F5EFE6] hover:border-[#534966] transition-colors whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>重新评测</span>
        </button>
      </div>
    </div>
  );
};
