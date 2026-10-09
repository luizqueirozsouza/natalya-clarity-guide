const DATA_ITEMS_URL = 'https://www.wixapis.com/wix-data/v2/items/query';

function queryBody(dataCollectionId) {
  return { dataCollectionId, query: { paging: { limit: 100, offset: 0 } } };
}

async function queryCollection({ apiKey, siteId, collection, fetchImpl }) {
  const response = await fetchImpl(DATA_ITEMS_URL, {
    method: 'POST',
    headers: { Authorization: apiKey, 'wix-site-id': siteId, 'Content-Type': 'application/json' },
    body: JSON.stringify(queryBody(collection)),
  });
  if (!response.ok) throw new Error(`Wix CMS request failed (${response.status}) for ${collection}`);
  const payload = await response.json();
  if (!Array.isArray(payload.dataItems)) throw new Error(`Wix CMS response did not contain dataItems for ${collection}`);
  return payload.dataItems;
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
    }));
  return {
    ...data,
    publicado: data.publicado === true,
    storyTitle: data.storyTitle || data.titulo,
    storyHtml: safeRichText(data.descricao),
    features: Array.isArray(data.caracteristicas) ? data.caracteristicas : [],
    photos: gallery,
    cover: data.capa?.url || gallery[0]?.url || '',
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
    .filter(property => property.slug && property.titulo && property.photos.length);
}
