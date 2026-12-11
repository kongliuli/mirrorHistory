import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Archive, BookOpen, Compass, HelpCircle, Home, X } from 'lucide-react';
import { getQuestionsByMode } from './data/questions';
import { CATALOG_FIGURE_COUNT, getFigureIndex, loadFigureLibrary } from './data/figureStore';
import { computeUserVector, matchHistoricalFigures } from './utils/matching';
import {
  clearQuizDraft,
  deleteAssessmentRecord,
  loadQuizDraft,
  loadSavedArchives,
  loadUnlockedFigureIds,
  saveAssessmentResult,
  saveQuizDraft,
  type QuizDraft,
} from './utils/storage';
import type {
  AppView,
  AssessmentMatchResult,
  FigureIndexItem,
  SavedAssessmentRecord,
} from './types';
import { LandingView } from './components/LandingView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { QuizView } from './components/QuizView';

const ResultView = lazy(() =>
  import('./components/ResultView').then((m) => ({ default: m.ResultView }))
);
const GalleryView = lazy(() =>
  import('./components/GalleryView').then((m) => ({ default: m.GalleryView }))
);
const ArchiveView = lazy(() =>
  import('./components/ArchiveView').then((m) => ({ default: m.ArchiveView }))
);
const MethodologyView = lazy(() =>
  import('./components/MethodologyView').then((m) => ({ default: m.MethodologyView }))
);
const ImageSourcesView = lazy(() =>
  import('./components/ImageSourcesView').then((m) => ({ default: m.ImageSourcesView }))
);

interface InviteInfo {
  figureId: string;
  matchPercent?: number;
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [quizMode, setQuizMode] = useState<'quick' | 'deep'>('quick');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [matchResult, setMatchResult] = useState<AssessmentMatchResult | null>(null);
  const [previewFigure, setPreviewFigure] = useState<FigureIndexItem | null>(null);
  const [gallerySortByMatch, setGallerySortByMatch] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [figures, setFigures] = useState<FigureIndexItem[]>(getFigureIndex);
  const [quizDraft, setQuizDraft] = useState<QuizDraft | null>(() => loadQuizDraft());
  const [inviteInfo, setInviteInfo] = useState<InviteInfo | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const fromId = params.get('from')?.trim();
    if (!fromId) return null;
    const rawMatch = Number(params.get('match'));
    const matchPercent =
      Number.isFinite(rawMatch) && rawMatch >= 1 && rawMatch <= 100
        ? Math.round(rawMatch)
        : undefined;
    return { figureId: fromId, matchPercent };
  });

  const [archives, setArchives] = useState<SavedAssessmentRecord[]>(() => loadSavedArchives());
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => loadUnlockedFigureIds());
  const isSubmittingRef = useRef(false);
  const revealTimerRef = useRef<number | null>(null);

  const catalogTotal = Math.max(figures.length, CATALOG_FIGURE_COUNT);

  useEffect(() => {
    let active = true;
    void loadFigureLibrary().then((loadedFigures) => {
      if (active) setFigures(loadedFigures);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, []);

  const activeQuestions = useMemo(() => getQuestionsByMode(quizMode), [quizMode]);

  const startQuiz = useCallback((mode: 'quick' | 'deep') => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    isSubmittingRef.current = false;
    setIsRevealing(false);
    clearQuizDraft();
    setQuizDraft(null);
    setQuizMode(mode);
    setAnswers({});
    setCurrentQuestionIdx(0);
    setView('quiz');
    window.history.pushState({ mirrorQuiz: true, step: 0 }, '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const resumeQuiz = useCallback(() => {
    if (!quizDraft) return;
    const draftQuestions = getQuestionsByMode(quizDraft.mode);
    const safeIndex = Math.min(quizDraft.currentIndex, draftQuestions.length - 1);
    isSubmittingRef.current = false;
    setIsRevealing(false);
    setQuizMode(quizDraft.mode);
    setAnswers(quizDraft.answers);
    setCurrentQuestionIdx(safeIndex);
    setView('quiz');
    window.history.pushState({ mirrorQuiz: true, step: safeIndex }, '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [quizDraft]);

  // Intercept mobile back-swipe during quiz so it steps back to the previous question instead of leaving the site
  useEffect(() => {
    if (view !== 'quiz' || isRevealing) return;
    const onPopState = () => {
      if (currentQuestionIdx > 0) {
        setCurrentQuestionIdx((prev) => Math.max(0, prev - 1));
        window.history.pushState({ mirrorQuiz: true, step: currentQuestionIdx - 1 }, '');
      } else {
        setView('home');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [view, isRevealing, currentQuestionIdx]);

  // Support ?autostart=1 URL parameter to jump directly into the assessment flow
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      params.delete('autostart');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
      startQuiz('quick');
    }
  }, [startQuiz]);

  const handleSelectOption = useCallback(
    (questionId: string, optionId: string) => {
      setAnswers((current) => {
        const next = { ...current, [questionId]: optionId };
        const draft: QuizDraft = {
          mode: quizMode,
          currentIndex: currentQuestionIdx,
          answers: next,
          updatedAt: Date.now(),
        };
        saveQuizDraft(draft);
        setQuizDraft(draft);
        return next;
      });
    },
    [quizMode, currentQuestionIdx]
  );

  const handleNextQuestion = useCallback(
    (overrideOptionId?: string) => {
      const question = activeQuestions[currentQuestionIdx];
      const effectiveAnswer = overrideOptionId ?? answers[question.id];
      if (!question.options.some((option) => option.id === effectiveAnswer)) return;

      const nextAnswers = overrideOptionId
        ? { ...answers, [question.id]: overrideOptionId }
        : answers;

      if (currentQuestionIdx < activeQuestions.length - 1) {
        const nextIdx = currentQuestionIdx + 1;
        setCurrentQuestionIdx(nextIdx);
        const draft: QuizDraft = {
          mode: quizMode,
          currentIndex: nextIdx,
          answers: nextAnswers,
          updatedAt: Date.now(),
        };
        saveQuizDraft(draft);
        setQuizDraft(draft);
      } else {
        if (isSubmittingRef.current) return;
        isSubmittingRef.current = true;
        clearQuizDraft();
        setQuizDraft(null);
        const userVector = computeUserVector(nextAnswers, activeQuestions);
        const result = matchHistoricalFigures(userVector, figures);
        setMatchResult(result);
        const saved = saveAssessmentResult(result, quizMode);
        setArchives(saved.archives);
        setUnlockedIds(saved.unlockedIds);

        const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
          setView('result');
          window.scrollTo({ top: 0, behavior: 'auto' });
        } else {
          setIsRevealing(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          revealTimerRef.current = window.setTimeout(() => {
            setIsRevealing(false);
            setView('result');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            revealTimerRef.current = null;
          }, 900);
        }
      }
    },
    [answers, activeQuestions, currentQuestionIdx, figures, quizMode]
  );

  const handleLoadArchive = useCallback(
    (record: SavedAssessmentRecord) => {
      const recomputed = matchHistoricalFigures(record.userVector, figures);
      setMatchResult(recomputed);
      setView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [figures]
  );

  const handleDeleteArchive = useCallback((id: string) => {
    const next = deleteAssessmentRecord(id);
    setArchives(next);
  }, []);

  const latestUserVector = matchResult?.userVector ?? archives[0]?.userVector ?? null;

  const navigate = (nextView: AppView, options?: { sortByMatch?: boolean }) => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    setIsRevealing(false);
    if (nextView === 'gallery') {
      setGallerySortByMatch(Boolean(options?.sortByMatch));
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const invitedFigure = useMemo(
    () => (inviteInfo ? figures.find((f) => f.id === inviteInfo.figureId) ?? null : null),
    [inviteInfo, figures]
  );

  return (
    <div className={`app-shell ${view === 'quiz' ? 'is-testing' : ''}`}>
      <a href="#main-content" className="skip-link">
        跳至主内容
      </a>
      {/* 3-Zone Editorial Top Bar */}
      <header className="site-header">
        <div className="site-header-inner">
          {/* Zone 1: Brand Seal & Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="site-brand"
          >
            <span className="site-brand-seal" aria-hidden="true">
              镜
            </span>
            史镜
            <span className="site-brand-sub">跨时空人格志</span>
          </button>

          {/* Zone 2: Primary Navigation (Desktop) */}
          <nav
            className={`site-navigation ${view === 'quiz' ? 'is-hidden' : ''}`}
            aria-label="主导航"
          >
            {(
              [
                { id: 'home', label: '首页' },
                { id: 'gallery', label: '人物库' },
                { id: 'archive', label: '我的记录' },
                { id: 'methodology', label: '测试说明' },
              ] as const
            ).map((item) => {
              const isActive = view === item.id || (item.id === 'home' && view === 'result');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[#144038] border-[#1E5B50]'
                      : 'border-transparent hover:text-[#1F2D28]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Contextual Action (Mobile shows Methodology instead of duplicate CTA) */}
          <div className="shrink-0">
            {view === 'quiz' ? (
              <div className="testing-header-meta">
                <span className="hidden sm:inline">
                  {quizMode === 'quick' ? '快速版 · 12 题' : '完整版 · 18 题'}
                </span>
                <button
                  type="button"
                  className="ui-button ui-button-quiet text-xs sm:text-sm min-h-[38px]"
                  onClick={() => navigate('home')}
                >
                  <X size={16} aria-hidden="true" />
                  暂存退出
                </button>
              </div>
            ) : (
              <>
                {view !== 'result' && (
                  <button
                    type="button"
                    onClick={() => startQuiz(quizMode)}
                    className="ui-button ui-button-primary header-start hidden md:inline-flex"
                  >
                    开始测试
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('methodology')}
                  className={`md:hidden inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    view === 'methodology'
                      ? 'bg-[#EAF2EE] text-[#144038]'
                      : 'text-[#5F6E67] hover:text-[#1F2D28]'
                  }`}
                >
                  <HelpCircle size={15} aria-hidden="true" />
                  <span>测试说明</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main id="main-content" className="site-main" tabIndex={-1}>
        {view === 'home' && (
          <LandingView
            quizMode={quizMode}
            onChangeMode={setQuizMode}
            onStartQuiz={startQuiz}
            quizDraft={quizDraft}
            onResumeQuiz={resumeQuiz}
            invitedFigure={invitedFigure}
            invitedMatchPercent={inviteInfo?.matchPercent}
            onDismissInvite={() => setInviteInfo(null)}
            onOpenGallery={() => navigate('gallery')}
            onSelectFigurePreview={(figure) => {
              setPreviewFigure(figure);
              navigate('gallery');
            }}
            unlockedCount={unlockedIds.length}
            totalFigureCount={catalogTotal}
            hasHistory={archives.length > 0}
            latestRecord={archives[0] ?? null}
            onOpenLatestRecord={() => {
              if (archives[0]) handleLoadArchive(archives[0]);
            }}
            onOpenArchive={() => navigate('archive')}
            figures={figures}
          />
        )}

        {view === 'quiz' && isRevealing && (
          <section className="reveal-stage" role="status" aria-live="polite">
            <div className="reveal-ring" aria-hidden="true" />
            <p className="section-label justify-center">正在照见历史镜像</p>
            <h1>正在比对 {catalogTotal} 位中外历史人物</h1>
            <p>正在计算你在六个性格维度上的坐标，为你匹配东西方两位最接近的历史人物…</p>
          </section>
        )}

        {view === 'quiz' && !isRevealing && (
          <QuizView
            mode={quizMode}
            questions={activeQuestions}
            currentIndex={currentQuestionIdx}
            answers={answers}
            onSelectOption={handleSelectOption}
            onNext={handleNextQuestion}
            onPrev={() => setCurrentQuestionIdx((i) => Math.max(0, i - 1))}
            onCancel={() => navigate('home')}
          />
        )}

        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-[#5F6E67]">正在展开馆藏页面…</div>
          }
        >
          {view === 'result' && matchResult && (
            <ResultView
              matchResult={matchResult}
              onRetake={() => startQuiz(quizMode)}
              onOpenGallery={() => navigate('gallery', { sortByMatch: true })}
            />
          )}

          {view === 'gallery' && (
            <GalleryView
              unlockedIds={unlockedIds}
              latestUserVector={latestUserVector}
              initialFigure={previewFigure}
              initialSortByMatch={gallerySortByMatch}
              onClearInitialFigure={() => setPreviewFigure(null)}
              onStartQuiz={() => startQuiz(quizMode)}
              figures={figures}
            />
          )}

          {view === 'archive' && (
            <ArchiveView
              records={archives}
              onLoadRecord={handleLoadArchive}
              onDeleteRecord={handleDeleteArchive}
              onStartQuiz={() => startQuiz(quizMode)}
              figures={figures}
            />
          )}

          {view === 'methodology' && (
            <MethodologyView onStartQuiz={() => startQuiz(quizMode)} />
          )}
          {view === 'sources' && <ImageSourcesView />}
        </Suspense>
      </main>

      {/* Quiet Editorial Footer */}
      {view !== 'quiz' && (
        <footer className="site-footer">
          <div>
            <span>史镜</span>
            <p>从自己的选择，读懂一点历史。</p>
          </div>
          <div>
            <button type="button" className="ui-text-button" onClick={() => navigate('sources')}>
              图片来源
            </button>
            <PWAInstallButton />
          </div>
        </footer>
      )}

      {/* Mobile Compact Bottom Tab Bar */}
      {view !== 'quiz' && (
        <nav
          className="mobile-navigation md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF8F3]/95 backdrop-blur-md border-t border-[#E3DED2] pb-safe"
          aria-label="移动端底部导航"
        >
          <div className="grid grid-cols-4 h-14 items-center">
            {(
              [
                { id: 'home', label: '首页', icon: Home },
                { id: 'quiz', label: '测试', icon: Compass },
                { id: 'gallery', label: '人物', icon: BookOpen },
                { id: 'archive', label: '记录', icon: Archive },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = view === tab.id || (tab.id === 'quiz' && view === 'result');
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (tab.id === 'quiz') {
                      if (view === 'result') {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      } else if (matchResult) {
                        navigate('result');
                      } else {
                        startQuiz(quizMode);
                      }
                    } else {
                      navigate(tab.id);
                    }
                  }}
                  className={`flex flex-col items-center justify-center min-h-[48px] gap-0.5 transition-colors cursor-pointer ${
                    isActive ? 'text-[#1E5B50] font-semibold' : 'text-[#5F6E67]'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span className="text-[11px]">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      <OfflineIndicator />
    </div>
  );
}
