import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DIMENSIONS } from '../data/dimensions';

interface MethodologyViewProps {
  onStartQuiz: () => void;
}

export const MethodologyView: React.FC<MethodologyViewProps> = ({ onStartQuiz }) => {
  return (
    <div className="space-y-12 pb-16 max-w-4xl mx-auto">
      <div className="space-y-3 border-b border-[#E4DFD4] pb-6">
        <p className="text-xs tracking-[0.14em] text-[#78716C] uppercase">评测方法论与透明度说明</p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#1A1816]">
          六维可解释人格坐标系
        </h1>
        <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-2xl">
          相比传统“二元非黑即白”的四字母分类，历史人物的传记决策往往在多个心理光谱上呈现复杂张力。我们将你的情境抉择映射至六个连续维度（0–100），再通过<strong>欧几里得距离 × 中心化余弦相似度</strong>复合算法计算契合度，确保不仅能找出最接近的历史镜像，更能精确量化“同与异”。
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DIMENSIONS.map((dim, idx) => (
          <article
            key={dim.key}
            className="bg-white border border-[#E4DFD4] rounded-2xl p-6 space-y-3"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#1A1816]">
                0{idx + 1}. {dim.label}
              </h2>
              <span className="text-xs font-mono text-[#8C6239]">
                {dim.lowLabel} ↔ {dim.highLabel}
              </span>
            </div>
            <p className="text-sm text-[#44403C] leading-relaxed">{dim.description}</p>
            <div className="pt-3 border-t border-[#EFECE4] grid grid-cols-1 gap-2 text-xs text-[#57534E]">
              <p>
                <strong className="text-[#1A1816]">{dim.lowLabel}：</strong>
                {dim.lowSummary}
              </p>
              <p>
                <strong className="text-[#1A1816]">{dim.highLabel}：</strong>
                {dim.highSummary}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-[#DFD8CA] bg-[#F2EEE5] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-[#1A1816]">准备好测绘你的历史坐标了吗？</h2>
          <p className="text-sm text-[#57534E]">
            全程免注册、本地计算毫秒出图，同时支持离线保存与 AI 深度延伸。
          </p>
        </div>
        <button
          type="button"
          onClick={onStartQuiz}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#1E3A5F] text-white text-sm font-medium hover:bg-[#162C49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>立即开始评测</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
};
