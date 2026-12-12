import test from 'node:test';
import assert from 'node:assert/strict';
import { buildScoreAxes, diagnoseCoverage } from './diagnose-match-coverage.mjs';
import { getQuestionsByMode } from '../src/data/questions.ts';
import { HISTORICAL_FIGURES } from '../src/data/figures.ts';
import { computeUserVector, matchHistoricalFigures } from '../src/utils/matching.ts';
import { loadFigures } from './validate-monte-carlo.mjs';

test('deep score axes retain the exact multiplicity of answer patterns', () => {
  const axes = buildScoreAxes(getQuestionsByMode('deep'));
  for (const axis of axes) {
    assert.deepEqual(axis.values.map((item) => item.score), [8, 17, 27, 36, 45, 55, 64, 73, 83, 92]);
    assert.deepEqual(axis.values.map((item) => item.answerCount), [1, 3, 6, 10, 12, 12, 10, 6, 3, 1]);
  }
});

test('factorized counts agree with every actual answer pattern in a small questionnaire', () => {
  const questions = getQuestionsByMode('deep').filter((question) => ['q1', 'q7', 'q2'].includes(question.id));
  const figures = HISTORICAL_FIGURES.slice(0, 4);
  const brute = new Map(figures.map((figure) => [figure.id, 0]));
  for (const a of questions[0].options) for (const b of questions[1].options) for (const c of questions[2].options) {
    const answers = { [questions[0].id]: a.id, [questions[1].id]: b.id, [questions[2].id]: c.id };
    const winner = matchHistoricalFigures(computeUserVector(answers, questions), figures).primaryMatch.figure.id;
    brute.set(winner, brute.get(winner) + 1);
  }
  const report = diagnoseCoverage(figures, questions, figures.map((figure) => figure.id));
  assert.equal(report.totalAnswerPatterns, 64);
  assert.deepEqual(report.distribution.counts.map(({ id, count }) => [id, count]), [...brute]);
  for (const target of report.targets.filter((target) => target.witness)) {
    assert.equal(matchHistoricalFigures(computeUserVector(target.witness.answers, questions), figures).primaryMatch.figure.id, target.id);
  }
});

test('coupled questions are rejected rather than producing a false exact probability', () => {
  const question = structuredClone(getQuestionsByMode('deep')[0]);
  question.options[0].deltas.order = 6;
  assert.throws(() => buildScoreAxes([question]), /exactly one dimension/);
});

for (const [mode, id, sequence, expectedVector] of [
  ['quick', 'qiu-jin', 'CDCDCDDDDDDD', [78, 92, 78, 92, 78, 92]],
  ['quick', 'van-gogh', 'DDADDCDDBDDD', [92, 92, 22, 92, 92, 78]],
  ['deep', 'qiu-jin', 'BDBDBDDDDDDDDDDDDD', [73, 92, 73, 92, 73, 92]],
  ['deep', 'van-gogh', 'DCADDBDDADDDDDCDDD', [92, 83, 27, 92, 92, 73]],
]) {
  test(`${id} is reachable through actual ${mode} answers in the full 120-person library`, async () => {
    const questions = getQuestionsByMode(mode);
    assert.equal(sequence.length, questions.length);
    const answers = Object.fromEntries(questions.map((question, index) => [question.id, question.options[sequence.charCodeAt(index) - 65].id]));
    const userVector = computeUserVector(answers, questions);
    assert.deepEqual([
      userVector.reason,
      userVector.order,
      userVector.social,
      userVector.drive,
      userVector.empathy,
      userVector.risk,
    ], expectedVector);
    const result = matchHistoricalFigures(userVector, await loadFigures());
    assert.equal(result.primaryMatch.figure.id, id);
    assert.ok(result.primaryMatch.rawAffinity > result.rankings[1].rawAffinity);
  });
}
