# Natalia Heiderich V6 Landing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the institutional landing hierarchy around Imobiliario authority and EMINÉ differentiation while preserving catalog and qualification conversion flows.

**Architecture:** Keep the Node static-site generator and the existing property and qualification data contracts. Replace home/header/footer markup, add only the build data needed for grouped FAQs, and extend the existing responsive CSS with home-specific components.

**Tech Stack:** Node.js ESM build script, HTML templates, native CSS, native JavaScript, Cloudflare Pages.

**Spec:** `docs/superpowers/specs/2026-09-18-natalia-landing-v6-design.md`

## Global Constraints

- Preserve `#f5f2ec`, `#2b2a26`, `#a3833e`, `#dcd0b8`, DM Serif Display, and Manrope.
- Every contact CTA targets `/atendimento/<servico>/`, never `wa.me`.
- Do not change real-estate records, property routes, or qualification service contracts.
- Do not invent testimonials or FAQ answers.
- Do not edit `dist/`.
- Footer must show `CNPJ: 53.587.107/0001-44` and `CRECI: 45.622-J`.

---

### Task 1: Add Home Build Data And Testimonial Asset

**Files:**
- Modify: `scripts/build.mjs:177-190`
- Modify: `content/site.json:5-26`
- Copy: `system-design/refs/images/depoimentos/depoimento.jpeg` to `site/assets/images/depoimento.jpeg`

**Interfaces:**
- Consumes: `config.faq`, existing feature property card markup, and `formVars`.
- Produces: `faqImobiliario` and `faqEmine` template variables plus a published `/assets/images/depoimento.jpeg` asset.

- [ ] **Step 1: Add explicit FAQ front metadata to the existing five FAQ records**

```json
{
  "frente": "imobiliario",
  "pergunta": "Como agendar uma visita?"
}
```

- [ ] **Step 2: Render FAQ markup by front without changing question or answer text**

```js
const faqItems = front => config.faq
  .filter(item => item.frente === front)
  .map(item => `<details name="faq"><summary>${escape(item.pergunta)}</summary><p>${escape(item.resposta)}</p></details>`)
  .join('\n  ');
```

- [ ] **Step 3: Run the build to verify the template variables are complete**

Run: `npm run build`
Expected: successful output listing all current property and qualification routes.

### Task 2: Rebuild The Institutional Templates

**Files:**
- Modify: `site/templates/header.html:1-13`
- Modify: `site/templates/home.html:1-59`
- Modify: `site/templates/footer.html:1-10`

**Interfaces:**
- Consumes: `formGeral`, `formImovel`, `formVenda`, `formConsultoria`, `formMentoria`, `formCurso`, `formEmine`, `featured`, `faqImobiliario`, and `faqEmine`.
- Produces: semantic section anchors `sobre`, `emine`, `conteudos`, `depoimentos`, and `contato` used by navigation.

- [ ] **Step 1: Replace navigation with the approved six-item architecture**

```html
<a href="/imoveis/" {{activeProperties}}>Imóveis</a>
<a href="/#sobre">Sobre</a>
<a href="/#emine">EMINÉ</a>
<a href="/#conteudos">Conteúdos</a>
<a href="/#depoimentos">Depoimentos</a>
<a class="button button-outline" href="{{formGeral}}">Fale comigo <span aria-hidden="true">↗</span></a>
```

- [ ] **Step 2: Replace the home sequence with the approved PRD narrative and form routes**

```html
<a class="button button-outline" href="{{formVenda}}">Quero vender meu imóvel <span aria-hidden="true">↗</span></a>
```

Use the literal approved PRD copy for the hero, real-estate section, sale process, about/philosophy/purpose, EMINÉ, offers, content, and closing.

- [ ] **Step 3: Add the CNPJ and CRECI to the footer without adding phone or email data**

```html
<p class="small">CNPJ: 53.587.107/0001-44<br>CRECI: 45.622-J</p>
```

- [ ] **Step 4: Run the build to verify no template variable is missing**

Run: `npm run build`
Expected: successful static site generation.

### Task 3: Add Responsive Styling For The New Narrative

**Files:**
- Modify: `site/assets/css/site.css:109-170`

**Interfaces:**
- Consumes: the semantic class names introduced in `home.html`.
- Produces: desktop and mobile layouts for method pillars, EMINÉ highlight, offer hierarchy, testimonial proof, content fronts, and grouped FAQ blocks.

- [ ] **Step 1: Add styles that make EMINÉ visually dominant only after the real-estate sections**

```css
.emine-feature { background: var(--ink); color: var(--paper); }
.emine-feature .eyebrow { color: var(--warm); }
```

- [ ] **Step 2: Add mobile breakpoints for all new grids**

```css
@media (max-width: 800px) {
  .method-grid, .content-grid, .faq-groups { grid-template-columns: 1fr; }
}
```

- [ ] **Step 3: Build and manually inspect home at desktop and mobile widths**

Run: `npm run build && npm run preview`
Expected: `/` loads with readable stacked sections at narrow viewport widths and all navigation anchors resolve.

### Task 4: Verify Preserved Conversion And Published Output

**Files:**
- Verify: `dist/index.html`
- Verify: `dist/atendimento/venda/index.html`
- Verify: `dist/atendimento/mentoria/index.html`
- Verify: `dist/atendimento/consultoria/index.html`
- Verify: `dist/atendimento/emine/index.html`

**Interfaces:**
- Consumes: generated output from Tasks 1-3.
- Produces: evidence that the landing only links to qualification routes and existing catalog/property flows remain generated.

- [ ] **Step 1: Search generated home links for direct WhatsApp URLs**

Run: `rg "wa\.me|api\.whatsapp" dist/index.html`
Expected: no matches.

- [ ] **Step 2: Check the required form routes and catalog output exist**

Run: `test -f dist/imoveis/index.html && test -f dist/atendimento/venda/index.html && test -f dist/atendimento/mentoria/index.html && test -f dist/atendimento/consultoria/index.html && test -f dist/atendimento/emine/index.html`
Expected: exit status 0.

- [ ] **Step 3: Review the final diff and build status**

Run: `git diff --check && npm run build`
Expected: no whitespace errors and a successful build.
