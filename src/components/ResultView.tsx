import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, Download, RotateCcw, Share2 } from 'lucide-react';
import { getFigureByIdAsync } from '../data/figureStore';
import { compareUserWithFigure } from '../utils/matching';
import type { AssessmentMatchResult, DimensionComparison, HistoricalFigure } from '../types';
import { FigurePortrait } from './FigurePortrait';
import { PortraitCredit } from './PortraitCredit';
import { DualRadarChart } from './DualRadarChart';

const PosterModal = lazy(() =>
  import('./PosterModal').then((module) => ({ default: module.PosterModal }))
);

interface ResultViewProps {
  matchResult: AssessmentMatchResult;
  onRetake: () => void;
  onOpenGallery: () => void;
}

function describeTendency(score: number, lowLabel: string, highLabel: string): string {
  if (score <= 44) return `偏${lowLabel} ${100 - score}%`;
  if (score >= 56) return `偏${highLabel} ${score}%`;
  return '居中均衡';
}

function conciseComparison(dimension: DimensionComparison, name: string): string {
  const userDesc = describeTendency(dimension.userScore, dimension.lowLabel, dimension.highLabel);
  if (dimension.delta === 0) return `你们同为「${userDesc}」`;
  const yourDirection = dimension.delta > 0 ? dimension.highLabel : dimension.lowLabel;
  return `你为「${userDesc}」，比${name}更偏向「${yourDirection}」`;
}

export const ResultView: React.FC<ResultViewProps> = ({ matchResult, onRetake, onOpenGallery }) => {
  const [selectedId, setSelectedId] = useState(matchResult.primaryMatch.figure.id);
  const [detail, setDetail] = useState<HistoricalFigure | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [showPoster, setShowPoster] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const selected =
    matchResult.rankings.find((item) => item.figure.id === selectedId) ?? matchResult.primaryMatch;
  const figure = selected.figure;

  const report = useMemo(
    () => (detail?.id === figure.id ? compareUserWithFigure(matchResult.userVector, detail) : null),
    [matchResult.userVector, detail, figure.id]
  );

  useEffect(() => {
    setSelectedId(matchResult.primaryMatch.figure.id);
    setShowPoster(false);
    setCopiedShare(false);
    titleRef.current?.focus({ preventScroll: true });
  }, [matchResult]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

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

  const handleCopyInvite = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?from=${encodeURIComponent(figure.id)}&match=${selected.matchPercent}`;
    const shareText = `我在「史镜」测出最接近的历史人物是【${figure.name}】（相似度 ${selected.matchPercent}%），来测测你会照见谁：${shareUrl}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedShare(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedShare(false);
        copyTimerRef.current = null;
      }, 2400);
    } catch {
      // Ignore clipboard permission denial
    }
  };

  const topSimilar = report?.similarities[0] ?? null;
  const topDiff = report?.differences[0] ?? null;

  return (
    <div className="result-flow">
      {/* Sticky/Top Dual-Mirror Switcher */}
      <div className="result-flow-top">
        <div className="result-flow-bar">
          <h1 className="section-label result-title" ref={titleRef} tabIndex={-1}>
            你的历史镜像
          </h1>
          <button type="button" className="ui-text-button text-xs sm:text-sm" onClick={onRetake}>
            <RotateCcw size={14} aria-hidden="true" />
            重测
          </button>
        </div>

        <div className="result-switcher" role="group" aria-label="切换东西方对照人物">
          {[matchResult.bestEast, matchResult.bestWest].map((item) => (
            <button
              type="button"
              key={item.figure.id}
              aria-pressed={figure.id === item.figure.id}
              onClick={() => {
                setSelectedId(item.figure.id);
                setShowPoster(false);
                setCopiedShare(false);
              }}
            >
              <FigurePortrait
                figure={item.figure}
                compact
                className="result-switcher-thumb"
                aspectClass="aspect-square"
              />
              <div className="result-switcher-body">
                <small>{item.figure.culture === 'east' ? '东方' : '西方'}</small>
                <strong>{item.figure.name}</strong>
              </div>
              <span className="result-switcher-score tabular-nums">{item.matchPercent}%</span>
            </button>
          ))}
        </div>
      </div>

      {/* Section 1: Hero Card (Screenshot-Ready First Screen) */}
      <section className="result-hero-card" aria-label="匹配人物主卡" key={figure.id}>
        <div className="result-hero-grid">
          <div className="result-hero-portrait">
            <FigurePortrait figure={figure} eager />
          </div>

          <div className="result-hero-info">
            <div className="result-hero-badge-row">
              <span className="result-match-pill tabular-nums">
                相似度 <strong>{selected.matchPercent}%</strong>
              </span>
              <span className="result-era-pill">
                {figure.era} · {figure.lifespan}
              </span>
            </div>

            <h2 className="result-hero-name">{figure.name}</h2>
            <p className="result-hero-role">{figure.role}</p>

            {detail?.quote && (
              <blockquote className="result-hero-quote">
                <p>“{detail.quote}”</p>
                {detail.quoteSource && <footer>—— {detail.quoteSource}</footer>}
              </blockquote>
            )}

            <div className="result-hero-actions">
              <button
                type="button"
                className="ui-button ui-button-primary flex-1 sm:flex-none"
                disabled={!report}
                onClick={() => setShowPoster(true)}
              >
                <Download size={16} aria-hidden="true" />
                保存结果海报
              </button>
              <button
                type="button"
                className="ui-button ui-button-secondary flex-1 sm:flex-none"
                onClick={handleCopyInvite}
              >
                {copiedShare ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    已复制邀友链接
                  </>
                ) : (
                  <>
                    <Share2 size={16} aria-hidden="true" />
                    邀友对照
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Biography Summary & Image Credit */}
        <details className="result-fold">
          <summary>
            <span>人物简介与图片来源</span>
            <ChevronDown size={16} className="result-fold-chevron" aria-hidden="true" />
          </summary>
          <div className="result-fold-body">
            {detail?.summary && (
              <p className="text-sm text-[#5F6E67] leading-relaxed">{detail.summary}</p>
            )}
            <p className="text-xs text-[#5F6E67] mt-2">
              相似度表示本次回答与人物六维设定的接近程度，用于自我探索与历史阅读，并非科学准确率。
            </p>
            <PortraitCredit figureId={figure.id} />
          </div>
        </details>
      </section>

      {/* Error Recovery */}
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

      {/* Section 2: Key Takeaways + Full 6D Comparison & Radar */}
      {report ? (
        <>
          {topSimilar && topDiff && (
            <section className="result-highlights" aria-label="核心异同结论">
              <article className="result-highlight-card is-similar">
                <div className="result-highlight-head">
                  <span>最像的地方</span>
                  <strong className="tabular-nums">仅差 {topSimilar.absDelta} 分</strong>
                </div>
                <h3>{topSimilar.label}</h3>
                <p>{conciseComparison(topSimilar, figure.name)}</p>
              </article>

              <article className="result-highlight-card is-diff">
                <div className="result-highlight-head">
                  <span>最大的反差</span>
                  <strong className="tabular-nums">相差 {topDiff.absDelta} 分</strong>
                </div>
                <h3>{topDiff.label}</h3>
                <p>{conciseComparison(topDiff, figure.name)}</p>
              </article>
            </section>
          )}

          <section className="result-block" aria-labelledby="dimensions-heading">
            <div className="result-block-head">
              <div>
                <h2 id="dimensions-heading">六维性格对照</h2>
                <p>两端代表不同倾向（无高低好坏之分），括号内为偏向程度</p>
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

            <div className="dimensions-layout">
              <div className="radar-panel">
                <DualRadarChart
                  userVector={matchResult.userVector}
                  figureVector={figure.vector}
                  figureName={figure.name}
                />
              </div>

              <div className="dimension-list">
                {report.dimensionComparisons.map((dimension) => {
                  const userTendency = describeTendency(
                    dimension.userScore,
                    dimension.lowLabel,
                    dimension.highLabel
                  );
                  const figureTendency = describeTendency(
                    dimension.figureScore,
                    dimension.lowLabel,
                    dimension.highLabel
                  );
                  return (
                    <div className="dimension-row" key={dimension.key}>
                      <div className="dimension-heading">
                        <h3>{dimension.label}</h3>
                        <span className="dimension-tendency-pair tabular-nums">
                          你：{userTendency} · {figure.name}：{figureTendency}
                        </span>
                      </div>
                      <div
                        className="dimension-bar"
                        role="img"
                        aria-label={`${dimension.label}：你${userTendency}，${figure.name}${figureTendency}；左侧${dimension.lowLabel}，右侧${dimension.highLabel}`}
                      >
                        <span className="dimension-midpoint" />
                        <span
                          className="dimension-user"
                          style={{ left: `${dimension.userScore}%` }}
                        />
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
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section 3: Biography Milestones (Open by default for immediate storytelling) */}
          <section className="result-block" aria-labelledby="bio-heading">
            <details className="result-fold-section" open>
              <summary className="result-fold-section-summary">
                <div>
                  <h2 id="bio-heading">生平三个节点</h2>
                  <p>在时代背景中看{figure.name}的关键抉择</p>
                </div>
                <ChevronDown size={18} className="result-fold-chevron" aria-hidden="true" />
              </summary>
              <div className="bio-swipe-track">
                {report.figure.biographyMilestones.map((item, position) => (
                  <article className="bio-swipe-card" key={`${item.period}-${position}`}>
                    <span className="bio-swipe-num">0{position + 1}</span>
                    <h3>{item.period}</h3>
                    <p>{item.detail}</p>
                  </article>
                ))}
              </div>
            </details>
          </section>

          {/* Section 4: Compact Footer Action */}
          <section className="result-end-card" aria-label="继续探索">
            <div className="result-end-actions">
              <button
                type="button"
                className="ui-button ui-button-primary flex-1"
                onClick={() => setShowPoster(true)}
              >
                <Download size={16} aria-hidden="true" />
                保存分享海报
              </button>
              <button
                type="button"
                className="ui-button ui-button-secondary flex-1"
                onClick={handleCopyInvite}
              >
                {copiedShare ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    已复制邀友链接
                  </>
                ) : (
                  <>
                    <Share2 size={16} aria-hidden="true" />
                    复制邀友链接
                  </>
                )}
              </button>
              <button
                type="button"
                className="ui-button ui-button-secondary flex-1"
                onClick={onOpenGallery}
              >
                <BookOpen size={16} aria-hidden="true" />
                逛 120 人排行
              </button>
            </div>
            <p className="result-bottom-note">结果已自动保存在本机“我的记录”中，离线也可查看。</p>
          </section>
        </>
      ) : loading ? (
        <p className="chapter-data-note text-center">正在加载详细对照…</p>
      ) : null}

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
