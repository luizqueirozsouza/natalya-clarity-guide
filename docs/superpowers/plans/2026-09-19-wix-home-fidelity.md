# Reconstrucao fiel da Home no Wix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Wix Home page so its section order, copy, assets, visual tokens, and CTA behavior closely match the local HTML site.

**Architecture:** Use native Wix Harmony sections and elements, with the local HTML/CSS as the visual source of truth. Use the existing Wix CMS/forms where they fit, but do not replace the native layout with an unsupported custom CSS injection. Verify each section in the editor preview before moving to the next block.

**Tech Stack:** Wix Harmony Editor, Wix Media Manager, Wix CMS, Wix Forms, local static HTML/CSS reference files.

**Spec:** `docs/superpowers/specs/2026-09-19-wix-home-fidelity-design.md`

## Global Constraints

- The page remains Draft; never click Publish.
- `site/templates/home.html` is the source of structure and copy.
- `site/assets/css/site.css` is the source of colors, typography, spacing, borders, and responsive intent.
- Use only real content from `content/site.json`, `content/imoveis.json`, and the referenced property descriptions.
- No invented email, phone, CRECI, social links, articles, prices, availability, testimonials, or generated images.
- All CTAs route first to qualification, never directly to WhatsApp.
- Correct card mapping: `apartamento-cambui-174m2` = Amplitude; `apartamento-cambui-70m2` = Um novo capitulo; `casa-sainte-helene-sousas` = Arquitetura e privacidade.

---

### Task 1: Reset the Home Structure

**Files:**
- Reference: `site/templates/home.html:1-59`
- Reference: `site/assets/css/site.css:65-90`
- Wix Editor: current Home page

**Interfaces:**
- Consumes: existing Wix Home page and approved spec.
- Produces: a clean native section stack in the same order as the HTML source.

- [ ] **Step 1: Remove unsupported or invented sections**

In the Wix Editor, remove the generic inquiry/services sections, invented contact details, social icon links, and duplicate navigation entries. Keep only the Home page and the existing CMS/form apps.

- [ ] **Step 2: Create named native sections in source order**

Create or retain sections named `Hero`, `Imoveis`, `Atendimento`, `Sobre`, `Proprietarios`, `Depoimento`, `Consultorias`, `FAQ`, `Contato`, and `Rodape`. Do not add an article section with placeholder content.

- [ ] **Step 3: Verify structure before styling**

Use the editor layer panel and preview to confirm the section order matches the eleven-item order in the spec. Confirm the site is still Draft.

### Task 2: Rebuild Header and Hero

**Files:**
- Reference: `site/templates/home.html:1-11`
- Reference: `site/assets/css/site.css:65-89`
- Wix Media: `natalia-hero.png`

**Interfaces:**
- Consumes: Task 1 section stack and hosted hero asset.
- Produces: transparent header and editorial hero with approved CTA labels.

- [ ] **Step 1: Set hero background and overlay**

Set `natalia-hero.png` as the hero image, use cover behavior, dark overlay, and visual colors matching `#2b2a26`, `#f5f2ec`, `#d6c6a4`, and `#a3833e`.

- [ ] **Step 2: Recreate hero copy**

Use the approved local copy: `Corretagem de imóveis · Campinas e região`, `Natalia Heiderich`, `Clareza para decidir. Segurança para avançar.`, and the local description. Do not replace it with generic luxury-property language.

- [ ] **Step 3: Recreate header navigation and CTAs**

Use exactly `Início`, `Imóveis`, `Para proprietários`, `Artigos`, and `Atendimento`. Use the approved qualification CTA labels and link them to the corresponding qualification destination.

- [ ] **Step 4: Verify desktop and mobile preview**

Confirm readable contrast, visible focus, no clipped headline, and a stacked mobile CTA layout.

### Task 3: Rebuild Property Cards

**Files:**
- Reference: `site/templates/home.html:13-19`
- Reference: `content/imoveis.json`
- Wix Media: property photos in `Arquivos do site`
- Wix CMS: `Imoveis`

**Interfaces:**
- Consumes: Task 1 `Imoveis` section and existing `Imoveis` collection.
- Produces: three visually consistent cards with correct content and photos.

- [ ] **Step 1: Correct card order and title mapping**

Place the cards in this exact order: `Amplitude e verde no coração do Cambuí`, `Um novo capítulo no Cambuí`, `Arquitetura e privacidade em Sousas`. Use the slugs specified in the global constraints.

- [ ] **Step 2: Connect one real image per card**

Use a photo from `apartamento-174m2-cambui-campinas` for Amplitude, `apartamento-70m2-cambui-campinas` for Um novo capítulo, and `casa-sainte-helene-sousas-campinas` for Arquitetura. Set descriptive alt text from each record's `capaAlt`.

- [ ] **Step 3: Match card styling**

Use white card backgrounds, thin `#d2cabc` borders, 4:3 image ratio, gold location label, serif title, muted summary, real specifications, and qualification CTA.

- [ ] **Step 4: Verify data fidelity**

Compare every visible title, summary, area, rooms, suites, vacancies, price, and availability label with `content/imoveis.json`. Remove any generated copy not present in the source.

### Task 4: Rebuild Service and About Sections

**Files:**
- Reference: `site/templates/home.html:21-55`
- Reference: `site/assets/css/site.css:109-147`
- Wix Media: `natalia-editorial-pb.png`, `emine-logo-claro.png`, `depoimento.jpeg`

**Interfaces:**
- Consumes: Tasks 1-3 visual tokens and hosted media.
- Produces: Atendimento, Sobre, Proprietarios, Depoimento, and Consultorias sections.

- [ ] **Step 1: Build Atendimento dark section**

Create three equal columns with the exact local headings, descriptions, and qualification links. Use `#2b2a26` background and `#f5f2ec` text with thin translucent separators.

- [ ] **Step 2: Build Sobre section**

Use `natalia-editorial-pb.png`, the approved local text, a two-column desktop layout, and a single-column mobile layout.

- [ ] **Step 3: Build Proprietarios process**

Create the heading, description, qualification CTA, and the numbered steps `01`, `02`, `03` from the local HTML. Do not substitute generic selling promises.

- [ ] **Step 4: Build Depoimento and EMINÉ**

Use only the literal approved testimonial. Add `depoimento.jpeg` only if a matching image element exists. Build the three professional-service cards and the EMINÉ row with `emine-logo-claro.png`.

- [ ] **Step 5: Verify hierarchy**

Confirm brokerage remains visually primary and professional services remain secondary, as required by the project constraints.

### Task 5: Rebuild FAQ, Contact, and Footer

**Files:**
- Reference: `site/templates/home.html:57-59`
- Reference: `content/site.json:5-25`
- Reference: `site/assets/css/site.css:148-170`
- Wix CMS: `SiteFAQ`

**Interfaces:**
- Consumes: existing FAQ collection and qualification form.
- Produces: truthful FAQ, contact CTA, and compliant footer.

- [ ] **Step 1: Connect five FAQ items**

Use the exact five question/answer pairs from `content/site.json`. Do not create additional questions or answers.

- [ ] **Step 2: Build contact section**

Use the local contact heading and description, with a qualification CTA. Do not label it as a direct WhatsApp action.

- [ ] **Step 3: Clean footer**

Keep brand and navigation only where backed by project data. Remove the invented email, phone, CRECI, and social profiles. Use the approved logo asset only if the Wix component supports replacing it.

- [ ] **Step 4: Verify accessibility**

Check heading hierarchy, image alt text, keyboard focus, link names, and mobile reading order.

### Task 6: Final Fidelity Review

**Files:**
- Reference: `docs/superpowers/specs/2026-09-19-wix-home-fidelity-design.md`
- Reference: all source files listed in the spec
- Wix Editor: Preview mode

**Interfaces:**
- Consumes: completed Wix Home page.
- Produces: verified Draft page ready for user review, not publication.

- [ ] **Step 1: Compare section order and copy**

Walk through the Wix preview beside the local HTML output and mark every section present, missing, or materially different.

- [ ] **Step 2: Compare visual tokens**

Check backgrounds, text colors, accent colors, font families, approximate font scale, content width, card borders, section spacing, and responsive stacking against `site.css`.

- [ ] **Step 3: Check CTAs and links**

Confirm every CTA routes to qualification and none routes directly to WhatsApp, an invented email, or an invented social profile.

- [ ] **Step 4: Confirm no publication**

Verify the Wix Editor still shows the `Publicar` action available and do not click it. Report any remaining fidelity gap before considering the work complete.
