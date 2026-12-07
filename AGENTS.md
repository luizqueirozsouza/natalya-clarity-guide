# Site da Natalia Heiderich — contexto para agentes

Site de corretora de imóveis publicado no **Wix Headless**. **Sem framework** — o build (`scripts/build.mjs`) lê o Wix CMS e o Wix Blog e gera HTML + CSS + JavaScript puro em `dist/`, publicado com `npx wix release`.

## Comandos

- `npm run build:wix` — lê o Wix CMS/Wix Blog e gera o site em `dist/`.
- `npm run build` — build local (sem Wix); apenas desenvolvimento e migração.
- `npm run preview` — prévia local em http://127.0.0.1:4173 (serve `dist/`).
- `npm run mcp:publicar` — serviço MCP local de publicação (usado pelo ChatGPT).
- `npx wix release` — publica `dist/` no Wix.
- `node scripts/import-assets.mjs` — importação única das referências de `system-design/refs`. Não é parte do fluxo normal.
- Sem lint. Validação é feita pelo `npm test`, pelo build (que aborta com dados inválidos) e pela prévia.

## Arquitetura

- `content/site.json` — dados gerais, WhatsApp, FAQ e a origem canônica (`url`).
- `content/imoveis.json` e `content/imoveis/<slug>/` — conteúdo local, usado apenas para desenvolvimento e migração. A fonte publicada é o Wix CMS.
- `content/qualificacao.json` — formulários de qualificação por serviço (perguntas e mensagens).
- `scripts/build.mjs` — consolida conteúdo (Wix ou local) + templates em páginas HTML estáticas em `dist/`.
- `scripts/wix-imoveis.mjs` e `scripts/wix-blog.mjs` — leitura do Wix CMS e do Wix Blog.
- `scripts/mcp-publicar.mjs` — serviço MCP local (test/build/release) usado pela skill de publicação.
- `site/templates/*.html` — modelos das páginas (header, footer, home, catálogo, imóvel, qualificação, blog, artigo, 404).
- `site/assets/css/site.css` — identidade visual (paleta preservada da referência).
- `site/assets/js/` — interações pequenas: menu mobile, filtros do catálogo, galeria, motor de qualificação.

## Regras importantes

- **Nunca edite `dist/`** — é reescrito a cada build.
- **A fonte publicada é o Wix**: imóveis em `Imoveis`/`ImoveisImagens` e artigos no Wix Blog. `content/imoveis.json` é só para desenvolvimento e migração. A seção de imóveis da página inicial sempre exibe os 3 imóveis publicados mais recentes, ordenados por `dataPublicacao` e, quando ausente, por `_createdDate`; não depende do campo `destaque`.
- **Mantenha a identidade visual** (paleta em `site.css`): fundo `#f5f2ec`, texto `#2b2a26`, dourado `#a3833e`, serifada DM Serif Display + Manrope. Não troque por um template genérico.
- **Foco comercial**: corretagem (imóveis à venda + atendimento a proprietários) em primeiro plano; consultoria, mentoria e curso em segundo plano. Não inverter essa hierarquia.
- **WhatsApp único**: número `5519991000996`. **Nenhum CTA vai direto ao WhatsApp**: todo botão de contato passa pelo formulário de qualificação (`/atendimento/<servico>/`) e a mensagem pré-preenchida é gerada pelo motor em `site/assets/js/qualificacao.js`. Nunca inventar e-mail, telefone, CRECI ou redes sociais.
- **Não inventar dados de imóveis**: valores, disponibilidade e condições devem vir do Wix CMS/`descricao.txt`. `preco: null` = `Valor sob consulta`.
- **Acessibilidade**: HTML semântico, foco visível, links de pular para conteúdo, diálogos com teclado, `prefers-reduced-motion`.
- **Imagens > 25 MiB** bloqueiam o build. **Fotos com nomes descritivos** (tipo, metragem, bairro) e `alt` sempre presente.
- **Adicionar/editar imóvel**: pelo Wix CMS (`Imoveis` + `ImoveisImagens`) e depois `npm run build:wix`; detalhes no RUNBOOK.md.
- **Editar formulários**: perguntas em `content/qualificacao.json` (tipos `single`, `texto`, `contact_start`, `email_consent`), motor em `site/assets/js/qualificacao.js`.
- O padrão é aprimoramento progressivo: conteúdo e links devem funcionar sem JavaScript; o JS apenas adiciona filtros, galeria, menu mobile e o fluxo do formulário.

## Referências

- `system-design/refs/` — versão original (React/Lovable) e fotos baixadas. Fonte de consulta visual; não é publicada.

## Publicação

- Build: `npm run build:wix` (saída `dist/`); release: `npx wix release`.
- `SITE_URL` (ou o campo `url` em `content/site.json`) define o domínio canônico. Sem ele o build para com erro — não há fallback.
- A publicação pelo ChatGPT usa a skill `skills/publicar-site-natalia` com o serviço `scripts/mcp-publicar.mjs`.
