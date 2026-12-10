import React, { useMemo, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { HISTORICAL_FIGURES } from '../data/figures';
import { compareUserWithFigure } from '../utils/matching';
import type { HistoricalFigure, PersonalityVector } from '../types';
import { DualRadarChart } from './DualRadarChart';
import { FigurePortrait } from './FigurePortrait';

interface GalleryViewProps {
  unlockedIds: string[];
  latestUserVector: PersonalityVector | null;
  initialFigure: HistoricalFigure | null;
  onClearInitialFigure: () => void;
  onStartQuiz: () => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  unlockedIds,
  latestUserVector,
  initialFigure,
  onClearInitialFigure,
  onStartQuiz,
}) => {
  const [cultureFilter, setCultureFilter] = useState<'all' | 'east' | 'west'>('all');
  const [selectedFigure, setSelectedFigure] = useState<HistoricalFigure | null>(initialFigure);

  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);

  const filteredFigures = useMemo(() => {
    return HISTORICAL_FIGURES.filter((f) =>
      cultureFilter === 'all' ? true : f.culture === cultureFilter
    );
  }, [cultureFilter]);

  const comparisonReport = useMemo(() => {
    if (!selectedFigure || !latestUserVector) return null;
    return compareUserWithFigure(latestUserVector, selectedFigure);
  }, [selectedFigure, latestUserVector]);

  const closeModal = () => {
    setSelectedFigure(null);
    onClearInitialFigure();
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Gallery Header & Segmented Filter */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DFD4] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.14em] text-[#78716C] uppercase">
            馆藏名人图鉴 · 已在评测中点亮 {unlockedSet.size} / {HISTORICAL_FIGURES.length}
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#1A1816]">
            东西方历史人物志
          </h1>
          <p className="text-sm text-[#57534E]">
            点击任意历史人物可查阅其关键生平转折与六维坐标；完成评测后，更可直接查看你与任意名人的实时异同对比。
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 rounded-xl bg-[#ECE7DD] border border-[#DFD8CA]"
          role="tablist"
          aria-label="按文化区域筛选名人"
        >
          {(
            [
              { key: 'all', label: `全部 (${HISTORICAL_FIGURES.length})` },
              { key: 'east', label: '东方历史 (8)' },
              { key: 'west', label: '西方历史 (8)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={cultureFilter === tab.key}
              onClick={() => setCultureFilter(tab.key)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
                cultureFilter === tab.key
                  ? 'bg-white text-[#1A1816] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1A1816]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4-Column Archival Figure Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-6">
        {filteredFigures.map((figure) => {
          const isUnlocked = unlockedSet.has(figure.id);
          const matchScore = latestUserVector
            ? compareUserWithFigure(latestUserVector, figure).matchPercent
            : null;

          return (
            <button
              key={figure.id}
              type="button"
              onClick={() => setSelectedFigure(figure)}
              className="group text-left bg-white border border-[#E4DFD4] rounded-xl p-3 sm:p-4 hover:border-[#1E3A5F]/55 transition-all cursor-pointer flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              <FigurePortrait
                figure={figure}
                className="rounded-lg group-hover:[&_img]:scale-[1.03]"
                compact
              />

              <div className="mt-3.5 space-y-1.5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs text-[#78716C]">
                  <span className="truncate">{figure.era}</span>
                  {matchScore !== null ? (
                    <span className="font-mono tabular-nums text-[#1E3A5F] font-medium shrink-0">
                      契合 {matchScore}%
                    </span>
                  ) : isUnlocked ? (
                    <span className="text-[#8C6239] shrink-0">已点亮</span>
                  ) : null}
                </div>

                <h2 className="text-base sm:text-lg font-semibold text-[#1A1816] group-hover:text-[#1E3A5F] transition-colors">
                  {figure.name}
                </h2>
                <p className="text-xs text-[#57534E]">{figure.archetype}</p>
                <p className="text-xs text-[#78716C] line-clamp-2 pt-1 mt-auto leading-relaxed">
                  {figure.summary}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Figure Biography & Live Comparison Modal */}
      {selectedFigure && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-figure-title"
        >
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#F8F6F1] border border-[#DFD8CA] p-5 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#E4DFD4] pb-4">
              <div>
                <p className="text-xs text-[#78716C]">
                  {selectedFigure.accessionNo}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {selectedFigure.era}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{selectedFigure.lifespan}</span>
                </p>
                <h2 id="gallery-figure-title" className="mt-1 text-2xl sm:text-3xl font-semibold text-[#1A1816]">
                  {selectedFigure.name}
                  <span className="ml-2.5 text-sm font-normal text-[#8C6239]">
                    {selectedFigure.archetype}
                  </span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="关闭人物档案详情"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#57534E] hover:bg-[#EAE4D8] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              <div className="sm:col-span-4">
                <FigurePortrait figure={selectedFigure} className="rounded-xl" />
              </div>
              <div className="sm:col-span-8 space-y-4">
                <p className="text-sm text-[#44403C] leading-relaxed">{selectedFigure.summary}</p>
                <blockquote className="py-3 border-y border-[#E4DFD4]">
                  <p className="font-editorial italic text-base text-[#1A1816]">
                    “{selectedFigure.quote}”
                  </p>
                  <footer className="mt-1 text-xs text-[#78716C]">—— {selectedFigure.quoteSource}</footer>
                </blockquote>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#1A1816]">生平三个关键节点</h3>
                  {selectedFigure.biographyMilestones.map((m) => (
                    <div key={m.period} className="text-xs sm:text-sm space-y-0.5">
                      <p className="font-medium text-[#1A1816]">
                        <span className="font-mono text-[#8C6239] mr-2 tabular-nums">{m.period}</span>
                        {m.title}
                      </p>
                      <p className="text-[#57534E] leading-relaxed">{m.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {comparisonReport && latestUserVector ? (
              <div className="bg-white border border-[#E4DFD4] rounded-xl p-5 space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-3">
                  <h3 className="text-lg font-semibold text-[#1A1816]">
                    你与{selectedFigure.name}的实时对照
                  </h3>
                  <span className="font-mono text-lg font-semibold text-[#1E3A5F] tabular-nums">
                    契合度 {comparisonReport.matchPercent}%
                  </span>
                </div>

                <DualRadarChart
                  userVector={latestUserVector}
                  figureVector={selectedFigure.vector}
                  figureName={selectedFigure.name}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#EFECE4] text-xs sm:text-sm">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-[#1E3A5F]">最相似维度</p>
                    <p className="text-[#44403C] leading-relaxed">
                      {comparisonReport.similarities[0]?.narrative}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-semibold text-[#8C6239]">最显著差异</p>
                    <p className="text-[#44403C] leading-relaxed">
                      {comparisonReport.differences[0]?.narrative}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#DFD8CA] bg-white p-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[#57534E]">
                  完成一次六维性格评测，即可在此解锁你与「{selectedFigure.name}」的实时双轨雷达与异同剖析。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    closeModal();
                    onStartQuiz();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1E3A5F] text-white text-sm font-medium hover:bg-[#162C49] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>去测一次</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
