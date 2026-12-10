import React, { useEffect } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import type { AssessmentQuestion } from '../types';

interface QuizViewProps {
  mode: 'quick' | 'deep';
  questions: AssessmentQuestion[];
  currentIndex: number;
  answers: Record<string, string>;
  onSelectOption: (questionId: string, optionId: string) => void;
  onPrev: () => void;
  onCancel: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  mode,
  questions,
  currentIndex,
  answers,
  onSelectOption,
  onPrev,
  onCancel,
}) => {
  const question = questions[currentIndex];
  const total = questions.length;
  const progressPercent = Math.round(((currentIndex + 1) / total) * 100);
  const selectedId = question ? answers[question.id] : undefined;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!question) return;
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        const opt = question.options[idx];
        if (opt) {
          onSelectOption(question.id, opt.id);
        }
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [question, currentIndex, onSelectOption, onPrev]);

  if (!question) return null;

  return (
    <section
      className="max-w-3xl mx-auto py-6 sm:py-10 space-y-8"
      aria-label="六维性格情境评测"
    >
      {/* Top Progress Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4 text-xs text-[#78716C]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={currentIndex > 0 ? onPrev : onCancel}
              className="inline-flex items-center gap-1.5 text-[#57534E] hover:text-[#1A1816] min-h-[40px] pr-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{currentIndex > 0 ? '上一题' : '返回首页'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 font-mono tabular-nums">
            <span>{mode === 'quick' ? '快速对照' : '深度剖面'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#1A1816] font-medium">
              {String(currentIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div
          className="h-1 w-full bg-[#E5DFD3] rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="评测完成进度"
        >
          <div
            className="h-full bg-[#1E3A5F] transition-transform duration-300 ease-out origin-left"
            style={{ transform: `scaleX(${(currentIndex + 1) / total})` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white border border-[#E4DFD4] rounded-2xl p-6 sm:p-10 space-y-7">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.14em] text-[#8C6239] uppercase">
            情境 {String(currentIndex + 1).padStart(2, '0')} · {question.category}
          </p>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
            {question.scenario}
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#1A1816] leading-snug text-balance">
            {question.prompt}
          </h2>
        </div>

        <div className="space-y-3" role="list">
          {question.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const letter = ['A', 'B', 'C', 'D'][idx];
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectOption(question.id, opt.id)}
                className={`w-full text-left rounded-xl border p-4 sm:p-5 min-h-[64px] transition-all duration-150 cursor-pointer flex items-start gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
                  isSelected
                    ? 'border-[#1E3A5F] bg-[#1E3A5F]/[0.05]'
                    : 'border-[#E4DFD4] bg-[#FCFBF8] hover:border-[#1E3A5F]/50 hover:bg-white'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-mono font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#1E3A5F] text-white'
                      : 'bg-[#EFECE4] text-[#57534E]'
                  }`}
                >
                  {isSelected ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : letter}
                </span>
                <div className="space-y-1 flex-1">
                  <div className="text-sm sm:text-base font-medium text-[#1A1816] leading-snug">
                    {opt.label}
                  </div>
                  <div className="text-xs text-[#78716C]">{opt.subtext}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-2 flex items-center justify-between text-xs text-[#78716C]">
          <span>提示：按真实第一直觉作答，结果更贴近本心</span>
          <span className="hidden sm:inline font-mono">快捷键 1–4 选择 · ← 返回</span>
        </div>
      </div>
    </section>
  );
};
