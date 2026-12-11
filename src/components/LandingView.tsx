import React from 'react';
import { ArrowRight, BookOpen, Compass, Sparkles } from 'lucide-react';
import { HERO_ARTWORK_URL } from '../data/figures';
import { assetUrl } from '../utils/assetUrl';
import type { FigureIndexItem } from '../types';
import { FigurePortrait } from './FigurePortrait';
import { PWAInstallButton } from './PWAControls';

interface LandingViewProps {
  quizMode: 'quick' | 'deep';
  onChangeMode: (mode: 'quick' | 'deep') => void;
  onStartQuiz: (mode: 'quick' | 'deep') => void;
  onOpenGallery: () => void;
  onSelectFigurePreview: (figure: FigureIndexItem) => void;
  unlockedCount: number;
  hasHistory: boolean;
  onOpenArchive: () => void;
  figures: FigureIndexItem[];
}

const FEATURED_IDS = ['su-shi', 'da-vinci', 'wang-yangming', 'marie-curie'];

export const LandingView: React.FC<LandingViewProps> = ({
  quizMode,
  onChangeMode,
  onStartQuiz,
  onOpenGallery,
  onSelectFigurePreview,
  unlockedCount,
  hasHistory,
  onOpenArchive,
  figures,
}) => {
  const featuredFigures = FEATURED_IDS.map((id) =>
    figures.find((f) => f.id === id)
  ).filter((f): f is FigureIndexItem => Boolean(f));

  return (
    <div className="space-y-16 lg:space-y-24 pb-16">
      {/* Institutional Exhibition Marquee Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pt-4 lg:pt-8">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
          <div className="space-y-5">
            <p className="text-xs tracking-[0.16em] text-[#78716C] uppercase">
              六维人格坐标 · 东西方历史人物对照展
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.14] tracking-tight text-[#1A1816] text-balance">
              在历史长卷里，照见与你同频的灵魂与分叉
            </h1>
            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-xl">
               通过日常与抉择情境，测绘你的六维性格坐标系，计算你与馆藏历史名人的契合度。不仅告诉你「最像谁」，更用双轨雷达与生平节点拆解你们的<strong>灵魂共振</strong>与<strong>命运异同</strong>。
            </p>
          </div>

          <div className="space-y-4">
            {/* Assessment Mode Segmented Selector */}
            <div className="space-y-2">
              <span className="text-xs text-[#78716C] block">选择测评深度</span>
              <div
                className="inline-flex max-w-full flex-col sm:flex-row sm:flex-wrap p-1 rounded-xl bg-[#ECE7DD] border border-[#DFD8CA]"
                role="radiogroup"
                aria-label="选择测评深度"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={quizMode === 'quick'}
                  onClick={() => onChangeMode('quick')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                    quizMode === 'quick'
                      ? 'bg-white text-[#1A1816] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1A1816]'
                  }`}
                >
                  快速对照 · 8 题（约 1 分钟）
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={quizMode === 'deep'}
                  onClick={() => onChangeMode('deep')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                    quizMode === 'deep'
                      ? 'bg-white text-[#1A1816] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1A1816]'
                  }`}
                >
                   深度剖面 · 18 题（约 3 分钟）
                </button>
              </div>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartQuiz(quizMode)}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#1E3A5F] text-white text-sm sm:text-base font-medium hover:bg-[#162C49] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
              >
                <span>开始六维性格评测</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenGallery}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl border border-[#D8D1C4] bg-white text-[#1A1816] text-sm font-medium hover:border-[#1E3A5F] hover:text-[#1E3A5F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>浏览名人图鉴</span>
              </button>

              <PWAInstallButton />
            </div>

            {hasHistory && (
              <p className="text-xs text-[#78716C] pt-1">
                本地已解锁 <span className="font-mono tabular-nums text-[#1A1816] font-medium">{unlockedCount} / {figures.length}</span> 位历史名人
                <span className="mx-2" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenArchive}
                  className="text-[#1E3A5F] underline underline-offset-4 hover:text-[#162C49] cursor-pointer"
                >
                  查看历史评测档案
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Hero Visual Column */}
        <div className="lg:col-span-6 flex flex-col">
          <figure className="flex-1 flex flex-col">
            <div className="relative flex-1 min-h-[260px] lg:min-h-[410px] overflow-hidden rounded-2xl border border-[#DFD8CA] bg-[#EAE4D8]">
              <img
            src={assetUrl(HERO_ARTWORK_URL)}
                alt="浑天仪、水墨画卷、文艺复兴几何手稿与古典雕像的博物馆策展静物"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-2.5 flex items-center justify-between text-xs text-[#78716C]">
              <span className="font-editorial italic">
                Fig. 01 — 东西方思辨器物与历史手稿策展静物
              </span>
              <span className="font-mono tabular-nums">ACC. 2026</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Full-Width 3-Column Method & Value Strip */}
      <section className="border-y border-[#E4DFD4] py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#1E3A5F]">
            <Compass className="w-4 h-4" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#1A1816]">东西方双镜像匹配</h2>
          </div>
          <p className="text-sm text-[#57534E] leading-relaxed">
            收录东方名士与西方传奇人物。每次测评同步揭示你的主匹配人物，以及东方镜像与西方镜像的跨文化对照。
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#8C6239]">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#1A1816]">生平节点与同异拆解</h2>
          </div>
          <p className="text-sm text-[#57534E] leading-relaxed">
            拒绝千篇一律的星座式标签。同屏叠放双轨雷达图，精准标出你们最接近的两个共振轴与拉开差距的两个分叉轴。
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#1E3A5F]">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#1A1816]">离线可用 · 专属对照海报</h2>
          </div>
          <p className="text-sm text-[#57534E] leading-relaxed">
            本地向量算法生成六维对照报告，支持导出专属海报、保存评测记录，并在完成缓存后离线查阅人物档案。
          </p>
        </div>
      </section>

      {/* Curated Exhibition Preview of Featured Historical Figures */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs tracking-[0.14em] text-[#78716C] uppercase">馆藏精选人物</p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#1A1816]">
              跨越千年的精神坐标
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenGallery}
            className="text-sm font-medium text-[#1E3A5F] hover:text-[#162C49] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>查看全部 {figures.length} 位人物</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {featuredFigures.map((figure) => (
            <button
              key={figure.id}
              type="button"
              onClick={() => onSelectFigurePreview(figure)}
              className="group text-left bg-white border border-[#E4DFD4] rounded-xl p-3 sm:p-4 hover:border-[#1E3A5F]/50 transition-all cursor-pointer flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              <FigurePortrait
                figure={figure}
                className="rounded-lg group-hover:[&_img]:scale-[1.03]"
                compact
              />
              <div className="mt-3.5 space-y-1">
                <p className="text-xs text-[#78716C]">
                  {figure.era}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {figure.culture === 'east' ? '东方' : '西方'}
                </p>
                <h3 className="text-lg font-semibold text-[#1A1816] group-hover:text-[#1E3A5F] transition-colors">
                  {figure.name}
                </h3>
                <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed">
                  {figure.archetype} · {figure.role}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
