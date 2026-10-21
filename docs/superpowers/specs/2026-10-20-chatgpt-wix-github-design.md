# Design: operação do site pelo ChatGPT/Claude via Wix e GitHub MCP

## Objetivo

Permitir que uma usuária sem conhecimento técnico altere imóveis e artigos no Wix pelo ChatGPT ou Claude e, depois da revisão e publicação editorial, atualize o site Wix Headless pelo MCP do GitHub. A usuária não deverá clonar o repositório, abrir terminal, manter computador ligado ou lidar com secrets.

O responsável técnico configura o fluxo uma vez neste repositório e pode replicar os mesmos arquivos e instruções no repositório da cliente final.

## Arquitetura escolhida

O fluxo terá três partes independentes:

1. **MCP oficial do Wix** — consulta, cria rascunhos, edita e publica registros conforme as ferramentas e permissões disponíveis para a conta. O agente deve localizar por slug exato ou título exato, mostrar o estado atual e pedir confirmação antes de alterações relevantes ou mudanças de visibilidade.
2. **Workflow manual do GitHub Actions** — iniciado pelo MCP oficial do GitHub com `workflow_dispatch`. O workflow instala dependências, testa, consulta o Wix durante o build e publica o Headless.
3. **MCP do GitHub** — oferece à conversa a ação de iniciar o workflow e consultar sua execução. A usuária não precisa conhecer o nome do arquivo nem comandos de terminal; a documentação fornece o pedido em linguagem natural.

O workflow será autocontido em `.github/workflows/atualizar-site-wix.yml`, sem depender do bridge MCP local ou de túnel HTTPS.

## Fluxo do workflow

O workflow executará, nesta ordem, em um runner Ubuntu:

1. Disparo manual por `workflow_dispatch`.
2. Checkout do repositório.
3. Configuração do Node.js LTS usando a versão compatível declarada pelo projeto.
4. `npm ci` usando o lockfile.
5. `npm test` — falha interrompe o processo.
6. `npm run build:wix` com `WIX_API_KEY`, `WIX_SITE_ID` e `SITE_URL` fornecidos por secrets/variáveis do GitHub.
7. `npx wix login --api-key "$WIX_CLI_API_KEY"` — autenticação não interativa recomendada pela documentação atual do Wix.
8. `npx wix release` — executado somente se todas as etapas anteriores passarem.

O workflow terá permissões mínimas de leitura do conteúdo (`contents: read`), não fará commit de `dist/` e não imprimirá secrets. A URL pública será informada na documentação e exibida como informação de saída do workflow sem depender de revelar credenciais.

## Configuração necessária no GitHub

Secrets obrigatórios:

- `WIX_API_KEY`: chave usada pelos adaptadores de CMS e Blog durante `build:wix`.
- `WIX_CLI_API_KEY`: chave do Wix CLI usada apenas para o login não interativo do release.
- `SITE_URL`: domínio canônico publicado, caso não esteja definido em `content/site.json`.

Variável opcional:

- `WIX_SITE_ID`: sobrescreve o `siteId` de `wix.config.json` quando o repositório for replicado para outro site.

O `siteId` versionado continuará sendo a configuração padrão deste repositório. Nenhum token será salvo em arquivos, prompts, logs ou commits.

## Experiência da usuária leiga

A documentação deverá separar claramente:

- **Configuração única do responsável:** secrets, permissões do repositório, conexões MCP e execução de teste.
- **Uso diário da cliente:** pedido em linguagem natural para consultar/alterar no Wix; confirmação da alteração; pedido para “atualizar o site pelo GitHub”; conferência da conclusão e URL.
- **Falhas:** mensagens orientadas por ação, sem pedir que a cliente copie chaves ou execute comandos. Falhas de permissão, ferramenta ausente ou autenticação devem ser encaminhadas ao responsável técnico.

Exemplos prontos cobrirão alteração de preço e criação de artigo como rascunho, sempre distinguindo publicação editorial no Wix do release do Headless.

## Replicação para outro repositório

O pacote replicável será:

- o workflow manual;
- a seção de secrets e permissões;
- a instrução de conexão dos MCPs oficiais;
- os prompts de operação e checklist de teste.

Ao replicar, o responsável deverá conferir `wix.config.json`, `SITE_URL`, o nome do repositório, o acesso da cliente e as coleções/campos esperados pelo build. As chaves devem ser geradas para a conta/site corretos e cadastradas diretamente no GitHub Actions; nunca copiadas para o ChatGPT/Claude.

## Validação

Antes de considerar o fluxo pronto:

1. `npm test` local deve passar.
2. O workflow deve ser disparado manualmente por uma conta autorizada.
3. Deve ser validado um build com um imóvel publicado e um artigo publicado no Wix.
4. Deve ser validado um caso de falha de teste/build, confirmando que o release não acontece.
5. Deve ser conferido o site publicado e a execução no GitHub.
6. Deve ser testado o fluxo de linguagem natural pelo MCP do Wix e pelo MCP do GitHub em dispositivo móvel.

## Fora de escopo

- Criar um CRUD próprio para substituir o MCP oficial do Wix.
- Armazenar credenciais no repositório ou em um servidor local.
- Fazer o ChatGPT/Claude executar comandos diretamente no dispositivo da cliente.
- Automatizar publicação sem confirmação da usuária.
