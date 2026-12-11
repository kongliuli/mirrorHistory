import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpDown, Search, X } from 'lucide-react';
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
  initialSortByMatch?: boolean;
  onClearInitialFigure: () => void;
  onStartQuiz: () => void;
  figures: FigureIndexItem[];
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  unlockedIds,
  latestUserVector,
  initialFigure,
  initialSortByMatch = false,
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
  const [sortByMatch, setSortByMatch] = useState(initialSortByMatch && Boolean(latestUserVector));
  const [modalTab, setModalTab] = useState<'profile' | 'compare'>('profile');
  const detailRequestRef = useRef(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (initialSortByMatch && latestUserVector) {
      setSortByMatch(true);
    }
  }, [initialSortByMatch, latestUserVector]);

  useEffect(() => {
    if (!selectedFigure) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedFigure?.id]);

  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);

  const openFigure = (figure: FigureIndexItem) => {
    const requestId = detailRequestRef.current + 1;
    detailRequestRef.current = requestId;
    setSelectedFigure(figure);
    setSelectedDetail(null);
    setComparisonFigureId(null);
    setModalTab('profile');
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

  const matchPercentMap = useMemo(() => {
    if (!latestUserVector) return new Map<string, number>();
    return new Map(
      figures.map((figure) => [
        figure.id,
        calculateFigureAffinity(latestUserVector, figure).matchPercent,
      ])
    );
  }, [figures, latestUserVector]);

  const filteredFigures = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = figures.filter((f) => {
      const searchable = [f.name, f.englishName, f.era, f.role, f.archetype]
        .join(' ')
        .toLowerCase();
      return (
        (cultureFilter === 'all' || f.culture === cultureFilter) &&
        (domainFilter === 'all' || f.role.toLowerCase().includes(domainFilter)) &&
        (!unlockedOnly || unlockedSet.has(f.id)) &&
        (!query || searchable.includes(query))
      );
    });
    if (sortByMatch && latestUserVector) {
      return [...list].sort(
        (a, b) => (matchPercentMap.get(b.id) ?? 0) - (matchPercentMap.get(a.id) ?? 0)
      );
    }
    return list;
  }, [
    cultureFilter,
    domainFilter,
    figures,
    latestUserVector,
    matchPercentMap,
    search,
    sortByMatch,
    unlockedOnly,
    unlockedSet,
  ]);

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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3DED2] pb-6">
        <div className="space-y-2">
          <p className="section-label">
            共 {figures.length} 位人物 · 已匹配过 {unlockedSet.size} 位
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1F2D28]">
            历史人物馆藏
          </h1>
          <p className="text-sm text-[#5F6E67]">
            翻阅人物生平与名言，支持任意两位人物并读。完成测试后可按与你的相似度排序探索。
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 rounded-xl bg-[#F3EFE6] border border-[#E3DED2]"
          role="tablist"
          aria-label="按文化区域筛选名人"
        >
          {(
            [
              { key: 'all', label: `全部 (${figures.length})` },
              {
                key: 'east',
                label: `东方 (${figures.filter((f) => f.culture === 'east').length})`,
              },
              {
                key: 'west',
                label: `西方 (${figures.filter((f) => f.culture === 'west').length})`,
              },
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
                  ? 'bg-white text-[#144038] shadow-xs font-semibold'
                  : 'text-[#5F6E67] hover:text-[#1F2D28]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search
            className="w-4 h-4 text-[#5F6E67] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            name="figure-search"
            autoComplete="off"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="搜索姓名、时代、职业或原型…"
            aria-label="搜索名人"
            className="min-h-[44px] w-full rounded-xl border border-[#E3DED2] bg-white pl-10 pr-3 text-base sm:text-sm text-[#1F2D28] focus-visible:border-[#1E5B50] transition-colors"
          />
        </div>

        <select
          name="domain-filter"
          value={domainFilter}
          onChange={(event) => setDomainFilter(event.target.value)}
          aria-label="按领域筛选"
          className="min-h-[44px] rounded-xl border border-[#E3DED2] bg-white px-3.5 text-base sm:text-sm text-[#1F2D28] focus-visible:border-[#1E5B50]"
        >
          <option value="all">全部领域</option>
          <option value="科学">科学技术</option>
          <option value="政治">政治改革</option>
          <option value="文学">文学艺术</option>
          <option value="思想">思想哲学</option>
          <option value="实干">实干商医教</option>
          <option value="军事">军事探险外交</option>
        </select>

        {latestUserVector && (
          <button
            type="button"
            onClick={() => setSortByMatch((prev) => !prev)}
            aria-pressed={sortByMatch}
            className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
              sortByMatch
                ? 'bg-[#EAF2EE] border-[#1E5B50] text-[#144038]'
                : 'bg-white border-[#E3DED2] text-[#5F6E67] hover:border-[#1E5B50]'
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{sortByMatch ? '已按相似度排序' : '按相似度排序'}</span>
          </button>
        )}

        <label className="inline-flex items-center gap-2 text-sm text-[#5F6E67] cursor-pointer px-1">
          <input
            type="checkbox"
            checked={unlockedOnly}
            onChange={(event) => setUnlockedOnly(event.target.checked)}
            className="accent-[#1E5B50]"
          />
          只看匹配过的
        </label>
      </div>

      {/* 4-Column Curated Figure Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-6">
        {filteredFigures.map((figure) => {
          const isUnlocked = unlockedSet.has(figure.id);
          const matchScore = latestUserVector ? (matchPercentMap.get(figure.id) ?? null) : null;

          return (
            <button
              key={figure.id}
              type="button"
              onClick={() => openFigure(figure)}
              className="gallery-card-item group text-left bg-white border border-[#E3DED2] rounded-2xl p-3 sm:p-4 hover:border-[#1E5B50] hover:shadow-md transition-[border-color,box-shadow] cursor-pointer flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5B50]"
            >
              <FigurePortrait
                figure={figure}
                className="rounded-xl group-hover:[&_img]:scale-[1.03] [&_img]:transition-transform [&_img]:duration-300"
                compact
              />

              <div className="mt-3.5 space-y-1.5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs text-[#5F6E67]">
                  <span className="truncate">{figure.era}</span>
                  {matchScore !== null ? (
                    <span className="font-mono tabular-nums text-[#1E5B50] bg-[#EAF2EE] px-2 py-0.5 rounded-full font-semibold shrink-0">
                      {matchScore}%
                    </span>
                  ) : isUnlocked ? (
                    <span className="text-[#A66E38] bg-[#F6EFE6] px-2 py-0.5 rounded-full shrink-0">
                      已匹配
                    </span>
                  ) : null}
                </div>

                <h2 className="font-editorial text-base sm:text-lg font-bold text-[#1F2D28] group-hover:text-[#1E5B50] transition-colors">
                  {figure.name}
                </h2>
                <p className="text-xs text-[#5F6E67] line-clamp-2 pt-0.5 mt-auto leading-relaxed">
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
          onCancel={(event) => {
            event.preventDefault();
            closeModal();
          }}
        >
          <div className="p-4 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#E3DED2] pb-3.5">
              <div>
                <p className="text-xs text-[#5F6E67]">
                  {selectedFigure.era}
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">{selectedFigure.lifespan}</span>
                </p>
                <h2
                  id="gallery-figure-title"
                  className="font-editorial mt-1 text-2xl sm:text-3xl font-bold text-[#1F2D28]"
                >
                  {selectedFigure.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="关闭人物档案详情"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#5F6E67] hover:bg-[#F3EFE6] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#F3EFE6] border border-[#E3DED2] w-full sm:w-auto" role="tablist" aria-label="人物档案视图">
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === 'profile'}
                onClick={() => setModalTab('profile')}
                className={`flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm rounded-lg min-h-[40px] cursor-pointer transition-colors ${
                  modalTab === 'profile' ? 'bg-white text-[#144038] font-semibold shadow-xs' : 'text-[#5F6E67]'
                }`}
              >
                人物志
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === 'compare'}
                onClick={() => setModalTab('compare')}
                className={`flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm rounded-lg min-h-[40px] cursor-pointer transition-colors ${
                  modalTab === 'compare' ? 'bg-white text-[#144038] font-semibold shadow-xs' : 'text-[#5F6E67]'
                }`}
              >
                双人并读
              </button>
            </div>

            {modalTab === 'profile' ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                  <div className="sm:col-span-4 max-w-[180px] sm:max-w-none mx-auto w-full">
                    <FigurePortrait figure={selectedFigure} className="rounded-xl" />
                    <PortraitCredit figureId={selectedFigure.id} />
                  </div>
                  <div className="sm:col-span-8 space-y-4">
                    {selectedDetail ? (
                      <>
                        <blockquote className="py-3 px-4 bg-[#F3EFE6] border-l-[3px] border-[#A66E38] rounded-r-xl">
                          <p className="font-editorial text-base text-[#1F2D28] leading-relaxed">
                            “{selectedDetail.quote}”
                          </p>
                          <footer className="mt-1.5 text-xs text-[#5F6E67]">
                            —— {selectedDetail.quoteSource}
                          </footer>
                        </blockquote>

                        <p className="text-sm text-[#5F6E67] leading-relaxed">
                          {selectedDetail.summary}
                        </p>

                        <details className="result-fold">
                          <summary>
                            <span>展开生平三个节点</span>
                          </summary>
                          <div className="space-y-2.5 pt-3">
                            {selectedDetail.biographyMilestones.map((m) => (
                              <div
                                key={m.period}
                                className="text-xs sm:text-sm space-y-1 bg-white border border-[#E3DED2] rounded-xl p-3"
                              >
                                <p className="font-semibold text-[#144038]">{m.period}</p>
                                <p className="text-[#5F6E67] leading-relaxed">{m.detail}</p>
                              </div>
                            ))}
                          </div>
                        </details>
                      </>
                    ) : (
                      <p className="rounded-xl border border-dashed border-[#CBC4B4] p-4 text-sm text-[#5F6E67]">
                        {detailLoading ? '正在加载人物档案…' : '人物档案暂时无法加载。'}
                      </p>
                    )}
                  </div>
                </div>

                {comparisonReport && latestUserVector ? (
                  <div className="bg-white border border-[#E3DED2] rounded-2xl p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-3">
                      <h3 className="font-editorial text-lg font-bold text-[#1F2D28]">
                        你与{selectedFigure.name}的对照
                      </h3>
                      <span className="font-mono text-base font-semibold text-[#1E5B50] tabular-nums">
                        相似度 {comparisonReport.matchPercent}%
                      </span>
                    </div>

                    <DualRadarChart
                      userVector={latestUserVector}
                      figureVector={selectedFigure.vector}
                      figureName={selectedFigure.name}
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#E3DED2] bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-[#5F6E67]">
                      完成测试后，可查看你与{selectedFigure.name}的六维对照。
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        closeModal();
                        onStartQuiz();
                      }}
                      className="ui-button ui-button-primary"
                    >
                      <span>去测一次</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <section
                className="rounded-2xl border border-[#E3DED2] bg-[#F3EFE6] p-4 sm:p-5 space-y-4"
                aria-labelledby="gallery-pair-title"
              >
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E3DED2] pb-3">
                  <div>
                    <p className="section-label">人物并读</p>
                    <h3
                      id="gallery-pair-title"
                      className="font-editorial mt-1 text-lg font-bold text-[#1F2D28]"
                    >
                      再选一位人物，查看双人坐标
                    </h3>
                  </div>
                  <label className="flex min-w-52 w-full sm:w-auto flex-col gap-1.5 text-xs text-[#5F6E67]">
                    <span>第二位人物</span>
                    <select
                      name="comparison-figure"
                      value={comparisonFigureId ?? ''}
                      onChange={(event) => setComparisonFigureId(event.target.value || null)}
                      aria-label="选择第二位人物"
                      className="min-h-[44px] rounded-xl border border-[#CBC4B4] bg-white px-3 text-base sm:text-sm text-[#1F2D28] focus-visible:border-[#1E5B50]"
                    >
                      <option value="">从当前馆藏选择</option>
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
                        <div
                          key={figure.id}
                          className="flex items-center gap-3 rounded-xl border border-[#E3DED2] bg-white p-3"
                        >
                          <FigurePortrait
                            figure={figure}
                            className="w-14 shrink-0 rounded-lg"
                            aspectClass="aspect-square"
                            compact
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] tracking-wider text-[#5F6E67]">
                              人物 {index === 0 ? 'A' : 'B'}
                            </p>
                            <h4 className="font-editorial truncate text-base font-bold text-[#1F2D28]">
                              {figure.name}
                            </h4>
                            <p className="truncate text-xs text-[#5F6E67]">
                              {figure.role.split(' · ')[0]}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-[#E3DED2] bg-white p-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-3">
                        <h4 className="font-semibold text-[#1F2D28]">双人相似度</h4>
                        <span className="font-mono text-lg font-semibold tabular-nums text-[#A66E38]">
                          {figurePairComparison.affinity.matchPercent}%
                        </span>
                      </div>

                      <div className="mt-3 space-y-2.5">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-3 text-[11px] text-[#5F6E67]">
                          <span>六维差异</span>
                          <span className="max-w-20 truncate text-right">{selectedFigure.name}</span>
                          <span className="max-w-20 truncate text-right">
                            {comparisonFigure.name}
                          </span>
                          <span className="text-right">分差</span>
                        </div>
                        {figurePairComparison.dimensions.map((dimension) => (
                          <div
                            key={dimension.key}
                            className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-3 text-xs"
                          >
                            <span className="truncate text-[#1F2D28]">{dimension.label}</span>
                            <span className="font-mono tabular-nums text-[#1E5B50]">
                              {dimension.firstScore}
                            </span>
                            <span className="font-mono tabular-nums text-[#A66E38]">
                              {dimension.secondScore}
                            </span>
                            <span className="font-mono tabular-nums text-right text-[#5F6E67]">
                              {dimension.difference > 0 ? '+' : ''}
                              {dimension.difference}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed text-[#5F6E67]">
                    选择第二位人物后，这里会并排显示两人的相似度与六维分数。
                  </p>
                )}
              </section>
            )}
          </div>
        </dialog>
      )}
    </div>
  );
};
