import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const css = await readFile(new URL('../site/assets/css/site.css', import.meta.url), 'utf8');
const layout = await readFile(new URL('../site/templates/layout.html', import.meta.url), 'utf8');

test('uses the Aura reference fonts as the project typography contract', () => {
  assert.match(layout, /family=DM\+Serif\+Display/);
  assert.match(layout, /family=Manrope/);
  assert.match(css, /--display:\s*'DM Serif Display'/);
  assert.match(css, /--body:\s*'Manrope'/);
});

test('uses the Aura reference palette as the project color contract', () => {
  for (const token of ['#f5f2ec', '#fff', '#2b2a26', '#5c594f', '#dcd0b8', '#a3833e', '#d6c6a4', '#d2cabc']) {
    assert.match(css, new RegExp(token, 'i'));
  }
});
