import { readFile, writeFile, mkdir, readdir, cp, rm, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
const read = name => readFile(path.join(root, name), 'utf8');
const config = JSON.parse(await read('content/site.json'));
const rawProperties = JSON.parse(await read('content/imoveis.json'));
const qualificacao = JSON.parse(await read('content/qualificacao.json'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const money = value => value == null ? 'Valor sob consulta' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
const number = value => new Intl.NumberFormat('pt-BR').format(value);
const jsonFor = value => JSON.stringify(value).replace(/</g, '\\u003c');
const buildDate = new Date().toISOString().slice(0, 10);
const formatPhone = n => `+${n.slice(0, 2)} ${n.slice(2, 4)} ${n.slice(4, 9)}-${n.slice(9)}`;

const originInput = process.env.SITE_URL || config.url || process.env.CF_PAGES_URL;
let origin = '';
let usedFallback = false;
if (originInput) {
  const parsed = new URL(originInput);
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.pathname !== '/' || parsed.search || parsed.hash) throw new Error('SITE_URL deve ser a origem completa, sem caminho: https://seu-dominio.com.br');
  origin = parsed.origin;
} else {
  origin = 'https://natalya-clarity-guide.pages.dev';
  usedFallback = true;
}
if (!/^\d{10,15}$/.test(config.whatsapp)) throw new Error('Número de WhatsApp inválido em content/site.json');

const forms = {
  geral: '/atendimento/geral/',
  imovel: '/atendimento/imovel/',
  venda: '/atendimento/venda/',
  consultoria: '/atendimento/consultoria/',
  mentoria: '/atendimento/mentoria/',
  curso: '/atendimento/curso/',
  emine: '/atendimento/emine/',
};
const formVars = {
  formGeral: forms.geral,
  formImovel: forms.imovel,
  formVenda: forms.venda,
  formConsultoria: forms.consultoria,
  formMentoria: forms.mentoria,
  formCurso: forms.curso,
  formEmine: forms.emine,
};

const templates = {};
for (const name of ['layout', 'header', 'footer', 'home', 'catalog', 'property', 'qualificacao', '404']) {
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
    alt: p.fotosAlt?.[file] || (i === 0 ? p.capaAlt : `${p.tipo} em ${p.bairro}, ${p.cidade} — foto ${i + 1} de ${filenames.length}`),
  }));
  for (const photo of p.photos) {
    if ((await stat(path.join(root, photo.source))).size > 25 * 1024 * 1024) throw new Error(`Foto excede o limite de 25 MiB do Pages: ${photo.source}`);
  }
  p.cover = p.photos[0].url;
  p.url = `/imoveis/${p.slug}/`;
  properties.push(p);
}

const serviceSlugs = new Set();
for (const servico of qualificacao.servicos) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(servico.slug) || serviceSlugs.has(servico.slug)) throw new Error(`Slug de serviço inválido ou duplicado: ${servico.slug}`);
  serviceSlugs.add(servico.slug);
  if (!servico.questoes?.length) throw new Error(`Serviço sem perguntas: ${servico.slug}`);
  if (!/^\d{10,15}$/.test(qualificacao.whatsapp)) throw new Error('Número de WhatsApp inválido em content/qualificacao.json');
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
const versionedAssets = ['/assets/css/site.css', '/assets/js/site.js', '/assets/js/catalog.js', '/assets/js/gallery.js', '/assets/js/qualificacao.js'];
async function assetVersion(urlPath) {
  try {
    const buffer = await readFile(path.join(out, urlPath.replace(/^\//, '')));
    return createHash('sha1').update(buffer).digest('hex').slice(0, 10);
  } catch {
    return '';
  }
}
// Cache-busting: adiciona ?v=<hash> aos assets para o Cloudflare/navegador
// nunca servirem CSS/JS antigos após um novo deploy.
async function versionAssets(html) {
  let result = html;
  for (const asset of versionedAssets) {
    const version = await assetVersion(asset);
    if (!version) continue;
    result = result.split(asset).join(`${asset}?v=${version}`);
  }
  return result;
}
const specs = p => [
  `${number(p.area)} m²`,
  p.quartos == null ? null : `${p.quartos} dormitórios`,
  p.suites ? `${p.suites} suítes` : null,
  p.vagas == null ? null : `${p.vagas} ${p.vagas === 1 ? 'vaga' : 'vagas'}`,
].filter(Boolean);
function card(p) {
  return `<article class="property-card" data-tipo="${escape(p.tipo)}" data-bairro="${escape(p.bairro)}" data-preco="${p.preco ?? ''}" data-quartos="${p.quartos ?? ''}" data-area="${p.area}">
  <a class="card-image-link" href="${p.url}" aria-label="Ver ${escape(p.titulo)}"><img src="${p.cover}" alt="${escape(p.capaAlt)}" width="640" height="480" loading="lazy" decoding="async"><span class="card-badge">${escape(p.finalidade)}</span></a>
  <div class="card-content"><p class="card-location">${escape(p.bairro)} · ${escape(p.cidade)}</p><h3><a href="${p.url}">${escape(p.titulo)}</a></h3><p class="card-summary">${escape(p.resumo)}</p><div class="card-specs">${specs(p).map(item => `<span>${escape(item)}</span>`).join('')}</div><p class="card-price">${escape(money(p.preco))}</p><div class="card-actions"><a class="text-link" href="${p.url}" aria-label="Ver detalhes: ${escape(p.titulo)}">Ver detalhes ↗</a><a class="card-interest" href="${forms.imovel}?imovel=${p.slug}" aria-label="Tenho interesse: ${escape(p.titulo)}">Tenho interesse</a></div></div></article>`;
}
async function page({ file, url, title, description, content, bodyClass = '', scripts = '', image = '/assets/images/natalia-hero.png', imageAlt = 'Natalia Heiderich', structured = [], noindex = false }) {
  const absolute = url => (origin ? origin + url : url);
  const seo = [
    `<link rel="canonical" href="${escape(absolute(url))}">`,
    `<meta property="og:url" content="${escape(absolute(url))}">`,
    ...(noindex ? ['<meta name="robots" content="noindex, follow">'] : []),
  ].join('\n  ');
  const html = render('layout', {
    title: escape(title), description: escape(description), image: escape(origin + image), imageAlt: escape(imageAlt), seo,
    structured: jsonFor(structured),
    scripts, bodyClass, content,
    header: render('header', { ...formVars, activeProperties: url.startsWith('/imoveis/') || url.startsWith('/atendimento/imovel/') ? 'aria-current="page"' : '' }),
    footer: render('footer', { ...formVars, whatsappLabel: formatPhone(config.whatsapp), year: new Date().getFullYear() }),
  });
  await output(file, await versionAssets(html));
}

const person = {
  '@context': 'https://schema.org', '@type': 'Person',
  name: 'Natalia Heiderich', jobTitle: 'Corretora de imóveis',
  description: 'Atendimento imobiliário com clareza e segurança: compra, venda e orientação para proprietários em Campinas e região.',
  url: origin + '/',
  telephone: `+55 ${config.whatsapp.slice(2, 4)} ${config.whatsapp.slice(4)}`,
  image: origin + '/assets/images/natalia-hero.png',
  knowsAbout: ['Compra e venda de imóveis', 'Locação', 'Administração imobiliária', 'Contratos'],
};

const faqItems = front => config.faq
  .filter(item => item.frente === front)
  .map(item => `<details name="faq"><summary>${escape(item.pergunta)}</summary><p>${escape(item.resposta)}</p></details>`)
  .join('\n  ');
await page({
  file: 'index.html', url: '/',
  title: 'Natalia Heiderich | Imóveis em Campinas e região',
  description: 'Compra e venda de imóveis em Campinas, Cambuí e Sousas com Natalia Heiderich. Atendimento próximo, clareza e orientação em cada etapa, com formulário de qualificação antes do contato.',
  bodyClass: 'home-page',
  imageAlt: 'Natalia Heiderich em retrato profissional',
  structured: [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Natalia Heiderich', url: origin + '/', potentialAction: { '@type': 'SearchAction', target: `${origin}/imoveis/?bairro={search_term_string}`, 'query-input': 'required name=search_term_string' } },
    person,
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: config.faq.map(item => ({ '@type': 'Question', name: item.pergunta, acceptedAnswer: { '@type': 'Answer', text: item.resposta } })) },
  ],
  content: render('home', {
    ...formVars,
    featured: properties.filter(p => p.destaque).map(card).join('\n'),
    faqImobiliario: faqItems('imobiliario'),
    faqEmine: faqItems('emine'),
  }),
});

const options = key => [...new Set(properties.map(p => p[key]))].map(value => `<option value="${escape(value)}">${escape(value)}</option>`).join('');
await page({
  file: 'imoveis/index.html', url: '/imoveis/',
  title: 'Imóveis à venda em Campinas | Natalia Heiderich',
  description: 'Apartamentos no Cambuí e casa no Sainte Hélène, em Sousas. Veja fotos, valores e detalhes dos imóveis e agende sua visita com Natalia Heiderich.',
  imageAlt: 'Seleção de imóveis à venda em Campinas',
  scripts: '<script src="/assets/js/catalog.js" defer></script>',
  structured: [
    { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Imóveis à venda em Campinas', itemListElement: properties.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: origin + p.url, name: p.titulo })) },
    person,
  ],
  content: render('catalog', { ...formVars, cards: properties.map(card).join('\n'), count: properties.length, types: options('tipo'), locations: options('bairro') }),
});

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
    interest: `${forms.imovel}?imovel=${p.slug}`,
    visit: `${forms.imovel}?imovel=${p.slug}&acao=visita`,
    related: properties.filter(item => item.slug !== p.slug).slice(0, 2).map(card).join('\n'),
  });
  await page({
    file: `imoveis/${p.slug}/index.html`, url: p.url,
    title: `${p.tipo} em ${p.bairro}, ${number(p.area)} m² | Natalia Heiderich`,
    description: p.resumo, image: p.cover, imageAlt: p.capaAlt, bodyClass: 'property-page',
    scripts: '<script src="/assets/js/gallery.js" defer></script>',
    structured: [
      {
        '@context': 'https://schema.org', '@type': 'RealEstateListing',
        name: p.titulo, url: origin + p.url, description: p.resumo,
        image: p.photos.map(photo => origin + photo.url),
        datePosted: buildDate,
        address: { '@type': 'PostalAddress', addressLocality: p.bairro, addressRegion: 'SP', addressCountry: 'BR' },
        ...(p.preco != null ? { offers: { '@type': 'Offer', price: p.preco, priceCurrency: 'BRL', url: origin + p.url } } : {}),
      },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Início', item: origin + '/' }, { '@type': 'ListItem', position: 2, name: 'Imóveis', item: origin + '/imoveis/' }, { '@type': 'ListItem', position: 3, name: p.titulo }] },
      person,
    ],
    content,
  });
}

const propertyMap = Object.fromEntries(properties.map(p => [p.slug, { titulo: p.titulo, tipo: p.tipo, bairro: p.bairro, area: p.area, url: p.url }]));
for (const servico of qualificacao.servicos) {
  const total = servico.questoes.length + 2;
  const serviceName = servico.serviceName || servico.titulo;
  const content = render('qualificacao', {
    eyebrow: escape(servico.eyebrow), headline: servico.headline, sub: escape(servico.sub), total,
    config: jsonFor({ ...servico, whatsapp: qualificacao.whatsapp }),
    imoveis: servico.parametroImovel ? jsonFor(propertyMap) : '{}',
  });
  await page({
    file: `atendimento/${servico.slug}/index.html`, url: forms[servico.slug],
    title: `${servico.titulo} | Natalia Heiderich`,
    description: `${servico.sub.replace(/<[^>]+>/g, '')} Preencha o formulário e continue no WhatsApp com Natalia Heiderich.`,
    scripts: '',
    structured: [
      { '@context': 'https://schema.org', '@type': 'Service', name: servico.titulo, serviceType: serviceName, url: origin + forms[servico.slug], provider: person, areaServed: 'Campinas e região' },
    ],
    content,
  });
}

await page({ file: '404.html', url: '/404.html', title: 'Página não encontrada | Natalia Heiderich', description: 'Encontre imóveis e informações de contato de Natalia Heiderich.', noindex: true, content: render('404', {}) });

await cp(path.join(root, 'site/_headers'), path.join(out, '_headers'));
await cp(path.join(root, 'site/_redirects'), path.join(out, '_redirects'));
const routes = ['/', '/imoveis/', ...properties.map(p => p.url), ...qualificacao.servicos.map(s => forms[s.slug])];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(url => `  <url><loc>${escape(origin + url)}</loc><lastmod>${buildDate}</lastmod></url>`).join('\n')}\n</urlset>\n`;
await output('sitemap.xml', sitemap);
await output('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`Site gerado em dist/: ${routes.length} rotas + 404, ${properties.length} imóveis, ${properties.reduce((sum, p) => sum + p.photos.length, 0)} fotos, ${qualificacao.servicos.length} formulários de qualificação.`);
if (usedFallback) console.log('Aviso: sem SITE_URL ou CF_PAGES_URL, o sitemap/canonical usa https://natalya-clarity-guide.pages.dev. No Pages o domínio real substitui automaticamente.');
