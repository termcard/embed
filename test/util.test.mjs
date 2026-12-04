import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig } from 'termcard/browser';
import { pickLanguage, qrSvg } from '../src/util.js';

const card = (language) => normalizeConfig({ name: 'Jane Doe', email: 'jane@example.com', language });

test('the visitor gets their own language when the card has it', () => {
  const c = card({ available: ['en', 'tr', 'ko'] });
  assert.equal(pickLanguage(c, null, ['ko-KR', 'en']), 'ko');
  assert.equal(pickLanguage(c, 'auto', ['tr']), 'tr');
  assert.equal(pickLanguage(c, null, ['fr-FR']), 'en');
});

test('a lang attribute wins, and a fixed default wins over the browser', () => {
  assert.equal(pickLanguage(card({ available: ['en', 'tr'] }), 'tr', ['en']), 'tr');
  assert.equal(pickLanguage(card({ available: ['en', 'tr'] }), 'de', ['tr']), 'tr', 'unknown lang falls back');
  assert.equal(pickLanguage(card({ default: 'tr', available: ['en', 'tr'] }), null, ['en']), 'tr');
});

test('QR codes are SVG with a quiet zone', () => {
  const svg = qrSvg([[true, false], [false, true]]);
  assert.match(svg, /viewBox="0 0 10 10"/);
  assert.match(svg, /M4 4h1v1h-1zM5 5h1v1h-1z/);
});
