import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Archive, BookOpen, Compass, Home } from 'lucide-react';
import { getQuestionsByMode } from './data/questions';
import { getFigureIndex, loadFigureLibrary } from './data/figureStore';
import { computeUserVector, matchHistoricalFigures } from './utils/matching';
import {
  deleteAssessmentRecord,
  loadSavedArchives,
  loadUnlockedFigureIds,
  saveAssessmentResult,
} from './utils/storage';
import type {
  AppView,
  AssessmentMatchResult,
  FigureIndexItem,
  HistoricalFigure,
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
const ImageSourcesView = lazy(() => import('./components/ImageSourcesView').then((m) => ({ default: m.ImageSourcesView })));

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [quizMode, setQuizMode] = useState<'quick' | 'deep'>('quick');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [matchResult, setMatchResult] = useState<AssessmentMatchResult | null>(null);
  const [previewFigure, setPreviewFigure] = useState<FigureIndexItem | null>(null);
  const [figures, setFigures] = useState<FigureIndexItem[]>(getFigureIndex);

  const [archives, setArchives] = useState<SavedAssessmentRecord[]>(() => loadSavedArchives());
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => loadUnlockedFigureIds());
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    let active = true;
    void loadFigureLibrary().then((loadedFigures) => {
      if (active) setFigures(loadedFigures);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeQuestions = useMemo(() => getQuestionsByMode(quizMode), [quizMode]);

  const startQuiz = useCallback((mode: 'quick' | 'deep') => {
    isSubmittingRef.current = false;
    setQuizMode(mode);
    setAnswers({});
    setCurrentQuestionIdx(0);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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
      setAnswers((current) => ({ ...current, [questionId]: optionId }));
    }, []
  );

  const handleNextQuestion = useCallback(
    () => {
      const question = activeQuestions[currentQuestionIdx];
      if (!question.options.some((option) => option.id === answers[question.id])) return;
      if (currentQuestionIdx < activeQuestions.length - 1) {
        setCurrentQuestionIdx((prev) => prev + 1);
      } else {
        if (isSubmittingRef.current) return;
        isSubmittingRef.current = true;
        const userVector = computeUserVector(answers, activeQuestions);
        const result = matchHistoricalFigures(userVector, figures);
        setMatchResult(result);
        const saved = saveAssessmentResult(result, quizMode);
        setArchives(saved.archives);
        setUnlockedIds(saved.unlockedIds);
        setView('result');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [answers, activeQuestions, currentQuestionIdx, figures, quizMode]
  );

  const handleLoadArchive = useCallback((record: SavedAssessmentRecord) => {
    const recomputed = matchHistoricalFigures(record.userVector, figures);
    setMatchResult(recomputed);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [figures]);

  const handleDeleteArchive = useCallback((id: string) => {
    const next = deleteAssessmentRecord(id);
    setArchives(next);
  }, []);

  const latestUserVector = matchResult?.userVector ?? archives[0]?.userVector ?? null;

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`app-shell ${view === 'quiz' ? 'is-testing' : ''}`}>
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="site-header">
        <div className="site-header-inner">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="site-brand"
          >
            史镜<span>历史人物性格测试</span>
          </button>

          {/* Zone 2: 4 Concise Single-Line Text Navigation Links */}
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
                      ? 'text-[#25342F] border-[#24685D]'
                      : 'border-transparent hover:text-[#25342F]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {view === 'quiz' ? <span className="testing-label">专心作答，不用着急</span> :
            <button
              type="button"
              onClick={() => startQuiz(quizMode)}
              className="ui-button ui-button-primary header-start"
            >
              开始测试
            </button>}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="site-main">
        {view === 'home' && (
          <LandingView
            quizMode={quizMode}
            onChangeMode={setQuizMode}
            onStartQuiz={startQuiz}
            onOpenGallery={() => navigate('gallery')}
            onSelectFigurePreview={(figure) => {
              setPreviewFigure(figure);
              navigate('gallery');
            }}
            unlockedCount={unlockedIds.length}
            hasHistory={archives.length > 0}
            onOpenArchive={() => navigate('archive')}
            figures={figures}
          />
        )}

        {view === 'quiz' && (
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
            <div className="py-20 text-center text-sm text-[#62716B]">正在加载页面……</div>
          }
        >
          {view === 'result' && matchResult && (
            <ResultView
              matchResult={matchResult}
              onRetake={() => startQuiz(quizMode)}
              onOpenGallery={() => navigate('gallery')}
            />
          )}

          {view === 'gallery' && (
            <GalleryView
              unlockedIds={unlockedIds}
              latestUserVector={latestUserVector}
              initialFigure={previewFigure}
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
      {view !== 'quiz' && <footer className="site-footer">
        <div>
          <span>史镜</span>
          <p>从自己的选择，读懂一点历史。</p>
        </div>
        <div><button type="button" className="ui-text-button" onClick={() => navigate('sources')}>图片来源</button><PWAInstallButton /></div>
      </footer>}

      {/* Mobile Compact Bottom Tab Bar (Thumb-Zone Ergonomics, <=15% Sticky Cap) */}
      {view !== 'quiz' && <nav
        className="mobile-navigation md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E1E7E5] pb-safe"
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
            const isActive =
              view === tab.id || (tab.id === 'quiz' && view === 'result');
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
                  isActive ? 'text-[#24685D]' : 'text-[#62716B]'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>}

      <OfflineIndicator />
    </div>
  );
}
