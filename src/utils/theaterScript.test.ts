import test from 'node:test';
import assert from 'node:assert/strict';
import { HISTORICAL_FIGURES } from '../data/figures';
import { compareUserWithFigure } from './matching';
import { buildTheaterScript } from './theaterScript';
import type { PersonalityVector } from '../types';

test('buildTheaterScript produces complete 4-act theatrical script for every historical figure', () => {
  const sampleVector: PersonalityVector = {
    reason: 64,
    order: 72,
    social: 41,
    drive: 78,
    empathy: 62,
    risk: 58,
  };

  for (const figure of HISTORICAL_FIGURES) {
    const report = compareUserWithFigure(sampleVector, figure);
    const script = buildTheaterScript(report);

    assert.equal(script.overtureLines.length, 3, `${figure.id} should have 3 overture lines`);
    assert.ok(script.stageDirection.includes(figure.name));
    assert.ok(script.entranceMonologue.includes(figure.quote));
    assert.ok(script.resonanceScript.length > 20);
    assert.ok(script.divergenceScript.length > 20);
    assert.equal(script.crossroadsChoices.length, 2);
    assert.notEqual(
      script.crossroadsChoices[0].endingNarrative,
      script.crossroadsChoices[1].endingNarrative
    );
  }
});
