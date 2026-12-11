import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASSESSMENT_QUESTIONS } from '../src/data/questions.ts';
import { computeUserVector, matchHistoricalFigures } from '../src/utils/matching.ts';

export const ACCEPTANCE = Object.freeze({
  figureCount: 120,
  maxPrimaryShare: 0.05,
  minNormalizedEntropy: 0.90,
  lowShareWarning: 0.001,
});

export async function loadFigures() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const sourceDir = path.join(root, 'data-src', 'figures');
  const files = (await fs.readdir(sourceDir)).filter((file) => file.endsWith('.json')).sort();
  return Promise.all(files.map(async (file) => JSON.parse(await fs.readFile(path.join(sourceDir, file), 'utf8'))));
}

export function summarizeDistribution(wins, samples) {
  if (!Number.isSafeInteger(samples) || samples <= 0 || wins.size === 0
    || [...wins.values()].some((count) => !Number.isSafeInteger(count) || count < 0)
    || [...wins.values()].reduce((sum, count) => sum + count, 0) !== samples) {
    throw new Error('Distribution counts must be nonnegative integers summing to a positive sample count.');
  }
  const counts = [...wins].map(([id, count]) => ({ id, count, share: count / samples }));
  const zeroMatchFigures = counts.filter((item) => item.count === 0).map((item) => item.id);
  const entropy = -counts.reduce((sum, item) => sum + (item.share > 0 ? item.share * Math.log(item.share) : 0), 0);
  return {
    samples,
    matchedFigures: wins.size - zeroMatchFigures.length,
    coverageRate: (wins.size - zeroMatchFigures.length) / wins.size,
    zeroMatchCount: zeroMatchFigures.length,
    zeroMatchFigures,
    maxPrimaryShare: Math.max(...counts.map((item) => item.share)),
    normalizedEntropy: wins.size > 1 ? Math.min(1, Math.max(0, entropy / Math.log(wins.size))) : 1,
    lowShareFigures: counts.filter((item) => item.share < ACCEPTANCE.lowShareWarning),
    counts,
  };
}

export function evaluateAcceptance(figureCount, randomAnswers, calibration) {
  return [
    { name: 'library.figureCount', passed: figureCount === ACCEPTANCE.figureCount, actual: figureCount, expected: ACCEPTANCE.figureCount },
    { name: 'randomAnswers.zeroMatchCount', passed: randomAnswers.zeroMatchCount === 0, actual: randomAnswers.zeroMatchCount, expected: 0 },
    { name: 'randomAnswers.maxPrimaryShare', passed: randomAnswers.maxPrimaryShare <= ACCEPTANCE.maxPrimaryShare, actual: randomAnswers.maxPrimaryShare, maximum: ACCEPTANCE.maxPrimaryShare },
    { name: 'randomAnswers.normalizedEntropy', passed: randomAnswers.normalizedEntropy >= ACCEPTANCE.minNormalizedEntropy, actual: randomAnswers.normalizedEntropy, minimum: ACCEPTANCE.minNormalizedEntropy },
    { name: 'calibration.selfMatch', passed: calibration.samples === figureCount && calibration.selfMatchCount === figureCount && calibration.mismatches.length === 0, actual: calibration.selfMatchCount, expected: figureCount },
  ];
}

export function runAudit(figures, { sampleCount = 100000, seed = 0x6d2b79f5 } = {}) {
  if (!Number.isSafeInteger(sampleCount) || sampleCount <= 0 || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new Error('sampleCount must be positive and seed must be a uint32.');
  }
  if (figures.length === 0 || new Set(figures.map((figure) => figure.id)).size !== figures.length) {
    throw new Error('The figure library must be nonempty with unique IDs.');
  }
  let state = seed;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  const randomWins = new Map(figures.map((figure) => [figure.id, 0]));
  for (let sample = 0; sample < sampleCount; sample += 1) {
    const answers = Object.fromEntries(ASSESSMENT_QUESTIONS.map((question) => [
      question.id,
      question.options[Math.floor(random() * question.options.length)].id,
    ]));
    const result = matchHistoricalFigures(computeUserVector(answers, ASSESSMENT_QUESTIONS), figures);
    randomWins.set(result.primaryMatch.figure.id, randomWins.get(result.primaryMatch.figure.id) + 1);
  }

  // Self-vector calibration checks identity, not the frequency of real answer patterns.
  const calibrationWins = new Map(figures.map((figure) => [figure.id, 0]));
  const mismatches = [];
  for (const figure of figures) {
    const actualId = matchHistoricalFigures(figure.vector, figures).primaryMatch.figure.id;
    calibrationWins.set(actualId, calibrationWins.get(actualId) + 1);
    if (actualId !== figure.id) mismatches.push({ expectedId: figure.id, actualId });
  }
  const randomAnswers = {
    mode: 'deep',
    sampling: 'independent-uniform-options',
    questionCount: ASSESSMENT_QUESTIONS.length,
    seed,
    ...summarizeDistribution(randomWins, sampleCount),
  };
  const calibration = {
    ...summarizeDistribution(calibrationWins, figures.length),
    selfMatchCount: figures.length - mismatches.length,
    selfMatchRate: (figures.length - mismatches.length) / figures.length,
    mismatches,
  };
  const checks = evaluateAcceptance(figures.length, randomAnswers, calibration);
  return { figures: figures.length, thresholds: ACCEPTANCE, randomAnswers, calibration, checks, passed: checks.every((check) => check.passed) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = runAudit(await loadFigures());
  console.log(JSON.stringify(report, null, 2));
  if (!report.passed) process.exitCode = 1;
}
