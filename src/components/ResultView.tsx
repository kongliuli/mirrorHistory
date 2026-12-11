import React, { Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { AssessmentMatchResult } from '../types';
import { ACTS } from './result/constants';
import { useTheaterStage } from './result/useTheaterStage';
import { PlaybillTopBar } from './result/PlaybillTopBar';
import { OvertureCurtain } from './result/OvertureCurtain';
import { ActBottomNav, ActTopNav } from './result/ActNavigationBar';
import { ActOneEntrance } from './result/ActOneEntrance';
import { ActTwoTwinShadows } from './result/ActTwoTwinShadows';
import { ActThreeBiographyPlay } from './result/ActThreeBiographyPlay';
import { ActFourCrossroadsDuet } from './result/ActFourCrossroadsDuet';
import { ActFiveFinale } from './result/ActFiveFinale';

const PosterModal = lazy(() =>
  import('./PosterModal').then((m) => ({ default: m.PosterModal }))
);

interface ResultViewProps {
  matchResult: AssessmentMatchResult;
  onRetake: () => void;
  onOpenGallery: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  matchResult,
  onRetake,
  onOpenGallery,
}) => {
  const {
    activeFigure,
    detailLoading,
    detailError,
    report,
    script,
    showOverture,
    activeAct,
    viewAllActs,
    showPosterModal,
    isViewingEast,
    isViewingWest,
    setSelectedFigureId,
    setActiveAct,
    setShowPosterModal,
    openPoster,
    replayOverture,
    enterStage,
    selectAct,
    toggleViewAllActs,
    showAct,
  } = useTheaterStage(matchResult);

  return (
    <div className="pb-16 space-y-6">
      <p className="text-xs text-[#62716B]">以五幕剧场阅读你的结果。剧场对白为文学化改写，并非历史人物原话；相似度不是准确率。</p>
      <div
        className="relative rounded-2xl sm:rounded-3xl bg-[#120F19] text-[#F5EFE6] border border-[#2C2538] shadow-2xl overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 75% 42% at 50% 0%, rgba(229, 193, 123, 0.12), transparent 68%), radial-gradient(ellipse 60% 45% at 85% 95%, rgba(96, 165, 250, 0.08), transparent 65%)',
        }}
      >
        <PlaybillTopBar
          matchResult={matchResult}
          isViewingEast={isViewingEast}
          isViewingWest={isViewingWest}
          showOverture={showOverture}
          viewAllActs={viewAllActs}
          onSelectFigure={setSelectedFigureId}
          onToggleViewAll={toggleViewAllActs}
          onOpenPoster={openPoster}
          onRetake={onRetake}
        />

        <AnimatePresence mode="wait">
          {showOverture && activeFigure && report && script ? (
            <OvertureCurtain
              key={`overture-${activeFigure.id}`}
              figure={activeFigure}
              matchPercent={report.matchPercent}
              overtureLines={script.overtureLines}
              onEnterStage={enterStage}
            />
          ) : activeFigure && report && script ? (
            <motion.div
              key="stage-body"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="divide-y divide-[#252031]"
            >
              <ActTopNav
                activeAct={activeAct}
                viewAllActs={viewAllActs}
                onSelectAct={selectAct}
                onReplayOverture={replayOverture}
              />

              <div className="px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-12">
                {showAct(0) && (
                  <ActOneEntrance
                    figure={activeFigure}
                    matchPercent={report.matchPercent}
                    script={script}
                    topMatches={matchResult.topMatches}
                    onSelectFigure={setSelectedFigureId}
                  />
                )}

                {showAct(1) && (
                  <ActTwoTwinShadows
                    userVector={matchResult.userVector}
                    report={report}
                    script={script}
                  />
                )}

                {showAct(2) && (
                  <ActThreeBiographyPlay
                    key={`act-2-${activeFigure.id}`}
                    figure={activeFigure}
                  />
                )}

                {showAct(3) && (
                  <ActFourCrossroadsDuet
                    key={`act-3-${activeFigure.id}`}
                    script={script}
                  />
                )}

                {showAct(4) && (
                  <ActFiveFinale
                    report={report}
                    script={script}
                    onOpenPoster={openPoster}
                    onOpenGallery={onOpenGallery}
                  />
                )}

                {!viewAllActs && (
                  <ActBottomNav
                    activeAct={activeAct}
                    onPrev={() => setActiveAct((a) => Math.max(0, a - 1))}
                    onNext={() => setActiveAct((a) => Math.min(ACTS.length - 1, a + 1))}
                    onRetake={onRetake}
                  />
                )}
              </div>
            </motion.div>
          ) : (
            <div className="min-h-[420px] flex items-center justify-center px-6 text-center">
              <p className="text-sm text-[#B8B0C4]">
                {detailLoading
                  ? '正在加载人物档案……'
                  : detailError
                    ? '人物档案暂时无法加载，请稍后重试。'
                    : '正在准备剧场演出……'}
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {showPosterModal && report && (
        <Suspense fallback={null}>
          <PosterModal
            report={report}
            userVector={matchResult.userVector}
            onClose={() => setShowPosterModal(false)}
          />
        </Suspense>
      )}
    </div>
  );
};
