---
name: publicar-site-natalia
description: Publica no ar as alteracoes ja feitas no site Natalia Heiderich (Headless). Use sempre que a usuaria pedir para publicar, colocar no ar, fazer release, atualizar o site, ou reclamar que "mudei o preco no CMS mas o site continua com o valor antigo". Executa o servico local de publicacao (test/build:wix/verificacao/release) e so declara sucesso com evidencia. Nao edita dados nem preco.
---

# Publicar o Site Natalia

Use esta skill como **etapa final** depois que a alteracao ja foi salva no Wix (CMS `Imoveis`/`ImoveisImagens`, Wix Blog ou codigo). Esta skill **nao cria nem edita dados** — ela gera o site a partir do Wix CMS e publica.

## Pre-requisito

O computador precisa estar com o servico local de publicacao aberto: a usuaria da duplo clique em `iniciar-publicacao.bat` (abre duas janelas: `Publicar - Servidor MCP` e `Publicar - Tunel`). Sem esse servico, as ferramentas abaixo nao respondem.

## Ferramentas disponiveis (MCP local)

- `ping` — confere se o servico esta no ar.
- `site_url` — URL publicada do site.
- `test_site` — roda `npm test`.
- `build_site_wix` — roda `npm run build:wix` (le o Wix CMS e gera `dist/`).
- `list_dist_pages` — lista os imoveis presentes no `dist/`.
- `check_dist_page` (slug, text) — confere se a pagina do imovel existe no `dist/` e se contem um texto (ex.: o preco).
- `release_wix` — publica o `dist/` no ar via `npx wix release`.

## Fluxo obrigatorio

1. **Confirme o que vai ao ar.** Pergunte/repita o slug exato do imovel e o valor esperado (ex.: `apartamento-cambui-70m2`, `R$ 450.000`). Se o pedido for vago, pergunte; nunca adivinhe.
2. `ping`. Se nao responder, peca para abrir `iniciar-publicacao.bat` e pare.
3. `test_site`. Se `code` nao for `0`, **pare** e mostre o erro.
4. `build_site_wix`. Se `code` nao for `0`, **pare** e mostre o erro.
5. `check_dist_page` com o slug e o texto do preco (ex.: `450.000`). Confirme `found: true`. Se `found: false` ou `page: false`, **nao publique**: explique que a alteracao ainda nao apareceu no build (provavelmente o item nao esta `status: published` e `publicado: true` no CMS) e pare.
6. Mostre o resumo (slug, preco encontrado, testes e build OK) e **peca confirmacao** para publicar, salvo se a usuaria ja tiver autorizado o release na mesma conversa.
7. `release_wix`. Se `code` nao for `0`, mostre o erro e pare.
8. Peca/serve a `site_url` para conferencia e ofereca validar a pagina do imovel.

## Regras

- Nunca declare publicado sem resposta confirmada de `release_wix` e sem `code: 0`.
- Nunca publique se `test_site` ou `build_site_wix` falharem.
- Nunca invente preco, disponibilidade ou qualquer dado.
- Nunca revele a chave de API, o `.env` ou valores de credenciais.
- Nao use `npm run build` (modo local) como substituto de `build_site_wix` (modo Wix Headless).
- Nao altere o CMS por aqui; se precisar mudar dado, isso e a etapa anterior.

## Relatorio

```text
Publicacao: [publicado | bloqueado | falhou]
Imovel: [titulo/slug]
Valor confirmado no build: [valor ou "nao encontrado"]
Testes: [passou/falhou]
Build Wix: [passou/falhou]
Release: [publicado/nao executado/falhou]
URL: [url]
Proxima acao: [objetivo]
```

Se uma etapa falhar, informe a ferramenta, a mensagem de erro e a proxima acao. Nao oculte falhas.
