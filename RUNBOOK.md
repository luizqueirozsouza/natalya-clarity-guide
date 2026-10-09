# Runbook Operacional

Este documento explica como operar artigos e imoveis, gerar o Headless e publicar com seguranca.

## 1. Preparacao

1. Instale Node.js 18 ou superior.
2. Execute `npm install` na raiz.
3. Configure `WIX_API_KEY` em `.env` ou no ambiente seguro de build.
4. Configure `WIX_ACCOUNT_ID` somente se for usar `node scripts/wix-mcp.mjs`.
5. Confirme o `siteId` em `wix.config.json`.
6. Nunca publique `.env`, chaves, `dist/` ou screenshots.

## 2. Publicacao geral

1. Edite o artigo ou imovel no Wix.
2. Salve a alteracao.
3. Execute `npm test`.
4. Execute `npm run build:wix`.
5. Execute `npm run preview` e revise o resultado.
6. Execute `npx wix release`.
7. Valide o site publicado em `https://natalya-clarity-guid-luquejee-1408.wix-site-host.com`.

O `dist/` e sempre gerado novamente. Nao edite esse diretorio manualmente.

## 3. Artigos no Wix Blog

### Criar

1. Abra o painel do site Headless no Wix.
2. Abra `Blog` e `Posts`.
3. Crie um novo post.
4. Preencha titulo, resumo, corpo, capa e texto alternativo da capa.
5. Revise subtitulos, links, datas e chamadas para acao.
6. Salve como rascunho ou publique.

### Publicar no Headless

1. Publique o post no Wix Blog.
2. Execute `npm test`.
3. Execute `npm run build:wix`.
4. Execute `npm run preview`.
5. Confira titulo, resumo, capa, corpo, data e links.
6. Execute `npx wix release`.
7. Valide `/blog/index.html` e a URL individual do post.

Posts em rascunho nao entram no build publico. O adapter le os posts publicados, rich content, imagem de capa e data de publicacao.

### Editar

1. Abra o post exato no Wix Blog.
2. Edite somente o conteudo confirmado.
3. Revise novamente capa e texto alternativo.
4. Publique a atualizacao.
5. Execute `npm run build:wix`, `npm run preview` e `npx wix release`.
6. Valide a listagem e a pagina individual no site ao vivo.

### Despublicar

1. Retire o post da publicacao ou altere-o para rascunho.
2. Execute `npm run build:wix`.
3. Confirme que o post saiu da listagem.
4. Execute `npx wix release`.
5. Verifique a URL antiga e crie redirecionamento se houver necessidade de preservar SEO.

## 4. Imoveis no Wix CMS

### Colecoes

- `Imoveis`: dados comerciais, localizacao, status, descricao, ficha, caracteristicas e capa.
- `ImoveisImagens`: `imovelSlug`, `imagem`, `altText`, `ordem` e `capa`.

Uma imagem no Media Manager so aparece no site quando tambem existe um registro correspondente em `ImoveisImagens`.

### Criar rascunho

1. Abra `CMS` no painel Wix.
2. Abra a colecao `Imoveis` e crie um item.
3. Defina `status` como `draft`.
4. Defina `publicado` como `false`.
5. Preencha `slug` com minusculas, sem acentos, espacos ou barras.
6. Preencha `titulo`, `tipo`, `finalidade`, `cidade`, `bairro`, `resumo`, `descricao`, `area` e `areaRotulo`.
7. Preencha `ficha` e `caracteristicas` somente com dados confirmados.
8. Informe `preco` como numero em reais ou deixe `null` para `Valor sob consulta`.
9. Salve o item como rascunho.

### Adicionar imagens

1. Importe as fotos reais no Wix Media Manager.
2. Crie um item em `ImoveisImagens` para cada foto.
3. Use o slug exato do imovel em `imovelSlug`.
4. Preencha `imagem` com a imagem importada.
5. Preencha `altText` descrevendo o ambiente.
6. Use `ordem: 1` na capa e numeros sequenciais nas demais.
7. Marque somente uma imagem como `capa: true`.
8. Salve e confira a galeria.

### Checklist antes de publicar

- `titulo`, `slug`, `tipo`, `finalidade`, `cidade` e `bairro` preenchidos.
- `resumo` e `descricao` revisados.
- `area`, `areaRotulo` e `ficha` coerentes.
- Capa existente e com `altText`.
- Pelo menos uma imagem relacionada.
- Todas as imagens com `altText`.
- Uma unica capa com `ordem: 1`.
- `status` e `publicado` consistentes.

### Publicar

1. Revise o item e a galeria.
2. Defina `status` como `published`.
3. Defina `publicado` como `true`.
4. Preencha `dataPublicacao` e `dataAtualizacao`.
5. Execute `npm test` e `npm run build:wix`.
6. Confira home, catalogo, pagina individual, galeria e formulario.
7. Execute `npm run preview`.
8. Execute `npx wix release`.
9. Valide a URL publicada e o link `Tenho interesse`.

O build Headless so publica itens com `status: "published"` e `publicado: true`.

### Editar publicado

1. Abra o item pelo slug exato.
2. Preserve o slug se a URL ja tiver sido divulgada.
3. Altere somente dados confirmados.
4. Atualize `dataAtualizacao`.
5. Se trocar a capa, atualize o campo `capa` e tambem `capa: true` e `ordem: 1` na galeria.
6. Execute `npm run build:wix`, revise com `npm run preview` e publique com `npx wix release`.

### Pausar, vender, alugar ou arquivar

1. Abra o item exato no CMS.
2. Preserve o registro; nao apague o imovel para remove-lo do catalogo.
3. Defina `status` como `paused`, `sold`, `rented` ou `archived`.
4. Defina `publicado` como `false`.
5. Atualize `dataAtualizacao`.
6. Execute `npm run build:wix` e confirme que saiu da home, catalogo, sitemap e JSON-LD.
7. Execute `npx wix release`.

Para reativar, confirme a disponibilidade atual e altere explicitamente para `published` com `publicado: true`.

## 5. Migracao local

A migracao inicial dos 3 imoveis e 44 fotos ja foi executada. Em um ambiente novo:

```bash
npm run migrate:imoveis
```

O script le `content/imoveis.json`, `descricao.txt` e as fotos, importa as imagens e cria itens em `Imoveis` e `ImoveisImagens`. Ele nao repete slugs que ja existem em `Imoveis`.

Antes de executar, confirme `WIX_SITE_ID`, `WIX_API_KEY` e `WIX_PUBLIC_ORIGIN`. As colecoes precisam existir antes da migracao.

## 6. Uso com IA

O repositorio possui adapter de leitura para o build e migrador inicial. Ainda nao existe um CLI completo de CRUD editorial para todos os estados.

Ao pedir ajuda a Claude ou ChatGPT:

1. Informe o slug exato do imovel ou titulo exato do artigo.
2. Informe se deseja criar rascunho, editar, publicar, pausar, vender, alugar ou arquivar.
3. Forneca somente dados e imagens reais.
4. Revise a checklist antes de qualquer mudanca de visibilidade.
5. Exija confirmacao explicita antes de publicar, reativar, destacar, pausar ou arquivar.
6. Rode `npm run build:wix` e valide o site depois da alteracao.

A IA nao deve inventar dados, escolher o primeiro resultado parecido ou apagar um imovel para simular uma pausa.

As instrucoes permanentes podem ser carregadas pelas skills em `skills/gestao-imoveis-wix`, `skills/gestao-artigos-wix` e `skills/release-site-natalia`. Use os prompts abaixo para fornecer a tarefa concreta e os dados do momento.

### Prompts para artigos

#### Criar rascunho de artigo

```text
Quero criar um rascunho de artigo para o Wix Blog.

Tema: [tema]
Publico: [publico]
Objetivo do artigo: [objetivo]
Tom: claro, consultivo e confiavel.
Dados obrigatorios que podem ser usados: [dados reais]

Crie titulo, resumo, estrutura com subtitulos e texto do artigo.
Nao invente estatisticas, leis, precos, resultados, depoimentos ou dados de mercado.
Se faltar uma informacao factual, marque [CONFIRMAR] em vez de preencher por suposicao.
Entregue tambem uma sugestao de texto alternativo para a imagem de capa.
Nao publique o artigo; deixe-o como rascunho e liste o que precisa ser revisado.
```

#### Revisar artigo existente

```text
Revise o artigo do Wix Blog com o titulo exato: "[titulo exato]".

Verifique:
- clareza e ordem das ideias;
- erros de portugues;
- titulo e resumo;
- subtitulos e escaneabilidade;
- afirmacoes que precisam de fonte ou confirmacao;
- links e chamadas para acao;
- texto alternativo da capa.

Preserve os fatos e o posicionamento original. Nao invente informacoes.
Retorne:
1. problemas encontrados;
2. texto revisado;
3. alteracoes que exigem minha aprovacao.
Nao publique sem minha confirmacao explicita.
```

#### Publicar artigo

```text
Publique o artigo do Wix Blog com o titulo exato: "[titulo exato]".

Antes de publicar, confirme:
- titulo e resumo preenchidos;
- corpo revisado;
- capa e texto alternativo presentes;
- links funcionando;
- nenhum dado inventado;
- status atual do artigo.

Mostre primeiro uma checklist com canPublish, missingRequired, warnings e nextAction.
Nao publique, atualize a visibilidade ou altere a URL sem minha confirmacao explicita.
Depois da confirmacao, publique no Wix Blog e me informe a URL e os comandos:
npm run build:wix
npm run preview
npx wix release
```

#### Despublicar artigo

```text
Retire da publicacao o artigo do Wix Blog com o titulo exato: "[titulo exato]".

Antes de agir, informe a URL atual, o impacto esperado na listagem e se pode ser necessario um redirecionamento.
Nao apague o artigo sem minha confirmacao.
Depois da confirmacao, altere para rascunho ou despublique, rode npm run build:wix e me diga como validar a URL antiga.
```

### Prompts para imoveis

#### Criar imovel como rascunho

```text
Crie um novo imovel no Wix CMS como rascunho.

Dados reais:
Titulo: [titulo]
Tipo: [tipo]
Finalidade: [venda ou aluguel]
Cidade: [cidade]
Bairro: [bairro]
Preco: [numero ou null]
Area: [numero]
Area rotulo: [area privativa, construida etc.]
Quartos: [numero ou null]
Suites: [numero ou null]
Vagas: [numero ou null]
Resumo: [resumo]
Ficha: [condominio, IPTU, terreno e outros dados confirmados]
Caracteristicas: [lista]
Descricao: [texto real]

Gere um slug estavel somente se eu ainda nao tiver fornecido um e mostre-o para aprovacao.
Use status draft e publicado false.
Nao invente nenhum campo ausente; marque [CONFIRMAR].
Retorne a checklist canPublish, missingRequired, invalidFields, warnings e nextAction.
Nao publique nem destaque o imovel.
```

#### Atualizar imovel

```text
Atualize o imovel do Wix CMS pelo slug exato: "[slug exato]".

Alteracoes solicitadas:
[liste apenas os campos que devem mudar]

Antes de salvar:
- mostre os valores atuais e os novos lado a lado;
- preserve o slug;
- nao altere preco, disponibilidade ou caracteristicas sem dados fornecidos;
- informe campos obrigatorios que ficarem incompletos.

Salve como rascunho se a alteracao deixar o cadastro incompleto.
Nao altere status, publicado, destaque ou visibilidade sem minha confirmacao explicita.
```

#### Adicionar ou reorganizar fotos

```text
Gerencie as imagens do imovel com slug exato: "[slug exato]".

Acao: [adicionar, remover ou reordenar]
Imagens: [anexos ou URLs publicas]
Alt texts: [um alt text por imagem]
Nova ordem desejada: [lista dos nomes ou IDs]
Capa desejada: [nome ou ID]

Importe somente imagens reais fornecidas nesta conversa ou por URL publica.
Nao use imagem de outro imovel.
Garanta uma unica capa com ordem 1, ordem sequencial e altText em todas as imagens.
Mostre o resultado planejado antes de salvar.
Nao publique nem altere status sem confirmacao explicita.
```

#### Validar imovel antes de publicar

```text
Valide o imovel do Wix CMS pelo slug exato: "[slug exato]".

Nao altere nada. Retorne somente uma checklist com:
- canPublish;
- missingRequired;
- invalidFields;
- warnings;
- nextAction.

Verifique titulo, slug, tipo, finalidade, cidade, bairro, resumo, descricao, area, areaRotulo, ficha, preco, capa, galeria, altText, status e publicado.
Considere preco null como valido para Valor sob consulta.
Se houver qualquer dado faltante, nao recomende publicar.
```

#### Publicar imovel

```text
Quero publicar o imovel do Wix CMS pelo slug exato: "[slug exato]".

Primeiro leia e mostre:
1. checklist de publicacao;
2. preco e disponibilidade atuais;
3. capa e quantidade de fotos;
4. status e publicado atuais;
5. qualquer warning.

Bloqueie a publicacao se canPublish for false.
Nao corrija dados por suposicao.
Aguarde minha confirmacao explicita com a frase "CONFIRMO A PUBLICACAO".
Somente depois:
- defina status published;
- defina publicado true;
- atualize dataPublicacao e dataAtualizacao;
- informe os comandos npm run build:wix, npm run preview e npx wix release.
```

#### Pausar, vender, alugar ou arquivar imovel

```text
Altere o status do imovel com slug exato: "[slug exato]".

Novo status solicitado: [paused, sold, rented ou archived]
Motivo real: [motivo]

Mostre o registro encontrado, o status atual, o novo status e o impacto no site publico.
Preserve o registro no CMS e defina publicado false.
Nao execute a alteracao sem minha confirmacao explicita com a frase "CONFIRMO A ALTERACAO".
Depois da confirmacao, rode npm run build:wix, confirme que saiu do catalogo e informe quando executar npx wix release.
```

#### Reativar imovel

```text
Quero reativar o imovel com slug exato: "[slug exato]".

Antes de qualquer alteracao, confirme:
- disponibilidade atual;
- preco atual;
- checklist canPublish;
- capa e galeria;
- status e publicado atuais.

Nao reative se houver dado desatualizado ou requisito faltante.
Aguarde minha confirmacao explicita com a frase "CONFIRMO A REATIVACAO".
Somente depois defina status published e publicado true, rode npm run build:wix e prepare o release.
```

### Prompt de validacao do release

```text
Valide a publicacao Headless desta alteracao.

Tipo de alteracao: [artigo ou imovel]
Identificador exato: [titulo ou slug]

Execute ou confira:
1. npm test;
2. npm run build:wix;
3. npm run preview;
4. catalogo ou listagem de artigos;
5. pagina individual;
6. imagens, capa, alt texts e links;
7. formularios de qualificacao;
8. npx wix release, somente depois da minha confirmacao.

Retorne erros, warnings, URLs verificadas e o que ainda precisa de aprovacao.
Nao declare sucesso se alguma etapa falhar.
```

## 7. Diagnostico

### `build:wix` pede a chave

1. Confirme que `.env` existe.
2. Confirme o nome exato `WIX_API_KEY`.
3. Confirme as permissoes da chave.
4. Rode `npm run build:wix` novamente.

### Imovel ausente

1. Confira `status` e `publicado` em `Imoveis`.
2. Confira `imovelSlug` em `ImoveisImagens`.
3. Confira se existe capa e pelo menos uma imagem.
4. Rode `npm run build:wix` novamente.

### Galeria vazia ou fora de ordem

1. Confira IDs ou URLs das imagens.
2. Confira `ordem` sequencial a partir de 1.
3. Marque somente a primeira como `capa: true`.
4. Confira `altText` em todas as imagens.

### Artigo ausente

1. Confirme que o post esta publicado no Wix Blog.
2. Rode `npm run build:wix`.
3. Confira a rota gerada em `dist/blog/`.
4. Publique com `npx wix release`.

## 8. Checklist final

- `npm test` passou.
- `npm run build` passou.
- `npm run build:wix` passou.
- Nenhuma credencial apareceu em arquivo publicado ou log.
- Catalogo e home exibem somente imoveis publicados.
- Pagina individual, galeria e alt texts foram conferidos.
- Artigos publicados aparecem na listagem e na pagina individual.
- Formularios continuam usando qualificacao antes do WhatsApp.
- `npx wix release` foi executado depois da revisao local.
