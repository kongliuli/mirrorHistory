import test from 'node:test';
import assert from 'node:assert/strict';
import { ASSESSMENT_QUESTIONS } from './questions';
import { DIMENSION_KEYS } from './dimensions';

function covariance(matrix: number[][]): number[][] {
  const n = matrix.length;
  const means = DIMENSION_KEYS.map((_, index) => matrix.reduce((sum, row) => sum + row[index], 0) / n);
  return DIMENSION_KEYS.map((_, i) => DIMENSION_KEYS.map((__, j) => matrix.reduce((sum, row) => sum + (row[i] - means[i]) * (row[j] - means[j]), 0) / (n - 1)));
}

test('deep question bank has 18 questions and orthogonal random structure', () => {
  assert.equal(ASSESSMENT_QUESTIONS.length, 18);
  const samples = Array.from({ length: 20000 }, () => ASSESSMENT_QUESTIONS.map((question) => {
    const option = question.options[Math.floor(Math.random() * question.options.length)];
    return DIMENSION_KEYS.map((key) => option.deltas[key] ?? 0);
  }).reduce((vector, values) => vector.map((value, index) => value + values[index]), DIMENSION_KEYS.map(() => 0)));
  const matrix = covariance(samples);
  const diagonal = matrix.map((row, index) => Math.sqrt(row[index]));
  for (let i = 0; i < DIMENSION_KEYS.length; i += 1) {
    for (let j = i + 1; j < DIMENSION_KEYS.length; j += 1) {
      const correlation = matrix[i][j] / (diagonal[i] * diagonal[j]);
      assert.ok(Math.abs(correlation) <= 0.25, `${DIMENSION_KEYS[i]}/${DIMENSION_KEYS[j]} correlation=${correlation}`);
    }
  }
  const eigenvalues = DIMENSION_KEYS.map((_, index) => matrix[index][index]);
  const participationRatio = eigenvalues.reduce((sum, value) => sum + value, 0) ** 2 / eigenvalues.reduce((sum, value) => sum + value ** 2, 0);
  assert.ok(participationRatio >= 5, `PCA effective dimension=${participationRatio}`);
});
