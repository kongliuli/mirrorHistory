import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAcceptance, runAudit, summarizeDistribution } from './validate-monte-carlo.mjs';
import { HISTORICAL_FIGURES } from '../src/data/figures.ts';

test('self-vector probes cannot fill gaps or dilute shares in random answers', () => {
  const report = runAudit(HISTORICAL_FIGURES.slice(0, 2), { sampleCount: 1 });
  assert.equal(report.randomAnswers.samples, 1);
  assert.equal(report.randomAnswers.zeroMatchCount, 1);
  assert.equal(report.randomAnswers.maxPrimaryShare, 1);
  assert.equal(report.calibration.samples, 2);
  assert.equal(report.calibration.selfMatchCount, 2);
  assert.equal(report.calibration.zeroMatchCount, 0);
  assert.equal(report.passed, false);
});

test('entropy includes unmatched figures, and low-share warnings use random counts', () => {
  const result = summarizeDistribution(new Map([['a', 50], ['b', 50], ['c', 0], ['d', 0]]), 100);
  assert.equal(result.normalizedEntropy, 0.5);
  assert.equal(result.coverageRate, 0.5);
  assert.deepEqual(result.zeroMatchFigures, ['c', 'd']);
  assert.deepEqual(result.lowShareFigures.map((item) => item.id), ['c', 'd']);
  assert.throws(() => summarizeDistribution(new Map([['a', 1]]), 2), /count/i);
});

const acceptedRandom = { zeroMatchCount: 0, maxPrimaryShare: 0.05, normalizedEntropy: 0.90 };
const acceptedCalibration = { samples: 120, selfMatchCount: 120, mismatches: [] };

test('acceptance enforces zero gaps, 5% share and 0.90 entropy without rounding away failures', () => {
  assert.ok(evaluateAcceptance(120, acceptedRandom, acceptedCalibration).every((check) => check.passed));
  for (const change of [
    { zeroMatchCount: 1 },
    { maxPrimaryShare: 0.05000001 },
    { normalizedEntropy: 0.89999999 },
  ]) {
    assert.ok(evaluateAcceptance(120, { ...acceptedRandom, ...change }, acceptedCalibration).some((check) => !check.passed));
  }
});

test('calibration must return each expected person, not merely cover every person', () => {
  const swapped = { samples: 120, selfMatchCount: 118, mismatches: [
    { expectedId: 'a', actualId: 'b' }, { expectedId: 'b', actualId: 'a' },
  ] };
  const checks = evaluateAcceptance(120, acceptedRandom, swapped);
  assert.equal(checks.find((check) => check.name === 'calibration.selfMatch').passed, false);
});

test('fixed seed gives reproducible independent random and calibration results', () => {
  const figures = HISTORICAL_FIGURES.slice(0, 3);
  assert.deepEqual(runAudit(figures, { sampleCount: 20, seed: 123 }), runAudit(figures, { sampleCount: 20, seed: 123 }));
});

test('uniform calibration entropy remains in [0, 1] despite floating-point accumulation', () => {
  const result = summarizeDistribution(new Map(Array.from({ length: 120 }, (_, index) => [String(index), 1])), 120);
  assert.equal(result.normalizedEntropy, 1);
});
