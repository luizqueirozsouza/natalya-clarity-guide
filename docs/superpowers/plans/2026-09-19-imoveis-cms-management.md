# Gestao de Imoveis CMS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Wix CMS the managed source for real-estate listings, migrate the current three properties, validate publication requirements, and keep the Headless catalog synchronized.

**Architecture:** Install Wix CMS on the Headless site, create a protected `Imoveis` collection, and expose a server-side data adapter for CMS reads and writes. The Headless build reads only valid published items; Claude, ChatGPT, and the Wix dashboard use the same CMS model and validation contract. Local JSON remains the Cloudflare fallback until the CMS build path is verified.

**Tech Stack:** Wix Data REST API, Wix Media Manager, Node.js ESM, native `fetch`, existing static HTML build, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-09-19-imoveis-cms-management-design.md`

## Global Constraints

- New listings start as `draft`.
- Publishing, reactivating, featuring, pausing, selling, renting, or archiving requires explicit confirmation in AI flows.
- Draft and non-public statuses never appear in public HTML, sitemap, or structured data.
- The Wix Harmony site remains untouched.
- Do not invent real-estate facts, prices, availability, CRECI, testimonials, contact details, or social accounts.
- Preserve the existing property slugs and migrate the current three properties without changing their source data.
- Images require a cover and descriptive `altText` before publication.
- Every public contact CTA continues through `/atendimento/<servico>/`.
- Never expose Wix credentials in `dist/`, browser JavaScript, logs, or commits.
- Do not commit `.env`, generated `dist/`, screenshots, or unrelated worktree changes.

---

### Task 1: Install Wix CMS and inspect the live schema surface

**Files:**
- Modify: `wix.config.json` only if the site configuration needs a documented CMS setting
- Create: `scripts/cms-schema.mjs`
- Create: `scripts/cms-schema.test.mjs`

**Interfaces:**
- Produces `ensureCmsInstalled({ siteId, request })` and schema inspection helpers.
- Uses the Wix Apps Installer endpoint and Wix Data collection APIs documented in the CMS recipes.

- [ ] **Step 1: Write tests for schema normalization**

Test that a collection response is normalized into `{ id, revision, fields, permissions }` and that a missing `Imoveis` collection is distinguishable from a request failure.

- [ ] **Step 2: Run the tests and verify they fail**

Run: `node --test scripts/cms-schema.test.mjs`

Expected: FAIL because the schema module does not exist.

- [ ] **Step 3: Implement read-only schema helpers**

Implement request injection so tests never call Wix. Keep API URLs and request bodies in this module. List collections first, then fetch the exact collection schema when present.

- [ ] **Step 4: Install the Wix CMS app on the Headless site**

Use the documented app definition ID `e593b0bd-b783-45b8-97c2-873d42aacaf4` and tenant type `SITE`. Do not install a duplicate if the app is already present.

- [ ] **Step 5: Run the live schema probe**

Confirm whether CMS is installed, whether `Imoveis` exists, and which collection field types are available for images and gallery ordering.

---

### Task 2: Create the `Imoveis` collection and validation contract

**Files:**
- Create: `scripts/imoveis-schema.mjs`
- Create: `scripts/imoveis-schema.test.mjs`
- Modify: `scripts/cms-schema.mjs`

**Interfaces:**
- Produces `IMOVEIS_COLLECTION_ID = 'Imoveis'`.
- Produces `validatePropertyDraft(input)` returning `{ canPublish, missingRequired, invalidFields, warnings, nextAction }`.
- Produces `propertyToCmsData(property)` and `cmsDataToProperty(item)`.

- [ ] **Step 1: Write failing validation tests**

Cover:

```js
assert.deepEqual(validatePropertyDraft({ status: 'draft' }).canPublish, false);
assert.match(validatePropertyDraft({ status: 'draft' }).missingRequired.join(' '), /titulo/);
assert.equal(validatePropertyDraft(completeProperty).canPublish, true);
assert.match(validatePropertyDraft({ ...completeProperty, capa: null }).missingRequired.join(' '), /capa/);
assert.match(validatePropertyDraft({ ...completeProperty, preco: '450000' }).invalidFields.join(' '), /preco/);
```

- [ ] **Step 2: Run the validation tests and verify failure**

Run: `node --test scripts/imoveis-schema.test.mjs`

Expected: FAIL because the validation module is not implemented.

- [ ] **Step 3: Implement the validation contract**

Require title, slug, type, purpose, city, neighborhood, summary, description, area, cover and at least one gallery image for publication. Allow `preco: null`, optional rooms/suites/parking, and return user-facing messages in Portuguese.

- [ ] **Step 4: Implement the CMS field map**

Create the collection with admin insert/update/remove and public read permissions. Use the confirmed live field type for the gallery instead of assuming unsupported CMS types. If ordering cannot be represented in one field, create `ImoveisImagens` with item ID, media image, alt text, order and property reference.

- [ ] **Step 5: Run live collection creation and schema verification**

Create the collection only if absent, then fetch it again and verify its revision, fields and permissions. Never delete/recreate an existing collection to fix a schema mismatch.

---

### Task 3: Migrate the three existing properties and images

**Files:**
- Create: `scripts/migrate-imoveis.mjs`
- Create: `scripts/migrate-imoveis.test.mjs`
- Modify: `package.json` with `migrate:imoveis` only if useful

**Interfaces:**
- Produces `migrateProperties({ properties, request, upload })` with per-item success/failure results.
- Consumes the current `content/imoveis.json`, descriptions and local photo folders.

- [ ] **Step 1: Write migration mapping tests**

Assert that each current property preserves slug, title, price/null, area, rooms, suites, parking, summary, ficha, features, cover alt text and current published state.

- [ ] **Step 2: Run migration tests and verify failure**

Run: `node --test scripts/migrate-imoveis.test.mjs`

Expected: FAIL because the migration module is not implemented.

- [ ] **Step 3: Implement the source mapping**

Read the existing property descriptions exactly as the current build does. Map current `publicado: true` items to `status: 'published'`; do not convert or rewrite copy.

- [ ] **Step 4: Import photos into Wix Media Manager**

Use the approved Wix Media Manager upload/import flow, retain returned media IDs and URLs, preserve descriptive filenames, and assign existing `capaAlt` or per-photo alt text.

- [ ] **Step 5: Insert or update the three CMS items idempotently**

Find exact matches by slug. Insert missing properties; update existing migration records without duplicating them. Return each CMS item ID and a per-photo result.

- [ ] **Step 6: Verify the migration through a CMS query**

Query `Imoveis`, confirm exactly three migrated slugs, compare public fields to local source data, and report any image or field mismatch before enabling CMS reads in the build.

---

### Task 4: Add CMS read synchronization to the build

**Files:**
- Create: `scripts/wix-imoveis.mjs`
- Create: `scripts/wix-imoveis.test.mjs`
- Modify: `scripts/build.mjs`

**Interfaces:**
- Produces `loadPublishedProperties({ apiKey, siteId, fetchImpl })` returning the existing property shape consumed by cards and property pages.
- Produces `normalizeCmsProperty(item)` and filters to `status === 'published' && publicado === true`.

- [ ] **Step 1: Write failing read-adapter tests**

Test published filtering, draft/paused/sold exclusion, media URL normalization, gallery ordering, null price handling, and malformed item errors.

- [ ] **Step 2: Run the tests and verify failure**

Run: `node --test scripts/wix-imoveis.test.mjs`

Expected: FAIL because the adapter is not implemented.

- [ ] **Step 3: Implement the CMS query adapter**

Use the documented Wix Data query method and only query fields confirmed available in the live collection schema. Normalize CMS items into the current build property structure so templates do not need a second rendering path.

- [ ] **Step 4: Integrate optional CMS mode**

When `--wix` is active, read CMS properties. Keep `npm run build` on the local JSON fallback during transition. Fetch CMS data before deleting `dist/`, so authentication or schema failures cannot erase the previous output.

- [ ] **Step 5: Validate before rendering**

Run `validatePropertyDraft` for each public item. Fail the Wix build with a field checklist if an item is incomplete instead of publishing broken or misleading HTML.

- [ ] **Step 6: Run both build modes**

Run `npm run build` and `npm run build:wix`. Confirm the normal build still produces the existing catalog and the Wix build reads the migrated items.

---

### Task 5: Add management operations and AI-facing validation responses

**Files:**
- Create: `scripts/imoveis-management.mjs`
- Create: `scripts/imoveis-management.test.mjs`
- Modify: `scripts/wix-mcp.mjs` only if the MCP bridge needs an explicit tool wrapper

**Interfaces:**
- `createPropertyDraft(input)` returns `{ id, status: 'draft', validation }`.
- `updatePropertyDraft(id, patch)` returns `{ id, status, validation }`.
- `publishProperty(id, confirmation)` rejects without confirmation or when `canPublish` is false.
- `setPropertyStatus(id, status, confirmation)` handles pause, sold, rented and archived with explicit confirmation.
- `addPropertyImage(id, imageInput)` returns media ID, URL, alt text and order.
- `reorderPropertyImages(id, orderedIds)` returns the saved order.

- [ ] **Step 1: Write failing management tests**

Assert that new items start in draft, incomplete drafts return `canPublish: false`, publication rejects without confirmation, publication rejects with missing requirements, valid publication changes status, and status changes require confirmation.

- [ ] **Step 2: Run tests and verify failure**

Run: `node --test scripts/imoveis-management.test.mjs`

Expected: FAIL because the management module is not implemented.

- [ ] **Step 3: Implement draft creation and updates**

Use CMS Data Items create/update/patch operations with exact collection IDs and revisions. Return structured Portuguese validation output suitable for Claude and ChatGPT.

- [ ] **Step 4: Implement image operations**

Import images through Media Manager, require or request `altText`, persist cover/gallery metadata, and reject unsupported local paths when only public URLs or attachments are available.

- [ ] **Step 5: Implement status transitions**

Allow `draft -> published` only when validation passes and confirmation is true. Allow `published -> paused|sold|rented|archived` only with confirmation. Preserve records; do not physically delete listings during normal management.

- [ ] **Step 6: Verify the same contract for Wix, Claude and ChatGPT**

Document the operation names and response shape so each client uses the same validation and confirmation behavior. Direct Wix edits are protected by build-time validation even when they bypass the AI helpers.

---

### Task 6: Publish, verify and document operations

**Files:**
- Create: `docs/imoveis-cms.md`
- Modify: `README.md` if present and relevant
- Generated: `dist/` locally only; do not commit

**Interfaces:**
- Uses `npm test`, `npm run build`, `npm run build:wix`, migration command and `npx wix release`.

- [ ] **Step 1: Run the full test suite**

Run: `npm test`

Expected: all existing and new tests pass.

- [ ] **Step 2: Verify CMS management scenarios**

Create a test draft, confirm it is absent from public output, complete it and publish it, pause it, and confirm the public catalog changes at each build/release boundary. Do not use fabricated property facts in the public site; use a clearly labeled temporary record only if needed and remove it after verification.

- [ ] **Step 3: Build and publish Headless**

Run `npm run build:wix` followed by `npx wix release`. Verify home, catalog, all three migrated properties, blog, and qualification forms.

- [ ] **Step 4: Check image and accessibility requirements**

Verify cover/gallery rendering, alt text, keyboard focus, mobile layout, JSON-LD, sitemap exclusion for non-public properties, and absence of direct WhatsApp links.

- [ ] **Step 5: Document the client workflow**

Document how to create a draft in Wix, how Claude/ChatGPT should report missing requirements, how to confirm publication, and how to pause or archive an item safely.

## Execution Notes

- The AI connectors are clients of the same management contract; they are not additional databases.
- Existing static JSON remains until the CMS query is validated against the migrated data.
- Do not commit or expose the local Wix credential file while implementing or testing.
