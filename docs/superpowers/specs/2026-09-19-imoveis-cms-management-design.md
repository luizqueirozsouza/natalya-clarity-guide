# Gestao de Imoveis no Wix CMS

## Objetivo

Migrar os 3 imoveis atuais para uma colecao CMS do Wix e transformar essa
colecao na fonte de verdade dos anuncios do frontend Headless. O cliente podera
criar, editar, pausar, reativar e arquivar anuncios pelo Wix, Claude ou
ChatGPT, sempre iniciando novos cadastros como rascunho.

O site Harmony original continuara intacto.

## Fonte de verdade e canais

A colecao CMS `Imoveis` sera a fonte oficial. Nenhuma das tres interfaces tera
uma base paralela:

- **Wix CMS:** edicao visual de itens, imagens e status.
- **Claude:** ponte autenticada com ferramentas para criar rascunho, editar,
  gerenciar imagens, publicar, pausar e reativar.
- **ChatGPT:** Action/API ou ponte MCP autenticada com as mesmas operacoes.
- **Headless:** leitura de itens publicos publicados/ativos durante o build.

Toda operacao destrutiva ou de visibilidade exige confirmacao explicita. A IA
nao deve publicar, pausar ou arquivar um anuncio sem confirmacao do usuario.

## Estados editoriais

O campo `status` usara valores controlados:

- `draft`: cadastro em edicao, nunca aparece no site.
- `published`: anuncio ativo e visivel no catalogo.
- `paused`: temporariamente indisponivel, preservado no CMS.
- `sold`: vendido, removido do catalogo publico e mantido para historico.
- `rented`: alugado, removido do catalogo publico e mantido para historico.
- `archived`: fora de circulacao, preservado no CMS.

Todo item novo comeca em `draft`. O frontend sincroniza somente itens com
`status = published` e `publicado = true`, mantendo uma transicao explicita
para compatibilidade com os dados atuais.

## Modelo da colecao `Imoveis`

Campos de identificacao e publicacao:

- `slug`: TEXT, obrigatorio, unico no fluxo da aplicacao.
- `titulo`: TEXT, obrigatorio.
- `status`: TEXT, obrigatorio, default `draft`.
- `publicado`: BOOLEAN, obrigatorio, default `false`.
- `destaque`: BOOLEAN, default `false`.
- `codigoInterno`: TEXT, opcional e privado.
- `dataPublicacao`: DATETIME, preenchido ao publicar.
- `dataAtualizacao`: DATETIME, atualizado a cada alteracao.

Campos comerciais e de localizacao:

- `tipo`: TEXT, obrigatorio.
- `finalidade`: TEXT, obrigatorio.
- `cidade`: TEXT, obrigatorio.
- `bairro`: TEXT, obrigatorio.
- `preco`: NUMBER, opcional para valor sob consulta.
- `resumo`: TEXT, obrigatorio.
- `descricao`: RICH_TEXT, obrigatorio para publicacao.
- `area`: NUMBER, obrigatorio.
- `areaRotulo`: TEXT, obrigatorio.
- `quartos`: NUMBER, opcional.
- `suites`: NUMBER, opcional.
- `vagas`: NUMBER, opcional.
- `ficha`: OBJECT ou campos estruturados equivalentes para informacoes
  adicionais como condominio, IPTU e terreno.
- `caracteristicas`: ARRAY_STRING.

Campos de imagens:

- `capa`: MEDIA_IMAGE, obrigatorio para publicacao.
- `galeria`: OBJECT ou estrutura de galeria com ordem, media ID, URL, largura,
  altura e `altText`.

Se a API do CMS nao oferecer um tipo de galeria adequado para a ordem dos
itens, a implementacao usara uma colecao relacionada `ImoveisImagens` com
`imovelId`, `imagem`, `altText`, `ordem` e `publicado`. A escolha final sera
feita depois da inspeccao do schema vivo do CMS, sem assumir um tipo nao
suportado.

## Regras de publicacao

Um anuncio so pode mudar para `published` quando tiver:

- titulo, slug, tipo, finalidade, cidade e bairro;
- resumo e descricao;
- area e ficha comercial coerentes;
- capa e pelo menos uma imagem com texto alternativo;
- status e flag de publicacao consistentes.

Preco nulo e permitido e sera exibido como `Valor sob consulta`. Campos sem
informacao real permanecem vazios ou explicitamente marcados como a confirmar;
nao serao preenchidos por inferencia da IA.

## Validacao nas interfaces de IA

Claude e ChatGPT deverao validar o cadastro antes de qualquer mudanca de
visibilidade e responder com uma checklist estruturada:

- `canPublish`: `true` ou `false`;
- `missingRequired`: campos obrigatorios ausentes;
- `invalidFields`: campos preenchidos com tipo, valor ou formato invalido;
- `warnings`: pontos que nao impedem o rascunho, mas merecem revisao;
- `nextAction`: instrucao curta sobre o que falta fazer.

Salvar como rascunho podera acontecer mesmo com campos incompletos, desde que
a IA mostre imediatamente o que falta. Publicar, reativar ou destacar um
anuncio devera ser bloqueado enquanto `canPublish` for `false`.

Exemplos de alertas:

- "Falta informar a cidade."
- "Adicione uma descricao completa antes de publicar."
- "A capa foi adicionada, mas nao tem texto alternativo."
- "O valor esta preenchido como texto; informe um numero ou deixe vazio para
  usar Valor sob consulta."
- "Existem imagens na galeria, mas nenhuma foi marcada como capa."

A mesma validacao sera executada no build. Assim, um item incompleto nao chega
ao HTML publico mesmo que tenha sido alterado diretamente no painel do Wix.

## Imagens

Imagens serao armazenadas no Wix Media Manager. O fluxo de upload devera:

1. receber arquivo ou URL publica;
2. importar o arquivo para o Media Manager;
3. guardar o media ID e os metadados no CMS;
4. exigir `altText` antes da publicacao;
5. permitir definir capa, adicionar, remover e reordenar imagens.

O build convertera os media IDs em URLs publicas sem expor credenciais.

## Migracao dos 3 imoveis atuais

Os itens de `content/imoveis.json`, `descricao.txt` e fotos existentes serao
convertidos para a colecao CMS preservando:

- slug e textos atuais;
- valores existentes, inclusive nulos;
- ficha de informacoes;
- destaque;
- fotos e textos alternativos;
- estado atual como `published`, pois sao anuncios atualmente publicados.

Depois da migracao, o arquivo local continuara como fallback documentado ate a
leitura CMS estar validada no Headless. Nao havera duplicacao silenciosa quando
a fonte CMS estiver ativa.

## Build e rotas

- `npm run build` continua gerando o site Cloudflare com a fonte local durante
  a fase de transicao.
- `npm run build:wix` consulta a colecao CMS e gera apenas itens publicados.
- Rotas Headless continuam usando `index.html`.
- Slugs antigos precisam permanecer estaveis para nao quebrar links.
- Imovel pausado, vendido, alugado ou arquivado nao aparece na home, catalogo,
  sitemap ou dados estruturados publicos.
- Se uma URL antiga deixar de ser publicada, o build gera uma resposta 404
  controlada, sem exibir informacao privada.

## Validacao

- CMS instalado e colecao criada com permissoes de leitura publica e escrita
  administrativa.
- Os 3 imoveis migrados aparecem no catalogo Headless sem alteracao de dados.
- Criar novo imovel resulta em `draft` e nao aparece no site.
- Publicar o imovel faz-lo aparecer apos o build/release.
- Pausar, vender, alugar ou arquivar remove o item do publico sem apagar o
  registro.
- Upload, capa, ordem e texto alternativo das imagens funcionam.
- `npm test`, `npm run build` e `npm run build:wix` passam.
- Home, catalogo, paginas individuais e formularios continuam com status 200.
- Nenhum CTA direto ao WhatsApp e introduzido.

## Fora do escopo inicial

- Portal do cliente com login proprio.
- CRM, propostas, visitas ou reservas dentro do CMS.
- Sincronizacao automatica com portais imobiliarios externos.
- Edicao em tempo real sem novo build/release.
- Exclusao fisica automatica de anuncios antigos.
