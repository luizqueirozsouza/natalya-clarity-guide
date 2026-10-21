# Usar Wix e atualizar o site pelo ChatGPT

Este fluxo foi pensado para a usuária trabalhar pelo ChatGPT em um celular, tablet ou computador, sem clonar o repositório nem abrir um terminal. Ele combina duas conexões MCP:

- **MCP oficial do Wix:** consulta e altera imóveis no CMS e artigos no Wix Blog, conforme as ferramentas disponíveis e as permissões concedidas à conta.
- **MCP do GitHub:** inicia um workflow do GitHub Actions no repositório. O workflow executa os testes, lê o conteúdo publicado no Wix, gera o site e publica a saída no Wix Headless.

O GitHub Actions executa o processo em um runner do GitHub. A usuária não precisa manter um computador ligado, configurar um túnel ou ter o projeto localmente.

## Configuração inicial

Uma pessoa responsável pelo projeto precisa preparar o fluxo uma única vez:

1. Manter o repositório do site no GitHub e adicionar a usuária com acesso suficiente para iniciar o workflow.
2. Criar no repositório um workflow manual, por exemplo `Atualizar site no Wix`, que instale dependências, execute `npm test`, rode `npm run build:wix` e publique com `npx wix release`.
3. Configurar como secrets do GitHub as credenciais Wix necessárias ao build e ao release. O build usa `WIX_API_KEY` e o `siteId` definido em `wix.config.json`. O release também precisa de uma autenticação Wix que funcione sem interação no runner.
4. Validar no workflow a autenticação não interativa do Wix CLI. O procedimento documentado atualmente para o CLI é `npx wix login`, com autenticação pelo navegador; isso não configura, por si só, o login em um runner do GitHub Actions.
5. Conectar ao ChatGPT o MCP oficial do Wix e o MCP do GitHub. Confirmar que as ferramentas oferecidas permitem as operações editoriais necessárias no Wix e iniciar o workflow no repositório.
6. Fazer uma execução de teste controlada e conferir o resultado no site publicado.

Até esses itens estarem configurados e validados, a publicação pelo GitHub deve ser considerada uma possibilidade planejada, não um fluxo pronto neste repositório.

## Workflow deste repositório

Este repositório já contém o workflow manual `.github/workflows/atualizar-site-wix.yml`, exibido no GitHub como **Atualizar site no Wix**. Ele roda no GitHub Actions, nesta ordem:

1. Baixa o repositório e configura o Node.js 20.
2. Instala exatamente as dependências do `package-lock.json` com `npm ci`.
3. Executa `npm test`.
4. Executa `npm run build:wix`, lendo somente imóveis e artigos publicados no Wix.
5. Autentica o Wix CLI sem navegador com `WIX_CLI_API_KEY`.
6. Executa `npx wix release`.

Se testes ou build falharem, o release não é executado.

### Secrets do GitHub

No repositório, abra **Settings → Secrets and variables → Actions → New repository secret** e cadastre diretamente no GitHub:

- `WIX_API_KEY`: chave usada para ler o CMS e o Wix Blog durante o build.
- `WIX_CLI_API_KEY`: chave usada pelo Wix CLI para autenticação não interativa no runner.
- `SITE_URL`: domínio canônico publicado, caso não esteja preenchido em `content/site.json`.
- `WIX_SITE_ID`: opcional; use somente se o site for diferente do `siteId` em `wix.config.json`.

O login da conta Wix no navegador não substitui `WIX_CLI_API_KEY`. Nenhum desses valores deve ser enviado ao ChatGPT, Claude, salvo no repositório ou colocado em um prompt.

Para a cliente, conceda somente a permissão do GitHub necessária para visualizar Actions e iniciar o workflow manual. O MCP do GitHub precisa conseguir iniciar workflows e consultar o status da execução.

## Fluxo diário pelo ChatGPT

1. A usuária pede ao ChatGPT para localizar o imóvel pelo slug exato ou o artigo pelo título exato.
2. O ChatGPT consulta o registro pelo MCP do Wix e apresenta os dados atuais antes de uma alteração relevante.
3. A usuária informa os novos dados. O ChatGPT mostra o que pretende alterar e aguarda confirmação antes de salvar ou mudar visibilidade.
4. Para um novo imóvel ou artigo, o ChatGPT cria primeiro um rascunho. A usuária revisa o conteúdo, os dados e as imagens no Wix. Imóveis só entram no site quando `status` é `published` e `publicado` é `true`; artigos precisam estar publicados no Wix Blog.
5. Depois de a alteração editorial estar salva e publicada no Wix, a usuária pede ao ChatGPT para atualizar o site.
6. Pelo MCP do GitHub, o ChatGPT inicia o workflow `Atualizar site no Wix` e acompanha sua execução.
7. O workflow deve parar se os testes ou o build falharem. Quando terminar, o ChatGPT informa o resultado e a URL do site para conferência.

A usuária pode fazer o fluxo inteiro pelo ChatGPT ou Claude no celular/tablet, usando os MCPs oficiais. Ela não precisa abrir o GitHub Actions manualmente depois que a configuração inicial estiver validada.

O release do site Headless é uma etapa separada da publicação do artigo ou imóvel no Wix. Uma mudança salva no CMS/Blog só aparece no Headless depois que o workflow conclui o build e o release.

## Exemplo fictício: atualizar preço

> Localize no Wix CMS o imóvel com slug `apartamento-cambui-exemplo`. Mostre o preço atual e altere para R$ 450.000. Antes de salvar, mostre os dois valores e aguarde minha confirmação.

Depois que o ChatGPT confirmar que salvou a alteração no Wix:

> A alteração do imóvel `apartamento-cambui-exemplo` já está salva no Wix. Inicie pelo GitHub o workflow `Atualizar site no Wix`. Aguarde o resultado e me diga se os testes, o build e o release passaram. Confira se o preço R$ 450.000 foi incluído no build e me passe a URL publicada.

### Prompt seguro para a alteração

> No Wix, localize o imóvel pelo slug exato `apartamento-cambui-exemplo` e mostre os dados atuais. Quero alterar somente o preço para R$ 450.000. Mostre o valor atual e o novo valor e aguarde minha confirmação antes de salvar.

Depois da confirmação no Wix:

> A alteração já foi salva e publicada no Wix. Inicie pelo GitHub o workflow `Atualizar site no Wix` deste repositório. Acompanhe a execução e informe separadamente se testes, build, autenticação Wix e release passaram. Não mostre nem peça nenhum secret.

## Exemplo fictício: criar e publicar um artigo

> Crie no Wix Blog um rascunho com o título “Como se preparar para visitar um imóvel”. Use apenas estas informações: levar uma lista de dúvidas e anotar os pontos importantes durante a visita. Mostre o artigo e o resumo para revisão. Não publique ainda.

Depois de revisar e confirmar o conteúdo:

> Publique o artigo com o título exato “Como se preparar para visitar um imóvel”. Depois que confirmar que o post está publicado no Wix Blog, inicie pelo GitHub o workflow `Atualizar site no Wix`. Informe o resultado do workflow e a URL do site publicado.

## Replicar para o repositório da cliente

Depois que este repositório passar pelo teste controlado, replique:

1. O arquivo `.github/workflows/atualizar-site-wix.yml`.
2. Este documento e os prompts de operação.
3. Os secrets, cadastrados diretamente no repositório da cliente com chaves da conta/site corretos.
4. A conexão do MCP do GitHub apontando para o repositório da cliente.
5. A conexão do MCP do Wix apontando para a conta/site da cliente.

Antes do primeiro release da cliente, confira o `siteId` em `wix.config.json`, o domínio em `content/site.json` ou `SITE_URL`, os nomes e campos das coleções CMS e o adapter do Wix Blog. Nunca copie uma chave pelo ChatGPT ou Claude para fazer essa replicação.

## Se algo falhar

- Se o MCP do Wix não oferecer a ferramenta de escrita necessária, a usuária não deve presumir que o conteúdo foi alterado. Peça ao responsável pelo projeto para verificar a conexão e as permissões.
- Se o MCP do GitHub não oferecer uma ação para iniciar workflows, será preciso habilitar essa capacidade ou usar outro mecanismo autorizado para disparar o workflow.
- Se o workflow falhar no login do Wix CLI, o responsável pelo projeto precisa ajustar a autenticação do runner; não se deve copiar uma chave para a conversa.
- Se os testes ou o build falharem, corrija o problema antes de executar o release.
- Nunca compartilhe chaves, secrets, `.env` ou tokens em mensagens do ChatGPT.
