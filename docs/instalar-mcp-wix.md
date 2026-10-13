# Instalar o MCP do Wix (Claude e ChatGPT)

Guia para conectar o Wix ao Claude ou ao ChatGPT, usar as skills do projeto e publicar
o site pelo chat.

## Sao dois MCPs diferentes

| Objetivo | MCP | O que faz |
| --- | --- | --- |
| Usar as skills (gerir CMS/Blog, imoveis, artigos) | **Wix MCP oficial** (`https://mcp.wix.com/mcp`) | Acessa a conta Wix: CMS `Imoveis`/`ImoveisImagens`, Wix Blog, etc. |
| **Publicar** este site (`build:wix` + `release`) pelo chat | **MCP local do projeto** (`scripts/mcp-publicar.mjs`) | Roda `test`, `build:wix`, `check_dist_page` e `release` no computador que tem o projeto |

O Wix MCP oficial **nao** roda o build/release local deste site estatico. Para publicar, use o MCP local.

---

## Parte 1 — Wix MCP oficial

### No Claude (recomendado: conector nativo, 1 clique)

1. Abra **claude.ai** ou o **Claude Desktop**.
2. Va em **Connectors** (Configuracoes -> Conectores).
3. Procure **"Wix"** (ou abra direto https://claude.com/connectors/wix).
4. Clique em **Add to Claude** -> faca login na conta Wix -> **autorize**.
5. Pronto. Sem JSON, sem Node, sem terminal.

**Claude Desktop manual (alternativa):** em `claude_desktop_config.json`
(Settings -> Developer -> Edit Config), com Node >= 19.9:

```json
{ "mcpServers": { "wix-mcp-remote": { "type": "http", "url": "https://mcp.wix.com/mcp" } } }
```

Reinicie o Claude e faca login quando pedir.

**Claude Code:**

```bash
claude mcp add --transport http wix-mcp-remote https://mcp.wix.com/mcp
```

Ou instale o plugin Wix (skills + MCP): `/plugin marketplace add wix/skills` e
`/plugin install wix@wix`.

### No ChatGPT (conector customizado)

1. **Configuracoes -> Conectores -> Conectores avancados/Developer mode** (ative, se aparecer).
2. **Criar conector / Add custom connector**:
   - **URL:** `https://mcp.wix.com/mcp`
   - **Autenticacao:** OAuth (o ChatGPT abre o login do Wix na primeira vez).
3. Salve e autorize com a conta Wix.
4. Em workspace Business/Enterprise, um admin precisa liberar "custom MCP connectors" antes.

**Alternativa por API key** (util se o OAuth nao aparecer, ou para automacao/n8n) — usa as
credenciais do `.env`:

```json
{ "mcpServers": { "wix-mcp": { "type": "http", "url": "https://mcp.wix.com/mcp",
  "headers": { "Authorization": "<WIX_API_KEY>", "wix-account-id": "<WIX_ACCOUNT_ID>" } } } }
```

---

## Parte 2 — MCP local de publicacao (para publicar ESTE site)

Ja esta pronto no repo; o guia completo e `skills/publicar-site-natalia/SETUP.md`. Resumo:

**Uma vez (quem mantem o site):**

```powershell
winget install --id Cloudflare.cloudflared   # tunel
npm install
npx wix login                                # conta Wix correta
npm test                                     # confirma que a base funciona
```

**No dia a dia (publicar):**

1. Duplo clique em **`iniciar-publicacao.bat`** -> abrem 2 janelas:
   `Publicar - Servidor MCP` e `Publicar - Tunel`.
2. Copie a **URL `https://...trycloudflare.com`** (janela do tunel) e a **chave de API**
   (janela do servidor, 1a vez).
3. No ChatGPT -> **Conectores -> servidor MCP**:
   - **URL:** a `https://...trycloudflare.com`
   - **Header:** `x-mcp-api-key` = a chave
4. Peca no chat, ex.: *"Publique a alteracao do imovel `apartamento-cambui-70m2`; o novo
   preco e R$ 450.000."* O agente roda `test` -> `build:wix` -> confere o preco ->
   confirma com voce -> `release`.
5. Feche com `parar-publicacao.bat`.

> A URL do tunel **muda** a cada vez que o `.bat` roda — atualize no conector. O computador
> precisa estar ligado com as 2 janelas abertas.

---

## Parte 3 — Carregar as skills no agente

Adicione o conteudo de `skills/gestao-imoveis-wix/`, `skills/gestao-artigos-wix/` (e
`publicar-site-natalia/`) nas **instrucoes/knowledge** do agente:

- **Claude:** crie um **Project** e cole o `SKILL.md` de cada skill nas instrucoes (ou use o
  plugin `wix/skills`).
- **ChatGPT:** crie um **GPT customizado** e cole os `SKILL.md` em "Conhecimento/Instrucoes".

---

## Observacoes

- O Wix MCP oficial exige Node >= 19.9 apenas para o modo manual (npx). O conector nativo do
  Claude nao exige.
- Se a conexao cair apos inatividade ou ao trocar de conta, apague `C:\Users\<usuario>\.mcp-auth`
  (Windows) ou `~/.mcp-auth` (macOS) e reconecte.
- Nenhuma skill carrega credenciais; o acesso ao Wix vem do MCP autenticado.

## Referencias

- About the Wix MCP: https://dev.wix.com/docs/api-reference/articles/ai-tools/wix-mcp/about-the-wix-mcp
- Conector no Claude: https://claude.com/connectors/wix
- Repositorio do Wix MCP: https://github.com/wix/wix-mcp
- Setup do MCP local: `skills/publicar-site-natalia/SETUP.md`
