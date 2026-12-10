import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { HistoricalFigure } from '../../types';

interface ActThreeBiographyPlayProps {
  figure: HistoricalFigure;
}

export const ActThreeBiographyPlay: React.FC<ActThreeBiographyPlayProps> = ({ figure }) => {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const currentMilestone = figure.biographyMilestones[activeSceneIdx];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-7"
      aria-label="第三幕：三折生平剧场"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#272133] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.2em] text-[#E5C17B] uppercase">第三幕 · 三折生平剧场</p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
            走过「{figure.name}」的三个命运瞬间
          </h2>
        </div>

        <div className="flex items-center gap-2" role="tablist" aria-label="切换生平折幕">
          {figure.biographyMilestones.map((m, idx) => (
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
              第{['一', '二', '三'][idx] ?? idx + 1}折
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        <div className="lg:col-span-8 rounded-2xl bg-[#181422] border border-[#302940] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${figure.id}-scene-${activeSceneIdx}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs tracking-wider text-[#E5C17B] tabular-nums">
                  SCENE 0{activeSceneIdx + 1} · {currentMilestone?.period}
                </span>
                <span className="text-xs text-[#8E869B]">
                  第 {activeSceneIdx + 1} / {figure.biographyMilestones.length} 折
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                {currentMilestone?.title}
              </h3>

              <p className="text-sm sm:text-base text-[#DED6C8] leading-loose">
                {currentMilestone?.detail}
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
              disabled={activeSceneIdx === figure.biographyMilestones.length - 1}
              onClick={() =>
                setActiveSceneIdx((i) => Math.min(figure.biographyMilestones.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#292238] text-xs sm:text-sm text-[#F5EFE6] hover:bg-[#352C47] disabled:opacity-35 transition-colors cursor-pointer"
            >
              <span>下一折</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-[#181422] border border-[#2C253A] p-6 space-y-6">
          <div className="space-y-3">
            <p className="text-xs tracking-[0.14em] text-[#93C5FD] uppercase">人物高光天赋</p>
            <ul className="space-y-2.5 text-sm text-[#E4DCEB]">
              {figure.strengths.map((s) => (
                <li key={s} className="pb-2.5 border-b border-[#272133] last:border-b-0 last:pb-0">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-[#2E273B] space-y-3">
            <p className="text-xs tracking-[0.14em] text-[#E5C17B] uppercase">幕后暗礁提醒</p>
            <ul className="space-y-2.5 text-sm text-[#B8B0C4]">
              {figure.blindSpots.map((b) => (
                <li key={b} className="pb-2.5 border-b border-[#272133] last:border-b-0 last:pb-0">
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
