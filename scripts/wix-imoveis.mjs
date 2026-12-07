const DATA_ITEMS_URL = 'https://www.wixapis.com/wix-data/v2/items/query';
const PAGE_SIZE = 100;

function queryBody(dataCollectionId, offset) {
  return {
    dataCollectionId,
    query: { paging: { limit: PAGE_SIZE, offset } },
    returnTotalCount: true,
  };
}

async function queryCollection({ apiKey, siteId, collection, fetchImpl }) {
  const items = [];
  let offset = 0;
  let total = Infinity;

  while (offset < total) {
    const response = await fetchImpl(DATA_ITEMS_URL, {
      method: 'POST',
      headers: { Authorization: apiKey, 'wix-site-id': siteId, 'Content-Type': 'application/json' },
      body: JSON.stringify(queryBody(collection, offset)),
    });
    if (!response.ok) throw new Error(`Wix CMS request failed (${response.status}) for ${collection} at offset ${offset}`);
    const payload = await response.json();
    if (!Array.isArray(payload.dataItems)) throw new Error(`Wix CMS response did not contain dataItems for ${collection}`);

    items.push(...payload.dataItems);
    const metadata = payload.pagingMetadata || {};
    total = Number.isInteger(metadata.total) ? metadata.total : offset + payload.dataItems.length;

    // Stop safely on an empty/short page, including APIs that omit total metadata.
    if (payload.dataItems.length === 0 || payload.dataItems.length < PAGE_SIZE) break;
    offset += payload.dataItems.length;
  }

  return items;
}

function safeRichText(value) {
  return String(value || '').replace(/<(?!\/?(?:p|strong|em|br)\b)[^>]*>/gi, '');
}

export function normalizeProperty(item, images) {
  const data = item.data || {};
  const gallery = images
    .filter(image => image.data?.imovelSlug === data.slug)
    .sort((left, right) => (left.data.ordem || 0) - (right.data.ordem || 0))
    .map(image => ({
      url: image.data.imagem?.url || image.data.imagem?.id || '',
      alt: image.data.altText || image.data.imagem?.altText || data.titulo,
    }))
    .filter(photo => photo.url);
  const cover = data.capa?.url || data.capa?.id || gallery[0]?.url || '';

  return {
    ...data,
    publicado: data.publicado === true,
    storyTitle: data.storyTitle || data.titulo,
    storyHtml: safeRichText(data.descricao),
    features: Array.isArray(data.caracteristicas) ? data.caracteristicas : [],
    photos: gallery,
    cover,
    capaAlt: data.capa?.altText || gallery[0]?.alt || data.titulo,
    url: `/imoveis/${data.slug}/`,
  };
}

export async function loadPublishedProperties({ apiKey, siteId, fetchImpl = fetch }) {
  if (!apiKey) throw new Error('WIX_API_KEY is required for the Wix CMS build');
  if (!siteId) throw new Error('WIX_SITE_ID is required for the Wix CMS build');
  const [propertyItems, imageItems] = await Promise.all([
    queryCollection({ apiKey, siteId, collection: 'Imoveis', fetchImpl }),
    queryCollection({ apiKey, siteId, collection: 'ImoveisImagens', fetchImpl }),
  ]);
  return propertyItems
    .filter(item => item.data?.status === 'published' && item.data?.publicado === true)
    .map(item => normalizeProperty(item, imageItems))
    // A valid CMS cover is sufficient for a catalog card. A gallery is optional.
    .filter(property => property.slug && property.titulo && property.cover);
}

function toTimestamp(value) {
  const raw = value && typeof value === 'object' ? value.$date ?? value.date : value;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const timestamp = Date.parse(raw);
  return Number.isFinite(timestamp) ? timestamp : null;
}

function publicationTimestamp(property) {
  return toTimestamp(property.dataPublicacao)
    ?? toTimestamp(property._createdDate)
    ?? toTimestamp(property._updatedDate)
    ?? 0;
}

export function sortPropertiesNewestFirst(properties) {
  return [...properties].sort((left, right) => publicationTimestamp(right) - publicationTimestamp(left));
}
