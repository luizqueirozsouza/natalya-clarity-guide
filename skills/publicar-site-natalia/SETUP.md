# Instalar a publicacao pelo ChatGPT

Este guia permite que a **usuaria do site** (sem saber programar) publique as alteracoes
que ela mesma faz no Wix, apenas conversando com o ChatGPT.

A ideia: o ChatGPT **nao** roda comandos sozinho. Ele conversa com um **servico local**
que roda no computador dela e expoe apenas comandos seguros (`test`, `build:wix`,
`release`, verificacao). Esse servico e exposto ao ChatGPT por um **tunel HTTPS**.

Sao 2 papeis:

- **Quem mantem o site** (1 vez): prepara o computador — Node, o projeto, o `.env` e o login do Wix.
- **A usuaria** (1 vez + no dia a dia): abre o servico com um duplo clique, conecta no ChatGPT e usa.

---

## Parte A — Preparacao (quem mantem o site, uma vez)

1. Instale o **Node.js LTS**: https://nodejs.org (opcao "LTS", proximo/next ate o fim).
2. Instale o **cloudflared** (cria o tunel):
   ```powershell
   winget install --id Cloudflare.cloudflared
   ```
3. Copie a pasta deste projeto para o computador da usuaria.
4. Crie o arquivo `.env` na raiz do projeto com as credenciais (as mesmas usadas hoje):
   ```
   WIX_API_KEY=...
   WIX_ACCOUNT_ID=...
   ```
   Nao coloque a chave em mais nenhum lugar. O `.env` nunca deve ser enviado por chat.
5. Instale as dependencias, uma vez:
   ```powershell
   npm install
   ```
6. Entre no Wix CLI (abre o navegador; use a conta correta do Wix):
   ```powershell
   npx wix login
   ```
7. Teste que tudo funciona:
   ```powershell
   npm test
   ```
   Se passar, a base esta pronta.

## Parte B — Ligar o servico de publicacao (a usuaria)

1. De **duplo clique** em `iniciar-publicacao.bat` (na pasta do projeto).
2. Abrem **duas janelas**:
   - `Publicar - Servidor MCP`
   - `Publicar - Tunel` (mostra uma URL `https://algo.trycloudflare.com`)
3. Na primeira vez, a janela do servidor mostra uma **CHAVE DE API**. Anote essa chave.
4. Copie a **URL `https://...trycloudflare.com`** que aparece na janela do tunel.
5. **Deixe as duas janelas abertas** enquanto for publicar.

## Parte C — Conectar no ChatGPT (a usuaria, uma vez)

1. No ChatGPT, abra **Configuracoes → Conectores** e adicione um **servidor MCP**
   (os nomes podem variar um pouco conforme a versao; procure "Connectors" / "MCP").
2. Preencha:
   - **URL:** a URL `https://...trycloudflare.com` do passo B4.
   - **Header:** `x-mcp-api-key` = a chave do passo B3.
3. Salve. Adicione tambem a skill do projeto (`publicar-site-natalia`) nas instrucoes/
   conhecimento do seu agente, se o ChatGPT pedir.

## Parte D — Publicar no dia a dia

1. Faça a alteracao no Wix (ex.: mudar o `preco` do imovel no CMS) e salve.
2. Abra o servico local (`iniciar-publicacao.bat`) e confirme que as duas janelas estao abertas.
3. No ChatGPT, peca, por exemplo:
   > Publique a alteracao do imovel `apartamento-cambui-70m2`. O novo preco e R$ 450.000.
4. O agente vai rodar testes, gerar o build, conferir se o novo preco aparece e, depois de confirmar com voce, publicar.
5. Ao terminar, encerre com `parar-publicacao.bat`.

---

## Coisas que voce precisa saber

- **O computador tem que estar ligado** e as duas janelas abertas para publicar.
- **A URL do tunel muda** toda vez que `iniciar-publicacao.bat` roda. Quando mudar, atualize a URL no conector do ChatGPT.
- A **chave de API** fica guardada no arquivo `.mcp-publicar.env` (oculto na pasta). Nao compartilhe.
- Se o agente disser que a alteracao **nao apareceu no build**, normalmente e porque o item no CMS ainda nao esta com `status: published` e `publicado: true`.
- **Nada de dados inventados**: o preco precisa vir do Wix. `preco` vazio = "Valor sob consulta".

## Problemas comuns

- **`Node.js nao encontrado`** → instale o Node LTS (Parte A, passo 1).
- **`cloudflared nao encontrado`** → instale (Parte A, passo 2) e reabra o `.bat`.
- **O ChatGPT nao conecta** → a janela do tunel foi fechada, ou a URL mudou. Reabra e atualize.
- **`npm test` falha** → chame quem mantem o site; nao publique.
- **Release falha pedindo login** → rode `npx wix login` de novo.
