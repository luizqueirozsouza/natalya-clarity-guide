# Natalia Heiderich V6 Landing Design

## Objective

Reorient the existing landing page so Natalia Heiderich is perceived as a parent brand with two connected fronts: Imobiliario as authority and current business, and EMINÉ as differentiation and growth. The page must retain the current property catalog and all qualification forms.

## Scope

This cycle changes the home page, global navigation, footer, institutional FAQ presentation, and home-page styling.

It does not add an administrative panel, property CRUD, article pages, categories, a blog engine, a CMS, or new qualification flows.

## Brand Hierarchy

- Parent brand: Natalia Heiderich.
- Descriptor: `IMOBILIARIO • EDUCACAO • ESTRATEGIA`.
- Imobiliario: purchase, sale, and specialized real-estate advisory. It establishes authority and remains the first commercial front.
- EMINÉ: mentorship, courses/formations, and specialized consultancy. It is the major institutional highlight after the real-estate authority is established.
- Content: 1 Minuto de Consultoria, Mercado & Carreira, and Artigos. It is a home-page anchor section only in this cycle.
- Testimonials: proof of experience.
- Qualification forms: conversion path before WhatsApp.

## Navigation

The primary navigation will be, in order: `Imoveis`, `Sobre`, `EMINÉ`, `Conteudos`, `Depoimentos`, and `Fale comigo`.

`Imoveis` goes to `/imoveis/`; the middle links are home anchors; `Fale comigo` opens `/atendimento/geral/`. Mentoria, Curso, Consultoria, and Venda do imovel do not appear as equal top-level navigation options.

## Home Narrative

1. Hero: `Mais do que imoveis. Decisoes bem conduzidas.` with its PRD subtitle. The two calls to action are property discovery and property sale. The first opens `/imoveis/`; the second opens `/atendimento/venda/`.
2. Imobiliario: `Escolhas importantes merecem conducao.` It presents finding, selling, and specialized real-estate advisory as the three routes.
3. Selected properties: keep the existing featured property records and catalog link; use the curation statement from the PRD.
4. Sale process: `Seu patrimonio merece uma conducao cuidadosa.` with the literal three steps Entender, Posicionar, and Conduzir; its CTA opens `/atendimento/venda/`.
5. About, philosophy, and purpose: use the approved PRD copy literally, including the pillars Preparo, Clareza, Estrategia, and Responsabilidade. Do not add a CRECI statement to this content.
6. Professional bridge: introduce the professional audience before EMINÉ.
7. EMINÉ: give this section the strongest visual emphasis after the real-estate journey. It uses `Do improviso ao metodo.` and `Elevando o padrao imobiliario.`
8. EMINÉ offers: Mentoria is first and primary; Cursos/Formacoes are entry points; Consultoria is a specialized, subordinate offer. Each CTA opens its existing qualification form.
9. Testimonials: use the real image at `system-design/refs/images/depoimentos/depoimento.jpeg` as a published asset and retain the existing testimonial wording as accessible supporting text. Do not invent testimonials.
10. Content: display 1 Minuto de Consultoria, Mercado & Carreira, and Artigos as home anchors only. No empty article pages or claims of available editorial inventory are created.
11. FAQ and final CTA: retain the five existing questions and answers without inventing new responses. Group them visually by Imobiliario and EMINÉ. Close with `A altura da confianca que recebemos.` and a CTA to `/atendimento/geral/`.

## Data And Build

The existing `content/imoveis.json`, property folders, property generation, and qualification services remain the source of truth. The existing static build continues to generate all routes. If a new static testimonial asset is needed, it must be copied from the existing reference asset into the publishable `site/assets/images/` directory; `dist/` is never edited.

## Global Constraints

- Preserve the existing palette: `#f5f2ec`, `#2b2a26`, `#a3833e`, and `#dcd0b8`.
- Preserve DM Serif Display and Manrope.
- No CTA sends a visitor directly to WhatsApp; all contact routes use `/atendimento/<servico>/`.
- Do not invent property data, testimonials, contact details, or FAQ answers.
- Use the PRD copy literally except for necessary punctuation and layout treatment.
- Add `CNPJ: 53.587.107/0001-44` and `CRECI: 45.622-J` to the footer.
- Preserve semantic HTML, visible focus, mobile layouts, and reduced-motion support.
