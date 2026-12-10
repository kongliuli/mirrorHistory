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
import { OfflineIndicator } from './components/PWAControls';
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
      const nextAnswers = { ...answers, [questionId]: optionId };
      setAnswers(nextAnswers);

      if (currentQuestionIdx < activeQuestions.length - 1) {
        setCurrentQuestionIdx((prev) => prev + 1);
      } else {
        if (isSubmittingRef.current) return;
        isSubmittingRef.current = true;
        const userVector = computeUserVector(nextAnswers, activeQuestions);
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
    <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#1A1816]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#F8F6F1]/92 backdrop-blur-md border-b border-[#E4DFD4]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#1A1816] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
          >
            史镜
          </button>

          {/* Zone 2: 4 Concise Single-Line Text Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
            aria-label="主导航"
          >
            {(
              [
                { id: 'home', label: '首页' },
                { id: 'gallery', label: '名人图鉴' },
                { id: 'archive', label: '档案库' },
                { id: 'methodology', label: '六维方法' },
              ] as const
            ).map((item) => {
              const isActive = view === item.id || (item.id === 'home' && view === 'result');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[#1A1816] border-[#1E3A5F]'
                      : 'border-transparent hover:text-[#1A1816]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => startQuiz(quizMode)}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-[#1E3A5F] text-white text-xs sm:text-sm font-medium hover:bg-[#162C49] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              开始评测
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 md:pb-12">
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
            onPrev={() => setCurrentQuestionIdx((i) => Math.max(0, i - 1))}
            onCancel={() => navigate('home')}
          />
        )}

        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-[#78716C]">正在加载页面……</div>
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
        </Suspense>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="hidden md:block border-t border-[#E4DFD4] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 text-xs text-[#78716C]">
          <span>史镜 · 跨时空人格志</span>
          <span>人文性格投射与历史文化对照 · 仅供自我探索与阅读启发</span>
        </div>
      </footer>

      {/* Mobile Compact Bottom Tab Bar (Thumb-Zone Ergonomics, <=15% Sticky Cap) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#F8F6F1]/95 backdrop-blur-md border-t border-[#E4DFD4] pb-safe"
        aria-label="移动端底部导航"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          {(
            [
              { id: 'home', label: '首页', icon: Home },
              { id: 'quiz', label: '评测', icon: Compass },
              { id: 'gallery', label: '图鉴', icon: BookOpen },
              { id: 'archive', label: '档案', icon: Archive },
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
                  isActive ? 'text-[#1E3A5F]' : 'text-[#78716C]'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
