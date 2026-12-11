import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { AssessmentQuestion } from '../types';

interface QuizViewProps {
  mode: 'quick' | 'deep';
  questions: AssessmentQuestion[];
  currentIndex: number;
  answers: Record<string, string>;
  onSelectOption: (questionId: string, optionId: string) => void;
  onNext: () => void;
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
  const selected = answers[question.id];
  const completed = questions.filter((item) => answers[item.id]).length;
  useEffect(() => {
    headingRef.current?.focus();
  }, [currentIndex]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing || event.ctrlKey || event.altKey || event.metaKey)
        return;
      const index = Number(event.key) - 1;
      if (/^[1-4]$/.test(event.key) && question.options[index]) {
        event.preventDefault();
        onSelectOption(question.id, question.options[index].id);
      } else if (event.key === 'Enter' && event.target === headingRef.current) {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, onSelectOption]);

  return (
    <section className="quiz-page" aria-labelledby="question-title">
      <div className="quiz-meta">
        <span>{mode === 'quick' ? '快速版' : '完整版'}</span>
        <span aria-live="polite">
          第 {currentIndex + 1} 题 / 共 {questions.length} 题
        </span>
      </div>
      <progress
        className="quiz-progress"
        value={completed}
        max={questions.length}
        aria-label="已答题数"
      />
      <form
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          onNext();
        }}
        className="quiz-form"
      >
        <p className="section-label">{question.category}</p>
        <h1 id="question-title" ref={headingRef} tabIndex={-1}>
          {question.scenario}
        </h1>
        <p className="quiz-hint">选一个最接近平时做法的答案。</p>
        <fieldset className="quiz-options" key={question.id}>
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
                onChange={() => onSelectOption(question.id, option.id)}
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
            onClick={currentIndex ? onPrev : onCancel}
          >
            <ArrowLeft size={17} aria-hidden="true" />
            {currentIndex ? '上一题' : '返回首页'}
          </button>
          <button type="submit" className="ui-button ui-button-primary">
            {currentIndex === questions.length - 1 ? '查看结果' : '下一题'}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </form>
      <p className="quiz-keyboard-hint">可以用数字键 1–4 选择。返回上一题时，已选答案会保留。</p>
    </section>
  );
};
