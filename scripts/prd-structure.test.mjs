import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const readTemplate = name => readFile(new URL(`../site/templates/${name}.html`, import.meta.url), 'utf8');
const [header, home, footer, blog, build] = await Promise.all([
  readTemplate('header'),
  readTemplate('home'),
  readTemplate('footer'),
  readTemplate('blog'),
  readFile(new URL('./build.mjs', import.meta.url), 'utf8'),
]);

test('header follows the PRD brand architecture', () => {
  for (const label of ['Imóveis', 'Sobre', 'EMINÉ', 'Conteúdos', 'Depoimentos', 'Fale comigo']) {
    assert.match(header, new RegExp(label));
  }
  assert.doesNotMatch(header, /Consultoria e formação/);
});

test('home uses the strategic hero and preserves the narrative order', () => {
  assert.match(home, /Mais do que imóveis\.<br>Decisões bem conduzidas\./);
  assert.match(home, /Imobiliário · Educação · Estratégia/i);
  for (const phrase of [
    'Escolhas importantes',
    'Uma carreira construída',
    'Experiência traz repertório.',
    'Do improviso',
    'Conhecimento que',
    'À altura da confiança',
  ]) assert.match(home, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));

  assert.ok(home.indexOf('id="ajuda"') < home.indexOf('id="emine"'));
  assert.ok(home.indexOf('id="emine"') < home.indexOf('id="conteudos"'));
});

test('footer contains the legal identifiers from the PRD', () => {
  assert.match(footer, /CNPJ: 53\.587\.107\/0001-44/);
  assert.match(footer, /CRECI: 45\.622-J/);
});

test('content page names the three editorial fronts', () => {
  assert.match(blog, /1 Minuto de Consultoria/);
  assert.match(blog, /Mercado (?:&|&amp;) Carreira/);
  assert.match(blog, /Artigos/);
});

test('home keeps a dynamic slot for published articles', () => {
  assert.match(home, /\{\{recentPosts\}\}/);
});

test('build groups FAQ entries by the two strategic fronts', () => {
  assert.match(build, /faq\.reduce/);
  assert.match(build, /categoria/);
  assert.match(build, /title: 'Conteúdos \| Natalia Heiderich'/);
});
