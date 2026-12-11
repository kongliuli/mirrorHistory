import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import type { HistoricalFigure } from '../../types';

interface OvertureCurtainProps {
  figure: HistoricalFigure;
  matchPercent: number;
  overtureLines: string[];
  onEnterStage: () => void;
}

export const OvertureCurtain: React.FC<OvertureCurtainProps> = ({
  figure,
  matchPercent,
  overtureLines,
  onEnterStage,
}) => {
  const [overtureStep, setOvertureStep] = useState(0);

  useEffect(() => {
    if (overtureStep >= 2) return;
    const timer = window.setTimeout(() => {
      setOvertureStep((prev) => Math.min(2, prev + 1));
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [overtureStep]);

  return (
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
          PLAYBILL NO. {figure.accessionNo}
        </p>
      </div>

      <div className="max-w-2xl mx-auto my-8 space-y-6">
        {overtureLines.map((line, idx) => {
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
            {figure.era} · {figure.archetype}
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold text-[#F5EFE6] tracking-wide">
            {figure.name}
          </h1>
          <p className="font-mono text-2xl text-[#E5C17B] tabular-nums">
            {matchPercent}% 本次相似度
          </p>
        </motion.div>
      </div>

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
              onClick={onEnterStage}
              className="px-4 py-3 min-h-[46px] rounded-xl border border-[#342D42] text-sm text-[#B5ADC2] hover:text-[#F5EFE6] transition-colors cursor-pointer"
            >
              直接入场观剧
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onEnterStage}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[48px] rounded-xl bg-[#E5C17B] text-[#14111B] text-sm sm:text-base font-semibold hover:bg-[#EED091] transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>拉开大幕 · 进入第一幕</span>
          </button>
        )}
      </div>
    </motion.section>
  );
};
