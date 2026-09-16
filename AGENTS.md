# Site da Natalia Heiderich — contexto para agentes

Site estático de corretora de imóveis, hospedado no Cloudflare Pages. **Sem framework** — o que é publicado é HTML + CSS + JavaScript puro gerado por um script Node.

## Comandos

- `npm run build` — gera o site em `dist/`.
- `npm run preview` — prévia local em http://127.0.0.1:4173 (serve `dist/`).
- `node scripts/import-assets.mjs` — importação única das referências de `system-design/refs`. Não é parte do fluxo normal.
- Sem lint e sem testes automatizados. Validação é feita no `build` (que aborta com dados inválidos) e pela prévia.

## Arquitetura

- `content/site.json` — número de WhatsApp e perguntas frequentes (FAQ).
- `content/imoveis.json` — cadastro central dos imóveis.
- `content/qualificacao.json` — formulários de qualificação por serviço (perguntas e mensagens).
- `content/imoveis/<slug>/descricao.txt` + `fotos/` — conteúdo textual e fotos de cada imóvel.
- `scripts/build.mjs` — consolida conteúdo + templates em páginas HTML estáticas em `dist/`.
- `site/templates/*.html` — modelos das páginas (header, footer, home, catálogo, imóvel, qualificação, 404).
- `site/assets/css/site.css` — identidade visual (paleta preservada da referência).
- `site/assets/js/` — interações pequenas: menu mobile, filtros do catálogo, galeria, motor de qualificação.
- `site/_headers` e `site/_redirects` — aplicados pelo Cloudflare Pages.

## Regras importantes

- **Nunca edite `dist/`** — é reescrito a cada build.
- **Mantenha a identidade visual** (paleta em `site.css`): fundo `#f5f2ec`, texto `#2b2a26`, dourado `#a3833e`, serifada DM Serif Display + Manrope. Não troque por um template genérico.
- **Foco comercial**: corretagem (imóveis à venda + atendimento a proprietários) em primeiro plano; consultoria, mentoria e curso em segundo plano. Não inverter essa hierarquia.
- **WhatsApp único**: número `5519991000996`. **Nenhum CTA vai direto ao WhatsApp**: todo botão de contato passa pelo formulário de qualificação (`/atendimento/<servico>/`) e a mensagem pré-preenchida é gerada pelo motor em `site/assets/js/qualificacao.js`. Nunca inventar e-mail, telefone, CRECI ou redes sociais.
- **Não inventar dados de imóveis**: valores, disponibilidade e condições devem vir de `content/imoveis.json`/`descricao.txt`. Conteúdo real fornecido deve ser usado como está.
- **Acessibilidade**: HTML semântico, foco visível, links de pular para conteúdo, diálogos com teclado, `prefers-reduced-motion`.
- **Imagens > 25 MiB** bloqueiam o build.
- **Fotos com nomes descritivos** (tipo, metragem, bairro) para SEO; `alt` sempre presente.
- **Adicionar imóvel**: criar pasta + descrição + fotos em `content/imoveis/<slug>/`, adicionar entrada em `content/imoveis.json` (detalhes no README.md) e rodar `npm run build`.
- **Editar formulários**: perguntas em `content/qualificacao.json` (tipos `single`, `texto`, `contact_start`, `email_consent`), motor em `site/assets/js/qualificacao.js`.
- O padrão é aprimoramento progressivo: conteúdo e links devem funcionar sem JavaScript; o JS apenas adiciona filtros, galeria, menu mobile e o fluxo do formulário.

## Referências

- `system-design/refs/` — versão original (React/Lovable) e fotos baixadas. Fonte de consulta visual; não é publicada.

## Deployment

- Cloudflare Pages: build `npm run build`, saída `dist`, production branch `main`.
- `SITE_URL` define o domínio canônico; sem ela, usa `CF_PAGES_URL`.