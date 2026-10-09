# Primeiros passos (na sua maquina)

Checklist curto para rodar e publicar o site depois de clonar o projeto.

## 1. Pre-requisitos

- **Node.js LTS** — https://nodejs.org
- Se for publicar pelo ChatGPT: **cloudflared** — `winget install --id Cloudflare.cloudflared`

## 2. Clonar

```bash
git clone https://github.com/luizqueirozsouza/natalya-clarity-guide.git
cd natalya-clarity-guide
```

O repositorio e privado: peca para te adicionarem como colaboradora antes.

## 3. Instalar

```bash
npm install
```

## 4. Credenciais

- Copie `.env.example` para `.env`.
- Preencha com a API key da conta Wix dona do site:

```
WIX_API_KEY=...
WIX_ACCOUNT_ID=...
```

- Nunca versione o `.env` (ele ja esta no `.gitignore`).

## 5. Login do Wix (necessario para publicar)

```bash
npx wix login
```

Abre o navegador; use a conta dona do site.

## 6. Testar e gerar

```bash
npm test
npm run build:wix
```

O build le o Wix CMS e o Wix Blog e gera a pasta `dist/`.

## 7. Publicar

```bash
npx wix release
```

Depois, confira a URL publicada do site.

## Publicar pelo ChatGPT (opcional)

- Duplo clique em `iniciar-publicacao.bat`.
- Guia completo: [`skills/publicar-site-natalia/SETUP.md`](skills/publicar-site-natalia/SETUP.md).

## Observacoes

- A URL canonica do site esta em `content/site.json` (campo `url`). Para usar um dominio proprio, troque ali (ou defina `SITE_URL`).
- Se `npm run build:wix` falhar com `403` no Wix Blog, a `WIX_API_KEY` esta sem permissao ou desatualizada: gere uma nova na conta dona do site.
