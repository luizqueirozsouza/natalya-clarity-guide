---
name: release-site-natalia
description: Valida e publica alteracoes do site Natalia Heiderich depois de editar artigos ou imoveis. Use sempre que o usuario pedir para publicar, fazer release, atualizar o Headless, validar o site ou conferir se uma alteracao entrou no ar. Executa a sequencia de testes, build, preview e release sem declarar sucesso sem evidencia.
---

# Release do Site Natalia

Use esta skill como etapa final de qualquer alteracao editorial ou de codigo.

## Sequencia obrigatoria

1. Identifique a alteracao e seu escopo.
2. Execute `npm test`.
3. Execute `npm run build:wix` para o site Headless.
4. Confira a saida em `dist/`.
5. Execute `npm run preview` quando uma revisao visual for necessaria.
6. Valide catalogo ou listagem de artigos.
7. Valide pagina individual, imagens, alt text e links.
8. Valide formularios de qualificacao.
9. Peça confirmacao antes de `npx wix release`, salvo se o usuario ja tiver autorizado o release explicitamente.
10. Execute `npx wix release`.
11. Valide a URL publicada.

## Regras

- Nao publicar se `npm test` falhar.
- Nao publicar se `npm run build:wix` falhar.
- Nao publicar imovel com status ou checklist invalida.
- Nao declarar sucesso apenas porque o comando foi iniciado.
- Nao expor chaves ou valores de `.env`.
- Nao usar `npm run build` como substituto de `npm run build:wix` para atualizar o Headless.

## Relatorio

```text
Alteracao: [descricao]
Testes: [passou/falhou]
Build Wix: [passou/falhou]
Preview: [revisado/nao necessario]
Validacoes: [lista]
Release: [publicado/nao executado/falhou]
URL: [url]
Pendencias: [lista]
```

Se uma etapa falhar, informe o comando, a mensagem de erro e a proxima acao. Nao oculte falhas nem improvise uma correcao destrutiva.
