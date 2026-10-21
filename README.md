# Natalia Heiderich | Site imobiliario

Site institucional da corretora Natalia Heiderich, com catalogo de imoveis, formularios de qualificacao e artigos editoriais.

O projeto gera HTML, CSS e JavaScript estaticos a partir do Wix e publica no site **Wix Headless**. Sem framework: o build le o Wix CMS/Wix Blog e escreve o HTML em `dist/`.

## Arquitetura

- `content/site.json`: configuracoes gerais, WhatsApp, FAQ e a origem canonica (`url`).
- `content/qualificacao.json`: perguntas e mensagens dos formularios.
- `scripts/build.mjs`: gera todas as paginas em `dist/`.
- `scripts/wix-imoveis.mjs`: le imoveis publicados no Wix CMS.
- `scripts/wix-blog.mjs`: le artigos publicados no Wix Blog.
- `scripts/migrate-imoveis.mjs`: importa imoveis locais e fotos para o Wix CMS.
- `scripts/imoveis-schema.mjs`: valida se um imovel pode ser publicado.
- `scripts/mcp-publicar.mjs`: servico MCP local que publica o site pelo ChatGPT.
- `scripts/serve.mjs`: previa local de `dist/`.
- `content/imoveis.json` e `content/imoveis/<slug>/`: conteudo local, usado apenas para desenvolvimento e migracao.
- `site/templates/`: modelos HTML.
- `site/assets/`: CSS, JavaScript e imagens compartilhadas.
- `dist/`: saida gerada; nunca editar manualmente.

## Projeto Wix

- Site Headless configurado em `wix.config.json`.
- Colecao de imoveis: `Imoveis`.
- Colecao de imagens: `ImoveisImagens`.
- Artigos: Wix Blog.
- Somente itens com `status: "published"` e `publicado: true` entram no HTML, sitemap e dados estruturados.
- O site Harmony original nao deve ser alterado.

## Origem canonica

O build precisa de uma origem (canonical, Open Graph, sitemap e JSON-LD). Defina **uma** das opcoes:

- `SITE_URL` no ambiente do build, ou
- o campo `url` em `content/site.json`.

Sem essa origem o build para com erro. Nao ha fallback implicito.

## Requisitos

- Node.js 18 ou superior.
- Dependencias instaladas com `npm install`.
- Para `build:wix`: `WIX_API_KEY` no ambiente ou no `.env` local.
- Para o bridge MCP: `WIX_API_KEY` e `WIX_ACCOUNT_ID` no `.env` local.

Nunca publique `.env`, chaves de API, `dist/`, screenshots ou credenciais em commits.

## Comandos

```bash
npm install
npm test
npm run build:wix      # le o Wix CMS/Wix Blog e gera dist/
npm run preview        # previa local de dist/
npx wix release        # publica o dist/ no Wix
npm run migrate:imoveis
npm run mcp:publicar   # servico MCP local de publicacao
```

`npm run build` (sem Wix) usa `content/imoveis.json` e existe apenas para desenvolvimento local e migracao.

O fluxo operacional completo esta em [`RUNBOOK.md`](RUNBOOK.md). As skills estao em [`skills/README.md`](skills/README.md); a publicacao pelo ChatGPT esta em [`skills/publicar-site-natalia/SETUP.md`](skills/publicar-site-natalia/SETUP.md).

Para o fluxo de uso pelo ChatGPT ou Claude com os MCPs oficiais do Wix e GitHub Actions, consulte [`docs/CHATGPT-WIX-GITHUB.md`](docs/CHATGPT-WIX-GITHUB.md). O workflow manual está em `.github/workflows/atualizar-site-wix.yml`; ele exige os secrets `WIX_API_KEY`, `WIX_CLI_API_KEY` e `SITE_URL` configurados diretamente no GitHub.

Para configurar o projeto em uma maquina nova, siga [`PRIMEIROS-PASSOS.md`](PRIMEIROS-PASSOS.md).

## Publicacao

1. Faca a alteracao no Wix (CMS `Imoveis`/`ImoveisImagens` ou Wix Blog).
2. `npm test`.
3. `npm run build:wix`.
4. `npx wix release`.

A usuaria tambem pode publicar conversando com o ChatGPT, pela skill `publicar-site-natalia` (ver o SETUP).

## Regras editoriais

- Corretagem e imoveis vem antes de consultoria, mentoria e curso.
- Nenhum CTA aponta diretamente para o WhatsApp; todos passam pelo formulario de qualificacao.
- Nao inventar preco, disponibilidade, metragem, caracteristicas, CRECI, e-mail, redes sociais ou depoimentos.
- `preco: null` significa `Valor sob consulta`.
- Todo imovel publicado precisa de titulo, slug, localizacao, resumo, descricao, area, ficha, capa e imagens com `altText`.
- Novos imoveis devem comecar como `draft` e `publicado: false`.
- Pausar, vender, alugar ou arquivar preserva o registro no CMS e remove o imovel do site publico apos o novo build/release.
- Slugs publicados devem ser preservados para nao quebrar links.

## Validacao

```bash
npm test
npm run build:wix
```

Depois do `npx wix release`, valide o catalogo, a pagina individual, a galeria, os formularios e os links de interesse no site publicado. Fotos acima de 25 MiB bloqueiam o build.
