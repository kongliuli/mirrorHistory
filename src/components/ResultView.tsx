import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { compareUserWithFigure } from '../utils/matching';
import { buildTheaterScript } from '../utils/theaterScript';
import type { AssessmentMatchResult, HistoricalFigure } from '../types';
import { AIDialoguePanel } from './AIDialoguePanel';
import { DualRadarChart } from './DualRadarChart';
import { FigurePortrait } from './FigurePortrait';
import { PosterModal } from './PosterModal';

interface ResultViewProps {
  matchResult: AssessmentMatchResult;
  onRetake: () => void;
  onOpenGallery: () => void;
}

const ACTS = [
  { id: 0, code: '第一幕', name: '聚光亮相' },
  { id: 1, code: '第二幕', name: '镜中双影' },
  { id: 2, code: '第三幕', name: '三折生平' },
  { id: 3, code: '第四幕', name: '命运对戏' },
  { id: 4, code: '终幕', name: '后台与戏票' },
] as const;

export const ResultView: React.FC<ResultViewProps> = ({
  matchResult,
  onRetake,
  onOpenGallery,
}) => {
  const [selectedFigureId, setSelectedFigureId] = useState<string>(
    matchResult.primaryMatch.figure.id
  );
  const [showOverture, setShowOverture] = useState(true);
  const [overtureStep, setOvertureStep] = useState(0);
  const [activeAct, setActiveAct] = useState<number>(0);
  const [viewAllActs, setViewAllActs] = useState<boolean>(false);
  const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0);
  const [chosenCrossroads, setChosenCrossroads] = useState<'diverge' | 'echo' | null>(null);
  const [showAllBars, setShowAllBars] = useState<boolean>(false);
  const [showPosterModal, setShowPosterModal] = useState<boolean>(false);

  const activeFigure: HistoricalFigure = useMemo(() => {
    const found = matchResult.rankings.find((r) => r.figure.id === selectedFigureId);
    return found ? found.figure : matchResult.primaryMatch.figure;
  }, [matchResult, selectedFigureId]);

  const report = useMemo(
    () => compareUserWithFigure(matchResult.userVector, activeFigure),
    [matchResult.userVector, activeFigure]
  );

  const script = useMemo(() => buildTheaterScript(report), [report]);

  // Reset per-figure interactive drama state when switching character
  useEffect(() => {
    setActiveSceneIdx(0);
    setChosenCrossroads(null);
  }, [activeFigure.id]);

  // Auto-advance the 3-beat overture gently while remaining instantly clickable/skippable
  useEffect(() => {
    if (!showOverture) return;
    if (overtureStep >= 2) return;
    const timer = window.setTimeout(() => {
      setOvertureStep((prev) => Math.min(2, prev + 1));
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [showOverture, overtureStep]);

  const isViewingEast = activeFigure.id === matchResult.bestEast.figure.id;
  const isViewingWest = activeFigure.id === matchResult.bestWest.figure.id;

  const selectedCrossroadsOutcome = useMemo(() => {
    if (!chosenCrossroads) return null;
    return script.crossroadsChoices.find((c) => c.id === chosenCrossroads) ?? null;
  }, [chosenCrossroads, script.crossroadsChoices]);

  const replayOverture = () => {
    setOvertureStep(0);
    setShowOverture(true);
    setActiveAct(0);
  };

  const enterStage = () => {
    setShowOverture(false);
    setActiveAct(0);
  };

  const showAct = (actIndex: number) => viewAllActs || activeAct === actIndex;

  return (
    <div className="pb-16 space-y-6">
      {/* Proscenium Velvet Theater Shell */}
      <div
        className="relative rounded-2xl sm:rounded-3xl bg-[#120F19] text-[#F5EFE6] border border-[#2C2538] shadow-2xl overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 75% 42% at 50% 0%, rgba(229, 193, 123, 0.12), transparent 68%), radial-gradient(ellipse 60% 45% at 85% 95%, rgba(96, 165, 250, 0.08), transparent 65%)',
        }}
      >
        {/* Top Playbill Control Bar */}
        <div className="border-b border-[#272133] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 bg-[#0E0B14]/75">
          {/* Dual-Culture Protagonist Switcher */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#1A1624] border border-[#2E273B]"
            role="tablist"
            aria-label="切换东西方灵魂剧目"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isViewingEast}
              onClick={() => setSelectedFigureId(matchResult.bestEast.figure.id)}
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
              onClick={() => setSelectedFigureId(matchResult.bestWest.figure.id)}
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

          {/* Stage Utility Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {!showOverture && (
              <button
                type="button"
                onClick={() => setViewAllActs((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#342D42] bg-[#191523] text-xs sm:text-sm text-[#D6CEE0] hover:border-[#E5C17B] hover:text-[#E5C17B] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{viewAllActs ? '切回逐幕演播' : '展开全部五幕'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowPosterModal(true)}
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

        {/* Overture Curtain Reveal OR Multi-Act Stage */}
        <AnimatePresence mode="wait">
          {showOverture ? (
            <motion.section
              key="overture"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="px-6 sm:px-12 py-12 sm:py-16 min-h-[540px] flex flex-col justify-between items-center text-center relative"
              aria-label="跨时空剧场揭晓序幕"
            >
              <div className="space-y-2">
                <p className="text-xs tracking-[0.26em] text-[#E5C17B] uppercase">
                  史镜小剧场 · 今夜特映序幕
                </p>
                <p className="text-xs font-mono text-[#8E869B] tabular-nums">
                  PLAYBILL NO. {activeFigure.accessionNo}
                </p>
              </div>

              {/* Center Stage Spotlight Dialogue Sequence */}
              <div className="max-w-2xl mx-auto my-8 space-y-6">
                {script.overtureLines.map((line, idx) => {
                  const isVisible = idx <= overtureStep;
                  return (
                    <motion.p
                      key={idx}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{
                        opacity: isVisible ? (idx === overtureStep ? 1 : 0.55) : 0,
                        y: isVisible ? 0 : 12,
                      }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className={`font-editorial leading-relaxed ${
                        idx === 2
                          ? 'text-xl sm:text-2xl text-[#E5C17B]'
                          : 'text-base sm:text-lg text-[#EAE2D6]'
                      }`}
                    >
                      {line}
                    </motion.p>
                  );
                })}

                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{
                    opacity: overtureStep >= 2 ? 1 : 0,
                    scale: overtureStep >= 2 ? 1 : 0.96,
                  }}
                  transition={{ duration: 0.5 }}
                  className="pt-4 flex flex-col items-center space-y-2"
                >
                  <p className="text-xs tracking-[0.2em] text-[#9E95AC] uppercase">
                    {activeFigure.era} · {activeFigure.archetype}
                  </p>
                  <h1 className="text-4xl sm:text-5xl font-semibold text-[#F5EFE6] tracking-wide">
                    {activeFigure.name}
                  </h1>
                  <p className="font-mono text-2xl text-[#E5C17B] tabular-nums">
                    {report.matchPercent}% 灵魂共振
                  </p>
                </motion.div>
              </div>

              {/* Overture Controls */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                {overtureStep < 2 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setOvertureStep((s) => Math.min(2, s + 1))}
                      className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#E5C17B] text-[#14111B] text-sm font-semibold hover:bg-[#EED091] transition-colors cursor-pointer"
                    >
                      <span>继续推进幕布</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={enterStage}
                      className="px-4 py-3 min-h-[46px] rounded-xl border border-[#342D42] text-sm text-[#B5ADC2] hover:text-[#F5EFE6] transition-colors cursor-pointer"
                    >
                      直接入场观剧
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={enterStage}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[48px] rounded-xl bg-[#E5C17B] text-[#14111B] text-sm sm:text-base font-semibold hover:bg-[#EED091] transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>拉开大幕 · 进入第一幕</span>
                  </button>
                )}
              </div>
            </motion.section>
          ) : (
            <motion.div
              key="stage-body"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="divide-y divide-[#252031]"
            >
              {/* Act Navigation Playbill Strip */}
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
                        onClick={() => {
                          setViewAllActs(false);
                          setActiveAct(act.id);
                        }}
                        className={`px-3 sm:px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-[#282236] text-[#E5C17B] font-medium border border-[#E5C17B]/40'
                            : 'text-[#A29AB0] hover:text-[#F5EFE6] hover:bg-[#1E1929] border border-transparent'
                        }`}
                      >
                        <span className="font-mono text-[11px] opacity-75 mr-1.5">
                          0{act.id + 1}
                        </span>
                        <span>{act.name}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={replayOverture}
                  className="hidden lg:inline-flex items-center gap-1.5 text-xs text-[#9E95AC] hover:text-[#E5C17B] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>重演揭晓序幕</span>
                </button>
              </nav>

              {/* Stage Content Area */}
              <div className="px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-12">
                {/* ================= ACT I: THE ENTRANCE ================= */}
                {showAct(0) && (
                  <motion.section
                    key={`act-0-${activeFigure.id}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-8"
                    aria-label="第一幕：聚光亮相"
                  >
                    <div className="space-y-2 border-b border-[#272133] pb-5">
                      <p className="text-xs tracking-[0.2em] text-[#E5C17B] uppercase">
                        第一幕 · 聚光亮相
                      </p>
                      <p className="text-sm text-[#B8B0C4] italic font-editorial">
                        {script.stageDirection}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
                      {/* Spotlight Portrait Frame */}
                      <div className="lg:col-span-5 grid grid-cols-[120px_1fr] sm:grid-cols-1 gap-4 sm:gap-0 items-center">
                        <div className="relative p-2 sm:p-3 rounded-2xl bg-[#1A1624] border border-[#E5C17B]/30">
                          <FigurePortrait figure={activeFigure} className="rounded-xl" />
                        </div>

                        {/* Mobile compact identity beside portrait */}
                        <div className="sm:hidden space-y-1.5 min-w-0">
                          <p className="text-xs text-[#A59DB3] truncate">
                            {activeFigure.era} · {activeFigure.lifespan}
                          </p>
                          <h1 className="text-2xl font-semibold text-[#F5EFE6]">
                            {activeFigure.name}
                          </h1>
                          <p className="text-xs text-[#E5C17B]">{activeFigure.archetype}</p>
                          <p className="font-mono text-2xl font-semibold text-[#93C5FD] tabular-nums pt-1">
                            {report.matchPercent}%
                            <span className="ml-1.5 text-xs font-sans font-normal text-[#A59DB3]">
                              灵魂共振
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Stage Monologue & Cast Notes */}
                      <div className="lg:col-span-7 space-y-6">
                        <div className="hidden sm:block space-y-2">
                          <p className="text-xs text-[#A59DB3]">
                            {script.act1Setting}
                            <span className="mx-2" aria-hidden="true">·</span>
                            <span>{activeFigure.role}</span>
                          </p>
                          <div className="flex flex-wrap items-baseline justify-between gap-4">
                            <h1 className="text-4xl lg:text-5xl font-semibold text-[#F5EFE6] tracking-tight">
                              {activeFigure.name}
                            </h1>
                            <div className="flex items-baseline gap-2">
                              <span className="text-4xl font-mono font-semibold text-[#E5C17B] tabular-nums">
                                {report.matchPercent}%
                              </span>
                              <span className="text-xs text-[#A59DB3]">六维共振度</span>
                            </div>
                          </div>
                        </div>

                        {/* Character Opening Monologue */}
                        <blockquote className="rounded-2xl bg-[#1A1624] border border-[#2E273D] p-5 sm:p-6 space-y-3">
                          <p className="text-xs tracking-[0.14em] text-[#E5C17B] uppercase">
                            人物台词 · 开场独白
                          </p>
                          <p className="font-editorial text-lg sm:text-xl text-[#F5EFE6] leading-relaxed">
                            {script.entranceMonologue}
                          </p>
                          <footer className="text-xs text-[#9E95AC]">
                            典出 {activeFigure.quoteSource}
                          </footer>
                        </blockquote>

                        <p className="text-sm sm:text-base text-[#CFC7DA] leading-relaxed">
                          {activeFigure.summary}
                        </p>

                        {/* Top 3 Cast Switcher */}
                        <div className="pt-3 border-t border-[#272133] space-y-2.5">
                          <p className="text-xs text-[#9E95AC]">
                            本场同台候补主角（点击换角重演全剧）
                          </p>
                          <div className="grid grid-cols-3 gap-2.5">
                            {matchResult.topMatches.map((item, idx) => {
                              const isSelected = item.figure.id === activeFigure.id;
                              return (
                                <button
                                  key={item.figure.id}
                                  type="button"
                                  onClick={() => setSelectedFigureId(item.figure.id)}
                                  className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                                    isSelected
                                      ? 'border-[#E5C17B] bg-[#E5C17B]/12 text-[#F5EFE6]'
                                      : 'border-[#2E273B] bg-[#171320] text-[#B8B0C4] hover:border-[#E5C17B]/50'
                                  }`}
                                >
                                  <p className="text-[11px] font-mono tabular-nums text-[#E5C17B]">
                                    0{idx + 1} · {item.matchPercent}%
                                  </p>
                                  <p className="mt-0.5 text-sm font-medium truncate">
                                    {item.figure.name}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.section>
                )}

                {/* ================= ACT II: TWIN SHADOWS (RADAR + SIMILARITIES & DIFFERENCES) ================= */}
                {showAct(1) && (
                  <motion.section
                    key={`act-1-${activeFigure.id}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-7"
                    aria-label="第二幕：镜中双影"
                  >
                    <div className="space-y-1.5 border-b border-[#272133] pb-5">
                      <p className="text-xs tracking-[0.2em] text-[#E5C17B] uppercase">
                        第二幕 · 镜中双影
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                        舞台星轨叠合：你们的共振与分叉
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                      {/* Left: Luminous Dark-Velvet Dual Radar */}
                      <div className="lg:col-span-6 rounded-2xl bg-[#181422] border border-[#2C253A] p-5 sm:p-6 space-y-5">
                        <DualRadarChart
                          userVector={matchResult.userVector}
                          figureVector={activeFigure.vector}
                          figureName={activeFigure.name}
                          theme="theater"
                        />

                        <div className="pt-3 border-t border-[#2A2338]">
                          <button
                            type="button"
                            onClick={() => setShowAllBars((s) => !s)}
                            className="w-full flex items-center justify-between text-xs text-[#C6BED2] hover:text-[#E5C17B] py-1 cursor-pointer"
                          >
                            <span>{showAllBars ? '收起六维刻度明细' : '展开全部六维刻度明细'}</span>
                            {showAllBars ? (
                              <ChevronUp className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>

                          {showAllBars && (
                            <div className="mt-4 space-y-3.5">
                              {report.dimensionComparisons.map((dim) => (
                                <div key={dim.key} className="space-y-1.5">
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="text-[#C8C0D4]">
                                      {dim.lowLabel} ↔ {dim.highLabel}
                                    </span>
                                    <span className="font-mono tabular-nums text-[#9E95AC]">
                                      你 <strong className="text-[#93C5FD]">{dim.userScore}</strong> /{' '}
                                      {activeFigure.name}{' '}
                                      <strong className="text-[#E5C17B]">{dim.figureScore}</strong>{' '}
                                      · Δ{dim.absDelta}
                                    </span>
                                  </div>
                                  <div className="relative h-2 rounded-full bg-[#262034]">
                                    <div
                                      className="absolute top-0 bottom-0 bg-[#E5C17B]/20 rounded-full"
                                      style={{
                                        left: `${Math.min(dim.userScore, dim.figureScore)}%`,
                                        width: `${Math.max(2, dim.absDelta)}%`,
                                      }}
                                    />
                                    <span
                                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3 w-3 rotate-45 bg-[#E5C17B] border border-[#14111B]"
                                      style={{ left: `${dim.figureScore}%` }}
                                    />
                                    <span
                                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-[#93C5FD] border-2 border-[#14111B]"
                                      style={{ left: `${dim.userScore}%` }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Dramatic Resonance & Divergence Script Cards */}
                      <div className="lg:col-span-6 space-y-5">
                        <article className="rounded-2xl bg-[#181422] border border-[#2C253A] p-6 space-y-4">
                          <div className="flex items-baseline justify-between gap-2 border-b border-[#292336] pb-3">
                            <h3 className="text-lg font-semibold text-[#93C5FD]">
                              【同频独白】你们最像的底色
                            </h3>
                            <span className="font-mono text-xs text-[#9E95AC] tabular-nums">
                              最小分差 Δ{report.similarities[0]?.absDelta}
                            </span>
                          </div>
                          <p className="text-sm text-[#EAE2D6] leading-relaxed">
                            {script.resonanceScript}
                          </p>
                          <div className="pt-2 space-y-2.5 border-t border-[#262034]">
                            {report.similarities.map((item) => (
                              <div key={item.key} className="text-xs text-[#B5ADC2] leading-relaxed">
                                <strong className="text-[#F5EFE6]">
                                  {item.label}（你 {item.userScore} vs {item.figureScore}）：
                                </strong>
                                {item.narrative}
                              </div>
                            ))}
                          </div>
                        </article>

                        <article className="rounded-2xl bg-[#181422] border border-[#2C253A] p-6 space-y-4">
                          <div className="flex items-baseline justify-between gap-2 border-b border-[#292336] pb-3">
                            <h3 className="text-lg font-semibold text-[#E5C17B]">
                              【分叉潜台词】你们不同的锋芒
                            </h3>
                            <span className="font-mono text-xs text-[#9E95AC] tabular-nums">
                              最大分差 Δ{report.differences[0]?.absDelta}
                            </span>
                          </div>
                          <p className="text-sm text-[#EAE2D6] leading-relaxed">
                            {script.divergenceScript}
                          </p>
                          <div className="pt-2 space-y-2.5 border-t border-[#262034]">
                            {report.differences.map((item) => (
                              <div key={item.key} className="text-xs text-[#B5ADC2] leading-relaxed">
                                <strong className="text-[#F5EFE6]">
                                  {item.label}（你 {item.userScore} vs {item.figureScore}）：
                                </strong>
                                {item.narrative}
                              </div>
                            ))}
                          </div>
                        </article>
                      </div>
                    </div>
                  </motion.section>
                )}

                {/* ================= ACT III: THREE-SCENE BIOGRAPHY PLAY ================= */}
                {showAct(2) && (
                  <motion.section
                    key={`act-2-${activeFigure.id}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-7"
                    aria-label="第三幕：三折生平剧场"
                  >
                    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#272133] pb-5">
                      <div className="space-y-1.5">
                        <p className="text-xs tracking-[0.2em] text-[#E5C17B] uppercase">
                          第三幕 · 三折生平剧场
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                          走过「{activeFigure.name}」的三个命运瞬间
                        </h2>
                      </div>

                      <div className="flex items-center gap-2" role="tablist" aria-label="切换生平折幕">
                        {activeFigure.biographyMilestones.map((m, idx) => (
                          <button
                            key={m.period}
                            type="button"
                            role="tab"
                            aria-selected={activeSceneIdx === idx}
                            onClick={() => setActiveSceneIdx(idx)}
                            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              activeSceneIdx === idx
                                ? 'bg-[#E5C17B] text-[#14111B]'
                                : 'bg-[#1A1624] text-[#B5ADC2] border border-[#2E273B] hover:text-[#F5EFE6]'
                            }`}
                          >
                            第{['一', '二', '三'][idx]}折
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Interactive Scene Stage Box */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
                      <div className="lg:col-span-8 rounded-2xl bg-[#181422] border border-[#302940] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={`${activeFigure.id}-scene-${activeSceneIdx}`}
                            initial={{ opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -16 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-5"
                          >
                            <div className="flex items-center justify-between gap-4">
                              <span className="font-mono text-xs tracking-wider text-[#E5C17B] tabular-nums">
                                SCENE 0{activeSceneIdx + 1} ·{' '}
                                {activeFigure.biographyMilestones[activeSceneIdx]?.period}
                              </span>
                              <span className="text-xs text-[#8E869B]">
                                第 {activeSceneIdx + 1} / {activeFigure.biographyMilestones.length} 折
                              </span>
                            </div>

                            <h3 className="text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                              {activeFigure.biographyMilestones[activeSceneIdx]?.title}
                            </h3>

                            <p className="text-sm sm:text-base text-[#DED6C8] leading-loose">
                              {activeFigure.biographyMilestones[activeSceneIdx]?.detail}
                            </p>
                          </motion.div>
                        </AnimatePresence>

                        <div className="pt-4 border-t border-[#292336] flex items-center justify-between gap-3">
                          <button
                            type="button"
                            disabled={activeSceneIdx === 0}
                            onClick={() => setActiveSceneIdx((i) => Math.max(0, i - 1))}
                            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg border border-[#342D42] text-xs sm:text-sm text-[#C8C0D4] hover:border-[#E5C17B] hover:text-[#E5C17B] disabled:opacity-35 transition-colors cursor-pointer"
                          >
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                            <span>上一折</span>
                          </button>

                          <button
                            type="button"
                            disabled={activeSceneIdx === activeFigure.biographyMilestones.length - 1}
                            onClick={() =>
                              setActiveSceneIdx((i) =>
                                Math.min(activeFigure.biographyMilestones.length - 1, i + 1)
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#292238] text-xs sm:text-sm text-[#F5EFE6] hover:bg-[#352C47] disabled:opacity-35 transition-colors cursor-pointer"
                          >
                            <span>下一折</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Side Stage Notes: Strengths & Blind Spots */}
                      <div className="lg:col-span-4 rounded-2xl bg-[#181422] border border-[#2C253A] p-6 space-y-6">
                        <div className="space-y-3">
                          <p className="text-xs tracking-[0.14em] text-[#93C5FD] uppercase">
                            人物高光天赋
                          </p>
                          <ul className="space-y-2.5 text-sm text-[#E4DCEB]">
                            {activeFigure.strengths.map((s) => (
                              <li
                                key={s}
                                className="pb-2.5 border-b border-[#272133] last:border-b-0 last:pb-0"
                              >
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-4 border-t border-[#2E273B] space-y-3">
                          <p className="text-xs tracking-[0.14em] text-[#E5C17B] uppercase">
                            幕后暗礁提醒
                          </p>
                          <ul className="space-y-2.5 text-sm text-[#B8B0C4]">
                            {activeFigure.blindSpots.map((b) => (
                              <li
                                key={b}
                                className="pb-2.5 border-b border-[#272133] last:border-b-0 last:pb-0"
                              >
                                {b}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </motion.section>
                )}

                {/* ================= ACT IV: INTERACTIVE CROSSROADS DUET ================= */}
                {showAct(3) && (
                  <motion.section
                    key={`act-3-${activeFigure.id}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-7"
                    aria-label="第四幕：命运对戏"
                  >
                    <div className="space-y-1.5 border-b border-[#272133] pb-5">
                      <p className="text-xs tracking-[0.2em] text-[#E5C17B] uppercase">
                        第四幕 · 命运对戏（互动剧本）
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                        若你踏入「{script.crossroadsSceneTitle}」的现场
                      </h2>
                    </div>

                    <div className="rounded-2xl bg-[#181422] border border-[#302940] p-6 sm:p-8 space-y-6">
                      <div className="space-y-3">
                        <p className="font-editorial italic text-base text-[#E5C17B] leading-relaxed">
                          {script.crossroadsStageCue}
                        </p>
                        <p className="text-sm text-[#CFC7DA] leading-relaxed">
                          {script.historicalChoiceSummary}
                        </p>
                      </div>

                      <div className="space-y-3 pt-2">
                        <p className="text-xs tracking-wider text-[#9E95AC] uppercase">
                          现在轮到你上台接戏——请选择你的走位：
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {script.crossroadsChoices.map((choice) => {
                            const isPicked = chosenCrossroads === choice.id;
                            return (
                              <button
                                key={choice.id}
                                type="button"
                                onClick={() => setChosenCrossroads(choice.id)}
                                className={`text-left rounded-xl border p-5 transition-all cursor-pointer space-y-2 ${
                                  isPicked
                                    ? 'border-[#E5C17B] bg-[#E5C17B]/12'
                                    : 'border-[#332B42] bg-[#13101B] hover:border-[#E5C17B]/60'
                                }`}
                              >
                                <p className="text-sm sm:text-base font-semibold text-[#F5EFE6]">
                                  {choice.title}
                                </p>
                                <p className="text-xs text-[#A59DB3]">{choice.subtitle}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <AnimatePresence mode="wait">
                        {selectedCrossroadsOutcome && (
                          <motion.div
                            key={selectedCrossroadsOutcome.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="rounded-xl bg-[#110E18] border border-[#E5C17B]/35 p-5 sm:p-6 space-y-3"
                          >
                            <p className="text-xs font-editorial text-[#E5C17B]">
                              {selectedCrossroadsOutcome.stageAction}
                            </p>
                            <p className="text-sm sm:text-base text-[#F5EFE6] leading-relaxed">
                              {selectedCrossroadsOutcome.endingNarrative}
                            </p>
                            <p className="pt-2 border-t border-[#292336] font-editorial italic text-sm text-[#93C5FD]">
                              —— {selectedCrossroadsOutcome.curtainLine}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.section>
                )}

                {/* ================= FINALE: BACKSTAGE AI DIALOGUE & TICKET ================= */}
                {showAct(4) && (
                  <motion.section
                    key={`act-4-${activeFigure.id}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-8"
                    aria-label="终幕：后台沙龙与谢幕戏票"
                  >
                    <AIDialoguePanel report={report} theme="theater" />

                    {/* Curtain Call Ticket Banner */}
                    <div className="rounded-2xl border border-[#E5C17B]/30 bg-[#191423] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-2">
                        <p className="text-xs tracking-[0.18em] text-[#E5C17B] uppercase">
                          谢幕留念 · 本场专属戏票
                        </p>
                        <h3 className="text-xl sm:text-2xl font-semibold text-[#F5EFE6]">
                          带走「你 × {activeFigure.name}」的剧场对照海报
                        </h3>
                        <p className="text-sm text-[#B5ADC2]">{script.encoreLine}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => setShowPosterModal(true)}
                          className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#E5C17B] text-[#14111B] text-sm font-semibold hover:bg-[#EED091] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Share2 className="w-4 h-4" aria-hidden="true" />
                          <span>领取 3:4 剧场海报</span>
                        </button>
                        <button
                          type="button"
                          onClick={onOpenGallery}
                          className="inline-flex items-center gap-1.5 px-4 py-3 min-h-[46px] rounded-xl border border-[#362F45] text-sm text-[#E4DCEB] hover:border-[#E5C17B] hover:text-[#E5C17B] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="w-4 h-4" aria-hidden="true" />
                          <span>探索全部 16 位剧目</span>
                        </button>
                      </div>
                    </div>
                  </motion.section>
                )}

                {/* Bottom Sequential Act Navigation (in single-act mode) */}
                {!viewAllActs && (
                  <div className="pt-6 border-t border-[#272133] flex items-center justify-between gap-4">
                    <button
                      type="button"
                      disabled={activeAct === 0}
                      onClick={() => setActiveAct((a) => Math.max(0, a - 1))}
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
                        onClick={() => setActiveAct((a) => Math.min(ACTS.length - 1, a + 1))}
                        className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#E5C17B] text-[#14111B] text-sm font-semibold hover:bg-[#EED091] transition-colors cursor-pointer"
                      >
                        <span>进入{ACTS[activeAct + 1].code}：{ACTS[activeAct + 1].name}</span>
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
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Share Poster Modal */}
      {showPosterModal && (
        <PosterModal
          report={report}
          userVector={matchResult.userVector}
          onClose={() => setShowPosterModal(false)}
        />
      )}
    </div>
  );
};
