const BLOG_POSTS_URL = 'https://www.wixapis.com/v3/posts';

const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  "'": '&#39;',
  '"': '&quot;',
}[character]));

const slugify = value => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 100);

function textNode(node) {
  let text = escapeHtml(node?.textData?.text || '');
  for (const decoration of node?.textData?.decorations || []) {
    const type = decoration?.type;
    if (type === 'BOLD') text = `<strong>${text}</strong>`;
    if (type === 'ITALIC') text = `<em>${text}</em>`;
  }
  return text;
}

function renderNodes(nodes = []) {
  return nodes.map(renderNode).join('');
}

function renderNode(node = {}) {
  const children = renderNodes(node.nodes);
  switch (node.type) {
    case 'TEXT':
      return textNode(node);
    case 'PARAGRAPH':
      return `<p>${children}</p>`;
    case 'HEADING': {
      const level = Math.min(6, Math.max(2, Number(node.headingData?.level) || 2));
      return `<h${level}>${children}</h${level}>`;
    }
    case 'BLOCKQUOTE':
      return `<blockquote>${children}</blockquote>`;
    case 'BULLETED_LIST':
      return `<ul>${children}</ul>`;
    case 'ORDERED_LIST':
      return `<ol>${children}</ol>`;
    case 'LIST_ITEM':
      return `<li>${children}</li>`;
    case 'IMAGE': {
      const image = node.imageData?.image;
      const src = image?.src?.url || image?.src?.id || '';
      if (!src) return '';
      return `<img src="${escapeHtml(src)}" alt="${escapeHtml(node.imageData?.altText)}" loading="lazy">`;
    }
    default:
      return children;
  }
}

function imageData(post) {
  return post.media?.image || post.media?.wixMedia?.image || post.media?.media?.image || post.heroImage || {};
}

export function normalizePost(post = {}) {
  const slug = slugify(post.slug || post.title);
  const cover = imageData(post);
  const coverUrl = cover.url || '';
  const coverAlt = post.media?.altText || cover.altText || '';
  const html = renderNodes(post.richContent?.nodes);

  return {
    slug,
    title: String(post.title || '').trim(),
    excerpt: String(post.excerpt || '').trim(),
    html,
    publishedDate: post.firstPublishedDate || '',
    category: '',
    cover: coverUrl,
    coverAlt,
    url: `/blog/${slug}/`,
  };
}

export async function loadPublishedPosts({ apiKey, siteId, fetchImpl = fetch }) {
  if (!apiKey) throw new Error('WIX_API_KEY is required for the Wix Blog build');
  if (!siteId) throw new Error('WIX_SITE_ID is required for the Wix Blog build');

  const params = new URLSearchParams();
  params.set('paging.limit', '100');
  params.set('sort', 'PUBLISHED_DATE_DESC');
  params.append('fieldsets', 'URL');
  params.append('fieldsets', 'RICH_CONTENT');
  const response = await fetchImpl(`${BLOG_POSTS_URL}?${params}`, {
    headers: {
      Authorization: apiKey,
      'wix-site-id': siteId,
    },
  });

  if (!response.ok) {
    throw new Error(`Wix Blog request failed (${response.status})`);
  }

  const payload = await response.json();
  if (!Array.isArray(payload.posts)) throw new Error('Wix Blog response did not contain posts');

  return payload.posts
    .map(normalizePost)
    .filter(post => post.title && post.slug);
}
