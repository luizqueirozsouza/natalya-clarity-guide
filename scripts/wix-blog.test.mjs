import assert from 'node:assert/strict';
import test from 'node:test';

import { loadPublishedPosts, normalizePost } from './wix-blog.mjs';

const post = {
  id: 'post-1',
  title: 'Como preparar seu imóvel para a venda',
  slug: 'preparar-imovel-venda',
  excerpt: 'Um guia claro para começar a venda.',
  firstPublishedDate: '2026-09-18T12:00:00.000Z',
  url: { base: 'example.wixsite.com', path: '/post/preparar-imovel-venda' },
  categoryIds: ['category-1'],
  media: {
    displayed: true,
    custom: true,
    altText: 'Sala iluminada',
    image: { url: 'https://static.wixstatic.com/media/cover.jpg', altText: 'Sala iluminada' },
  },
  richContent: {
    nodes: [
      {
        type: 'PARAGRAPH',
        nodes: [{ type: 'TEXT', textData: { text: 'Organizar o imóvel é o primeiro passo.', decorations: [] } }],
        paragraphData: {},
      },
      {
        type: 'HEADING',
        nodes: [{ type: 'TEXT', textData: { text: 'Comece pelo essencial', decorations: [] } }],
        headingData: { level: 2 },
      },
      {
        type: 'PARAGRAPH',
        nodes: [{ type: 'TEXT', textData: { text: '<script>alert(1)</script>', decorations: [] } }],
        paragraphData: {},
      },
    ],
  },
};

test('normalizes a published post into the fields used by templates', () => {
  const result = normalizePost(post);

  assert.deepEqual(result, {
    slug: 'preparar-imovel-venda',
    title: 'Como preparar seu imóvel para a venda',
    excerpt: 'Um guia claro para começar a venda.',
    html: '<p>Organizar o imóvel é o primeiro passo.</p><h2>Comece pelo essencial</h2><p>&lt;script&gt;alert(1)&lt;/script&gt;</p>',
    publishedDate: '2026-09-18T12:00:00.000Z',
    category: '',
    cover: 'https://static.wixstatic.com/media/cover.jpg',
    coverAlt: 'Sala iluminada',
    url: '/blog/preparar-imovel-venda/',
  });
});

test('does not invent optional post content', () => {
  const result = normalizePost({ title: 'Sem capa', slug: 'sem-capa', richContent: { nodes: [] } });

  assert.equal(result.cover, '');
  assert.equal(result.coverAlt, '');
  assert.equal(result.category, '');
  assert.equal(result.excerpt, '');
  assert.equal(result.html, '');
});

test('normalizes the Wix Blog media.wixMedia.image cover shape', () => {
  const result = normalizePost({
    title: 'Artigo com capa Wix',
    slug: 'artigo-com-capa-wix',
    media: {
      wixMedia: {
        image: {
          url: 'https://static.wixstatic.com/media/wix-cover.jpg',
          altText: 'Fachada de imóvel',
        },
      },
      altText: 'Fachada de imóvel',
    },
  });

  assert.equal(result.cover, 'https://static.wixstatic.com/media/wix-cover.jpg');
  assert.equal(result.coverAlt, 'Fachada de imóvel');
});

test('loads published posts with bounded paging and Wix authorization', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({ posts: [post], metaData: { total: 1 } }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  const result = await loadPublishedPosts({ apiKey: 'secret', siteId: 'site-1', fetchImpl });

  assert.equal(result.length, 1);
  assert.equal(result[0].slug, 'preparar-imovel-venda');
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /paging\.limit=100/);
  assert.match(calls[0].url, /fieldsets=URL/);
  assert.equal(calls[0].options.headers.Authorization, 'secret');
  assert.equal(calls[0].options.headers['wix-site-id'], 'site-1');
});

test('reports Wix Blog HTTP failures clearly', async () => {
  await assert.rejects(
    () => loadPublishedPosts({
      apiKey: 'secret',
      siteId: 'site-1',
      fetchImpl: async () => new Response('upstream failed', { status: 503 }),
    }),
    /Wix Blog request failed \(503\)/
  );
});
