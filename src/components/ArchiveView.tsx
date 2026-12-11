import React, { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import type { FigureIndexItem, SavedAssessmentRecord } from '../types';
import { FigurePortrait } from './FigurePortrait';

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
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <div className="space-y-8 pb-16 max-w-4xl mx-auto">
      <div className="space-y-2 border-b border-[#E3DED2] pb-6">
        <p className="section-label">保存在当前浏览器</p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1F2D28]">
          我的测试记录
        </h1>
        <p className="text-sm text-[#5F6E67]">
          回看历次对照结果，或换一个版本重新测试。记录仅保存在当前浏览器，不会自动同步到其他设备。
        </p>
      </div>

      {records.length === 0 ? (
        <div className="bg-white border border-[#E3DED2] rounded-2xl p-10 text-center space-y-4 shadow-xs">
          <p className="font-editorial text-xl font-bold text-[#1F2D28]">还没有测试记录</p>
          <p className="text-sm text-[#5F6E67] max-w-md mx-auto">
            完成一次测试后，你的东方与西方历史镜像结果会自动保存在这里。
          </p>
          <button
            type="button"
            onClick={onStartQuiz}
            className="ui-button ui-button-primary"
          >
            <span>开始测试</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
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
                className="bg-white border border-[#E3DED2] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#1E5B50]/60 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {primary && (
                    <FigurePortrait
                      figure={primary}
                      compact
                      aspectClass="aspect-square"
                      className="w-16 sm:w-18 rounded-xl shrink-0"
                    />
                  )}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F6E67] font-mono tabular-nums">
                      <span>{dateStr}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans px-2 py-0.5 rounded-full bg-[#F3EFE6] text-[#1F2D28]">
                        {rec.mode === 'quick' ? '快速版 12 题' : '完整版 18 题'}
                      </span>
                    </div>
                    <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#1F2D28] flex flex-wrap items-baseline gap-2">
                      <span>最接近：{primary?.name ?? rec.primaryFigureId}</span>
                      <span className="font-mono text-sm font-semibold text-[#1E5B50] bg-[#EAF2EE] px-2.5 py-0.5 rounded-full tabular-nums">
                        {rec.primaryMatchPercent}%
                      </span>
                    </h2>
                    <p className="text-xs text-[#5F6E67] truncate">
                      东方镜像 {east?.name} ({rec.bestEastPercent}%)
                      <span className="mx-2 text-[#CBC4B4]" aria-hidden="true">
                        ·
                      </span>
                      西方镜像 {west?.name} ({rec.bestWestPercent}%)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadRecord(rec)}
                    className="ui-button ui-button-primary min-h-[44px] px-4 py-2 text-xs sm:text-sm"
                  >
                    <span>查看结果</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  {confirmDeleteId === rec.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDeleteRecord(rec.id);
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-[#9A3412] text-white text-xs font-medium hover:bg-[#7C2D12] transition-colors cursor-pointer"
                      >
                        确认删除
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[44px] px-2.5 rounded-xl border border-[#E3DED2] text-xs text-[#5F6E67] hover:text-[#1F2D28] transition-colors cursor-pointer"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(rec.id)}
                      aria-label={`删除 ${dateStr} 的评测档案`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E3DED2] text-[#5F6E67] hover:text-[#9A3412] hover:border-[#9A3412]/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
