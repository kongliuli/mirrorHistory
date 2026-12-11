import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Download, RotateCcw, ArrowRight } from 'lucide-react';
import { getFigureByIdAsync } from '../data/figureStore';
import { compareUserWithFigure } from '../utils/matching';
import type { AssessmentMatchResult, DimensionComparison, HistoricalFigure } from '../types';
import { FigurePortrait } from './FigurePortrait';
import { DualRadarChart } from './DualRadarChart';

const PosterModal = lazy(() =>
  import('./PosterModal').then((module) => ({ default: module.PosterModal }))
);
interface ResultViewProps {
  matchResult: AssessmentMatchResult;
  onRetake: () => void;
  onOpenGallery: () => void;
}

function explainComparison(dimension: DimensionComparison, name: string) {
  if (dimension.delta === 0) return `这一项的分数相同，都是 ${dimension.userScore} 分。`;
  const direction = dimension.delta > 0 ? dimension.highLabel : dimension.lowLabel;
  return `与你相比，${name}在「${dimension.delta > 0 ? dimension.lowLabel : dimension.highLabel}」一端的倾向更多一些；你的回答则更偏向「${direction}」。`;
}

export const ResultView: React.FC<ResultViewProps> = ({ matchResult, onRetake, onOpenGallery }) => {
  const [selectedId, setSelectedId] = useState(matchResult.primaryMatch.figure.id);
  const [detail, setDetail] = useState<HistoricalFigure | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [showPoster, setShowPoster] = useState(false);
  const selected =
    matchResult.rankings.find((item) => item.figure.id === selectedId) ?? matchResult.primaryMatch;
  const figure = selected.figure;
  useEffect(() => {
    setSelectedId(matchResult.primaryMatch.figure.id);
  }, [matchResult]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setDetail(null);
    setShowPoster(false);
    void getFigureByIdAsync(figure.id).then((value) => {
      if (active) {
        setDetail(value ?? null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [figure.id, retry]);
  const report = useMemo(
    () => (detail?.id === figure.id ? compareUserWithFigure(matchResult.userVector, detail) : null),
    [matchResult.userVector, detail, figure.id]
  );

  return (
    <div className="result-page">
      <div className="section-heading result-toolbar">
        <p className="section-label">你的测试结果</p>
        <button type="button" className="ui-text-button" onClick={onRetake}>
          <RotateCcw size={16} aria-hidden="true" />
          重新测试
        </button>
      </div>
      <div className="result-switcher" aria-label="切换对照人物">
        {[matchResult.bestEast, matchResult.bestWest].map((item) => (
          <button
            type="button"
            key={item.figure.id}
            aria-pressed={figure.id === item.figure.id}
            onClick={() => setSelectedId(item.figure.id)}
          >
            <small>{item.figure.culture === 'east' ? '东方人物' : '西方人物'}</small>
            <strong>{item.figure.name}</strong>
            <span>相似度 {item.matchPercent}%</span>
          </button>
        ))}
      </div>
      <section className="result-profile" aria-labelledby="result-name">
        <FigurePortrait figure={figure} compact eager />
        <div>
          <p className="section-label">
            {figure.id === matchResult.primaryMatch.figure.id
              ? '与你最接近的人物'
              : '另一位对照人物'}
          </p>
          <h1 id="result-name">{figure.name}</h1>
          <p className="result-role">{figure.role}</p>
          <p className="result-era">
            {figure.lifespan} · {figure.era}
          </p>
          <div className="result-profile-bottom">
            <p className="result-score">
              <strong>
                {selected.matchPercent}
                <span>%</span>
              </strong>
              <span>相似度</span>
            </p>
            <button
              type="button"
              className="ui-button ui-button-primary"
              onClick={() => setShowPoster(true)}
              disabled={!report}
            >
              <Download size={17} aria-hidden="true" />
              保存结果海报
            </button>
          </div>
          <p className="result-score-note">相似度表示本次回答与人物设定的接近程度，不是准确率。</p>
        </div>
      </section>
      {loading && (
        <p className="page-status" role="status">
          正在加载人物资料…
        </p>
      )}
      {!loading && !report && (
        <div className="page-status" role="status">
          <p>人物资料暂时无法读取，请联网后重试。</p>
          <button
            type="button"
            className="ui-button ui-button-secondary"
            onClick={() => setRetry((value) => value + 1)}
          >
            重新加载
          </button>
        </div>
      )}
      {report && (
        <>
          <section className="report-section" aria-labelledby="dimensions-title">
            <div className="section-heading">
              <div>
                <h2 id="dimensions-title">六个维度，逐项看看</h2>
                <p>两端是不同倾向，没有高低好坏之分。</p>
              </div>
              <div className="dimension-legend">
                <span>
                  <i className="user-dot" />你
                </span>
                <span>
                  <i className="figure-tick" />
                  {figure.name}
                </span>
              </div>
            </div>
            <div className="dimension-list">
              {report.dimensionComparisons.map((dimension) => (
                <div className="dimension-row" key={dimension.key}>
                  <div className="dimension-heading">
                    <h3>{dimension.label}</h3>
                    <span>
                      你 {dimension.userScore} · {figure.name} {dimension.figureScore}
                    </span>
                  </div>
                  <div
                    className="dimension-bar"
                    role="img"
                    aria-label={`${dimension.label}：你 ${dimension.userScore}，${figure.name} ${dimension.figureScore}，左侧${dimension.lowLabel}，右侧${dimension.highLabel}`}
                  >
                    <span className="dimension-midpoint" />
                    <span className="dimension-user" style={{ left: `${dimension.userScore}%` }} />
                    <span
                      className="dimension-figure"
                      style={{ left: `${dimension.figureScore}%` }}
                    />
                  </div>
                  <div className="dimension-endpoints">
                    <span>{dimension.lowLabel}</span>
                    <span>{dimension.highLabel}</span>
                  </div>
                </div>
              ))}
            </div>
            <details className="report-details">
              <summary>查看六维雷达图</summary>
              <div className="report-radar">
                <DualRadarChart
                  userVector={matchResult.userVector}
                  figureVector={figure.vector}
                  figureName={figure.name}
                />
              </div>
            </details>
          </section>
          <section className="report-comparison" aria-label="相近与不同">
            {[
              { title: '相近的地方', rows: report.similarities },
              { title: '不同的地方', rows: report.differences },
            ].map(({ title, rows }) => (
              <div key={title}>
                <h2>{title}</h2>
                {rows.map((dimension) => (
                  <article key={dimension.key}>
                    <h3>
                      {dimension.label}
                      <span>相差 {dimension.absDelta} 分</span>
                    </h3>
                    <p>{explainComparison(dimension, figure.name)}</p>
                  </article>
                ))}
              </div>
            ))}
          </section>
          <section className="report-section" aria-labelledby="biography-title">
            <div className="section-heading">
              <div>
                <h2 id="biography-title">认识{figure.name}</h2>
                <p>按时间看看人物经历，展开可读详细介绍。</p>
              </div>
            </div>
            <div className="biography-accordion">
              {report.figure.biographyMilestones.map((item, index) => (
                <details key={`${item.period}-${index}`}>
                  <summary>{item.period}</summary>
                  <p>{item.detail}</p>
                </details>
              ))}
            </div>
          </section>
        </>
      )}
      <div className="result-bottom">
        <p>结果已保存在当前浏览器，可在「我的记录」中再次查看。</p>
        <button type="button" className="ui-text-button" onClick={onOpenGallery}>
          继续浏览人物库
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      {showPoster && report && (
        <Suspense fallback={<p role="status">正在生成海报…</p>}>
          <PosterModal
            report={report}
            userVector={matchResult.userVector}
            onClose={() => setShowPoster(false)}
          />
        </Suspense>
      )}
    </div>
  );
};
