import { useMemo, useState } from 'react';
import { compareUserWithFigure } from '../../utils/matching';
import { buildTheaterScript } from '../../utils/theaterScript';
import type { AssessmentMatchResult, HistoricalFigure } from '../../types';

export function useTheaterStage(matchResult: AssessmentMatchResult) {
  const [selectedFigureId, setSelectedFigureId] = useState<string>(
    matchResult.primaryMatch.figure.id
  );
  const [showOverture, setShowOverture] = useState(true);
  const [activeAct, setActiveAct] = useState<number>(0);
  const [viewAllActs, setViewAllActs] = useState<boolean>(false);
  const [showPosterModal, setShowPosterModal] = useState<boolean>(false);

  const activeFigure: HistoricalFigure = useMemo(() => {
    const found = matchResult.rankings.find((r) => r.figure.id === selectedFigureId);
    return found ? found.figure : matchResult.primaryMatch.figure;
  }, [matchResult, selectedFigureId]);

  const report = useMemo(
    () => compareUserWithFigure(matchResult.userVector, activeFigure),
    [matchResult.userVector, activeFigure]
  );

  const script = useMemo(() => buildTheaterScript(report), [report]);

  const isViewingEast = activeFigure.id === matchResult.bestEast.figure.id;
  const isViewingWest = activeFigure.id === matchResult.bestWest.figure.id;

  const replayOverture = () => {
    setShowOverture(true);
    setActiveAct(0);
  };

  const enterStage = () => {
    setShowOverture(false);
    setActiveAct(0);
  };

  const selectAct = (actId: number) => {
    setViewAllActs(false);
    setActiveAct(actId);
  };

  const toggleViewAllActs = () => setViewAllActs((v) => !v);
  const showAct = (actIndex: number) => viewAllActs || activeAct === actIndex;

  return {
    activeFigure,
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
    replayOverture,
    enterStage,
    selectAct,
    toggleViewAllActs,
    showAct,
  };
}
