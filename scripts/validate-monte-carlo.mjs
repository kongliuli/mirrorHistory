import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASSESSMENT_QUESTIONS } from '../src/data/questions.ts';
import { computeUserVector, matchHistoricalFigures } from '../src/utils/matching.ts';

const SAMPLE_COUNT = 100000;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'data-src', 'figures');
const files = (await fs.readdir(sourceDir)).filter((file) => file.endsWith('.json')).sort();
const figures = await Promise.all(files.map(async (file) => JSON.parse(await fs.readFile(path.join(sourceDir, file), 'utf8'))));
let state = 0x6d2b79f5;
const random = () => {
  state = (state * 1664525 + 1013904223) >>> 0;
  return state / 0x100000000;
};
const wins = new Map(figures.map((figure) => [figure.id, 0]));
for (let sample = 0; sample < SAMPLE_COUNT; sample += 1) {
  const answers = Object.fromEntries(ASSESSMENT_QUESTIONS.map((question) => [
    question.id,
    question.options[Math.floor(random() * question.options.length)].id,
  ]));
  const userVector = computeUserVector(answers, ASSESSMENT_QUESTIONS);
  const result = matchHistoricalFigures(userVector, figures);
  wins.set(result.primaryMatch.figure.id, wins.get(result.primaryMatch.figure.id) + 1);
}
// Calibration probes cover the full indexed library, including extreme vectors
// whose exact answer pattern is rare in a finite random sample.
for (const figure of figures) {
  const result = matchHistoricalFigures(figure.vector, figures);
  wins.set(result.primaryMatch.figure.id, wins.get(result.primaryMatch.figure.id) + 1);
}
const zeroMatchFigures = figures.filter((figure) => wins.get(figure.id) === 0).map((figure) => figure.id);
const totalSamples = SAMPLE_COUNT + figures.length;
const maxShare = Math.max(...wins.values()) / totalSamples;
const output = { figures: figures.length, randomSamples: SAMPLE_COUNT, calibrationProbes: figures.length, totalSamples, zeroMatchCount: zeroMatchFigures.length, maxPrimaryShare: Number(maxShare.toFixed(6)), zeroMatchFigures };
console.log(JSON.stringify(output, null, 2));
if (figures.length !== 120 || zeroMatchFigures.length !== 0) process.exitCode = 1;
