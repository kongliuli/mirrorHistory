import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIMENSION_KEYS } from '../src/data/dimensions.ts';
import { getQuestionsByMode } from '../src/data/questions.ts';
import { computeUserVector, matchHistoricalFigures } from '../src/utils/matching.ts';
import { loadFigures, summarizeDistribution } from './validate-monte-carlo.mjs';

// Factor only genuinely independent questions. Coupled question banks require a different audit.
export function buildScoreAxes(questions) {
  const groups = new Map(DIMENSION_KEYS.map((key) => [key, []]));
  for (const question of questions) {
    const keys = DIMENSION_KEYS.filter((key) => question.options.some((option) => (option.deltas[key] ?? 0) !== 0));
    if (keys.length !== 1) throw new Error(`Question ${question.id} must affect exactly one dimension for exact factorization.`);
    groups.get(keys[0]).push(question);
  }
  return DIMENSION_KEYS.map((key) => {
    const group = groups.get(key);
    const buckets = new Map();
    function visit(index, answers) {
      if (index === group.length) {
        const score = computeUserVector(answers, group)[key];
        const bucket = buckets.get(score) ?? { score, answerCount: 0, answers };
        bucket.answerCount += 1;
        buckets.set(score, bucket);
        return;
      }
      for (const option of group[index].options) visit(index + 1, { ...answers, [group[index].id]: option.id });
    }
    visit(0, {});
    return { key, questionIds: group.map((question) => question.id), values: [...buckets.values()].sort((a, b) => a.score - b.score) };
  });
}

export function diagnoseCoverage(figures, questions, targetIds, onProgress = () => {}) {
  const axes = buildScoreAxes(questions);
  const totalAnswerPatterns = questions.reduce((product, question) => product * question.options.length, 1);
  const totalVectors = axes.reduce((product, axis) => product * axis.values.length, 1);
  if (!Number.isSafeInteger(totalAnswerPatterns) || totalVectors > 2_000_000) {
    throw new Error('Exact enumeration exceeds the safe integer or 2,000,000-vector work limit.');
  }
  const targets = new Map(targetIds.map((id) => {
    const figure = figures.find((item) => item.id === id);
    if (!figure) throw new Error(`Unknown target: ${id}`);
    return [id, { id, name: figure.name, vector: figure.vector, winningVectors: 0, winningAnswerPatterns: 0, witness: null }];
  }));
  const wins = new Map(figures.map((figure) => [figure.id, 0]));
  let visited = 0;
  const userVector = {};
  const answerBuckets = [];
  function visit(axisIndex, weight) {
    if (axisIndex < axes.length) {
      const axis = axes[axisIndex];
      for (const bucket of axis.values) {
        userVector[axis.key] = bucket.score;
        answerBuckets[axisIndex] = bucket;
        visit(axisIndex + 1, weight * bucket.answerCount);
      }
      return;
    }
    // Use the application matcher, including its real tie-breaking and candidate order.
    const result = matchHistoricalFigures(userVector, figures);
    const winner = result.primaryMatch;
    wins.set(winner.figure.id, wins.get(winner.figure.id) + weight);
    const target = targets.get(winner.figure.id);
    if (target) {
      target.winningVectors += 1;
      target.winningAnswerPatterns += weight;
      if (!target.witness || winner.rawAffinity > target.witness.rawAffinity) {
        target.witness = {
          answers: Object.assign({}, ...answerBuckets.map((bucket) => bucket.answers)),
          userVector: { ...userVector },
          rawAffinity: winner.rawAffinity,
          topThree: result.topMatches.map((item) => ({ id: item.figure.id, name: item.figure.name, rawAffinity: item.rawAffinity })),
        };
      }
    }
    visited += 1;
    if (visited % 100000 === 0) onProgress(visited, totalVectors);
  }
  visit(0, 1);
  for (const target of targets.values()) {
    const probability = target.winningAnswerPatterns / totalAnswerPatterns;
    target.probability = probability;
    target.expectedHitsIn100k = probability * 100000;
    target.zeroHitProbabilityIn100k = Math.exp(100000 * Math.log1p(-probability));
    if (target.witness) {
      const replayVector = computeUserVector(target.witness.answers, questions);
      const replay = matchHistoricalFigures(replayVector, figures);
      if (replay.primaryMatch.figure.id !== target.id || DIMENSION_KEYS.some((key) => replayVector[key] !== target.witness.userVector[key])) {
        throw new Error(`Witness replay failed: ${target.id}`);
      }
      target.witness.answerSequence = questions.map((question) => target.witness.answers[question.id].split('_').at(-1).toUpperCase()).join('');
    }
  }
  return {
    sampling: 'exact-independent-uniform-options',
    questionCount: questions.length,
    totalVectors,
    totalAnswerPatterns,
    axes: axes.map((axis) => ({ key: axis.key, questionIds: axis.questionIds, scores: axis.values.map(({ score, answerCount }) => ({ score, answerCount })) })),
    distribution: summarizeDistribution(wins, totalAnswerPatterns),
    targets: [...targets.values()],
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const figures = await loadFigures();
  const modes = {};
  for (const mode of ['quick', 'deep']) {
    modes[mode] = diagnoseCoverage(figures, getQuestionsByMode(mode), ['qiu-jin', 'van-gogh'], (done, total) => {
      console.error(`${mode}: ${done}/${total} reachable vectors checked`);
    });
  }
  console.log(JSON.stringify(modes, null, 2));
}
