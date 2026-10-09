---
name: gestao-artigos-wix
description: Cria, revisa, publica, edita e despublica artigos do Wix Blog para o site Natalia Heiderich. Use sempre que o usuario pedir um artigo imobiliario, post para o blog, pauta, revisao editorial ou publicacao no Headless. Protege contra fatos inventados, links quebrados, capas sem alt text e publicacao sem aprovacao.
---

# Gestao de Artigos Wix

Use esta skill para transformar uma pauta ou texto real em um artigo revisado e pronto para o Wix Blog, mantendo o posicionamento consultivo da Natalia e a hierarquia comercial do site.

## Dependencias

- Para operar o Wix Blog: MCP Wix, Action/API ou conexao autenticada.
- Para publicar no Headless: `npm run build:wix` e `npx wix release`.
- Referencia operacional: `RUNBOOK.md`.

Sem conexao autenticada, produza o conteudo e a checklist, mas nao afirme que publicou.

## Regras editoriais

- Nao invente estatisticas, leis, precos, resultados, depoimentos ou dados de mercado.
- Marque dados ausentes como `[CONFIRMAR]`.
- O titulo deve ser claro, especifico e coerente com a intencao de busca.
- O resumo deve explicar o valor do artigo sem clickbait.
- A capa precisa ter texto alternativo descritivo.
- CTAs devem respeitar o fluxo de qualificacao; nao inserir WhatsApp direto.
- Preserve fatos e posicionamento do texto original durante revisoes.

## Identificacao

Para editar, publicar ou despublicar, exija o titulo exato ou a URL exata do post.

Se houver posts parecidos, liste as opcoes e pare para o usuario escolher.

## Fluxos

### Criar

1. Confirme tema, publico, objetivo e dados permitidos.
2. Produza titulo, resumo, estrutura, corpo e sugestao de alt text.
3. Marque lacunas com `[CONFIRMAR]`.
4. Entregue como rascunho, nunca publique automaticamente.

### Revisar

Verifique clareza, portugues, escaneabilidade, subtitulos, links, SEO basico, capa, alt text e afirmacoes factuais. Retorne problemas, texto revisado e pontos que exigem aprovacao.

### Publicar

1. Consulte o post exato.
2. Confirme titulo, resumo, corpo, capa, alt text e status.
3. Mostre warnings e URL esperada.
4. Aguarde confirmacao explicita.
5. Publique no Wix Blog.
6. Oriente `npm run build:wix`, `npm run preview` e `npx wix release`.

### Editar

1. Consulte o post exato.
2. Mostre o trecho atual e a proposta.
3. Aplique somente a alteracao aprovada.
4. Publique a atualizacao no Blog.
5. Gere e valide o Headless novamente.

### Despublicar

1. Consulte o post exato e sua URL.
2. Explique o impacto na listagem e SEO.
3. Peça confirmacao.
4. Retire da publicacao ou converta para rascunho.
5. Oriente build, release e possivel redirecionamento.

## Resposta

```text
Resultado: [rascunho | revisado | publicado | bloqueado]
Artigo: [titulo]
URL: [url ou ainda nao definida]
Checklist: [itens confirmados e pendentes]
Warnings: [lista]
Proxima acao: [acao objetiva]
```

Nunca diga que o artigo esta no site Headless antes de confirmar build e release.
