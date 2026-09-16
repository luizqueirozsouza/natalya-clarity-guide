# Natalia Heiderich — Site institucional

Site estático da corretora de imóveis Natalia Heiderich, focado em **corretagem imobiliária** (compra e venda) e, em segundo plano, em consultoria, mentoria e formação profissional.

Hospedado no **Cloudflare Pages**. Sem React, sem servidor de aplicação: o conteúdo publicado é HTML, CSS e JavaScript puro.

## Estrutura

```text
content/
  site.json                  Textos gerais, número de WhatsApp e mensagens de contato
  imoveis.json               Cadastro dos imóveis (dados usados para gerar as páginas)
  imoveis/
    <slug>/
      descricao.txt          Texto de venda (primeira linha é o título)
      fotos/                 Fotos do imóvel (foto-01.jpg, foto-02.jpg, ...)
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

## Pré-requisitos

- Node.js 18+ (usado apenas para gerar e pré-visualizar; o site publicado não depende de Node).

## Fluxo de desenvolvimento

```sh
npm i                # instala as dependências de build (ver abaixo)
npm run build        # gera dist/
npm run preview      # abre a prévia em http://127.0.0.1:4173
```

Como não há mais framework, o `npm i` instala apenas o servidor de prévia. Os scripts não dependem de pacotes externos.

## Como adicionar um imóvel

1. Crie a pasta `content/imoveis/<slug>/`.
2. Coloque as fotos em `content/imoveis/<slug>/fotos/` (jpg, png, webp ou avif). O nome `foto-01.jpg` será a foto principal.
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
3. Defina a variável de ambiente `SITE_URL` com a origem do domínio final (ex.: `https://nataliaheiderich.com.br`) para gerar canonical, Open Graph absoluto e `sitemap.xml`. Quando a variável não está definida, o Pages usa `CF_PAGES_URL` (domínio `.pages.dev`) automaticamente.

O Pages aplica os arquivos `_headers` e `_redirects` automaticamente.

## SEO

- Título e descrição por página são gerados pelo build.
- Páginas individuais de imóvel recebem imagem de compartilhamento própria.
- `sitemap.xml` é gerado somente quando há origem definida.
- A página 404 é traduzida e usa `noindex`.
- Redirecionamentos 301 dos antigos imóveis demonstrativos estão em `site/_redirects`.

## Notas

- Fotos acima de 25 MiB bloqueiam o build (limite de upload do Pages).
- Valores, disponibilidade e condições devem ser confirmados com Natalia pelo WhatsApp antes do fechamento.
- `system-design/refs` guarda a referência original; não é publicado.