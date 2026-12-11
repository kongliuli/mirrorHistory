import React from 'react';
import { ArrowRight, Clock3, Check } from 'lucide-react';
import type { FigureIndexItem } from '../types';
import { FigurePortrait } from './FigurePortrait';

interface LandingViewProps {
  quizMode: 'quick' | 'deep';
  onChangeMode: (mode: 'quick' | 'deep') => void;
  onStartQuiz: (mode: 'quick' | 'deep') => void;
  onOpenGallery: () => void;
  onSelectFigurePreview: (figure: FigureIndexItem) => void;
  unlockedCount: number;
  hasHistory: boolean;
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
  hasHistory,
  onOpenArchive,
  figures,
}) => {
  const featured = FEATURED_IDS.map((id) => figures.find((figure) => figure.id === id)).filter(
    (figure): figure is FigureIndexItem => Boolean(figure)
  );
  return (
    <div className="home-page">
      <section className="home-intro" aria-labelledby="home-title">
        <div className="home-copy">
          <p className="section-label">历史人物性格测试</p>
          <h1 id="home-title">
            你的选择，
            <br />
            更像哪位历史人物？
          </h1>
          <p className="home-description">
            从日常选择出发，看看你与历史人物有哪些相似，又有哪些不同。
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
          <button
            type="button"
            className="ui-button ui-button-primary home-start"
            onClick={() => onStartQuiz(quizMode)}
          >
            开始测试
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          <p className="home-reassurance">免费 · 无需注册 · 完成后直接查看结果</p>
          {hasHistory && (
            <button type="button" className="ui-text-button" onClick={onOpenArchive}>
              查看我的测试记录
            </button>
          )}
        </div>
        <div className="home-people" aria-label="人物示例">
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
          <p>不同的时代，也有熟悉的选择。</p>
        </div>
      </section>
      <section className="home-explanation" aria-label="测试内容">
        <div>
          <h2>你会得到什么</h2>
          <p>一份可以慢慢读的个人对照报告。</p>
        </div>
        <ul>
          <li>
            <strong>两位历史人物</strong>
            <span>分别看看与你接近的东方与西方人物。</span>
          </li>
          <li>
            <strong>六个性格维度</strong>
            <span>从思考、处事到冒险倾向，比较相近与不同。</span>
          </li>
          <li>
            <strong>一张结果海报</strong>
            <span>把这次测试保存下来，也可以分享给朋友。</span>
          </li>
        </ul>
      </section>
      <section className="home-library" aria-labelledby="library-title">
        <div className="section-heading">
          <div>
            <h2 id="library-title">先认识几位人物</h2>
            <p>人物库收录 {figures.length} 位中外历史人物。</p>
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
        <Clock3 size={16} aria-hidden="true" />
        没有标准答案，按平时的自己作答即可。结果用于自我探索与历史阅读。
      </p>
    </div>
  );
};
