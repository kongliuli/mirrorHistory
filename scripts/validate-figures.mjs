import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'data-src', 'figures');
const files = (await fs.readdir(sourceDir)).filter((file) => file.endsWith('.json')).sort();
const dimensions = ['reason', 'order', 'social', 'drive', 'empathy', 'risk'];
const ids = new Set();
const accessions = new Set();
const figures = [];
const errors = [];
const fail = (file, message) => errors.push(`${file}: ${message}`);

for (const file of files) {
  let figure;
  try {
    figure = JSON.parse(await fs.readFile(path.join(sourceDir, file), 'utf8'));
  } catch (error) {
    fail(file, `invalid JSON (${error.message})`);
    continue;
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(figure.id ?? '')) fail(file, 'id must be kebab-case');
  if (ids.has(figure.id)) fail(file, 'duplicate id');
  if (accessions.has(figure.accessionNo)) fail(file, 'duplicate accessionNo');
  ids.add(figure.id);
  accessions.add(figure.accessionNo);
  for (const field of ['name', 'englishName', 'era', 'lifespan', 'culture', 'role', 'archetype', 'summary', 'quote', 'quoteSource']) {
    if (!figure[field]) fail(file, `missing ${field}`);
  }
  for (const key of dimensions) {
    const value = figure.vector?.[key];
    if (!Number.isInteger(value) || value < 5 || value > 95) fail(file, `vector.${key} must be an integer in [5, 95]`);
    if (!figure.dimensionNotes?.[key]) fail(file, `missing dimensionNotes.${key}`);
  }
  if (!Array.isArray(figure.biographyMilestones) || figure.biographyMilestones.length !== 3) fail(file, 'biographyMilestones must contain exactly 3 items');
  if (!Array.isArray(figure.strengths) || figure.strengths.length < 2) fail(file, 'strengths must contain at least 2 items');
  if (!Array.isArray(figure.blindSpots) || figure.blindSpots.length < 2) fail(file, 'blindSpots must contain at least 2 items');
  if ([figure.summary, ...(figure.biographyMilestones ?? []).map((item) => item.detail)].some((text) => text.length > 280)) fail(file, 'summary and milestone details must be <= 280 chars');
  figures.push(figure);
}

for (const figure of figures) {
  for (const id of figure.counterpartIds ?? []) {
    if (!ids.has(id)) fail(figure.id, `counterpart ${id} does not exist`);
    if (id === figure.id) fail(figure.id, 'cannot reference itself');
    const counterpart = figures.find((candidate) => candidate.id === id);
    if (!counterpart?.counterpartIds?.includes(figure.id)) fail(figure.id, `counterpart ${id} is not bidirectional`);
  }
}
if (figures.length !== 120) fail('library', `expected 120 figures, found ${figures.length}`);
if (figures.filter((figure) => figure.culture === 'east').length !== 60) fail('library', 'expected 60 east figures');
if (figures.filter((figure) => figure.culture === 'west').length !== 60) fail('library', 'expected 60 west figures');
if (figures.filter((figure) => figure.gender === 'F').length !== 36) fail('library', 'expected 36 women');
for (let i = 0; i < figures.length; i += 1) {
  for (let j = i + 1; j < figures.length; j += 1) {
    const a = figures[i];
    const b = figures[j];
    const distance = Math.sqrt(dimensions.reduce((sum, key) => sum + (a.vector[key] - b.vector[key]) ** 2, 0));
    if (distance < 19 || (a.culture === b.culture && distance < 20)) fail(`${a.id}/${b.id}`, `distance ${distance.toFixed(2)} is below threshold`);
  }
}

if (errors.length) {
  console.error(errors.map((error) => `ERROR ${error}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Validated ${figures.length} figures: schema, links, and distance gates passed.`);
}
