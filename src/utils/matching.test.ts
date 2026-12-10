import test from 'node:test';
import assert from 'node:assert/strict';
import { getQuestionsByMode } from '../data/questions';
import { HISTORICAL_FIGURES, getFigureById } from '../data/figures';
import {
  calculateFigureAffinity,
  compareUserWithFigure,
  computeUserVector,
  matchHistoricalFigures,
} from './matching';
import type { PersonalityVector } from '../types';

test('empty answers default to balanced 50 across all 6 dimensions', () => {
  const quickQuestions = getQuestionsByMode('quick');
  const vec = computeUserVector({}, quickQuestions);
  assert.deepEqual(vec, {
    reason: 50,
    order: 50,
    social: 50,
    drive: 50,
    empathy: 50,
    risk: 50,
  });
});

test('answering quick assessment produces bounded scores in [5, 95]', () => {
  const quickQuestions = getQuestionsByMode('quick');
  const answers: Record<string, string> = {};
  for (const q of quickQuestions) {
    answers[q.id] = q.options[0].id;
  }
  const vec = computeUserVector(answers, quickQuestions);
  for (const val of Object.values(vec)) {
    assert.ok(val >= 5 && val <= 95, `Expected score ${val} within [5, 95]`);
  }
  // Option 0 across quick questions leans rational/orderly/cautious
  assert.ok(vec.reason < 50, 'Expected rational lean');
});

test('matching exact vector of a figure ranks that figure #1 with high match percent', () => {
  const suShi = getFigureById('su-shi')!;
  const result = matchHistoricalFigures(suShi.vector, HISTORICAL_FIGURES);

  assert.equal(result.primaryMatch.figure.id, 'su-shi');
  assert.ok(result.primaryMatch.matchPercent >= 95);
  assert.equal(result.bestEast.figure.culture, 'east');
  assert.equal(result.bestWest.figure.culture, 'west');
  assert.equal(result.topMatches.length, 3);
  assert.ok(
    result.rankings[0].matchPercent >= result.rankings[1].matchPercent,
    'Rankings must be sorted descending by matchPercent'
  );
});

test('compareUserWithFigure accurately identifies smallest-delta similarities and largest-delta differences', () => {
  const alanTuring = getFigureById('alan-turing')!;
  // Craft a user very close to Turing on reason & order, but opposite on social & empathy
  const userVec: PersonalityVector = {
    reason: 12,
    order: 88,
    social: 85,
    drive: 70,
    empathy: 90,
    risk: 62,
  };

  const report = compareUserWithFigure(userVec, alanTuring);
  const simKeys = report.similarities.map((s) => s.key);
  const diffKeys = report.differences.map((d) => d.key);

  assert.equal(report.similarities.length, 2);
  assert.equal(report.differences.length, 2);
  assert.ok(simKeys.includes('reason') || simKeys.includes('order'));
  assert.ok(diffKeys.includes('social'), 'social should be flagged as top divergence');
  assert.ok(diffKeys.includes('empathy'), 'empathy should be flagged as top divergence');
  assert.ok(report.crossroadsPrompt.includes('艾伦·图灵'));
});

test('calculateFigureAffinity stays bounded between 46 and 98 even for extreme opposite vectors', () => {
  const zhangQian = getFigureById('zhang-qian')!;
  const extremeOpposite: PersonalityVector = {
    reason: 95,
    order: 5,
    social: 5,
    drive: 5,
    empathy: 95,
    risk: 5,
  };
  const affinity = calculateFigureAffinity(extremeOpposite, zhangQian);
  assert.ok(affinity.matchPercent >= 46 && affinity.matchPercent <= 98);
});

test('compareUserWithFigure keeps similarity and divergence narratives consistent on edge vectors', () => {
  const suShi = getFigureById('su-shi')!;

  // 1. Exact same vector (all deltas === 0)
  const exactReport = compareUserWithFigure(suShi.vector, suShi);
  assert.ok(!exactReport.differences[0].narrative.includes('高度同频'));
  assert.ok(exactReport.differences[0].narrative.includes('完全重合'));
  assert.ok(exactReport.crossroadsPrompt.includes('完全重合'));

  // 2. Extreme opposite vector (even closest dimension has absDelta > 14)
  const oppositeVec: PersonalityVector = {
    reason: suShi.vector.reason > 50 ? 5 : 95,
    order: suShi.vector.order > 50 ? 5 : 95,
    social: suShi.vector.social > 50 ? 5 : 95,
    drive: suShi.vector.drive > 50 ? 5 : 95,
    empathy: suShi.vector.empathy > 50 ? 5 : 95,
    risk: suShi.vector.risk > 50 ? 5 : 95,
  };
  const oppositeReport = compareUserWithFigure(oppositeVec, suShi);
  assert.ok(!oppositeReport.similarities[0].narrative.includes('更倾向'));
  assert.ok(oppositeReport.similarities[0].narrative.includes('相对最接近'));

  // 3. Cross-pole within 14 points (e.g., user 36 vs figure 48 -> absDelta 12, different poles)
  const customFigure = {
    ...suShi,
    vector: { ...suShi.vector, reason: 48 },
  };
  const nearCrossPoleReport = compareUserWithFigure(
    { ...suShi.vector, reason: 36 },
    customFigure
  );
  const reasonComp = nearCrossPoleReport.dimensionComparisons.find((d) => d.key === 'reason')!;
  assert.ok(!reasonComp.narrative.includes('都偏'));
  assert.ok(reasonComp.narrative.includes('高度接近'));
});
