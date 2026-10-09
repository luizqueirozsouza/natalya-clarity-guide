# Wix Blog Headless Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Synchronize published Wix Blog posts into the Headless static build, expose recent articles on the home page, and generate a blog index plus individual article pages.

**Architecture:** A small build-time Wix Blog adapter reads published posts with server-side credentials, normalizes and sanitizes them, and passes them to the existing HTML template renderer. The normal Cloudflare build remains independent; only `build:wix` enables the Wix sync and explicit `index.html` routes. Claude, ChatGPT, and the Wix dashboard remain editorial clients writing to the Wix Blog; this plan does not add a second CMS or duplicate AI connector.

**Tech Stack:** Node.js ESM, native `fetch`, existing HTML templates, vanilla CSS, Wix Blog REST API, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-09-19-wix-blog-headless-design.md`

## Global Constraints

- The Wix Harmony site remains untouched.
- The Wix Blog is the single editorial source of truth.
- `npm run build` must continue to work without Wix credentials.
- `npm run build:wix` must read published posts without placing credentials in `dist/`.
- Draft posts must never appear in the public Headless output.
- Do not invent real-estate facts, contact details, prices, availability, CRECI, testimonials, or social accounts.
- Keep the existing visual identity: `#f5f2ec`, `#2b2a26`, `#a3833e`, `#dcd0b8`, DM Serif Display, and Manrope.
- Every contact CTA must continue through `/atendimento/<servico>/`.
- Headless routes use explicit `index.html`; Cloudflare routes retain trailing-slash URLs.
- Do not commit `.env`, API keys, generated `dist/`, screenshots, or other secrets/artifacts.

---

### Task 1: Create the Wix Blog read adapter

**Files:**
- Create: `scripts/wix-blog.mjs`
- Create: `scripts/wix-blog.test.mjs`
- Modify: `package.json` only if a dedicated test script is useful

**Interfaces:**
- Produces `loadPublishedPosts({ apiKey, siteId, fetchImpl })` returning a normalized array of post objects.
- Produces `normalizePost(post)` returning `{ slug, title, excerpt, html, publishedDate, category, cover, coverAlt, url }`.
- Consumes `WIX_API_KEY` and the site ID from `wix.config.json` or an explicit environment variable.

- [ ] **Step 1: Write failing tests for normalization**

Test a complete Wix post fixture with title, URL, first-published date, excerpt, cover image, category and rich-content nodes. Assert that the normalized object has a safe slug, escaped/renderable fields, and a stable internal URL.

Test a post without a cover image or category and assert that `cover` and `category` are empty values rather than invented content.

- [ ] **Step 2: Write failing tests for rich-content conversion**

Cover the supported nodes needed by the site: paragraph, heading, bold/italic text decorations, unordered list, ordered list, blockquote, and image. Assert that unsupported nodes are ignored safely and that raw HTML is not passed through unsanitized.

- [ ] **Step 3: Write failing tests for API loading**

Use an injected `fetchImpl` mock. Assert that the adapter requests published Wix Blog posts with a bounded page size, sends the credential only in request headers, returns the API posts, and throws a clear error for non-2xx responses or malformed JSON.

- [ ] **Step 4: Implement the adapter**

Use the documented published-posts endpoint and public blog read permission. Keep all network and auth logic inside `scripts/wix-blog.mjs`. Resolve the site ID from `process.env.WIX_SITE_ID || wix.config.json.siteId`; require `WIX_API_KEY` only when the Wix build path is used. Normalize all external fields before templates consume them.

- [ ] **Step 5: Run the focused tests**

Run: `node --test scripts/wix-blog.test.mjs`

Expected: all adapter tests pass and no real network request is made.

---

### Task 2: Add blog data to the build pipeline

**Files:**
- Modify: `scripts/build.mjs`
- Modify: `package.json`
- Modify: `.gitignore` if the repository does not already ignore `.env`

**Interfaces:**
- `build.mjs` consumes `loadPublishedPosts` only when `--wix` or `WIX_HEADLESS=1` is active.
- Templates receive `recentPosts`, `posts`, and `article` as already-rendered safe HTML/data.

- [ ] **Step 1: Add build-level tests or fixture assertions**

Add a testable helper or fixture path proving that a Wix build with zero posts produces an empty-state section and does not create article pages. Prove that the normal build path does not require `WIX_API_KEY`.

- [ ] **Step 2: Implement optional Wix loading**

Load posts after the existing property and qualification validation. In normal builds, use an empty post list. In Wix builds, call the adapter and fail before deleting or replacing the previous output if credentials or the API response are invalid.

- [ ] **Step 3: Add explicit route helpers for blog pages**

Reuse the existing `route()` behavior so Wix pages are emitted as `blog/index.html` and `blog/<slug>/index.html`, while Cloudflare output continues using trailing-slash links.

- [ ] **Step 4: Add the blog routes to sitemap and structured metadata**

Include `/blog/` and each article URL in the Wix sitemap only when posts exist. Generate `Blog`/`Article` JSON-LD from normalized fields, without copying unsanitized rich content into metadata.

- [ ] **Step 5: Run both build modes**

Run: `npm run build`

Expected: the existing 12-route build succeeds with no Wix credentials.

Run: `WIX_API_KEY=<local-secret> npm run build:wix` using the local environment mechanism, never a committed value.

Expected: the build creates blog pages when the Wix Blog has published posts and keeps secrets out of `dist/`.

---

### Task 3: Add editorial templates and home section

**Files:**
- Create: `site/templates/blog.html`
- Create: `site/templates/article.html`
- Modify: `site/templates/home.html`
- Modify: `scripts/build.mjs` template loading and page generation

**Interfaces:**
- `blog.html` consumes `posts`, `count`, and `emptyState`.
- `article.html` consumes `article` fields and related post cards.
- `home.html` consumes `recentPosts` and shows no section or an explicit empty state when there are no posts.

- [ ] **Step 1: Add semantic template markup**

Create an editorial listing with `<main>`, `<article>`, headings, date metadata, category labels, descriptive image `alt` text, and normal links that work without JavaScript.

- [ ] **Step 2: Add the recent-articles section to the home**

Place it after the primary real-estate content and before secondary professional services, preserving the brokerage-first hierarchy. Link cards to the generated article routes.

- [ ] **Step 3: Add the article page renderer**

Generate one page per normalized post. Render only the sanitized rich-content subset from the adapter. Add a link back to `/blog/` and related recent posts.

- [ ] **Step 4: Add empty and error-safe states**

When no posts are published, render a concise editorial invitation without fabricating an article. Do not generate broken cards for incomplete posts.

- [ ] **Step 5: Build and inspect generated HTML**

Run: `npm run build`

Expected: the regular build remains valid and the template renderer reports missing variables immediately if a blog template is miswired.

---

### Task 4: Style and accessibility for the editorial area

**Files:**
- Modify: `site/assets/css/site.css`

**Interfaces:**
- Adds focused classes for blog grid, post cards, metadata, article body, cover image, breadcrumb, and empty state.
- Reuses existing tokens and responsive breakpoints; no CSS framework is introduced.

- [ ] **Step 1: Add desktop editorial styles**

Use the existing editorial language: generous whitespace, serif headings, muted metadata, thin borders, warm accent, and image-led cards.

- [ ] **Step 2: Add mobile layout rules**

Collapse grids to one column, prevent long titles/URLs from overflowing, preserve readable line length, and keep article images within the viewport.

- [ ] **Step 3: Verify reduced motion and focus behavior**

Ensure new hover transitions obey the existing `prefers-reduced-motion` rules and that all cards and article links have visible focus states.

- [ ] **Step 4: Run the build and browser preview**

Run: `npm run build` and `npm run preview`.

Expected: home, blog listing, and article templates render without console errors at desktop and mobile widths.

---

### Task 5: Publish and verify the Headless integration

**Files:**
- Modify: no source files unless verification finds a defect
- Generated: `dist/` locally only; do not commit

**Interfaces:**
- Uses `npm run build:wix` and `npx wix release`.
- Verifies the published Headless site at `https://natalya-clarity-guid-luquejee-1408.wix-site-host.com`.

- [ ] **Step 1: Build with Wix credentials**

Run the Wix build using the local `.env`/environment configuration. Confirm no secret appears in generated HTML, JavaScript, sitemap, or logs.

- [ ] **Step 2: Publish the generated output**

Run: `npx wix release`

Expected: the existing Headless site is updated without touching the Harmony site.

- [ ] **Step 3: Verify public routes**

Check `/`, `/blog/index.html`, one article route, `/imoveis/index.html`, and `/atendimento/geral/index.html`. Expect HTTP 200 and correct titles.

- [ ] **Step 4: Verify content rules**

Confirm only published posts appear, article cards link to article pages, contact links still go through qualification, images have `alt`, and no direct WhatsApp CTA was introduced.

- [ ] **Step 5: Run the complete local checks**

Run: `node --test scripts/wix-blog.test.mjs`, `npm run build`, and the Wix build command with local credentials.

Expected: all checks pass and the final report includes the published blog URL(s) plus any posts skipped because required public fields were absent.

## Execution Notes

- Claude, ChatGPT, and direct Wix publishing are intentionally outside the static build implementation. They all write to the Wix Blog; the build only reads published posts.
- The Claude/ChatGPT bridge should be implemented as a separate authenticated integration after the public blog pipeline is working. It must create drafts first and require explicit confirmation before publishing.
