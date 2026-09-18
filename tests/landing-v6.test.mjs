import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

test('home communicates the V6 hierarchy without bypassing qualification', () => {
  execFileSync(process.execPath, ['scripts/build.mjs'], { encoding: 'utf8' });

  const home = readFileSync('dist/index.html', 'utf8');

  assert.match(home, /Mais do que imóveis\.(?:<br>)?\s*Decisões bem conduzidas\./);
  assert.match(home, /href="\/atendimento\/venda\/"[^>]*>Quero vender meu imóvel/);
  assert.match(home, /href="\/#emine">EMINÉ<\/a>/);
  assert.match(home, /Do improviso\s*<br>\s*ao\s*<em>método\.<\/em>/);
  assert.match(home, /<h3>Imobiliário<\/h3>/);
  assert.match(home, /<h3>EMINÉ<\/h3>/);
  assert.match(home, /CNPJ: 53\.587\.107\/0001-44/);
  assert.match(home, /CRECI: 45\.622-J/);
  assert.doesNotMatch(home, /wa\.me|api\.whatsapp/i);
  assert.doesNotMatch(home, /href="#conteudos">Ver todos os conteúdos/);
  assert.ok(existsSync('dist/assets/images/depoimento.jpeg'));
});

test('brand descriptor can wrap on narrow screens', () => {
  const css = readFileSync('site/assets/css/site.css', 'utf8');

  assert.match(css, /\.brand-lockup\s*\{[^}]*white-space:\s*normal;/);
  assert.match(css, /\.emine-intro img\s*\{[^}]*height:\s*auto;/);
});
