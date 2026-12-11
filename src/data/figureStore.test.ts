import test from 'node:test';
import assert from 'node:assert/strict';
import { loadFigureShard } from './figureStore';

test('failed detail requests can be retried, while successful requests stay cached', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    if (calls === 1) throw new TypeError('Temporary network failure');
    return Response.json([]);
  };
  try {
    await assert.rejects(loadFigureShard('retry-regression-fixture'), /Temporary network failure/);
    assert.deepEqual(await loadFigureShard('retry-regression-fixture'), []);
    assert.deepEqual(await loadFigureShard('retry-regression-fixture'), []);
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
