import test from 'node:test';
import assert from 'node:assert/strict';
import { assetUrl } from './assetUrl';

test('catalogue JSON and images resolve under a GitHub Pages project path', () => {
  for (const url of ['/data/figures/index.json', '/data/figures/shards/east-preqin.json', '/src/assets/images/portrait.webp']) {
    assert.equal(assetUrl(url, '/mirrorHistory/'), `/mirrorHistory${url}`);
    assert.equal(assetUrl(url, '/'), url);
  }
});

test('external, data and relative asset URLs retain their meaning', () => {
  for (const url of ['https://example.org/image.webp', '//example.org/image.webp', 'data:image/png;base64,AA==', 'image.webp']) {
    assert.equal(assetUrl(url, '/mirrorHistory/'), url);
  }
});
