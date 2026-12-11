import React, { useEffect, useRef } from 'react';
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
  const prefersReduced = useReducedMotion();

  const selected = answers[question.id];
  const isLast = currentIndex === questions.length - 1;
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
    // Final question stays highlighted for deliberate confirmation instead of instant submit
    if (!isLast) {
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        onNext(optionId);
      }, prefersReduced ? 60 : 340);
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
  }, [question, isLast, prefersReduced]);

  return (
    <section className="quiz-page" aria-labelledby="question-title">
      <div className="quiz-topbar">
        <span>{mode === 'quick' ? '快速版 · 12 题' : '完整版 · 18 题'}</span>
        <span className="font-mono tabular-nums" aria-live="polite">
          {currentIndex + 1} / {questions.length}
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
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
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
                  {currentIndex ? '上一题' : '返回'}
                </button>
                {isLast ? (
                  <button
                    type="submit"
                    className="ui-button ui-button-primary"
                    disabled={!selected}
                  >
                    <Sparkles size={15} aria-hidden="true" />
                    揭晓历史镜像
                  </button>
                ) : selected ? (
                  <button type="submit" className="ui-button ui-button-secondary">
                    下一题
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </form>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="quiz-desktop-hint hidden md:block">
        点击选项自动进入下一题（最后一题需手动确认） · 桌面端可用数字键 1–4 快捷选择
      </p>
    </section>
  );
};
