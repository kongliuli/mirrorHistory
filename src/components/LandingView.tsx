import React from 'react';
import { ArrowRight, Check, Clock3, History } from 'lucide-react';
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
          <p className="section-label">六维历史人物性格志</p>
          <h1 id="home-title">
            你的日常选择，
            <br />
            更像哪位历史人物？
          </h1>
          <p className="home-description">
            借一组真实的生活与处事抉择，在 {figures.length} 位中外历史人物中，照见与你遥相呼应的东方与西方镜像，细读彼此的相似与分歧。
          </p>

          <fieldset className="mode-picker">
            <legend className="sr-only">选择测试版本</legend>
            {(
              [
                ['quick', '快速版', '8 题', '约 1 分钟'],
                ['deep', '完整版', '18 题', '约 3 分钟'],
              ] as const
            ).map(([mode, label, count, time]) => (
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
                  <small>
                    {count} · {time}
                  </small>
                </span>
                {quizMode === mode && <Check size={17} aria-hidden="true" />}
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
                className="ui-button ui-button-secondary"
                onClick={onOpenLatestRecord}
              >
                <History size={16} aria-hidden="true" />
                上次结果：{latestFigure.name}
              </button>
            ) : hasHistory ? (
              <button type="button" className="ui-text-button" onClick={onOpenArchive}>
                查看我的测试记录
              </button>
            ) : null}
          </div>

          <p className="home-reassurance">
            免费 · 无需注册 · 本地计算，结果直接生成
          </p>
        </div>

        <div className="home-showcase" aria-label="馆藏人物示例">
          <div className="home-showcase-header">
            <span>馆藏人物示例 · 东西方双镜</span>
            <span className="font-mono tabular-nums">
              {unlockedCount > 0 ? `已解锁 ${unlockedCount} / ${figures.length}` : `收录 ${figures.length} 位`}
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
          <div className="home-showcase-caption">
            <span>不同的时代，也有熟悉的选择。</span>
            <span className="text-xs font-sans">全部采用真实史料图像</span>
          </div>
        </div>
      </section>

      <section className="home-journey" aria-label="测试流程">
        <div>
          <p className="section-label">体验路径</p>
          <h2 className="mt-2">三步读懂你的历史坐标</h2>
          <p>一份不贴标签、可以慢慢翻阅的个人对照志。</p>
        </div>
        <ol className="home-journey-steps">
          <li className="home-journey-step">
            <span className="home-journey-num">第一步</span>
            <strong>沉浸式情境作答</strong>
            <span>8 题轻测或 18 题深测，支持自动切题与数字键 1–4 快捷选择，随时可回改。</span>
          </li>
          <li className="home-journey-step">
            <span className="home-journey-num">第二步</span>
            <strong>东西方双镜与六维对照</strong>
            <span>同时匹配东方与西方人物，一屏看清六维双端轴、雷达图、契合点与分歧点。</span>
          </li>
          <li className="home-journey-step">
            <span className="home-journey-num">第三步</span>
            <strong>生平细读与海报留念</strong>
            <span>翻阅人物生平节点，导出简约白/墨绿双风格海报，并在 120 人图鉴中按相似度继续探索。</span>
          </li>
        </ol>
      </section>

      <section className="home-library" aria-labelledby="library-title">
        <div className="section-heading">
          <div>
            <h2 id="library-title">先认识几位人物</h2>
            <p>人物库收录 {figures.length} 位中外历史人物，支持自由双人并读。</p>
          </div>
          <button type="button" className="ui-text-button" onClick={onOpenGallery}>
            查看全部 {figures.length} 位人物
            <ArrowRight size={16} aria-hidden="true" />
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
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <p className="home-note">
        <Clock3 size={15} aria-hidden="true" />
        没有标准答案，按平时的自己作答即可。结果用于自我探索与历史阅读。
      </p>
    </div>
  );
};
