import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Download, RotateCcw } from 'lucide-react';
import { getFigureByIdAsync } from '../data/figureStore';
import { compareUserWithFigure } from '../utils/matching';
import type { AssessmentMatchResult, DimensionComparison, HistoricalFigure } from '../types';
import { FigurePortrait } from './FigurePortrait';
import { PortraitCredit } from './PortraitCredit';
import { DualRadarChart } from './DualRadarChart';

const PosterModal = lazy(() =>
  import('./PosterModal').then((module) => ({ default: module.PosterModal }))
);
const ACTS = [
  { id: 'entrance', title: '人物登场', ordinal: '第一幕' },
  { id: 'dimensions', title: '六维对照', ordinal: '第二幕' },
  { id: 'biography', title: '生平片段', ordinal: '第三幕' },
  { id: 'comparison', title: '相近与不同', ordinal: '第四幕' },
  { id: 'finale', title: '谢幕留念', ordinal: '第五幕' },
] as const;

interface ResultViewProps {
  matchResult: AssessmentMatchResult;
  onRetake: () => void;
  onOpenGallery: () => void;
}

function comparisonText(dimension: DimensionComparison, name: string): string {
  if (dimension.delta === 0) return `这一项的分数相同，都是 ${dimension.userScore} 分。`;
  const yourDirection = dimension.delta > 0 ? dimension.highLabel : dimension.lowLabel;
  return `相比${name}，你的回答更偏向「${yourDirection}」这一端。`;
}

export const ResultView: React.FC<ResultViewProps> = ({ matchResult, onRetake, onOpenGallery }) => {
  const [selectedId, setSelectedId] = useState(matchResult.primaryMatch.figure.id);
  const [activeAct, setActiveAct] = useState(0);
  const [readAll, setReadAll] = useState(false);
  const [detail, setDetail] = useState<HistoricalFigure | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [showPoster, setShowPoster] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const focusPanelAfterChange = useRef(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const selected =
    matchResult.rankings.find((item) => item.figure.id === selectedId) ?? matchResult.primaryMatch;
  const figure = selected.figure;
  const report = useMemo(
    () => (detail?.id === figure.id ? compareUserWithFigure(matchResult.userVector, detail) : null),
    [matchResult.userVector, detail, figure.id]
  );

  useEffect(() => {
    setSelectedId(matchResult.primaryMatch.figure.id);
    setActiveAct(0);
    setShowPoster(false);
    titleRef.current?.focus({ preventScroll: true });
  }, [matchResult]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setDetail(null);
    void getFigureByIdAsync(figure.id)
      .then((value) => {
        if (active) {
          setDetail(value ?? null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [figure.id, retry]);

  useEffect(() => {
    const tab = tabRefs.current[activeAct];
    const nav = navRef.current;
    if (tab && nav) {
      if (tab.offsetLeft < nav.scrollLeft) nav.scrollLeft = tab.offsetLeft;
      else if (tab.offsetLeft + tab.offsetWidth > nav.scrollLeft + nav.clientWidth)
        nav.scrollLeft = tab.offsetLeft + tab.offsetWidth - nav.clientWidth;
    }
    if (focusPanelAfterChange.current) {
      focusPanelAfterChange.current = false;
      const panel = panelRefs.current[activeAct];
      panel?.focus({ preventScroll: true });
      panel?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [activeAct]);

  const selectAct = (index: number, focusPanel = false) => {
    if (index === activeAct) {
      if (readAll)
        panelRefs.current[index]?.scrollIntoView({ block: 'start', behavior: 'instant' });
      return;
    }
    focusPanelAfterChange.current = focusPanel || readAll;
    setActiveAct(index);
  };

  const selectFigure = (id: string) => {
    setSelectedId(id);
    setActiveAct(0);
    setShowPoster(false);
  };

  const handleTabKey = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (readAll) return;
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % ACTS.length
        : event.key === 'ArrowLeft'
          ? (index + ACTS.length - 1) % ACTS.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? ACTS.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    tabRefs.current[next]?.focus();
  };

  const panelBody = (index: number) => {
    if (index === 0)
      return (
        <div className="entrance-profile" key={figure.id}>
          <div className="entrance-portrait">
            <FigurePortrait figure={figure} eager />
            <PortraitCredit figureId={figure.id} />
          </div>
          <div className="entrance-description">
            <p className="section-label">
              {figure.id === matchResult.primaryMatch.figure.id
                ? '与你最接近的历史镜像'
                : '另一位跨时空对照人物'}
            </p>
            <h3 className="entrance-name">{figure.name}</h3>
            <p className="result-role">{figure.role}</p>
            <p className="result-era tabular-nums">
              {figure.lifespan} · {figure.era}
            </p>

            {detail?.quote && (
              <blockquote className="entrance-quote">
                <p>“{detail.quote}”</p>
                {detail.quoteSource && <footer>—— {detail.quoteSource}</footer>}
              </blockquote>
            )}

            <p className="entrance-intro">
              {detail?.summary ??
                '这份对照从六种日常倾向出发。接下来，看看你们相似和不同的地方。'}
            </p>

            <div className="result-profile-bottom">
              <p className="result-score">
                <strong className="tabular-nums">
                  {selected.matchPercent}
                  <span>%</span>
                </strong>
                <span>本次相似度</span>
              </p>
              {report && (
                <button
                  type="button"
                  className="ui-button ui-button-secondary"
                  onClick={() => setShowPoster(true)}
                >
                  <Download size={16} aria-hidden="true" />
                  生成结果海报
                </button>
              )}
            </div>
            <p className="result-score-note">表示本次回答与人物设定的接近程度，不是准确率。</p>
          </div>
        </div>
      );
    if (!report)
      return (
        <p className="chapter-data-note">
          {loading ? '正在读取人物资料…' : '人物资料暂未加载，请使用上方的重试按钮。'}
        </p>
      );
    if (index === 1)
      return (
        <>
          <div className="section-heading">
            <p>两端是不同倾向，没有高低好坏之分。</p>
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
          <div className="dimensions-layout">
            <div className="dimension-list">
              {report.dimensionComparisons.map((dimension) => (
                <div className="dimension-row" key={dimension.key}>
                  <div className="dimension-heading">
                    <h3>{dimension.label}</h3>
                    <span className="tabular-nums">
                      你 {dimension.userScore} · {figure.name} {dimension.figureScore}
                    </span>
                  </div>
                  <div
                    className="dimension-bar"
                    role="img"
                    aria-label={`${dimension.label}：你 ${dimension.userScore}，${figure.name} ${dimension.figureScore}；左侧${dimension.lowLabel}，右侧${dimension.highLabel}`}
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
            <div className="radar-panel">
              <DualRadarChart
                userVector={matchResult.userVector}
                figureVector={figure.vector}
                figureName={figure.name}
              />
            </div>
          </div>
        </>
      );
    if (index === 2)
      return (
        <>
          <p className="chapter-intro">三个关键生平节点，在时代背景中理解人物的抉择。</p>
          <div className="biography-timeline" key={figure.id}>
            {report.figure.biographyMilestones.map((item, position) => (
              <article className="biography-card" key={`${item.period}-${position}`}>
                <span className="biography-index" aria-hidden="true">
                  0{position + 1}
                </span>
                <div>
                  <h3 className="biography-period">{item.period}</h3>
                  <p className="biography-detail">{item.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      );
    if (index === 3)
      return (
        <>
          <p className="chapter-intro">按本次分差排序，分别看看最接近与最具反差的维度。</p>
          <div className="report-comparison">
            {[
              { title: '相近的地方', rows: report.similarities },
              { title: '不同的地方', rows: report.differences },
            ].map(({ title, rows }) => (
              <div className="comparison-column" key={title}>
                <h3>{title}</h3>
                {rows.map((dimension) => (
                  <article key={dimension.key}>
                    <h4>
                      {dimension.label}
                      <span className="tabular-nums">相差 {dimension.absDelta} 分</span>
                    </h4>
                    <p>{comparisonText(dimension, figure.name)}</p>
                    <p className="comparison-values tabular-nums">
                      你 {dimension.userScore} · {figure.name} {dimension.figureScore}
                    </p>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </>
      );
    return (
      <div className="curtain-call">
        <div className="curtain-call-summary">
          <FigurePortrait figure={figure} compact />
          <div>
            <p className="section-label">
              这次与你最接近的{figure.culture === 'east' ? '东方' : '西方'}人物
            </p>
            <h3>{figure.name}</h3>
            <p className="tabular-nums">相似度 {selected.matchPercent}% · 六维人物对照</p>
          </div>
        </div>
        <p className="chapter-intro">
          你可以将这次对照保存为简约白或墨绿海报，或前往人物库按相似度查看全部 120 位历史人物。
        </p>
        <div className="curtain-call-actions">
          <button
            type="button"
            className="ui-button ui-button-primary"
            onClick={() => setShowPoster(true)}
          >
            <Download size={17} aria-hidden="true" />
            保存结果海报
          </button>
          <button type="button" className="ui-button ui-button-secondary" onClick={onOpenGallery}>
            <BookOpen size={17} aria-hidden="true" />
            按相似度探索人物库
          </button>
        </div>
        <p className="curtain-call-note">结果已自动保存在当前浏览器的“我的记录”中。</p>
      </div>
    );
  };

  return (
    <div className={`result-page simple-theater ${readAll ? 'is-reading-all' : ''}`}>
      <div className="section-heading result-toolbar">
        <div>
          <h1 className="section-label result-title" ref={titleRef} tabIndex={-1}>
            你的测试结果
          </h1>
          <p className="chapter-format-label">五幕人物对照志</p>
        </div>
        <div className="result-header-actions">
          {report && (
            <button
              type="button"
              className="ui-text-button"
              onClick={() => setShowPoster(true)}
            >
              <Download size={15} aria-hidden="true" />
              保存海报
            </button>
          )}
          <button
            type="button"
            className="ui-text-button"
            onClick={() => setReadAll((value) => !value)}
          >
            {readAll ? '返回分幕阅读' : '完整阅读'}
          </button>
          <button type="button" className="ui-text-button" onClick={onRetake}>
            <RotateCcw size={15} aria-hidden="true" />
            重新测试
          </button>
        </div>
      </div>

      <div className="result-switcher" aria-label="切换对照人物">
        {[matchResult.bestEast, matchResult.bestWest].map((item) => (
          <button
            type="button"
            key={item.figure.id}
            aria-pressed={figure.id === item.figure.id}
            onClick={() => selectFigure(item.figure.id)}
          >
            <FigurePortrait
              figure={item.figure}
              compact
              className="result-switcher-thumb"
              aspectClass="aspect-square"
            />
            <div className="result-switcher-body">
              <small>{item.figure.culture === 'east' ? '东方镜像' : '西方镜像'}</small>
              <strong>{item.figure.name}</strong>
            </div>
            <span className="result-switcher-score tabular-nums">{item.matchPercent}%</span>
          </button>
        ))}
      </div>

      <div
        className="chapter-navigation"
        ref={navRef}
        role={readAll ? 'navigation' : 'tablist'}
        aria-label="结果分幕"
      >
        {ACTS.map((act, index) => (
          <button
            type="button"
            key={act.id}
            id={`result-tab-${act.id}`}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            role={readAll ? undefined : 'tab'}
            aria-selected={readAll ? undefined : activeAct === index}
            aria-current={readAll && activeAct === index ? 'location' : undefined}
            tabIndex={readAll || activeAct === index ? 0 : -1}
            onClick={() => selectAct(index)}
            onKeyDown={(event) => handleTabKey(event, index)}
          >
            <span className="chapter-number" aria-hidden="true">
              0{index + 1}
            </span>
            <span>{act.title}</span>
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {readAll ? '完整阅读 · 共五幕' : `${ACTS[activeAct].ordinal} / 共五幕`}
      </p>

      {!loading && !report && (
        <div className="chapter-error" role="status">
          <p>人物资料暂时无法读取，请联网后重试。</p>
          <button
            type="button"
            className="ui-button ui-button-secondary"
            onClick={() => setRetry((value) => value + 1)}
          >
            重新加载资料
          </button>
        </div>
      )}

      {ACTS.map((act, index) => (
        <section
          key={act.id}
          ref={(element) => {
            panelRefs.current[index] = element;
          }}
          className="chapter-panel"
          role={readAll ? 'region' : 'tabpanel'}
          aria-labelledby={`result-heading-${act.id}`}
          tabIndex={readAll ? -1 : activeAct === index ? 0 : -1}
          hidden={!readAll && activeAct !== index}
        >
          <div className="chapter-panel-inner chapter-card">
            <div className="chapter-heading">
              <span aria-hidden="true">0{index + 1}</span>
              <div>
                <p>{act.ordinal}</p>
                <h2 id={`result-heading-${act.id}`}>{act.title}</h2>
              </div>
            </div>
            {panelBody(index)}
            {!readAll && (
              <div className="chapter-actions">
                {index > 0 ? (
                  <button
                    type="button"
                    className="ui-button ui-button-quiet"
                    onClick={() => selectAct(index - 1, true)}
                  >
                    <ArrowLeft size={16} aria-hidden="true" />
                    上一幕
                  </button>
                ) : (
                  <span aria-hidden="true" />
                )}
                {index < ACTS.length - 1 ? (
                  <button
                    type="button"
                    className="ui-button ui-button-primary"
                    onClick={() => selectAct(index + 1, true)}
                  >
                    下一幕：{ACTS[index + 1].title}
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="ui-text-button"
                    onClick={() => selectAct(0, true)}
                  >
                    回看人物登场
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      ))}

      <p className="result-bottom-note">
        结果用于自我探索与历史阅读。人物图像的性质、出处和许可均可查看。
      </p>

      {showPoster && report && (
        <Suspense fallback={<p role="status">正在准备海报…</p>}>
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
