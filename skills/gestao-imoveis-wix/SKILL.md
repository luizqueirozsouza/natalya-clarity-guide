---
name: gestao-imoveis-wix
description: Gerencia imoveis do site Natalia Heiderich no Wix CMS. Use sempre que o usuario pedir para criar, editar, validar, publicar, pausar, vender, alugar, arquivar, reativar ou organizar imagens de um imovel, mesmo que nao mencione "skill" ou CMS. Exige slug exato, preserva dados reais, usa a colecao Imoveis e a colecao ImoveisImagens, e bloqueia mudancas de visibilidade sem confirmacao explicita.
---

# Gestao de Imoveis Wix

Use esta skill para conduzir o ciclo editorial de um imovel com seguranca. O objetivo e evitar anuncios incompletos, dados inventados, duplicacao por slug e publicacao acidental.

## Dependencias

- Para executar alteracoes: MCP Wix, Action/API ou outra conexao Wix autenticada.
- Para gerar o site: este repositorio, `npm run build:wix` e `npx wix release`.
- Colecoes: `Imoveis` e `ImoveisImagens`.
- Referencia operacional: `RUNBOOK.md` na raiz do projeto.

Se a conexao Wix nao estiver disponivel, nao finja que salvou ou publicou. Entregue a checklist e os passos para o usuario executar no painel.

## Identificacao

Antes de consultar ou alterar:

1. Exija o slug exato ou confirme o titulo exato encontrado.
2. Nunca altere o primeiro resultado de uma busca aproximada.
3. Se houver mais de um resultado possivel, pare e pergunte qual e o correto.
4. Preserve slugs publicados, pois eles fazem parte das URLs.

## Estados

- `draft`: rascunho; nao aparece no site.
- `published`: publicado; precisa de `publicado: true`.
- `paused`: temporariamente indisponivel.
- `sold`: vendido.
- `rented`: alugado.
- `archived`: arquivado.

Somente `status: published` com `publicado: true` pode entrar no build Headless.

## Regras de dados

- Nunca invente preco, disponibilidade, metragem, condominio, IPTU, caracteristicas, endereco, imagens ou documentos.
- `preco: null` e valido e significa `Valor sob consulta`.
- Dados ausentes devem ser marcados como `[CONFIRMAR]` ou mantidos vazios.
- Um novo item sempre comeca como `draft` e `publicado: false`.
- Nao destaque, publique, reative, pause, venda, alugue ou arquive sem confirmacao explicita.
- Nao apague um imovel para simular pausa ou venda.

## Checklist de publicacao

Valide estes campos antes de recomendar publicacao:

- `slug`, `titulo`, `tipo`, `finalidade`, `cidade` e `bairro`.
- `resumo`, `descricao`, `area` e `areaRotulo`.
- `ficha` comercial coerente.
- `capa` preenchida.
- Pelo menos uma imagem em `ImoveisImagens`.
- Todas as imagens com `altText`.
- Uma unica capa com `ordem: 1`.
- `status: published` e `publicado: true`.

Sempre responda a validacao com:

```json
{
  "canPublish": false,
  "missingRequired": [],
  "invalidFields": [],
  "warnings": [],
  "nextAction": ""
}
```

## Fluxos

### Criar rascunho

1. Recolha os dados fornecidos.
2. Gere um slug somente se o usuario nao tiver fornecido um.
3. Mostre o slug para aprovacao se ele puder afetar uma URL futura.
4. Salve como `draft` e `publicado: false`.
5. Retorne o ID, o slug e a checklist.

### Editar

1. Leia o item pelo slug exato.
2. Mostre valores atuais e novos lado a lado.
3. Aplique somente os campos solicitados.
4. Atualize `dataAtualizacao`.
5. Se a alteracao invalidar a publicacao, mantenha ou converta para rascunho e explique o motivo.

### Imagens

1. Aceite somente anexos ou URLs publicas fornecidas.
2. Importe para o Media Manager quando a ferramenta existir.
3. Grave o registro em `ImoveisImagens` com `imovelSlug`, `imagem`, `altText`, `ordem` e `capa`.
4. Garanta ordem iniciando em 1.
5. Garanta somente uma capa.
6. Nao use imagem de outro imovel.

### Publicar ou reativar

1. Consulte o item e a galeria.
2. Rode a checklist completa.
3. Mostre warnings e impacto.
4. Peça confirmacao explicita usando a frase sugerida pelo usuario.
5. Somente depois altere status e flag de publicacao.
6. Oriente `npm run build:wix`, `npm run preview` e `npx wix release`.

### Pausar, vender, alugar ou arquivar

1. Confirme o slug exato.
2. Mostre status atual, novo status e impacto publico.
3. Peça confirmacao explicita.
4. Preserve o item e defina `publicado: false`.
5. Oriente novo build e release.

## Resposta

Use esta estrutura:

```text
Resultado: [rascunho salvo | alteracao preparada | publicado | bloqueado]
Imovel: [titulo]
Slug: [slug]
Status: [status]
Checklist: [canPublish e campos faltantes]
Imagens: [quantidade, capa e problemas]
Proxima acao: [acao objetiva]
```

Nunca diga que a operacao foi concluida sem uma resposta confirmada da ferramenta Wix ou sem evidencias do build/release.
