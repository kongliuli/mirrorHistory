import React, { Suspense, lazy } from 'react';
import { motion } from 'motion/react';
import { Share2, Sparkles } from 'lucide-react';
import type { FigureComparisonReport } from '../../types';
import type { TheaterScript } from '../../utils/theaterScript';

const AIDialoguePanel = lazy(() =>
  import('../AIDialoguePanel').then((m) => ({ default: m.AIDialoguePanel }))
);

interface ActFiveFinaleProps {
  report: FigureComparisonReport;
  script: TheaterScript;
  onOpenPoster: () => void;
  onOpenGallery: () => void;
}

export const ActFiveFinale: React.FC<ActFiveFinaleProps> = ({
  report,
  script,
  onOpenPoster,
  onOpenGallery,
}) => {
  const { figure } = report;

  return (
    <motion.section
      key={`act-4-${figure.id}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
      aria-label="终幕：后台沙龙与谢幕戏票"
    >
      <Suspense
        fallback={
          <div className="rounded-2xl border border-[#2C253A] bg-[#181422] p-8 text-center text-sm text-[#9E95AC]">
            正在布置后台沙龙……
          </div>
        }
      >
        <AIDialoguePanel report={report} theme="theater" />
      </Suspense>

      <div className="rounded-2xl border border-[#E5C17B]/30 bg-[#191423] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs tracking-[0.18em] text-[#E5C17B] uppercase">
            谢幕留念 · 本场专属戏票
          </p>
          <h3 className="text-xl sm:text-2xl font-semibold text-[#F5EFE6]">
            带走「你 × {figure.name}」的剧场对照海报
          </h3>
          <p className="text-sm text-[#B5ADC2]">{script.encoreLine}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenPoster}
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
  );
};
