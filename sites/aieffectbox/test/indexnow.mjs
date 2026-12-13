import assert from 'node:assert/strict';
import test from 'node:test';
import { changes, publicPages } from '../indexnow.mjs';

const entry = (url) => `<url><loc>${url}</loc><lastmod>2026-12-13</lastmod></url>`;
const root = entry('https://aieffectbox.com');
test('submits public changes only once', () => {
  const current = publicPages(root + entry('https://aieffectbox.com/watch/effect/clip'));
  assert.deepEqual(changes(current, publicPages(root)), ['https://aieffectbox.com/watch/effect/clip']);
  assert.deepEqual(changes(current, current), []);
});
test('rejects unexpected, private and external URLs', () => {
  for (const path of [
    '/api/jobs',
    '/dashboard',
    '/login',
    '/billing/return',
    '/watch/example/sample?user=1',
    '.example.org/',
  ])
    assert.throws(() => publicPages(root + entry('https://aieffectbox.com' + path)));
  assert.throws(() => publicPages(''));
});
