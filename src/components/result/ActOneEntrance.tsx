import React from 'react';
import { motion } from 'motion/react';
import type { HistoricalFigure, MatchScoreItem } from '../../types';
import type { TheaterScript } from '../../utils/theaterScript';
import { FigurePortrait } from '../FigurePortrait';
import { PortraitCredit } from '../PortraitCredit';

interface ActOneEntranceProps {
  figure: HistoricalFigure;
  matchPercent: number;
  script: TheaterScript;
  topMatches: MatchScoreItem[];
  onSelectFigure: (figureId: string) => void;
}

export const ActOneEntrance: React.FC<ActOneEntranceProps> = ({
  figure,
  matchPercent,
  script,
  topMatches,
  onSelectFigure,
}) => {
  return (
    <motion.section
      key={`act-0-${figure.id}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
      aria-label="第一幕：聚光亮相"
    >
      <div className="space-y-2 border-b border-[#272133] pb-5">
        <p className="text-xs tracking-[0.2em] text-[#E5C17B] uppercase">第一幕 · 聚光亮相</p>
        <p className="text-sm text-[#B8B0C4] italic font-editorial">{script.stageDirection}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        <div className="lg:col-span-5 grid grid-cols-[120px_1fr] sm:grid-cols-1 gap-4 sm:gap-0 items-center">
          <div className="relative p-2 sm:p-3 rounded-2xl bg-[#1A1624] border border-[#E5C17B]/30">
            <FigurePortrait figure={figure} className="rounded-xl" eager />
          </div>

          <div className="sm:hidden space-y-1.5 min-w-0">
            <p className="text-xs text-[#A59DB3] truncate">
              {figure.era} · {figure.lifespan}
            </p>
            <h1 className="text-2xl font-semibold text-[#F5EFE6]">{figure.name}</h1>
            <p className="text-xs text-[#E5C17B]">{figure.archetype}</p>
            <p className="font-mono text-2xl font-semibold text-[#93C5FD] tabular-nums pt-1">
              {matchPercent}%
              <span className="ml-1.5 text-xs font-sans font-normal text-[#A59DB3]">本次相似度</span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="hidden sm:block space-y-2">
            <p className="text-xs text-[#A59DB3]">
              {script.act1Setting}
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>{figure.role}</span>
            </p>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h1 className="text-4xl lg:text-5xl font-semibold text-[#F5EFE6] tracking-tight">
                {figure.name}
              </h1>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-mono font-semibold text-[#E5C17B] tabular-nums">
                  {matchPercent}%
                </span>
                <span className="text-xs text-[#A59DB3]">六维相似度</span>
              </div>
            </div>
          </div>

          <blockquote className="rounded-2xl bg-[#1A1624] border border-[#2E273D] p-5 sm:p-6 space-y-3">
            <p className="text-xs tracking-[0.14em] text-[#E5C17B] uppercase">人物台词 · 开场独白</p>
            <p className="font-editorial text-lg sm:text-xl text-[#F5EFE6] leading-relaxed">
              {script.entranceMonologue}
            </p>
            <footer className="text-xs text-[#9E95AC]">典出 {figure.quoteSource}</footer>
          </blockquote>

          <p className="text-sm sm:text-base text-[#CFC7DA] leading-relaxed">{figure.summary}</p>

          <div className="pt-3 border-t border-[#272133] space-y-2.5">
            <p className="text-xs text-[#9E95AC]">本场同台候补主角（点击换角重演全剧）</p>
            <div className="grid grid-cols-3 gap-2.5">
              {topMatches.map((item, idx) => {
                const isSelected = item.figure.id === figure.id;
                return (
                  <button
                    key={item.figure.id}
                    type="button"
                    onClick={() => onSelectFigure(item.figure.id)}
                    className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#E5C17B] bg-[#E5C17B]/12 text-[#F5EFE6]'
                        : 'border-[#2E273B] bg-[#171320] text-[#B8B0C4] hover:border-[#E5C17B]/50'
                    }`}
                  >
                    <p className="text-[11px] font-mono tabular-nums text-[#E5C17B]">
                      0{idx + 1} · {item.matchPercent}%
                    </p>
                    <p className="mt-0.5 text-sm font-medium truncate">{item.figure.name}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-12"><PortraitCredit figureId={figure.id} dark /></div>
      </div>
    </motion.section>
  );
};
