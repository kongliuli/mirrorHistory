import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'data-src', 'figures');
const outputDir = path.join(root, 'public', 'data', 'figures');
const shardDir = path.join(outputDir, 'shards');
const dimensions = ['reason', 'order', 'social', 'drive', 'empathy', 'risk'];
const shardFor = (figure) => `${figure.culture}-${figure.eraGroup ?? (figure.culture === 'east' ? 'ming-modern' : 'modern-pol-art-phil')}`;
const files = (await fs.readdir(sourceDir)).filter((file) => file.endsWith('.json')).sort();
const figures = await Promise.all(files.map(async (file) => JSON.parse(await fs.readFile(path.join(sourceDir, file), 'utf8'))));
const contentHash = crypto.createHash('sha256').update(JSON.stringify(figures)).digest('hex').slice(0, 16);
const mean = Object.fromEntries(dimensions.map((key) => [key, figures.reduce((sum, figure) => sum + figure.vector[key], 0) / figures.length]));
const standardDeviation = Object.fromEntries(dimensions.map((key) => {
  const variance = figures.reduce((sum, figure) => sum + (figure.vector[key] - mean[key]) ** 2, 0) / figures.length;
  return [key, Math.sqrt(variance)];
}));
const indexFigures = figures.map(({ quote, quoteSource, summary, biographyMilestones, strengths, blindSpots, dimensionNotes, evidenceSource, alternativeArchetype, ...index }) => ({
  ...index,
  shardId: shardFor(index),
}));
const shards = new Map();
for (const figure of figures) {
  const shardId = shardFor(figure);
  if (!shards.has(shardId)) shards.set(shardId, []);
  shards.get(shardId).push(figure);
}
await fs.rm(shardDir, { recursive: true, force: true });
await fs.mkdir(shardDir, { recursive: true });
await fs.writeFile(path.join(outputDir, 'index.json'), `${JSON.stringify({ version: 1, generatedAt: new Date().toISOString(), contentHash, figures: indexFigures, stats: { mean, standardDeviation } })}\n`);
for (const [shardId, items] of shards) await fs.writeFile(path.join(shardDir, `${shardId}.json`), `${JSON.stringify(items)}\n`);
console.log(`Built ${figures.length} figures into index.json and ${shards.size} shards.`);
