import { DIMENSION_KEYS, DIMENSION_MAP } from '../data/dimensions';
import { HISTORICAL_FIGURES } from '../data/figures';
import type {
  AssessmentMatchResult,
  AssessmentQuestion,
  DimensionComparison,
  DimensionKey,
  FigureComparisonReport,
  FigureIndexItem,
  HistoricalFigure,
  MatchScoreItem,
  PersonalityVector,
} from '../types';

export function clampScore(value: number): number {
  return Math.max(5, Math.min(95, Math.round(value)));
}

/**
 * Compute a normalized 6-dimensional personality vector (5..95) from user answers.
 * Scales dynamically by the number of answered questions so both 12-question Quick mode
 * and 18-question Deep mode achieve full, expressive dynamic range across 0-100.
 */
export function computeUserVector(
  answers: Record<string, string>,
  questions: AssessmentQuestion[]
): PersonalityVector {
  const rawSums: PersonalityVector = {
    reason: 0,
    order: 0,
    social: 0,
    drive: 0,
    empathy: 0,
    risk: 0,
  };

  const maxPosPossible: PersonalityVector = {
    reason: 0,
    order: 0,
    social: 0,
    drive: 0,
    empathy: 0,
    risk: 0,
  };
  const minNegPossible: PersonalityVector = {
    reason: 0,
    order: 0,
    social: 0,
    drive: 0,
    empathy: 0,
    risk: 0,
  };

  for (const question of questions) {
    const selectedOptionId = answers[question.id];
    if (!selectedOptionId) continue;

    const selected = question.options.find((opt) => opt.id === selectedOptionId);
    if (!selected) continue;

    for (const key of DIMENSION_KEYS) {
      rawSums[key] += selected.deltas[key] ?? 0;
      let questionPeak = 0;
      for (const opt of question.options) {
        const absVal = Math.abs(opt.deltas[key] ?? 0);
        if (absVal > questionPeak) questionPeak = absVal;
      }
        const values = question.options.map((opt) => opt.deltas[key] ?? 0);
        maxPosPossible[key] += Math.max(0, ...values);
        minNegPossible[key] += Math.min(0, ...values);
    }
  }

  const result = {} as PersonalityVector;
  for (const key of DIMENSION_KEYS) {
    const positive = maxPosPossible[key];
    const negative = Math.abs(minNegPossible[key]);
    if (positive <= 0 && negative <= 0) {
      result[key] = 50;
    } else {
      const ratio = rawSums[key] >= 0
        ? rawSums[key] / Math.max(positive, 1)
        : rawSums[key] / Math.max(negative, 1);
      result[key] = clampScore(50 + ratio * 42);
    }
  }

  return result;
}

/**
 * Compute hybrid similarity (Euclidean closeness + centered cosine alignment)
 * between a user's 6D vector and a historical figure's 6D vector.
 */
export function calculateFigureAffinity(
  userVector: PersonalityVector,
  figure: FigureIndexItem,
  populationStats?: { mean: PersonalityVector; standardDeviation: PersonalityVector }
): MatchScoreItem {
  let sumSq = 0;
  let dotCentered = 0;
  let normUserSq = 0;
  let normFigSq = 0;

  for (const key of DIMENSION_KEYS) {
    const mean = populationStats?.mean[key] ?? 50;
    const standardDeviation = populationStats?.standardDeviation[key] ?? 20;
    const u = 50 + ((userVector[key] - mean) / Math.max(standardDeviation, 1)) * 20;
    const f = 50 + ((figure.vector[key] - mean) / Math.max(standardDeviation, 1)) * 20;
    const diff = u - f;
    sumSq += diff * diff;

    const uc = u - 50;
    const fc = f - 50;
    dotCentered += uc * fc;
    normUserSq += uc * uc;
    normFigSq += fc * fc;
  }

  const euclideanDistance = Math.sqrt(sumSq);
  // Sharper non-linear proximity curve improves separation among close Top 3 candidates
  const distanceScore = Math.exp(-euclideanDistance / 65);

  const denom = Math.sqrt(normUserSq) * Math.sqrt(normFigSq);
  const cosineSimilarity = denom > 1e-6 ? dotCentered / denom : 0;
  const cosineNormalized = (cosineSimilarity + 1) / 2; // 0..1

  // Keep directional shape as the primary signal. The deep questionnaire has
  // three questions per dimension, so its random answers cluster near 50. A
  // cosine-heavy blend keeps those central profiles distributed by their
  // six-dimensional direction while retaining a distance term for intensity.
  const blended = distanceScore * 0.2 + cosineNormalized * 0.8;
  const matchPercent = Math.max(46, Math.min(98, Math.round(42 + blended * 56)));

  return {
    figure,
    matchPercent,
    euclideanDistance: Number(euclideanDistance.toFixed(2)),
    cosineSimilarity: Number(cosineSimilarity.toFixed(3)),
    rawAffinity: blended,
  };
}

/**
 * Rank all historical figures and identify Primary Match, Best East, Best West, and Top 3.
 */
export function matchHistoricalFigures(
  userVector: PersonalityVector,
  figures: FigureIndexItem[] = HISTORICAL_FIGURES
): AssessmentMatchResult {
  const rankings = figures
    .map((figure) => calculateFigureAffinity(userVector, figure))
    .sort((a, b) => {
      if (b.rawAffinity !== a.rawAffinity) return b.rawAffinity - a.rawAffinity;
      return a.euclideanDistance - b.euclideanDistance;
    });

  const primaryMatch = rankings[0];
  const bestEast = rankings.find((item) => item.figure.culture === 'east') ?? primaryMatch;
  const bestWest = rankings.find((item) => item.figure.culture === 'west') ?? primaryMatch;

  return {
    userVector,
    rankings,
    primaryMatch,
    bestEast,
    bestWest,
    topMatches: rankings.slice(0, 3),
  };
}

function getPoleDescription(key: DimensionKey, score: number): string {
  const dim = DIMENSION_MAP[key];
  if (score <= 38) return `偏「${dim.lowLabel}」`;
  if (score >= 62) return `偏「${dim.highLabel}」`;
  return `在「${dim.lowLabel}」与「${dim.highLabel}」间保持平衡`;
}

function buildDimensionNarrative(
  key: DimensionKey,
  userScore: number,
  figureScore: number,
  delta: number,
  absDelta: number,
  figure: HistoricalFigure,
  mode: 'default' | 'resonance' | 'divergence'
): string {
  const dim = DIMENSION_MAP[key];
  const userPole = getPoleDescription(key, userScore);
  const figPole = getPoleDescription(key, figureScore);
  const note = figure.dimensionNotes[key];

  if (mode === 'resonance' || (mode === 'default' && absDelta <= 14)) {
    if (absDelta <= 14) {
      if (userPole === figPole) {
        return `你们在「${dim.label}」上高度同频（分差仅 ${absDelta} 分），都${userPole}。${note}`;
      }
      return `你们在「${dim.label}」上高度接近（分差仅 ${absDelta} 分，你${userPole}，${figure.name}${figPole}）。${note}`;
    }
    return `在六个维度中，你们在「${dim.label}」上相对最接近（你 ${userScore} 分 vs ${figure.name} ${figureScore} 分，分差 ${absDelta} 分）。${note}`;
  }

  if (delta === 0) {
    return `即便在相对差异排前的「${dim.label}」上，你们的得分也完全重合（同为 ${userScore} 分）。${note}`;
  }

  const directionLabel =
    delta > 0
      ? `相比${figure.name}，你更倾向「${dim.highLabel}」`
      : `相比${figure.name}，你更倾向「${dim.lowLabel}」`;
  return `${directionLabel}（你 ${userScore} 分 vs ${figure.name} ${figureScore} 分，${figure.name}${figPole}）。${note}`;
}

/**
 * Build a detailed, automated similarity & divergence comparison report
 * between the user's 6D profile and a specific historical figure.
 */
export function compareUserWithFigure(
  userVector: PersonalityVector,
  figure: HistoricalFigure
): FigureComparisonReport {
  const affinity = calculateFigureAffinity(userVector, figure);

  const rawComparisons: DimensionComparison[] = DIMENSION_KEYS.map((key) => {
    const dim = DIMENSION_MAP[key];
    const userScore = userVector[key];
    const figureScore = figure.vector[key];
    const delta = userScore - figureScore;
    const absDelta = Math.abs(delta);

    let relation: DimensionComparison['relation'] = 'balanced';
    if (absDelta <= 14) {
      relation = 'resonance';
    } else if (absDelta >= 22) {
      relation = 'divergence';
    }

    const narrative = buildDimensionNarrative(
      key,
      userScore,
      figureScore,
      delta,
      absDelta,
      figure,
      'default'
    );

    return {
      key,
      label: dim.label,
      shortLabel: dim.shortLabel,
      lowLabel: dim.lowLabel,
      highLabel: dim.highLabel,
      userScore,
      figureScore,
      delta,
      absDelta,
      relation,
      narrative,
    };
  });

  const sortedByCloseness = [...rawComparisons].sort((a, b) => a.absDelta - b.absDelta);
  const similarities = sortedByCloseness.slice(0, 2).map((item) => ({
    ...item,
    relation: 'resonance' as const,
    narrative: buildDimensionNarrative(
      item.key,
      item.userScore,
      item.figureScore,
      item.delta,
      item.absDelta,
      figure,
      'resonance'
    ),
  }));

  const sortedByGap = [...rawComparisons].sort((a, b) => b.absDelta - a.absDelta);
  const differences = sortedByGap.slice(0, 2).map((item) => ({
    ...item,
    relation: 'divergence' as const,
    narrative: buildDimensionNarrative(
      item.key,
      item.userScore,
      item.figureScore,
      item.delta,
      item.absDelta,
      figure,
      'divergence'
    ),
  }));

  const topDiff = differences[0];
  const milestone = figure.biographyMilestones[1] ?? figure.biographyMilestones[0];

  const crossroadsPrompt =
    topDiff.delta === 0
      ? `若你置身于${figure.name}「${milestone.period} · ${milestone.title}」的命运十字路口，你与他/她的六维底色几乎完全重合，连相对差异最大的「${topDiff.label}」也完全一致——你极易共鸣他/她当年的决断，也更需要借当代视野主动绕开当年曾付出的隐秘代价。`
      : `若你置身于${figure.name}「${milestone.period} · ${milestone.title}」的命运十字路口，你身上与他/她拉开最大差异的维度在于「${topDiff.label}」——你带着${
          topDiff.delta > 0
            ? `更高的「${topDiff.highLabel}」`
            : `更沉稳的「${topDiff.lowLabel}」`
        }入局，这既可能替你避开他/她当年的某些代价，也会让你写出一条截然不同的当代路径。`;

  return {
    figure,
    matchPercent: affinity.matchPercent,
    dimensionComparisons: rawComparisons,
    similarities,
    differences,
    crossroadsPrompt,
  };
}
