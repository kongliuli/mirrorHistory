import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { FigureComparisonReport, PersonalityVector } from '../../types';
import type { TheaterScript } from '../../utils/theaterScript';
import { DualRadarChart } from '../DualRadarChart';

interface ActTwoTwinShadowsProps {
  userVector: PersonalityVector;
  report: FigureComparisonReport;
  script: TheaterScript;
}

export const ActTwoTwinShadows: React.FC<ActTwoTwinShadowsProps> = ({
  userVector,
  report,
  script,
}) => {
  const [showAllBars, setShowAllBars] = useState(false);
  const { figure } = report;

  return (
    <motion.section
      key={`act-1-${figure.id}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-7"
      aria-label="第二幕：镜中双影"
    >
      <div className="space-y-1.5 border-b border-[#272133] pb-5">
        <p className="text-xs tracking-[0.2em] text-[#E5C17B] uppercase">第二幕 · 镜中双影</p>
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
          舞台星轨叠合：你们的共振与分叉
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 rounded-2xl bg-[#181422] border border-[#2C253A] p-5 sm:p-6 space-y-5">
          <DualRadarChart
            userVector={userVector}
            figureVector={figure.vector}
            figureName={figure.name}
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
                        {figure.name} <strong className="text-[#E5C17B]">{dim.figureScore}</strong>{' '}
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

        <div className="lg:col-span-6 space-y-5">
          <article className="rounded-2xl bg-[#181422] border border-[#2C253A] p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-2 border-b border-[#292336] pb-3">
              <h3 className="text-lg font-semibold text-[#93C5FD]">【同频独白】你们最像的底色</h3>
              <span className="font-mono text-xs text-[#9E95AC] tabular-nums">
                最小分差 Δ{report.similarities[0]?.absDelta}
              </span>
            </div>
            <p className="text-sm text-[#EAE2D6] leading-relaxed">{script.resonanceScript}</p>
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
            <p className="text-sm text-[#EAE2D6] leading-relaxed">{script.divergenceScript}</p>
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
  );
};
