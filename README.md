# Natalia Heiderich — Site institucional

Site estático da corretora de imóveis Natalia Heiderich, focado em **corretagem imobiliária** (compra e venda) e, em segundo plano, em consultoria, mentoria e formação profissional.

Hospedado no **Cloudflare Pages**. Sem React, sem servidor de aplicação: o conteúdo publicado é HTML, CSS e JavaScript puro.

## Estrutura

```text
content/
  site.json                  Número de WhatsApp e perguntas frequentes (FAQ)
  imoveis.json               Cadastro dos imóveis (dados usados para gerar as páginas)
  qualificacao.json          Formulários de qualificação por serviço (perguntas e mensagens)
  imoveis/
    <slug>/
      descricao.txt          Texto de venda (primeira linha é o título)
      fotos/                 Fotos com nomes descritivos (apartamento-70m2-cambui-01.jpg, ...)
scripts/
  import-assets.mjs          Importação única das referências em system-design/refs
  build.mjs                  Gera o site em dist/ a partir de content/ e site/
  serve.mjs                  Servidor de prévia local (só para desenvolvimento)
site/
  assets/                    CSS e JavaScript publicados
  templates/                 Modelos das páginas
  _headers                   Cabeçalhos HTTP
  _redirects                 Redirecionamentos (imóveis demonstrativos antigos)
dist/                        Saída do build (gerada, não editar)
system-design/refs/          Referência original do site e imagens baixadas
```

## Páginas geradas

- `/` — home (imóveis em destaque, atendimento, proprietários, serviços, FAQ)
- `/imoveis/` — catálogo com filtros
- `/imoveis/<slug>/` — página individual do imóvel com galeria
- `/atendimento/<servico>/` — formulário de qualificação por serviço (geral, imovel, venda, consultoria, mentoria, curso, emine)
- `/404.html`

## Pré-requisitos

- Node.js 18+ (usado apenas para gerar e pré-visualizar; o site publicado não depende de Node).

## Fluxo de desenvolvimento

```sh
npm i                # instala as dependências de build (ver abaixo)
npm run build        # gera dist/
npm run preview      # abre a prévia em http://127.0.0.1:4173
```

Os scripts não dependem de pacotes externos; o `npm i` é usado apenas para rodar o servidor de prévia.

## Formulários de qualificação (nenhum CTA vai direto ao WhatsApp)

Todos os botões de contato passam por um formulário de qualificação antes de gerar o link do WhatsApp. A mensagem final já chega ao WhatsApp com o contexto do lead (nome, respostas, serviço, imóvel quando aplicável, origem).

- Cada serviço tem suas perguntas em `content/qualificacao.json`.
- CTAs de imóveis usam `/atendimento/imovel/?imovel=<slug>` (e `&acao=visita` para agendar visita), com formulário mais objetivo.
- O formulário coleta nome + WhatsApp, qualifica (interesse, urgência) e, no final, e-mail opcional + consentimento.
- A resposta é salva no `localStorage` do navegador do lead (chave definida por serviço em `storageKey`).
- Não há webhook configurado; o formulário é self-contained.

Para ajustar perguntas de um serviço, edite `content/qualificacao.json` e recompile. O motor em `site/assets/js/qualificacao.js` suporta os tipos `single`, `texto`, `contact_start` e `email_consent`.

## Como adicionar um imóvel

1. Crie a pasta `content/imoveis/<slug>/`.
2. Coloque as fotos em `content/imoveis/<slug>/fotos/` (jpg, png, webp ou avif) com nomes descritivos para SEO, ex.: `apartamento-70m2-cambui-campinas-01.jpg`. A primeira foto em ordem alfabética/número é a foto principal.
3. Crie `content/imoveis/<slug>/descricao.txt` com o texto de venda. A primeira linha vira o título da página; as demais linhas separadas por linha em branco viram parágrafos; os itens precedidos por `*` depois da linha `DETALHES` viram a lista de diferenciais.
4. Adicione o imóvel em `content/imoveis.json`:

```json
{
  "slug": "apartamento-exemplo",
  "titulo": "Título curto e atraente",
  "tipo": "Apartamento",
  "finalidade": "Venda",
  "bairro": "Cambuí",
  "cidade": "Campinas/SP",
  "preco": 1250000,
  "area": 130,
  "areaRotulo": "Área privativa",
  "quartos": 3,
  "suites": 1,
  "vagas": 2,
  "destaque": false,
  "publicado": true,
  "resumo": "Uma linha para o card do catálogo.",
  "ficha": {
    "Condomínio": "R$ 1.200/mês",
    "IPTU": "R$ 280/mês"
  },
  "capaAlt": "Descrição acessível da foto principal"
}
```

- `preco`: número em reais ou `null` para exibir "Valor sob consulta".
- `destaque`: `true` mostra o imóvel na home.
- `publicado`: `false` mantém o imóvel no cadastro sem gerar a página.
- Campos numéricos podem ser `null` quando não forem informados (ex.: `"vagas": null`).

5. Rode `npm run build` e confira na prévia.

## Como remover ou pausar um imóvel

- **Pausar**: mude `publicado` para `false` e recompile. A página deixa de existir.
- **Remover**: apague a entrada do JSON e a pasta `content/imoveis/<slug>/`, depois recompile.

## Publicação no Cloudflare Pages

1. Conecte o repositório do GitHub no Cloudflare Pages (Workers & Pages → Create application → Pages → Import an existing Git repository).
2. Configure:
   - **Production branch**: `main`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. Defina a variável de ambiente `SITE_URL` com a origem do domínio final (ex.: `https://nataliaheiderich.com.br`) para gerar canonical, Open Graph absoluto e `sitemap.xml` com o domínio correto. Quando a variável não está definida, o Pages usa `CF_PAGES_URL` (domínio `.pages.dev`) automaticamente.

O Pages aplica os arquivos `_headers` e `_redirects` automaticamente.

## SEO

- `sitemap.xml` é gerado em **todo build** com todas as rotas e `lastmod`, usando `SITE_URL` → `content/site.json > url` → `CF_PAGES_URL`, com fallback para `natalya-clarity-guide.pages.dev` (substituído pelo domínio real no Pages).
- Dados estruturados (JSON-LD) por página: `WebSite` + `Person` + `FAQPage` (home), `ItemList` (catálogo), `RealEstateListing` + `BreadcrumbList` (imóvel), `Service` (qualificação).
- Imagens renomeadas com palavras-chave (tipo, metragem, bairro, cidade) e `alt` descritivo.
- Título e descrição por página; `og:locale`, `og:image:alt`, `twitter:title/description`.
- Página 404 traduzida com `noindex`.
- Redirecionamentos 301 dos antigos imóveis demonstrativos em `site/_redirects`.

## Notas

- Fotos acima de 25 MiB bloqueiam o build (limite de upload do Pages).
- Valores, disponibilidade e condições devem ser confirmados com Natalia pelo WhatsApp antes do fechamento.
- `system-design/refs` guarda a referência original; não é publicado.