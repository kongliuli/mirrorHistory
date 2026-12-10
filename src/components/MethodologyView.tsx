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

      <section className="space-y-4 rounded-2xl border border-[#E4DFD4] bg-white p-6 sm:p-8">
        <div>
          <p className="text-xs tracking-[0.14em] text-[#8C6239] uppercase">百席档案馆 · 数据方法</p>
          <h2 className="mt-2 text-2xl font-semibold text-[#1A1816]">为什么扩展到 120 位人物</h2>
        </div>
        <p className="text-sm text-[#57534E] leading-relaxed">
          馆藏由 60 位东方人物与 60 位西方人物组成，覆盖思想、政治、科学、实干、探险与文学艺术六个领域，并以 36 位女性人物改善历史名录中长期存在的性别失衡。人物坐标是用于阅读与比较的策展模型，不是对复杂人格或历史功过的单一结论。
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-[#44403C]">
          <div className="rounded-xl bg-[#F2EEE5] p-4"><strong className="block text-[#1A1816]">六维向量</strong>每位人物以 0–100 的六维坐标进入同一比较空间。</div>
          <div className="rounded-xl bg-[#F2EEE5] p-4"><strong className="block text-[#1A1816]">分片档案</strong>索引先载入，传记详情按文化与时代分片按需读取。</div>
          <div className="rounded-xl bg-[#F2EEE5] p-4"><strong className="block text-[#1A1816]">双向镜像</strong>counterpart 是策展上的跨文化阅读入口，不代表历史等同。</div>
        </div>
      </section>

      <section className="space-y-3 border-l-2 border-[#8C6239] pl-5">
        <h2 className="text-xl font-semibold text-[#1A1816]">传记解读的边界</h2>
        <p className="text-sm text-[#57534E] leading-relaxed">
          评测结果是基于公开传记材料、历史行动与六维坐标的文化阅读工具，不能替代心理诊断、人格测验、历史评价或学术传记。相似度描述的是当前回答与策展坐标的接近程度，不表示你与人物拥有相同经历、价值判断或道德立场；人物档案中的名言、事件与坐标也应在原始史料和不同学术观点中继续核对。
        </p>
        <p className="text-xs text-[#78716C] leading-relaxed">
          面对史料缺失、译名差异和时代语境变化，我们保留不确定性，并将结果定位为自我探索与阅读启发。跨文化对应关系用于提出问题与打开视角，不构成历史因果关系。
        </p>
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
