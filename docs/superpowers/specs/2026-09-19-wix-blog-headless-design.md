# Wix Blog no Headless e Publicacao Assistida por Claude

## Objetivo

Adicionar uma area editorial ao frontend Headless publicado no Wix, usando o
Wix Blog como fonte dos artigos. A primeira versao sera sincronizada no build:
artigos publicados no Wix entram no HTML durante `npm run build:wix` e depois
sao publicados com `npx wix release`.

O site Harmony original nao sera alterado.

## Escopo da primeira versao

- Consultar posts publicados do Wix Blog durante o build.
- Adicionar uma secao de artigos recentes na home, com ate quatro posts.
- Criar a pagina `/blog/index.html` com a lista de posts publicados.
- Criar uma pagina `/blog/<slug>/index.html` para cada post sincronizado.
- Preservar a identidade visual editorial existente, sem template generico.
- Usar imagem de capa, titulo, resumo, categoria, data e URL do post quando
  esses dados existirem.
- Exibir estado vazio amigavel quando nao houver posts publicados.
- Falhar com mensagem clara quando a sincronizacao configurada nao puder ser
  executada, sem apagar silenciosamente o conteudo anterior durante um build.
- Manter links de contato passando pelos formularios de qualificacao.

## Fonte editorial

O Wix Blog sera a fonte de verdade para artigos. O fluxo de leitura usara a
API de posts publicados, que retorna posts ordenados por data de publicacao.
Posts em rascunho nao aparecem no site.

O build precisara receber uma credencial/configuracao segura para consultar o
Wix Blog. Nenhum token sera embutido no HTML, no JavaScript do navegador ou
em `dist/`.

## Canais de publicacao

O Wix Blog sera a unica fonte de verdade. O cliente podera usar tres canais,
todos gravando no mesmo local:

### Painel do Wix

O cliente podera criar, revisar e publicar artigos diretamente no Wix Blog,
com as ferramentas editoriais nativas.

### Claude

Claude podera ser conectado por uma ponte MCP autenticada. O fluxo oferecera
ferramentas para criar rascunho, listar artigos, atualizar rascunho e publicar
depois de confirmacao explicita.

### ChatGPT

ChatGPT podera usar uma integracao equivalente por Actions/API autenticada ou
por uma ponte MCP compativel com o ambiente adotado pelo cliente. O modelo
devera enviar os mesmos dados para a API do Wix Blog e seguir a mesma regra:
criar rascunho primeiro e publicar somente apos confirmacao.

As integracoes de Claude e ChatGPT sao camadas de assistencia; elas nao criam
um segundo CMS nem armazenam uma copia paralela dos artigos.

## Fluxo de publicacao assistida por IA

Claude podera ser usado como assistente editorial para:

1. Criar um rascunho de artigo a partir de um briefing.
2. Sugerir titulo, resumo, estrutura, categoria e tags.
3. Converter o texto para o formato rico aceito pelo Wix Blog.
4. Importar uma imagem de capa para o Media Manager quando fornecida.
5. Criar o post como rascunho no Wix Blog.
6. Publicar somente depois de confirmacao explicita do usuario.

O fluxo de publicacao exige um autor `memberId` valido e usa o formato rico
do Wix Blog. Imagens externas serao importadas para o Media Manager antes de
serem associadas ao post.

Nesta conversa, a assistencia pode ser executada pelos conectores Wix
disponiveis. Para oferecer a mesma experiencia ao cliente no Claude Desktop
ou no ChatGPT, sera necessario configurar a ponte autenticada correspondente
ao ambiente escolhido, sempre com permissoes limitadas ao Wix Blog.

## Arquitetura

- `scripts/build.mjs`: le configuracao, busca posts publicados e monta dados
  seguros para os templates.
- `site/templates/home.html`: nova secao de artigos recentes.
- `site/templates/blog.html`: pagina de listagem editorial.
- `site/templates/article.html`: pagina de artigo individual.
- `site/assets/css/site.css`: cards, metadata, conteudo rico e responsividade.
- `package.json`: comando de build/sincronizacao do Headless.
- Variaveis de ambiente: identificacao do site e credencial necessaria para a
  leitura durante o build; valores secretos ficam fora do repositorio.

## Rotas e compatibilidade

No Headless, as rotas publicadas usarao arquivos explicitos:

- `/blog/index.html`
- `/blog/<slug>/index.html`

O build normal do Cloudflare continuara usando URLs amigaveis com barra final.
Assim, a sincronizacao nao quebra o deploy existente do Cloudflare Pages.

## Seguranca e conteudo

- Nunca publicar automaticamente um artigo criado por Claude sem confirmacao.
- Nunca publicar automaticamente um artigo criado por ChatGPT sem confirmacao.
- Nunca colocar tokens Wix em HTML, JavaScript publico, logs ou commit.
- Escapar titulo, resumo, categorias e metadata antes de inserir no HTML.
- Sanitizar ou converter o conteudo rico antes de renderizar no frontend.
- Imagens e textos de imoveis continuam sujeitos as regras existentes: nao
  inventar preco, disponibilidade, contato, CRECI, depoimentos ou informacoes
  de anuncios.

## Validacao

- `npm run build` continua gerando o site Cloudflare sem exigir Wix.
- `npm run build:wix` sincroniza posts e gera as paginas editoriais.
- A home mostra os posts recentes quando existem.
- A listagem e pelo menos um artigo individual retornam `200` no Headless.
- Posts em rascunho nao aparecem.
- A navegacao mobile e desktop preserva foco visivel e leitura sem JavaScript.

## Fora do escopo inicial

- Comentarios, newsletter e paywall.
- Editor de artigos dentro do frontend Headless.
- Sincronizacao em tempo real sem novo build/release.
- Migracao dos imoveis atuais para CMS Wix.
