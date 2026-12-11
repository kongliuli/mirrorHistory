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
      <div className="space-y-1.5 border-b border-[#DFE7E2] pb-6">
        <p className="text-xs tracking-[0.14em] text-[#62716B] uppercase">
          保存在当前浏览器
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#25342F]">我的测试记录</h1>
        <p className="text-sm text-[#62716B]">
          回看以前的结果，或再做一次测试。记录仅保存在当前浏览器，不会自动同步到其他设备。
        </p>
      </div>

      {records.length === 0 ? (
        <div className="bg-white border border-[#DFE7E2] rounded-2xl p-10 text-center space-y-4">
          <p className="text-lg font-semibold text-[#25342F]">还没有测试记录</p>
          <p className="text-sm text-[#62716B] max-w-md mx-auto">
             完成一次测试后，结果会自动保存在这里。
          </p>
          <button
            type="button"
            onClick={onStartQuiz}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#24685D] text-white text-sm font-medium hover:bg-[#174D43] transition-colors cursor-pointer"
          >
            <span>开始测试</span>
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
                className="bg-white border border-[#DFE7E2] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#62716B] font-mono tabular-nums">
                    <span>{dateStr}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rec.mode === 'quick' ? '快速版 8 题' : '完整版 18 题'}</span>
                  </div>
                  <h2 className="text-lg font-semibold text-[#25342F]">
                    最接近：{primary?.name ?? rec.primaryFigureId}
                    <span className="ml-2 font-mono text-base text-[#24685D] tabular-nums">
                      {rec.primaryMatchPercent}%
                    </span>
                  </h2>
                  <p className="text-xs text-[#62716B]">
                    东方人物 {east?.name} ({rec.bestEastPercent}%)
                    <span className="mx-2 text-[#A8A29E]" aria-hidden="true">·</span>
                    西方人物 {west?.name} ({rec.bestWestPercent}%)
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadRecord(rec)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-lg bg-[#24685D] text-white text-xs sm:text-sm font-medium hover:bg-[#174D43] transition-colors cursor-pointer"
                  >
                    <span>查看结果</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(rec.id)}
                    aria-label={`删除 ${dateStr} 的评测档案`}
                    className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-lg border border-[#DFE7E2] text-[#62716B] hover:text-[#9A3412] hover:border-[#9A3412]/40 transition-colors cursor-pointer"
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
