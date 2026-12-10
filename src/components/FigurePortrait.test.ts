import test from 'node:test';
import assert from 'node:assert/strict';
import { getPortraitPresentation } from './FigurePortrait';

test('portrait falls back to the archival monogram when no portrait is cached', () => {
  assert.equal(getPortraitPresentation({ portraitUrl: undefined }, false), 'monogram');
});

test('portrait falls back to the archival monogram after an image load error', () => {
  assert.equal(getPortraitPresentation({ portraitUrl: '/portraits/missing.webp' }, true), 'monogram');
});

test('portrait uses the image when a portrait URL loads', () => {
  assert.equal(getPortraitPresentation({ portraitUrl: '/portraits/curated.webp' }, false), 'image');
});
