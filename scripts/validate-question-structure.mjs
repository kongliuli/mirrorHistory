import { ASSESSMENT_QUESTIONS } from '../src/data/questions.ts';
import { DIMENSION_KEYS } from '../src/data/dimensions.ts';

const SAMPLE_COUNT = 20000;
let state = 0x51f15e;
const random = () => {
  state = (state * 1664525 + 1013904223) >>> 0;
  return state / 0x100000000;
};

const samples = Array.from({ length: SAMPLE_COUNT }, () => {
  const vector = Object.fromEntries(DIMENSION_KEYS.map((key) => [key, 0]));
  for (const question of ASSESSMENT_QUESTIONS) {
    const option = question.options[Math.floor(random() * question.options.length)];
    for (const key of DIMENSION_KEYS) vector[key] += option.deltas[key] ?? 0;
  }
  return DIMENSION_KEYS.map((key) => vector[key]);
});

const means = DIMENSION_KEYS.map((_, index) => samples.reduce((sum, row) => sum + row[index], 0) / SAMPLE_COUNT);
const covariance = DIMENSION_KEYS.map((_, i) => DIMENSION_KEYS.map((__, j) => (
  samples.reduce((sum, row) => sum + (row[i] - means[i]) * (row[j] - means[j]), 0) / (SAMPLE_COUNT - 1)
)));
const correlations = [];
for (let i = 0; i < DIMENSION_KEYS.length; i += 1) {
  for (let j = i + 1; j < DIMENSION_KEYS.length; j += 1) {
    correlations.push(covariance[i][j] / Math.sqrt(covariance[i][i] * covariance[j][j]));
  }
}

function eigenvalues(matrix) {
  const a = matrix.map((row) => [...row]);
  for (let iteration = 0; iteration < 100; iteration += 1) {
    let p = 0;
    let q = 1;
    let largest = Math.abs(a[p][q]);
    for (let i = 0; i < a.length; i += 1) {
      for (let j = i + 1; j < a.length; j += 1) {
        if (Math.abs(a[i][j]) > largest) {
          largest = Math.abs(a[i][j]);
          p = i;
          q = j;
        }
      }
    }
    if (largest < 1e-10) break;
    const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
    const t = Math.sign(theta) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
    const c = 1 / Math.sqrt(t * t + 1);
    const s = t * c;
    const app = a[p][p];
    const aqq = a[q][q];
    const apq = a[p][q];
    a[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
    a[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
    a[p][q] = 0;
    a[q][p] = 0;
    for (let k = 0; k < a.length; k += 1) {
      if (k === p || k === q) continue;
      const akp = a[k][p];
      const akq = a[k][q];
      a[k][p] = c * akp - s * akq;
      a[p][k] = a[k][p];
      a[k][q] = s * akp + c * akq;
      a[q][k] = a[k][q];
    }
  }
  return a.map((row, index) => row[index]);
}

const eigen = eigenvalues(covariance);
const participationRatio = eigen.reduce((sum, value) => sum + value, 0) ** 2 / eigen.reduce((sum, value) => sum + value ** 2, 0);
const maxOffDiagonalCorrelation = Math.max(...correlations.map((value) => Math.abs(value)));

console.log(JSON.stringify({
  questions: ASSESSMENT_QUESTIONS.length,
  samples: SAMPLE_COUNT,
  maxOffDiagonalCorrelation: Number(maxOffDiagonalCorrelation.toFixed(6)),
  pcaEffectiveDimension: Number(participationRatio.toFixed(6)),
}, null, 2));

if (maxOffDiagonalCorrelation > 0.25 || participationRatio < 5) process.exitCode = 1;
