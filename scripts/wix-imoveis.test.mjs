import assert from 'node:assert/strict';
import test from 'node:test';

import { loadPublishedProperties, normalizeProperty } from './wix-imoveis.mjs';

test('normalizes a published CMS item and orders its own gallery', () => {
  const property = normalizeProperty({ data: {
    slug: 'casa-teste', titulo: 'Casa teste', status: 'published', publicado: true,
    descricao: '<p>Texto</p><script>unsafe</script>', caracteristicas: ['Piscina'],
    capa: { url: 'cover.jpg', altText: 'Capa' },
  } }, [
    { data: { imovelSlug: 'casa-teste', ordem: 2, imagem: { url: 'two.jpg' }, altText: 'Dois' } },
    { data: { imovelSlug: 'casa-teste', ordem: 1, imagem: { url: 'one.jpg' }, altText: 'Um' } },
  ]);

  assert.equal(property.cover, 'cover.jpg');
  assert.deepEqual(property.photos.map(photo => photo.url), ['one.jpg', 'two.jpg']);
  assert.equal(property.storyHtml, '<p>Texto</p>unsafe');
});

test('loads only published properties and queries both CMS collections', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body) });
    const collection = JSON.parse(options.body).dataCollectionId;
    return {
      ok: true,
      async json() {
        return collection === 'Imoveis'
          ? { dataItems: [{ data: { slug: 'publicada', titulo: 'Publicada', status: 'published', publicado: true, capa: { url: 'cover.jpg' }, descricao: '<p>Ok</p>' } }, { data: { slug: 'rascunho', status: 'draft', publicado: false } }] }
          : { dataItems: [{ data: { imovelSlug: 'publicada', ordem: 1, imagem: { url: 'photo.jpg' }, altText: 'Foto' } }] };
      },
    };
  };

  const properties = await loadPublishedProperties({ apiKey: 'key', siteId: 'site', fetchImpl });
  assert.deepEqual(properties.map(property => property.slug), ['publicada']);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0].body.query.paging, { limit: 100, offset: 0 });
});
