import { readFile, writeFile, mkdir, readdir, cp, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
const read = name => readFile(path.join(root, name), 'utf8');
const config = JSON.parse(await read('content/site.json'));
const rawProperties = JSON.parse(await read('content/imoveis.json'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const money = value => value == null ? 'Valor sob consulta' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
const number = value => new Intl.NumberFormat('pt-BR').format(value);
const wa = message => `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(message)}`;
const messages = Object.fromEntries(Object.entries(config.mensagens).map(([key, value]) => [key, escape(wa(value))]));
const originInput = process.env.SITE_URL || config.url || process.env.CF_PAGES_URL;
let origin = '';
if (originInput) {
  const parsed = new URL(originInput);
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.pathname !== '/' || parsed.search || parsed.hash) throw new Error('SITE_URL deve ser a origem completa, sem caminho: https://seu-dominio.com.br');
  origin = parsed.origin;
}
if (!/^\d{10,15}$/.test(config.whatsapp)) throw new Error('Número de WhatsApp inválido em content/site.json');

const templates = {};
for (const name of ['layout', 'header', 'footer', 'home', 'catalog', 'property', '404']) {
  templates[name] = await read(`site/templates/${name}.html`);
}
function render(name, data) {
  return templates[name].replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in data)) throw new Error(`Variável ${key} ausente no template ${name}`);
    return data[key];
  });
}

// Valida os dados antes de substituir a saída da compilação anterior.
const slugs = new Set();
const properties = [];
for (const p of rawProperties) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || slugs.has(p.slug)) throw new Error(`Slug inválido ou duplicado: ${p.slug}`);
  slugs.add(p.slug);
  if (typeof p.publicado !== 'boolean') throw new Error(`Informe publicado: true/false em ${p.slug}`);
  if (!p.publicado) continue;
  for (const key of ['titulo', 'tipo', 'finalidade', 'bairro', 'cidade', 'resumo', 'areaRotulo', 'capaAlt']) {
    if (typeof p[key] !== 'string' || !p[key].trim()) throw new Error(`Campo ${key} ausente em ${p.slug}`);
  }
  for (const key of ['preco', 'area', 'quartos', 'suites', 'vagas']) {
    if (p[key] !== null && (typeof p[key] !== 'number' || !Number.isFinite(p[key]) || p[key] < 0)) throw new Error(`Campo numérico inválido: ${p.slug}.${key}`);
  }
  if (!p.area || !p.ficha || typeof p.ficha !== 'object' || Array.isArray(p.ficha)) throw new Error(`Área/ficha inválida: ${p.slug}`);
  const directory = `content/imoveis/${p.slug}`;
  const description = (await read(`${directory}/descricao.txt`)).replace(/\r\n/g, '\n').trim();
  const [story, detailText] = description.split(/\nDETALHES\s*\n/);
  if (!detailText) throw new Error(`Adicione a linha DETALHES em ${directory}/descricao.txt`);
  const paragraphs = story.trim().split(/\n\s*\n/);
  p.storyTitle = paragraphs.shift();
  p.paragraphs = paragraphs;
  p.features = detailText.split('\n').filter(line => /^\*\s/.test(line)).map(line => line.replace(/^\*\s+/, '').trim());
  const filenames = (await readdir(path.join(root, directory, 'fotos'))).filter(name => /\.(jpg|jpeg|png|webp|avif)$/i.test(name)).sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
  if (!filenames.length) throw new Error(`Nenhuma foto encontrada em ${directory}`);
  p.photos = filenames.map((file, i) => ({
    source: `${directory}/fotos/${file}`,
    url: `/assets/imoveis/${p.slug}/${encodeURIComponent(file)}`,
    alt: p.fotosAlt?.[file] || (i === 0 ? p.capaAlt : `${p.tipo} em ${p.bairro} — foto ${i + 1} de ${filenames.length}`),
  }));
  for (const photo of p.photos) {
    if ((await stat(path.join(root, photo.source))).size > 25 * 1024 * 1024) throw new Error(`Foto excede o limite de 25 MiB do Pages: ${photo.source}`);
  }
  p.cover = p.photos[0].url;
  p.url = `/imoveis/${p.slug}/`;
  properties.push(p);
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(path.join(root, 'site/assets'), path.join(out, 'assets'), { recursive: true });
for (const p of properties) {
  await cp(path.join(root, `content/imoveis/${p.slug}/fotos`), path.join(out, `assets/imoveis/${p.slug}`), { recursive: true });
}
async function output(name, text) {
  const target = path.join(out, name);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, text, 'utf8');
}
const specs = p => [
  `${number(p.area)} m²`,
  p.quartos == null ? null : `${p.quartos} dormitórios`,
  p.suites ? `${p.suites} suítes` : null,
  p.vagas == null ? null : `${p.vagas} ${p.vagas === 1 ? 'vaga' : 'vagas'}`,
].filter(Boolean);
const interest = p => wa(`Olá, Natalia! Tenho interesse no imóvel “${p.titulo}”, em ${p.bairro}, com ${number(p.area)} m². Gostaria de mais informações.${origin ? ` ${origin}${p.url}` : ''}`);
function card(p) {
  return `<article class="property-card" data-tipo="${escape(p.tipo)}" data-bairro="${escape(p.bairro)}" data-preco="${p.preco ?? ''}" data-quartos="${p.quartos ?? ''}" data-area="${p.area}">
  <a class="card-image-link" href="${p.url}" aria-label="Ver ${escape(p.titulo)}"><img src="${p.cover}" alt="${escape(p.capaAlt)}" width="640" height="480" loading="lazy" decoding="async"><span class="card-badge">${escape(p.finalidade)}</span></a>
  <div class="card-content"><p class="card-location">${escape(p.bairro)} · ${escape(p.cidade)}</p><h3><a href="${p.url}">${escape(p.titulo)}</a></h3><p class="card-summary">${escape(p.resumo)}</p><div class="card-specs">${specs(p).map(item => `<span>${escape(item)}</span>`).join('')}</div><p class="card-price">${escape(money(p.preco))}</p><div class="card-actions"><a class="text-link" href="${p.url}" aria-label="Ver detalhes: ${escape(p.titulo)}">Ver detalhes ↗</a><a class="card-interest" href="${escape(interest(p))}" target="_blank" rel="noopener noreferrer" aria-label="Tenho interesse: ${escape(p.titulo)}">Tenho interesse</a></div></div></article>`;
}
async function page({ file, url, title, description, content, bodyClass = '', scripts = '', image = '/assets/images/natalia-hero.png', noindex = false }) {
  const seo = [
    ...(origin && !noindex ? [`<link rel="canonical" href="${escape(origin + url)}">`, `<meta property="og:url" content="${escape(origin + url)}">`] : []),
    ...(noindex ? ['<meta name="robots" content="noindex, follow">'] : []),
  ].join('\n  ');
  const html = render('layout', {
    title: escape(title), description: escape(description), image: escape(origin + image), seo,
    scripts, bodyClass, content,
    header: render('header', { whatsapp: messages.general, activeProperties: url.startsWith('/imoveis/') ? 'aria-current="page"' : '' }),
    footer: render('footer', { whatsapp: messages.general, year: new Date().getFullYear() }),
  });
  await output(file, html);
}

await page({ file: 'index.html', url: '/', title: 'Natalia Heiderich | Imóveis em Campinas e região', description: 'Compra e venda de imóveis em Campinas, Cambuí e Sousas com Natalia Heiderich. Atendimento próximo, clareza e orientação em cada etapa.', bodyClass: 'home-page', content: render('home', { ...messages, featured: properties.filter(p => p.destaque).map(card).join('\n') }) });
const options = key => [...new Set(properties.map(p => p[key]))].map(value => `<option value="${escape(value)}">${escape(value)}</option>`).join('');
await page({ file: 'imoveis/index.html', url: '/imoveis/', title: 'Imóveis à venda em Campinas | Natalia Heiderich', description: 'Apartamentos no Cambuí e casa no Sainte Hélène, em Sousas. Veja fotos, valores e detalhes dos imóveis e agende sua visita com Natalia.', scripts: '<script src="/assets/js/catalog.js" defer></script>', content: render('catalog', { cards: properties.map(card).join('\n'), count: properties.length, types: options('tipo'), locations: options('bairro'), general: messages.general }) });

for (const p of properties) {
  const details = {
    Tipo: p.tipo, Finalidade: p.finalidade, Região: `${p.bairro} · ${p.cidade}`, 'Valor de venda': money(p.preco),
    [p.areaRotulo]: `${number(p.area)} m²`,
    ...(p.quartos != null ? { Dormitórios: String(p.quartos) } : {}),
    ...(p.suites != null ? { Suítes: String(p.suites) } : {}),
    ...(p.vagas != null ? { Vagas: String(p.vagas) } : {}),
    ...p.ficha,
  };
  const statistics = [[`${number(p.area)} m²`, p.areaRotulo], ...[['quartos', 'Dormitórios'], ['suites', 'Suítes'], ['vagas', 'Vagas']].filter(([key]) => p[key] != null).map(([key, label]) => [p[key], label])];
  const content = render('property', {
    titulo: escape(p.titulo), bairro: escape(p.bairro), tipo: escape(p.tipo), finalidade: escape(p.finalidade), location: escape(`${p.bairro} · ${p.cidade}`),
    price: escape(money(p.preco)), cover: p.cover, coverAlt: escape(p.capaAlt), photoCount: p.photos.length,
    thumbnails: p.photos.map((photo, i) => `<a href="${photo.url}" data-index="${i}" aria-current="${i === 0}" aria-label="Mostrar foto ${i + 1}" target="_blank" rel="noopener"><img src="${photo.url}" alt="${escape(photo.alt)}" width="106" height="78" loading="lazy" decoding="async"></a>`).join('\n'),
    stats: statistics.map(([value, label]) => `<div><strong>${escape(value)}</strong><span>${escape(label)}</span></div>`).join(''),
    storyTitle: escape(p.storyTitle), story: p.paragraphs.map(paragraph => `<p>${escape(paragraph)}</p>`).join('\n'),
    features: p.features.map(feature => `<li>${escape(feature)}</li>`).join('\n'),
    details: Object.entries(details).map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('\n'),
    interest: escape(interest(p)),
    visit: escape(wa(`Olá, Natalia! Gostaria de agendar uma visita ao imóvel “${p.titulo}”, em ${p.bairro}, com ${number(p.area)} m².${origin ? ` ${origin}${p.url}` : ''}`)),
    related: properties.filter(item => item.slug !== p.slug).slice(0, 2).map(card).join('\n'),
  });
  await page({ file: `imoveis/${p.slug}/index.html`, url: p.url, title: `${p.tipo} em ${p.bairro}, ${number(p.area)} m² | Natalia Heiderich`, description: p.resumo, image: p.cover, bodyClass: 'property-page', scripts: '<script src="/assets/js/gallery.js" defer></script>', content });
}
await page({ file: '404.html', url: '/404.html', title: 'Página não encontrada | Natalia Heiderich', description: 'Encontre imóveis e informações de contato de Natalia Heiderich.', noindex: true, content: render('404', {}) });

await cp(path.join(root, 'site/_headers'), path.join(out, '_headers'));
await cp(path.join(root, 'site/_redirects'), path.join(out, '_redirects'));
const routes = ['/', '/imoveis/', ...properties.map(p => p.url)];
if (origin) {
  await output('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(url => `  <url><loc>${escape(origin + url)}</loc></url>`).join('\n')}\n</urlset>\n`);
}
await output('robots.txt', `User-agent: *\nAllow: /\n${origin ? `\nSitemap: ${origin}/sitemap.xml\n` : ''}`);
console.log(`Site gerado em dist/: ${routes.length} páginas + 404, ${properties.length} imóveis, ${properties.reduce((sum, p) => sum + p.photos.length, 0)} fotos.`);
if (!origin) console.log('Prévia local sem domínio: defina SITE_URL ou content/site.json > url para gerar canonical, Open Graph absoluto e sitemap. No Pages, CF_PAGES_URL é usado automaticamente.');
