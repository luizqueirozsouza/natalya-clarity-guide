import assert from 'node:assert/strict';
import test from 'node:test';

import { buildImageImports, propertyToCmsData } from './migrate-imoveis.mjs';

const property = {
  slug: 'apartamento-cambui-70m2',
  titulo: 'Um novo capítulo no Cambuí',
  tipo: 'Apartamento',
  finalidade: 'Venda',
  bairro: 'Cambuí',
  cidade: 'Campinas/SP',
  preco: 450000,
  area: 70,
  areaRotulo: 'Área informada',
  quartos: 2,
  suites: null,
  vagas: 1,
  destaque: true,
  resumo: 'Apartamento acolhedor.',
  descricao: '<p>Descrição.</p>',
  ficha: { Condomínio: 'R$ 612/mês' },
  caracteristicas: ['Sacada'],
  capaAlt: 'Sala do apartamento',
  photos: [
    { file: 'apartamento-70m2-cambui-campinas-01.jpg', alt: 'Sala do apartamento' },
    { file: 'apartamento-70m2-cambui-campinas-02.jpg', alt: 'Sacada do apartamento' },
  ],
};

test('maps a local property into a published CMS item without changing values', () => {
  const result = propertyToCmsData(property, {
    now: '2026-09-19T00:00:00.000Z',
    cover: { id: 'media-1', url: 'https://wixstatic.com/1.jpg', altText: 'Sala do apartamento' },
  });

  assert.equal(result.data.slug, property.slug);
  assert.equal(result.data.preco, 450000);
  assert.equal(result.data.status, 'published');
  assert.equal(result.data.publicado, true);
  assert.deepEqual(result.data.capa, { id: 'media-1', url: 'https://wixstatic.com/1.jpg', altText: 'Sala do apartamento' });
});

test('builds public image import requests with stable source metadata', () => {
  const requests = buildImageImports([property], 'https://example.com');

  assert.equal(requests.length, 2);
  assert.equal(requests[0].mediaType, 'IMAGE');
  assert.equal(requests[0].private, false);
  assert.match(requests[0].url, /assets\/imoveis\/apartamento-cambui-70m2\/apartamento-70m2-cambui-campinas-01\.jpg$/);
  assert.deepEqual(requests[0].externalInfo.externalIds, [property.slug, property.photos[0].file]);
});
