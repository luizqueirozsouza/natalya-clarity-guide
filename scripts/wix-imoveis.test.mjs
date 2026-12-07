import assert from 'node:assert/strict';
import test from 'node:test';

import { loadPublishedProperties, normalizeProperty, sortPropertiesNewestFirst } from './wix-imoveis.mjs';

test('normalizes a published CMS item and orders its own gallery', () => {
  const property = normalizeProperty({ data: {
    slug: 'casa-teste', titulo: 'Casa teste', status: 'published', publicado: true,
    descricao: '<p>Texto</p><script>unsafe</script>',
    capa: { url: 'cover.jpg', altText: 'Capa' },
  } }, [
    { data: { imovelSlug: 'casa-teste', ordem: 2, imagem: { url: 'two.jpg' }, altText: 'Dois' } },
    { data: { imovelSlug: 'casa-teste', ordem: 1, imagem: { url: 'one.jpg' }, altText: 'Um' } },
  ]);

  assert.equal(property.cover, 'cover.jpg');
  assert.deepEqual(property.photos.map(photo => photo.url), ['one.jpg', 'two.jpg']);
  assert.equal(property.storyHtml, '<p>Texto</p>unsafe');
});

test('uses a valid cover even when no gallery records exist', () => {
  const property = normalizeProperty({ data: {
    slug: 'casa-sem-galeria', titulo: 'Casa sem galeria',
    capa: { url: 'cover-only.jpg', altText: 'Capa' },
  } }, []);

  assert.equal(property.cover, 'cover-only.jpg');
  assert.deepEqual(property.photos, []);
});

test('loads only published properties and queries both CMS collections', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body) });
    const collection = JSON.parse(options.body).dataCollectionId;
    return new Response(JSON.stringify({
      dataItems: collection === 'Imoveis'
        ? [{ data: { slug: 'publicada', titulo: 'Publicada', status: 'published', publicado: true, capa: { url: 'cover.jpg' } } }, { data: { slug: 'rascunho', status: 'draft', publicado: false } }]
        : [{ data: { imovelSlug: 'publicada', ordem: 1, imagem: { url: 'photo.jpg' }, altText: 'Foto' } }],
      pagingMetadata: { total: collection === 'Imoveis' ? 2 : 1 },
    }), { status: 200, headers: { 'content-type': 'application/json' } });
  };

  const properties = await loadPublishedProperties({ apiKey: 'key', siteId: 'site', fetchImpl });
  assert.deepEqual(properties.map(property => property.slug), ['publicada']);
  assert.equal(calls.length, 2);
  const propertyQuery = calls.find(call => call.body.dataCollectionId === 'Imoveis');
  assert.deepEqual(propertyQuery.body.query.paging, { limit: 100, offset: 0 });
  assert.equal(propertyQuery.body.returnTotalCount, true);
});

test('paginates through every CMS page', async () => {
  const calls = [];
  const fetchImpl = async (_url, options) => {
    const body = JSON.parse(options.body);
    calls.push(body);
    const start = body.query.paging.offset;
    const items = Array.from({ length: start === 0 ? 100 : 1 }, (_, index) => {
      const n = start + index + 1;
      return { data: { slug: `imovel-${n}`, titulo: `Imovel ${n}`, status: 'published', publicado: true, capa: { url: `cover-${n}.jpg` } } };
    });
    return new Response(JSON.stringify({ dataItems: items, pagingMetadata: { total: 101 } }), {
      status: 200, headers: { 'content-type': 'application/json' },
    });
  };

  const properties = await loadPublishedProperties({ apiKey: 'key', siteId: 'site', fetchImpl });
  assert.equal(properties.length, 101);
  assert.deepEqual(calls.filter(call => call.dataCollectionId === 'Imoveis').map(call => call.query.paging.offset), [0, 100]);
});

test('does not expose unpublished items even when a cover exists', async () => {
  const fetchImpl = async (_url, options) => {
    const collection = JSON.parse(options.body).dataCollectionId;
    const dataItems = collection === 'Imoveis'
      ? [{ data: { slug: 'pausado', titulo: 'Pausado', status: 'paused', publicado: false, capa: { url: 'cover.jpg' } } }]
      : [];
    return new Response(JSON.stringify({ dataItems, pagingMetadata: { total: dataItems.length } }), {
      status: 200, headers: { 'content-type': 'application/json' },
    });
  };

  assert.deepEqual(await loadPublishedProperties({ apiKey: 'key', siteId: 'site', fetchImpl }), []);
});


test('sorts published properties by publication date and falls back to creation date', () => {
  const properties = [
    {
      slug: 'old-property-updated-lately',
      _createdDate: { $date: '2026-09-01T00:00:00.000Z' },
      _updatedDate: { $date: '2026-12-06T00:00:00.000Z' },
    },
    {
      slug: 'new-property-without-publication-date',
      _createdDate: { $date: '2026-12-07T00:00:00.000Z' },
    },
    {
      slug: 'published-most-recently',
      dataPublicacao: { $date: '2026-12-08T00:00:00.000Z' },
      _createdDate: { $date: '2026-12-01T00:00:00.000Z' },
    },
    {
      slug: 'published-before-new-property',
      dataPublicacao: '2026-12-05T00:00:00.000Z',
      _createdDate: { $date: '2026-12-04T00:00:00.000Z' },
    },
  ];

  assert.deepEqual(
    sortPropertiesNewestFirst(properties).map(property => property.slug),
    [
      'published-most-recently',
      'new-property-without-publication-date',
      'published-before-new-property',
      'old-property-updated-lately',
    ]
  );
  assert.deepEqual(properties.map(property => property.slug), [
    'old-property-updated-lately',
    'new-property-without-publication-date',
    'published-most-recently',
    'published-before-new-property',
  ]);
});

test('homepage selection takes only the three newest properties', () => {
  const properties = Array.from({ length: 5 }, (_, index) => ({
    slug: `property-${index + 1}`,
    _createdDate: { $date: `2026-12-0${index + 1}T00:00:00.000Z` },
  }));

  assert.deepEqual(
    sortPropertiesNewestFirst(properties).slice(0, 3).map(property => property.slug),
    ['property-5', 'property-4', 'property-3']
  );
});
