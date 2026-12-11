import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { DIMENSIONS } from '../data/dimensions';
import { getFigureByIdAsync } from '../data/figureStore';
import { calculateFigureAffinity, compareUserWithFigure } from '../utils/matching';
import type { FigureIndexItem, HistoricalFigure, PersonalityVector } from '../types';
import { DualRadarChart } from './DualRadarChart';
import { FigurePortrait } from './FigurePortrait';
import { PortraitCredit } from './PortraitCredit';

interface GalleryViewProps {
  unlockedIds: string[];
  latestUserVector: PersonalityVector | null;
  initialFigure: FigureIndexItem | null;
  onClearInitialFigure: () => void;
  onStartQuiz: () => void;
  figures: FigureIndexItem[];
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  unlockedIds,
  latestUserVector,
  initialFigure,
  onClearInitialFigure,
  onStartQuiz,
  figures,
}) => {
  const [cultureFilter, setCultureFilter] = useState<'all' | 'east' | 'west'>('all');
  const [selectedFigure, setSelectedFigure] = useState<FigureIndexItem | null>(initialFigure);
  const [selectedDetail, setSelectedDetail] = useState<HistoricalFigure | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [comparisonFigureId, setComparisonFigureId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('all');
  const [unlockedOnly, setUnlockedOnly] = useState(false);
  const detailRequestRef = useRef(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!selectedFigure) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { dialog?.close(); document.body.style.overflow = previousOverflow; };
  }, [selectedFigure?.id]);

  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);

  const openFigure = (figure: FigureIndexItem) => {
    const requestId = detailRequestRef.current + 1;
    detailRequestRef.current = requestId;
    setSelectedFigure(figure);
    setSelectedDetail(null);
    setComparisonFigureId(null);
    setDetailLoading(true);
    void getFigureByIdAsync(figure.id).then((detail) => {
      if (detailRequestRef.current !== requestId) return;
      setSelectedDetail(detail ?? null);
      setDetailLoading(false);
    });
  };

  useEffect(() => {
    if (initialFigure) openFigure(initialFigure);
  }, [initialFigure]);

  const filteredFigures = useMemo(() => {
    const query = search.trim().toLowerCase();
    return figures.filter((f) => {
      const searchable = [f.name, f.englishName, f.era, f.role, f.archetype].join(' ').toLowerCase();
      return (cultureFilter === 'all' || f.culture === cultureFilter)
        && (domainFilter === 'all' || f.role.toLowerCase().includes(domainFilter))
        && (!unlockedOnly || unlockedSet.has(f.id))
        && (!query || searchable.includes(query));
    });
  }, [cultureFilter, domainFilter, figures, search, unlockedOnly, unlockedSet]);

  const matchPercentMap = useMemo(() => {
    if (!latestUserVector) return new Map<string, number>();
    return new Map(figures.map((figure) => [figure.id, calculateFigureAffinity(latestUserVector, figure).matchPercent]));
  }, [figures, latestUserVector]);

  const comparisonReport = useMemo(() => {
    if (!selectedDetail || !latestUserVector) return null;
    return compareUserWithFigure(latestUserVector, selectedDetail);
  }, [selectedDetail, latestUserVector]);

  const comparisonFigure = useMemo(
    () => figures.find((figure) => figure.id === comparisonFigureId) ?? null,
    [comparisonFigureId, figures]
  );

  const comparisonCandidates = useMemo(
    () => figures.filter((figure) => figure.id !== selectedFigure?.id),
    [figures, selectedFigure]
  );

  const figurePairComparison = useMemo(() => {
    if (!selectedFigure || !comparisonFigure) return null;

    return {
      affinity: calculateFigureAffinity(selectedFigure.vector, comparisonFigure),
      dimensions: DIMENSIONS.map((dimension) => {
        const firstScore = selectedFigure.vector[dimension.key];
        const secondScore = comparisonFigure.vector[dimension.key];
        return {
          key: dimension.key,
          label: dimension.shortLabel,
          firstScore,
          secondScore,
          difference: firstScore - secondScore,
        };
      }),
    };
  }, [comparisonFigure, selectedFigure]);

  const closeModal = () => {
    detailRequestRef.current += 1;
    setSelectedFigure(null);
    setSelectedDetail(null);
    setComparisonFigureId(null);
    setDetailLoading(false);
    onClearInitialFigure();
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Gallery Header & Segmented Filter */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFE7E2] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.14em] text-[#62716B] uppercase">
            共 {figures.length} 位人物 · 已匹配过 {unlockedSet.size} 位
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#25342F]">
            历史人物库
          </h1>
          <p className="text-sm text-[#62716B]">
            了解人物生平，比较不同的性格倾向。完成测试后，还可以查看你与每个人物的相似度。
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 rounded-xl bg-[#EFF5F1] border border-[#DFE7E2]"
          role="tablist"
          aria-label="按文化区域筛选名人"
        >
          {(
            [
              { key: 'all', label: `全部 (${figures.length})` },
              { key: 'east', label: `东方 (${figures.filter((f) => f.culture === 'east').length})` },
              { key: 'west', label: `西方 (${figures.filter((f) => f.culture === 'west').length})` },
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
                  ? 'bg-white text-[#25342F] shadow-xs'
                  : 'text-[#62716B] hover:text-[#25342F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="搜索姓名、时代、职业或原型"
          aria-label="搜索名人"
          className="min-h-[40px] flex-1 min-w-56 rounded-lg border border-[#DFE7E2] bg-white px-3 text-sm outline-none focus:border-[#24685D]"
        />
        <select value={domainFilter} onChange={(event) => setDomainFilter(event.target.value)} className="min-h-[40px] rounded-lg border border-[#DFE7E2] bg-white px-3 text-sm">
          <option value="all">全部领域</option>
          <option value="科学">科学技术</option>
          <option value="政治">政治改革</option>
          <option value="文学">文学艺术</option>
          <option value="思想">思想哲学</option>
          <option value="实干">实干商医教</option>
          <option value="军事">军事探险外交</option>
        </select>
        <label className="inline-flex items-center gap-2 text-sm text-[#62716B]">
          <input type="checkbox" checked={unlockedOnly} onChange={(event) => setUnlockedOnly(event.target.checked)} />
          只看匹配过的
        </label>
      </div>

      {/* 4-Column Archival Figure Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-6">
        {filteredFigures.map((figure) => {
          const isUnlocked = unlockedSet.has(figure.id);
          const matchScore = latestUserVector ? matchPercentMap.get(figure.id) ?? null : null;

          return (
            <button
              key={figure.id}
              type="button"
              onClick={() => openFigure(figure)}
              className="group text-left bg-white border border-[#DFE7E2] rounded-xl p-3 sm:p-4 hover:border-[#24685D]/55 transition-all cursor-pointer flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24685D]"
            >
              <FigurePortrait
                figure={figure}
                className="rounded-lg group-hover:[&_img]:scale-[1.03]"
                compact
              />

              <div className="mt-3.5 space-y-1.5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs text-[#62716B]">
                  <span className="truncate">{figure.era}</span>
                  {matchScore !== null ? (
                    <span className="font-mono tabular-nums text-[#24685D] font-medium shrink-0">
                      相似 {matchScore}%
                    </span>
                  ) : isUnlocked ? (
                    <span className="text-[#24685D] shrink-0">已匹配</span>
                  ) : null}
                </div>

                <h2 className="text-base sm:text-lg font-semibold text-[#25342F] group-hover:text-[#24685D] transition-colors">
                  {figure.name}
                </h2>
                <p className="text-xs text-[#62716B] line-clamp-2 pt-1 mt-auto leading-relaxed">
                  {figure.role}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Figure Biography & Live Comparison Modal */}
      {selectedFigure && (
        <dialog
          ref={dialogRef}
          className="gallery-dialog"
          aria-labelledby="gallery-figure-title"
          onCancel={(event) => { event.preventDefault(); setSelectedFigure(null); onClearInitialFigure(); }}
        >
          <div className="p-5 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#DFE7E2] pb-4">
              <div>
                <p className="text-xs text-[#62716B]">
                  {selectedFigure.era}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{selectedFigure.lifespan}</span>
                </p>
                <h2 id="gallery-figure-title" className="mt-1 text-2xl sm:text-3xl font-semibold text-[#25342F]">
                  {selectedFigure.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="关闭人物档案详情"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#62716B] hover:bg-[#EAE4D8] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              <div className="sm:col-span-4">
                  <FigurePortrait figure={selectedFigure} className="rounded-xl" />
                  <PortraitCredit figureId={selectedFigure.id} />
              </div>
              <div className="sm:col-span-8 space-y-4">
                {selectedDetail ? (
                  <>
                    <details className="report-details"><summary>人物简介</summary><p className="text-sm text-[#62716B] leading-relaxed">{selectedDetail.summary}</p></details>
                    <blockquote className="py-3 border-y border-[#DFE7E2]">
                      <p className="font-editorial italic text-base text-[#25342F]">
                        “{selectedDetail.quote}”
                      </p>
                      <footer className="mt-1 text-xs text-[#62716B]">—— {selectedDetail.quoteSource}</footer>
                    </blockquote>

                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold text-[#25342F]">生平三个关键节点</h3>
                      {selectedDetail.biographyMilestones.map((m) => (
                        <div key={m.period} className="text-xs sm:text-sm space-y-0.5">
                          <p className="font-medium text-[#25342F]">
                            <span className="font-mono text-[#8C6239] mr-2 tabular-nums">{m.period}</span>
                          </p>
                          <p className="text-[#62716B] leading-relaxed">{m.detail}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="rounded-lg border border-dashed border-[#DFE7E2] p-4 text-sm text-[#62716B]">
                    {detailLoading ? '正在加载人物档案……' : '人物档案暂时无法加载。'}
                  </p>
                )}
              </div>
            </div>

            <section className="rounded-xl border border-[#DFE7E2] bg-[#F1EEE7] p-4 sm:p-5 space-y-4" aria-labelledby="gallery-pair-title">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#DFE7E2] pb-3">
                <div>
                  <p className="text-xs tracking-[0.14em] text-[#62716B] uppercase">人物并读</p>
                  <h3 id="gallery-pair-title" className="mt-1 text-lg font-semibold text-[#25342F]">
                    再选一位人物，查看双人坐标
                  </h3>
                </div>
                <label className="flex min-w-52 flex-col gap-1.5 text-xs text-[#62716B]">
                  <span>第二位人物</span>
                  <select
                    value={comparisonFigureId ?? ''}
                    onChange={(event) => setComparisonFigureId(event.target.value || null)}
                    aria-label="选择第二位人物"
                    className="min-h-[40px] rounded-lg border border-[#CFC7B8] bg-white px-3 text-sm text-[#25342F] outline-none focus:border-[#24685D]"
                  >
                    <option value="">从当前图鉴选择</option>
                    {comparisonCandidates.map((figure) => (
                      <option key={figure.id} value={figure.id}>
                        {figure.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {comparisonFigure && figurePairComparison ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[selectedFigure, comparisonFigure].map((figure, index) => (
                      <div key={figure.id} className="flex items-center gap-3 rounded-lg border border-[#DFE7E2] bg-white p-3">
                        <FigurePortrait figure={figure} className="w-16 shrink-0 rounded-md" aspectClass="aspect-square" compact />
                        <div className="min-w-0">
                          <p className="text-[11px] tracking-wider text-[#62716B]">人物 {index === 0 ? 'A' : 'B'}</p>
                          <h4 className="truncate text-sm font-semibold text-[#25342F]">{figure.name}</h4>
                          <p className="truncate text-xs text-[#62716B]">{figure.role.split(' · ')[0]}</p>
                          {latestUserVector && (
                            <p className="mt-1 font-mono text-xs tabular-nums text-[#24685D]">
                              与你相似 {matchPercentMap.get(figure.id) ?? '—'}%
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg border border-[#DFE7E2] bg-white p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-3">
                      <div>
                        <h4 className="font-semibold text-[#25342F]">双人相似度</h4>
                        <p className="mt-1 text-xs text-[#62716B]">以人物 A 的六维坐标对照人物 B</p>
                      </div>
                      <span className="font-mono text-lg font-semibold tabular-nums text-[#8C6239]">
                        {figurePairComparison.affinity.matchPercent}%
                      </span>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-3 text-[11px] text-[#62716B]">
                        <span>六维差异</span>
                        <span className="max-w-24 truncate text-right">{selectedFigure.name}</span>
                        <span className="max-w-24 truncate text-right">{comparisonFigure.name}</span>
                        <span className="text-right">分差</span>
                      </div>
                      {figurePairComparison.dimensions.map((dimension) => (
                        <div key={dimension.key} className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-3 text-xs">
                          <span className="truncate text-[#44403C]">{dimension.label}</span>
                          <span className="font-mono tabular-nums text-[#24685D]">{dimension.firstScore}</span>
                          <span className="font-mono tabular-nums text-[#8C6239]">{dimension.secondScore}</span>
                          <span className="font-mono tabular-nums text-right text-[#62716B]">
                            {dimension.difference > 0 ? '+' : ''}{dimension.difference}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-[#62716B]">
                  选择第二位人物后，这里会并排显示两人的相似度与六维分数。
                </p>
              )}
            </section>

            {comparisonReport && latestUserVector ? (
              <div className="bg-white border border-[#DFE7E2] rounded-xl p-5 space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-3">
                  <h3 className="text-lg font-semibold text-[#25342F]">
                    你与{selectedFigure.name}的实时对照
                  </h3>
                  <span className="font-mono text-lg font-semibold text-[#24685D] tabular-nums">
                    相似度 {comparisonReport.matchPercent}%
                  </span>
                </div>

                <DualRadarChart
                  userVector={latestUserVector}
                  figureVector={selectedFigure.vector}
                  figureName={selectedFigure.name}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#EFECE4] text-xs sm:text-sm">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-[#24685D]">最相似维度</p>
                    <p className="text-[#44403C] leading-relaxed">
                      {comparisonReport.similarities[0]?.label}：你 {comparisonReport.similarities[0]?.userScore} 分，{selectedFigure.name} {comparisonReport.similarities[0]?.figureScore} 分，相差 {comparisonReport.similarities[0]?.absDelta} 分。
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-semibold text-[#8C6239]">最显著差异</p>
                    <p className="text-[#44403C] leading-relaxed">
                      {comparisonReport.differences[0]?.label}：你 {comparisonReport.differences[0]?.userScore} 分，{selectedFigure.name} {comparisonReport.differences[0]?.figureScore} 分，相差 {comparisonReport.differences[0]?.absDelta} 分。
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#DFE7E2] bg-white p-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[#62716B]">
                  完成测试后，可以在这里查看你与{selectedFigure.name}的六维对照。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    closeModal();
                    onStartQuiz();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#24685D] text-white text-sm font-medium hover:bg-[#174D43] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>去测一次</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </dialog>
      )}
    </div>
  );
};
