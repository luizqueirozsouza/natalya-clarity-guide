import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const siteId = process.env.WIX_SITE_ID || '58981566-00cb-4fec-99fb-f37f3ecf50ef';
const publicOrigin = process.env.WIX_PUBLIC_ORIGIN || 'https://natalya-clarity-guid-luquejee-1408.wix-site-host.com';
const apiOrigin = 'https://www.wixapis.com';

const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  "'": '&#39;',
  '"': '&quot;',
}[character]));

export function buildImageImports(properties, origin) {
  return properties.flatMap(property => property.photos.map(photo => ({
    url: `${origin}/assets/imoveis/${property.slug}/${encodeURIComponent(photo.file)}`,
    mediaType: 'IMAGE',
    mimeType: 'image/jpeg',
    displayName: photo.file,
    private: false,
    externalInfo: { origin: 'natalya-clarity-guide-migration', externalIds: [property.slug, photo.file] },
  })));
}

export function propertyToCmsData(property, { now, cover }) {
  return {
    data: {
      slug: property.slug,
      titulo: property.titulo,
      status: 'published',
      publicado: true,
      destaque: property.destaque,
      dataPublicacao: { $date: now },
      dataAtualizacao: { $date: now },
      tipo: property.tipo,
      finalidade: property.finalidade,
      cidade: property.cidade,
      bairro: property.bairro,
      preco: property.preco,
      resumo: property.resumo,
      storyTitle: property.storyTitle,
      descricao: property.descricao,
      area: property.area,
      areaRotulo: property.areaRotulo,
      quartos: property.quartos,
      suites: property.suites,
      vagas: property.vagas,
      ficha: property.ficha,
      caracteristicas: property.caracteristicas,
      capa: cover,
    },
  };
}

function parseEnv(contents) {
  return contents.split(/\r?\n/).reduce((values, line) => {
    const match = line.trim().match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*["']?(.*?)["']?$/);
    if (match) values[match[1]] = match[2];
    return values;
  }, {});
}

async function loadSourceProperties() {
  const raw = JSON.parse(await readFile(path.join(root, 'content/imoveis.json'), 'utf8'));
  const properties = [];
  for (const property of raw) {
    const directory = path.join(root, 'content/imoveis', property.slug);
    const description = (await readFile(path.join(directory, 'descricao.txt'), 'utf8')).replace(/\r\n/g, '\n').trim();
    const [story] = description.split(/\nDETALHES\s*\n/);
    const paragraphs = story.trim().split(/\n\s*\n/);
    const storyTitle = paragraphs.shift();
    const photos = (await readdir(path.join(directory, 'fotos')))
      .filter(file => /\.(jpg|jpeg|png|webp|avif)$/i.test(file))
      .sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }))
      .map((file, index) => ({
        file,
        alt: property.fotosAlt?.[file] || (index === 0 ? property.capaAlt : `${property.tipo} em ${property.bairro}, ${property.cidade} - foto ${index + 1}`),
      }));
    properties.push({
      ...property,
      storyTitle,
      descricao: paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join(''),
      caracteristicas: description.split(/\nDETALHES\s*\n/)[1].split('\n').filter(line => /^\*\s/.test(line)).map(line => line.replace(/^\*\s+/, '').trim()),
      photos,
    });
  }
  return properties;
}

async function requestJson({ apiKey, method, url, body, fetchImpl = fetch }) {
  const response = await fetchImpl(`${apiOrigin}${url}`, {
    method,
    headers: { Authorization: apiKey, 'wix-site-id': siteId, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new Error(`Wix request failed (${response.status}) for ${url}`);
  return response.json();
}

export async function migrateProperties({ apiKey, properties, fetchImpl = fetch, now = new Date().toISOString() }) {
  if (!apiKey) throw new Error('WIX_API_KEY is required for migration');
  const existingPayload = await requestJson({
    apiKey,
    method: 'POST',
    url: '/wix-data/v2/items/query',
    body: { dataCollectionId: 'Imoveis', query: { paging: { limit: 100, offset: 0 } } },
    fetchImpl,
  });
  const existingSlugs = new Set((existingPayload.dataItems || []).map(item => item.data?.slug));
  const pending = properties.filter(property => !existingSlugs.has(property.slug));
  if (!pending.length) return { migrated: [], skipped: properties.map(property => property.slug), images: 0 };

  const importPayload = await requestJson({
    apiKey,
    method: 'POST',
    url: '/site-media/v1/bulk/files/import-v2',
    body: { importFileRequests: buildImageImports(pending, publicOrigin), returnEntity: true },
    fetchImpl,
  });
  const results = importPayload.results || [];
  const failures = results.filter(result => !result.itemMetadata?.success);
  if (failures.length !== 0 || results.length !== buildImageImports(pending, publicOrigin).length) {
    throw new Error(`Media import failed for ${failures.length || 'some'} files`);
  }

  let offset = 0;
  const items = pending.map(property => {
    const images = property.photos.map((photo, index) => {
      const file = results[offset++].item;
      return { id: file.id, url: file.url, altText: photo.alt, ordem: index + 1, capa: index === 0 };
    });
    return { property, images, cms: propertyToCmsData(property, { now, cover: images[0] }) };
  });
  const inserted = await requestJson({
    apiKey,
    method: 'POST',
    url: '/wix-data/v2/bulk/items/insert',
    body: { dataCollectionId: 'Imoveis', dataItems: items.map(item => item.cms), returnEntity: true },
    fetchImpl,
  });
  const propertyFailures = (inserted.results || []).filter(result => !result.itemMetadata?.success);
  if (propertyFailures.length) throw new Error(`Property migration failed for ${propertyFailures.length} items`);

  const imageItems = items.flatMap(item => item.images.map(image => ({
    data: { imovelSlug: item.property.slug, imagem: { id: image.id, url: image.url, altText: image.altText }, altText: image.altText, ordem: image.ordem, capa: image.capa },
  })));
  const insertedImages = await requestJson({
    apiKey,
    method: 'POST',
    url: '/wix-data/v2/bulk/items/insert',
    body: { dataCollectionId: 'ImoveisImagens', dataItems: imageItems, returnEntity: true },
    fetchImpl,
  });
  const imageFailures = (insertedImages.results || []).filter(result => !result.itemMetadata?.success);
  if (imageFailures.length) throw new Error(`Image record migration failed for ${imageFailures.length} items`);

  return { migrated: pending.map(property => property.slug), skipped: [...existingSlugs], images: imageItems.length };
}

async function main() {
  const env = parseEnv(await readFile(path.join(root, '.env'), 'utf8').catch(() => ''));
  const result = await migrateProperties({ apiKey: process.env.WIX_API_KEY || env.WIX_API_KEY, properties: await loadSourceProperties() });
  console.log(JSON.stringify(result));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) main();
