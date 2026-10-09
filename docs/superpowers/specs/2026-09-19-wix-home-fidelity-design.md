# Reconstrucao fiel da Home no Wix

## Objetivo

Reproduzir no Wix Harmony a homepage gerada pelo projeto HTML local, usando os arquivos do repositorio como fonte de verdade. A pagina deve permanecer em Draft e nao deve ser publicada durante esta etapa.

## Fontes de verdade

- Estrutura e copy: `site/templates/home.html`.
- Identidade visual, espacamento e responsividade: `site/assets/css/site.css`.
- FAQ: `content/site.json`.
- Titulos, slugs, resumos, especificacoes e ordem dos imoveis: `content/imoveis.json`.
- Imagens hospedadas no Gerenciador de Midia do Wix, com nomes originais preservados.

## Ordem da pagina

1. Header transparente sobre o hero, com marca Natalia Heiderich e navegacao para Inicio, Imoveis, Para proprietarios, Artigos e Atendimento.
2. Hero escuro com `natalia-hero.png`, eyebrow, titulo Natalia Heiderich, tagline, descricao, dois CTAs e indicador Explore.
3. Carteira imobiliaria em fundo branco, com tres cards na ordem do catalogo real, imagens reais, localizacao, resumo, especificacoes e CTA de qualificacao.
4. Atendimento imobiliario em fundo escuro, com tres colunas: Encontrar um imovel, Vender seu imovel e Decidir com orientacao.
5. Sobre Natalia em fundo branco, com `natalia-editorial-pb.png`, texto aprovado e link de atendimento.
6. Para proprietarios com chamada, CTA e processo numerado em tres etapas.
7. Depoimento em fundo areia, usando apenas o texto literal aprovado e `depoimento.jpeg` se houver uma composicao de imagem nessa secao.
8. Consultoria, Mentoria Premium e Curso gravado em tres colunas, seguidos da faixa EMINÉ com `emine-logo-claro.png`.
9. FAQ com as cinco perguntas e respostas de `content/site.json`.
10. Contato final em fundo dourado.
11. Rodape escuro com navegacao e sem e-mail, telefone, CRECI ou redes sociais inventados.

## Tokens visuais

- Fundo principal: `#f5f2ec`.
- Branco de secoes: `#ffffff`.
- Texto: `#2b2a26`.
- Texto secundario: `#5c594f`.
- Dourado: `#a3833e`.
- Dourado para texto: `#79602d`.
- Areia: `#dcd0b8`.
- Serifada: DM Serif Display ou equivalente visual disponivel no Wix.
- Sans-serif: Manrope ou equivalente visual disponivel no Wix.
- Largura maxima de conteudo: aproximadamente `1352px`.
- Espacamento de secoes: aproximadamente `64px` a `108px`, responsivo.
- Cards: borda fina, fundo branco, imagens em proporcao aproximada 4:3.

## Regras de dados e CTA

- O card `Amplitude e verde no coracao do Cambui` usa o imovel `apartamento-cambui-174m2`.
- O card `Um novo capitulo no Cambui` usa `apartamento-cambui-70m2`.
- O card `Arquitetura e privacidade em Sousas` usa `casa-sainte-helene-sousas`.
- Nao criar preco, disponibilidade, contato, depoimento, artigo ou rede social.
- Nenhum CTA aponta diretamente para WhatsApp.
- CTAs devem apontar para a etapa de qualificacao correspondente: encontrar imovel, vender imovel ou atendimento geral.

## Estrategia de implementacao

O layout sera reconstruido com secoes e elementos nativos do Wix, porque o Wix Harmony nao oferece um ponto confiavel para colar o CSS inteiro do projeto. Cada secao sera montada com os tokens acima, e o CMS existente sera usado para dados estruturados quando a pagina permitir conexao sem alterar a composicao visual.

A implementacao sera feita em blocos verificaveis: primeiro estrutura e navegacao; depois hero e carteira; depois secoes institucionais; por fim FAQ, contato e rodape. Apos cada bloco, sera feita verificacao visual e textual no preview do Editor. Publicacao esta explicitamente fora do escopo.

## Criterios de aceite

- A ordem e a presenca das secoes correspondem ao `home.html`.
- Os textos visiveis nao contem a copy generica atual nem informacoes inventadas.
- Os tres cards exibem os titulos e imagens do imovel correto.
- A paleta, hierarquia tipografica, bordas, espacamento e contraste se aproximam visualmente do CSS local.
- Todos os CTAs passam por qualificacao.
- A pagina continua responsiva em desktop e mobile.
- O site permanece em Draft e nenhum clique em Publicar e realizado.
