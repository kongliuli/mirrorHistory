import { useCallback, useEffect, useMemo, useState } from 'react';
import { getFigureByIdAsync } from '../../data/figureStore';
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
  const [figureDetails, setFigureDetails] = useState<Record<string, HistoricalFigure>>({});
  const [detailLoading, setDetailLoading] = useState(true);
  const [detailError, setDetailError] = useState(false);

  const activeIndexFigure = useMemo(() => {
    const found = matchResult.rankings.find((r) => r.figure.id === selectedFigureId);
    return found?.figure ?? matchResult.primaryMatch.figure;
  }, [matchResult, selectedFigureId]);

  const activeFigure = figureDetails[activeIndexFigure.id] ?? null;

  useEffect(() => {
    setSelectedFigureId(matchResult.primaryMatch.figure.id);
  }, [matchResult]);

  useEffect(() => {
    let active = true;
    setDetailLoading(true);
    setDetailError(false);
    void getFigureByIdAsync(activeIndexFigure.id).then((detail) => {
      if (!active) return;
      if (detail) {
        setFigureDetails((current) => ({ ...current, [detail.id]: detail }));
      } else {
        setDetailError(true);
      }
      setDetailLoading(false);
    });
    return () => {
      active = false;
    };
  }, [activeIndexFigure.id]);

  const report = useMemo(
    () => (activeFigure ? compareUserWithFigure(matchResult.userVector, activeFigure) : null),
    [matchResult.userVector, activeFigure]
  );

  const script = useMemo(() => (report ? buildTheaterScript(report) : null), [report]);

  const isViewingEast = activeIndexFigure.id === matchResult.bestEast.figure.id;
  const isViewingWest = activeIndexFigure.id === matchResult.bestWest.figure.id;

  const replayOverture = () => {
    setShowOverture(true);
    setActiveAct(0);
  };

  const enterStage = () => {
    setShowOverture(false);
    setActiveAct(0);
  };

  const selectFigure = useCallback((figureId: string) => {
    setSelectedFigureId(figureId);
    setShowOverture(true);
    setActiveAct(0);
    setShowPosterModal(false);
  }, []);

  const selectAct = (actId: number) => {
    setViewAllActs(false);
    setActiveAct(actId);
  };

  const toggleViewAllActs = () => setViewAllActs((v) => !v);
  const showAct = (actIndex: number) => viewAllActs || activeAct === actIndex;
  const openPoster = () => {
    if (report) setShowPosterModal(true);
  };

  return {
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
    setSelectedFigureId: selectFigure,
    setActiveAct,
    setShowPosterModal,
    openPoster,
    replayOverture,
    enterStage,
    selectAct,
    toggleViewAllActs,
    showAct,
  };
}
