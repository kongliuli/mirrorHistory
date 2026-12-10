import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORICAL_FIGURES } from '../src/data/figures.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'data-src', 'figures');
await fs.mkdir(out, { recursive: true });
for (const figure of HISTORICAL_FIGURES) {
  await fs.writeFile(path.join(out, `${figure.id}.json`), `${JSON.stringify(figure, null, 2)}\n`);
}
console.log(`Migrated ${HISTORICAL_FIGURES.length} figures to ${out}`);
