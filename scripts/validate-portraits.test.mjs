import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { HISTORICAL_FIGURES } from '../src/data/figures.ts';

test('bootstrap figures use the same reviewed historical images as the full catalogue', async () => {
  const credits = JSON.parse(await fs.readFile(new URL('../public/portraits/credits.json', import.meta.url), 'utf8'));
  for (const figure of HISTORICAL_FIGURES) {
    const credit = credits.entries.find((item) => item.id === figure.id);
    assert.ok(credit, `No credit for bootstrap figure ${figure.id}`);
    assert.equal(figure.portraitUrl, credit.portraitUrl);
    assert.equal(figure.portraitKindLabel, credit.kindLabel);
    assert.match(figure.portraitUrl, /^\/portraits\/[a-z0-9-]+\.(jpg|png|webp)$/);
    await fs.access(new URL(`../public${figure.portraitUrl}`, import.meta.url));
  }
});
