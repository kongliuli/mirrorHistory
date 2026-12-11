import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { AssessmentQuestion } from '../types';

interface QuizViewProps {
  mode: 'quick' | 'deep';
  questions: AssessmentQuestion[];
  currentIndex: number;
  answers: Record<string, string>;
  onSelectOption: (questionId: string, optionId: string) => void;
  onNext: (overrideOptionId?: string) => void;
  onPrev: () => void;
  onCancel: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  mode,
  questions,
  currentIndex,
  answers,
  onSelectOption,
  onNext,
  onPrev,
  onCancel,
}) => {
  const question = questions[currentIndex];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const prefersReduced = useReducedMotion();

  const selected = answers[question.id];
  const isLast = currentIndex === questions.length - 1;
  const completed = questions.filter((item) => answers[item.id]).length;
  const progressPercent = Math.round(((currentIndex + (selected ? 1 : 0)) / questions.length) * 100);

  const clearPendingAdvance = () => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearPendingAdvance();
    headingRef.current?.focus({ preventScroll: true });
    return clearPendingAdvance;
  }, [currentIndex]);

  const handleChoose = (optionId: string) => {
    clearPendingAdvance();
    onSelectOption(question.id, optionId);
    if (autoAdvance && !isLast) {
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        onNext(optionId);
      }, prefersReduced ? 80 : 260);
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing || event.ctrlKey || event.altKey || event.metaKey)
        return;
      const index = Number(event.key) - 1;
      if (/^[1-4]$/.test(event.key) && question.options[index]) {
        event.preventDefault();
        handleChoose(question.options[index].id);
      } else if (event.key === 'Enter' && event.target === headingRef.current) {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, autoAdvance, isLast, prefersReduced]);

  return (
    <section className="quiz-page" aria-labelledby="question-title">
      <div className="quiz-topbar">
        <span>{mode === 'quick' ? '快速版 · 8 题' : '完整版 · 18 题'}</span>
        <span className="font-mono tabular-nums" aria-live="polite">
          第 {currentIndex + 1} / {questions.length} 题 · 已答 {completed} 题
        </span>
      </div>

      <div
        className="quiz-progress-track"
        role="progressbar"
        aria-label="测试进度"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="quiz-progress-fill"
          style={{ transform: `scaleX(${progressPercent / 100})` }}
        />
      </div>

      <div className="quiz-card">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={question.id}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <form
              ref={formRef}
              onSubmit={(event) => {
                event.preventDefault();
                clearPendingAdvance();
                onNext();
              }}
              className="quiz-form"
            >
              <p className="section-label">{question.category}</p>
              <h1 id="question-title" ref={headingRef} tabIndex={-1}>
                {question.scenario}
              </h1>
              <p className="quiz-hint">选一个最接近平时做法的答案，没有对错之分。</p>

              <fieldset className="quiz-options">
                <legend className="sr-only">{question.scenario}</legend>
                {question.options.map((option, index) => (
                  <label
                    className={`quiz-option ${selected === option.id ? 'is-selected' : ''}`}
                    key={option.id}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={option.id}
                      checked={selected === option.id}
                      required
                      onChange={() => handleChoose(option.id)}
                    />
                    <span className="option-letter" aria-hidden="true">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span>{option.label}</span>
                  </label>
                ))}
              </fieldset>

              <div className="quiz-actions">
                <button
                  type="button"
                  className="ui-button ui-button-quiet"
                  onClick={() => {
                    clearPendingAdvance();
                    if (currentIndex) onPrev();
                    else onCancel();
                  }}
                >
                  <ArrowLeft size={17} aria-hidden="true" />
                  {currentIndex ? '上一题' : '返回首页'}
                </button>
                <button
                  type="submit"
                  className="ui-button ui-button-primary"
                  disabled={!selected}
                >
                  {isLast ? (
                    <>
                      <Sparkles size={16} aria-hidden="true" />
                      揭晓历史镜像
                    </>
                  ) : (
                    <>
                      下一题
                      <ArrowRight size={17} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="quiz-footer-bar">
        <span>快捷键：数字键 1–4 选择，返回上一题会保留已选答案。</span>
        <label className="quiz-auto-toggle">
          <input
            type="checkbox"
            checked={autoAdvance}
            onChange={(event) => setAutoAdvance(event.target.checked)}
          />
          <span>选后自动进入下一题</span>
        </label>
      </div>
    </section>
  );
};
