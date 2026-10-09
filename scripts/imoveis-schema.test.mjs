import assert from 'node:assert/strict';
import test from 'node:test';

import { validatePropertyDraft } from './imoveis-schema.mjs';

const completeProperty = {
  titulo: 'Apartamento amplo no Cambuí',
  slug: 'apartamento-amplo-cambui',
  tipo: 'Apartamento',
  finalidade: 'Venda',
  cidade: 'Campinas/SP',
  bairro: 'Cambuí',
  resumo: 'Apartamento com ambientes amplos e boa iluminação.',
  descricao: '<p>Descrição completa do imóvel.</p>',
  area: 120,
  preco: 850000,
  capa: { id: 'cover-1', altText: 'Sala do apartamento' },
  galeria: [{ id: 'cover-1', altText: 'Sala do apartamento', ordem: 1 }],
};

test('blocks publication and reports required fields for an empty draft', () => {
  const result = validatePropertyDraft({ status: 'draft' });

  assert.equal(result.canPublish, false);
  assert.ok(result.missingRequired.includes('titulo'));
  assert.ok(result.missingRequired.includes('capa'));
  assert.match(result.nextAction, /preencha/i);
});

test('allows publication for a complete property', () => {
  const result = validatePropertyDraft({ ...completeProperty, status: 'draft' });

  assert.equal(result.canPublish, true);
  assert.deepEqual(result.missingRequired, []);
  assert.deepEqual(result.invalidFields, []);
});

test('reports invalid numeric fields without inventing values', () => {
  const result = validatePropertyDraft({ ...completeProperty, preco: '850000' });

  assert.equal(result.canPublish, false);
  assert.ok(result.invalidFields.includes('preco'));
  assert.match(result.nextAction, /corrija/i);
});

test('requires alt text on the cover and gallery images', () => {
  const result = validatePropertyDraft({
    ...completeProperty,
    capa: { id: 'cover-1', altText: '' },
    galeria: [{ id: 'cover-1', altText: '', ordem: 1 }],
  });

  assert.equal(result.canPublish, false);
  assert.ok(result.missingRequired.includes('capa.altText'));
  assert.ok(result.missingRequired.includes('galeria.altText'));
});
