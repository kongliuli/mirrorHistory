import React from 'react';
import { ArrowRight, Check, History } from 'lucide-react';
import type { FigureIndexItem, SavedAssessmentRecord } from '../types';
import { FigurePortrait } from './FigurePortrait';

interface LandingViewProps {
  quizMode: 'quick' | 'deep';
  onChangeMode: (mode: 'quick' | 'deep') => void;
  onStartQuiz: (mode: 'quick' | 'deep') => void;
  onOpenGallery: () => void;
  onSelectFigurePreview: (figure: FigureIndexItem) => void;
  unlockedCount: number;
  hasHistory: boolean;
  latestRecord?: SavedAssessmentRecord | null;
  onOpenLatestRecord?: () => void;
  onOpenArchive: () => void;
  figures: FigureIndexItem[];
}

const FEATURED_IDS = ['su-shi', 'marie-curie', 'da-vinci', 'wang-yangming'];

export const LandingView: React.FC<LandingViewProps> = ({
  quizMode,
  onChangeMode,
  onStartQuiz,
  onOpenGallery,
  onSelectFigurePreview,
  unlockedCount,
  hasHistory,
  latestRecord,
  onOpenLatestRecord,
  onOpenArchive,
  figures,
}) => {
  const featured = FEATURED_IDS.map((id) => figures.find((figure) => figure.id === id)).filter(
    (figure): figure is FigureIndexItem => Boolean(figure)
  );
  const latestFigure = latestRecord
    ? figures.find((f) => f.id === latestRecord.primaryFigureId)
    : null;

  return (
    <div className="home-page">
      <section className="home-intro" aria-labelledby="home-title">
        <div className="home-copy">
          <p className="section-label">六维历史人物测试</p>
          <h1 id="home-title">
            你的选择，
            <br />
            更像哪位历史人物？
          </h1>
          <p className="home-description">
            1 分钟完成日常情境题，在 {figures.length} 位中外历史人物中，照见你的东方与西方镜像。
          </p>

          <fieldset className="mode-picker">
            <legend className="sr-only">选择测试版本</legend>
            {(
              [
                ['quick', '快速版', '8 题 · 1 分钟'],
                ['deep', '完整版', '18 题 · 3 分钟'],
              ] as const
            ).map(([mode, label, meta]) => (
              <label key={mode} className={`mode-option ${quizMode === mode ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="quiz-mode"
                  value={mode}
                  checked={quizMode === mode}
                  onChange={() => onChangeMode(mode)}
                />
                <span>
                  <strong>{label}</strong>
                  <small>{meta}</small>
                </span>
                {quizMode === mode && <Check size={16} aria-hidden="true" />}
              </label>
            ))}
          </fieldset>

          <div className="home-cta-row">
            <button
              type="button"
              className="ui-button ui-button-primary home-start"
              onClick={() => onStartQuiz(quizMode)}
            >
              开始测试
              <ArrowRight size={18} aria-hidden="true" />
            </button>

            {hasHistory && latestFigure && onOpenLatestRecord ? (
              <button
                type="button"
                className="ui-button ui-button-secondary home-history-btn"
                onClick={onOpenLatestRecord}
              >
                <History size={16} aria-hidden="true" />
                上次：{latestFigure.name}
              </button>
            ) : hasHistory ? (
              <button type="button" className="ui-text-button" onClick={onOpenArchive}>
                查看记录
              </button>
            ) : null}
          </div>

          <p className="home-reassurance">免费免登录 · 选完即出结果与分享海报</p>
        </div>

        <div className="home-showcase" aria-label="馆藏人物示例">
          <div className="home-showcase-header">
            <span>东西方双镜示例</span>
            <span className="font-mono tabular-nums">
              {unlockedCount > 0 ? `已解锁 ${unlockedCount}/${figures.length}` : `${figures.length} 位真实史料`}
            </span>
          </div>
          <div className="home-people">
            {featured.slice(0, 2).map((figure) => (
              <button
                type="button"
                className="home-person"
                key={figure.id}
                onClick={() => onSelectFigurePreview(figure)}
                aria-label={`了解${figure.name}`}
              >
                <FigurePortrait figure={figure} compact eager />
                <div>
                  <strong>{figure.name}</strong>
                  <span>{figure.role.split(' · ')[0]}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Compact 3-Step Strip */}
      <ol className="home-steps-strip" aria-label="测试流程">
        <li>
          <span>01</span>
          <strong>单手情境答题</strong>
        </li>
        <li>
          <span>02</span>
          <strong>东西方六维照见</strong>
        </li>
        <li>
          <span>03</span>
          <strong>一键生成海报</strong>
        </li>
      </ol>

      <section className="home-library" aria-labelledby="library-title">
        <div className="section-heading">
          <div>
            <h2 id="library-title">先认识几位人物</h2>
          </div>
          <button type="button" className="ui-text-button" onClick={onOpenGallery}>
            全部 {figures.length} 位
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="home-figure-list">
          {featured.map((figure) => (
            <button
              type="button"
              key={figure.id}
              onClick={() => onSelectFigurePreview(figure)}
              className="home-figure-link"
            >
              <FigurePortrait figure={figure} compact />
              <span>
                <strong>{figure.name}</strong>
                <small>{figure.era}</small>
              </span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
