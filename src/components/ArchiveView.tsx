import React from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import type { FigureIndexItem, SavedAssessmentRecord } from '../types';

interface ArchiveViewProps {
  records: SavedAssessmentRecord[];
  onLoadRecord: (record: SavedAssessmentRecord) => void;
  onDeleteRecord: (id: string) => void;
  onStartQuiz: () => void;
  figures: FigureIndexItem[];
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  records,
  onLoadRecord,
  onDeleteRecord,
  onStartQuiz,
  figures,
}) => {
  return (
    <div className="space-y-8 pb-16 max-w-4xl mx-auto">
      <div className="space-y-1.5 border-b border-[#E4DFD4] pb-6">
        <p className="text-xs tracking-[0.14em] text-[#78716C] uppercase">
          本地离线档案库 · 隐私仅存于当前设备
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#1A1816]">历次评测档案</h1>
        <p className="text-sm text-[#57534E]">
          人随境迁，性格坐标系也会在不同人生阶段发生微妙偏移。所有评测记录均离线保存在你的浏览器本地。
        </p>
      </div>

      {records.length === 0 ? (
        <div className="bg-white border border-[#E4DFD4] rounded-2xl p-10 text-center space-y-4">
          <p className="text-lg font-semibold text-[#1A1816]">尚未保存任何评测档案</p>
          <p className="text-sm text-[#57534E] max-w-md mx-auto">
             完成 8 题快速对照或 18 题深度剖面后，系统会自动为你封存一份带时间戳的六维档案，方便随时回看。
          </p>
          <button
            type="button"
            onClick={onStartQuiz}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#1E3A5F] text-white text-sm font-medium hover:bg-[#162C49] transition-colors cursor-pointer"
          >
            <span>开始首次评测</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((rec) => {
            const primary = figures.find((figure) => figure.id === rec.primaryFigureId);
            const east = figures.find((figure) => figure.id === rec.bestEastId);
            const west = figures.find((figure) => figure.id === rec.bestWestId);
            const dateStr = new Date(rec.createdAt).toLocaleString('zh-CN', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={rec.id}
                className="bg-white border border-[#E4DFD4] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C] font-mono tabular-nums">
                    <span>{dateStr}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rec.mode === 'quick' ? '快速版 8 题' : '深度版 18 题'}</span>
                  </div>
                  <h2 className="text-lg font-semibold text-[#1A1816]">
                    主匹配：{primary?.name ?? rec.primaryFigureId}
                    <span className="ml-2 font-mono text-base text-[#1E3A5F] tabular-nums">
                      {rec.primaryMatchPercent}%
                    </span>
                  </h2>
                  <p className="text-xs text-[#57534E]">
                    东方镜像 {east?.name} ({rec.bestEastPercent}%)
                    <span className="mx-2 text-[#A8A29E]" aria-hidden="true">·</span>
                    西方镜像 {west?.name} ({rec.bestWestPercent}%)
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadRecord(rec)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-lg bg-[#1E3A5F] text-white text-xs sm:text-sm font-medium hover:bg-[#162C49] transition-colors cursor-pointer"
                  >
                    <span>打开对照报告</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(rec.id)}
                    aria-label={`删除 ${dateStr} 的评测档案`}
                    className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-lg border border-[#E4DFD4] text-[#78716C] hover:text-[#9A3412] hover:border-[#9A3412]/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
