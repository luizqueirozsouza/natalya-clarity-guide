# ChatGPT/Claude Wix GitHub Publishing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a manually triggered GitHub Actions workflow and clear operator documentation so a non-technical Wix user can edit content through the official Wix MCP and publish the Headless site through the official GitHub MCP.

**Architecture:** The GitHub workflow runs on `workflow_dispatch`, installs the locked dependencies, runs tests, builds from published Wix CMS/Blog data, authenticates the Wix CLI non-interactively with `WIX_CLI_API_KEY`, and releases only after the previous steps succeed. The user-facing documentation separates one-time technical setup from the daily ChatGPT/Claude conversation flow and contains a replication checklist for the client's repository.

**Tech Stack:** GitHub Actions, Ubuntu runner, Node.js 20, npm lockfile, `@wix/cli`, Wix CMS/Blog API key, Wix CLI API key, official Wix MCP, official GitHub MCP.

**Spec:** `docs/superpowers/specs/2026-10-20-chatgpt-wix-github-design.md`

## Global Constraints

- The user must not clone the repository, open a terminal, keep a computer running, or handle secrets during daily operation.
- `npm test` must pass before `npm run build:wix`; release must happen only after both succeed.
- Use `npm ci` and the committed `package-lock.json`; do not install dependencies with an unpinned command in CI.
- Store credentials only as GitHub Actions secrets; never commit `.env`, API keys, or tokens.
- Use `WIX_API_KEY` for the CMS/Blog build and `WIX_CLI_API_KEY` for non-interactive Wix CLI login.
- Use `WIX_SITE_ID` only as an optional override; the default site ID remains in `wix.config.json`.
- Keep the daily flow confirmation-based: edit/publish in Wix first, then explicitly request the GitHub workflow.
- Do not depend on the local MCP bridge, Cloudflare tunnel, or `dist/` committed to Git.

---

### Task 1: Add the manual Wix release workflow

**Files:**
- Create: `.github/workflows/atualizar-site-wix.yml`

**Interfaces:**
- Consumes: GitHub Actions secrets `WIX_API_KEY`, `WIX_CLI_API_KEY`, optional `WIX_SITE_ID`, and `SITE_URL`.
- Produces: A workflow named `Atualizar site no Wix` that can be started by the GitHub MCP with `workflow_dispatch` and whose run status can be monitored by the GitHub MCP.

- [ ] **Step 1: Create the workflow with manual dispatch and minimal permissions**

Use this exact structure:

```yaml
name: Atualizar site no Wix

on:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  atualizar-site:
    name: Testar, gerar e publicar
    runs-on: ubuntu-latest
    env:
      WIX_API_KEY: ${{ secrets.WIX_API_KEY }}
      WIX_CLI_API_KEY: ${{ secrets.WIX_CLI_API_KEY }}
      WIX_SITE_ID: ${{ secrets.WIX_SITE_ID }}
      SITE_URL: ${{ secrets.SITE_URL }}

    steps:
      - name: Baixar o repositório
        uses: actions/checkout@v4

      - name: Configurar Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Instalar dependências
        run: npm ci

      - name: Executar testes
        run: npm test

      - name: Gerar site a partir do Wix
        run: npm run build:wix

      - name: Autenticar Wix CLI
        run: npx wix login --api-key "$WIX_CLI_API_KEY"

      - name: Publicar site Headless
        run: npx wix release
```

- [ ] **Step 2: Verify the YAML and workflow semantics locally**

Run:

```bash
git diff --check
```

Expected: no output and exit code 0. Confirm manually that the file has no `push` or `pull_request` trigger, no `echo` of secret variables, and no step that can run after a failed prior step.

- [ ] **Step 3: Commit the workflow independently**

```bash
git add .github/workflows/atualizar-site-wix.yml
git commit -m "ci: add manual Wix publishing workflow"
```

### Task 2: Document one-time setup, daily use, and replication

**Files:**
- Modify: `docs/CHATGPT-WIX-GITHUB.md`
- Modify: `README.md` only if its existing reference needs to point to the finalized setup section

**Interfaces:**
- Consumes: The workflow name `Atualizar site no Wix`, the secret names from Task 1, and the official Wix/GitHub MCP capabilities.
- Produces: Instructions a non-technical user can follow from ChatGPT or Claude on a phone/tablet, plus a technical checklist for the person who owns the GitHub/Wix setup.

- [ ] **Step 1: Add the exact GitHub setup checklist**

Document these items in order:

1. Add the client/operator GitHub account with permission to view actions and manually run workflows.
2. Open repository **Settings → Secrets and variables → Actions → New repository secret**.
3. Add `WIX_API_KEY`, `WIX_CLI_API_KEY`, and `SITE_URL` as secrets.
4. Add `WIX_SITE_ID` only when the repository's site differs from `wix.config.json`.
5. Never paste a secret into ChatGPT, Claude, an issue, a commit, or a workflow input.
6. Connect the official Wix MCP and official GitHub MCP to the assistant account.
7. Confirm the GitHub MCP can dispatch workflows and read run status.

State explicitly that being logged into the Wix browser account is useful for generating/configuring the keys, but browser login alone does not authenticate the GitHub runner; `WIX_CLI_API_KEY` is required.

- [ ] **Step 2: Add the daily user flow with copyable prompts**

Include prompts with these safety requirements:

```text
No Wix, localize o imóvel pelo slug exato [SLUG]. Mostre os dados atuais.
Quero alterar apenas [CAMPO] para [NOVO VALOR]. Mostre a alteração proposta e aguarde minha confirmação antes de salvar.
```

```text
Depois de confirmar que a alteração foi salva e publicada no Wix, inicie o workflow "Atualizar site no Wix" neste repositório pelo GitHub. Acompanhe a execução e informe separadamente o resultado dos testes, do build e do release. Não mostre nem peça secrets.
```

Explain that a blog post must be reviewed as a draft before publication, and that a property must have `status: published` and `publicado: true` before it can appear in the Headless build.

- [ ] **Step 3: Add failure guidance in user language**

Map failures to actions:

- No Wix write tool: do not claim the change was saved; contact the technical responsible.
- No GitHub workflow-dispatch tool: do not claim publication started; contact the technical responsible.
- `wix login` or release authentication failure: the technical responsible must replace/check `WIX_CLI_API_KEY` in GitHub; never send it in chat.
- Test/build failure: no release occurred; fix the repository or Wix data before retrying.
- Site still unchanged after success: wait for the release to finish and verify the published URL/cache before retrying.

- [ ] **Step 4: Add a replication checklist for the client's repository**

Document that the responsible person copies the workflow and documentation, then verifies:

- `wix.config.json` has the client's `siteId`.
- `content/site.json` or `SITE_URL` has the client's canonical domain.
- CMS collection names, fields, publication flags, and Blog adapter match the client site.
- The three secrets are generated for the client's Wix account/site and added directly to the client's GitHub repository.
- The client user has only the minimum GitHub permission required to dispatch and inspect the workflow.
- The official Wix and GitHub MCP connections point to the intended accounts/repository.

- [ ] **Step 5: Commit the documentation independently**

```bash
git add docs/CHATGPT-WIX-GITHUB.md README.md
git commit -m "docs: explain Wix GitHub MCP operation"
```

### Task 3: Run local checks and prepare the controlled GitHub test

**Files:**
- Test: existing `scripts/*.test.mjs` suite
- Inspect: `.github/workflows/atualizar-site-wix.yml`, `wix.config.json`, `content/site.json`

**Interfaces:**
- Consumes: The workflow and documentation from Tasks 1–2, plus secrets entered manually in GitHub.
- Produces: Evidence that local checks pass and a controlled test procedure for the first GitHub Actions run.

- [ ] **Step 1: Run repository tests**

Run:

```bash
npm test
```

Expected: all tests pass. If this fails, stop before any GitHub release test.

- [ ] **Step 2: Validate the local non-Wix build contract**

Run:

```bash
npm run build
```

Expected: the local build completes without changing tracked source files. Do not edit `dist/`; it is generated output.

- [ ] **Step 3: Configure GitHub secrets outside the chat**

In the repository's GitHub Actions settings, add the real client-account values for:

```text
WIX_API_KEY
WIX_CLI_API_KEY
SITE_URL
```

Add `WIX_SITE_ID` only if it differs from `wix.config.json`. Do not record values in the plan, issue, terminal output, or conversation.

- [ ] **Step 4: Run the first controlled workflow**

From GitHub's Actions tab, manually run `Atualizar site no Wix` once before using the MCP. Confirm each step passes in order: checkout, Node, npm ci, test, build, Wix login, release.

- [ ] **Step 5: Validate the published result**

Confirm the public site contains the currently published Wix property and Blog post, and that the URL, catalog, individual property page, blog index, article page, forms, and images load as expected.

- [ ] **Step 6: Test the mobile conversation flow**

Using the official Wix MCP and GitHub MCP from ChatGPT or Claude on a mobile device:

1. Locate one property by exact slug and show its current price.
2. Propose a harmless controlled edit and wait for confirmation.
3. Verify the Wix MCP reports the saved change.
4. Ask the GitHub MCP to start `Atualizar site no Wix`.
5. Wait for the run status and report test/build/release separately.
6. Verify the controlled change on the public site.

- [ ] **Step 7: Commit validation/documentation follow-up if needed**

If the first run reveals a concrete configuration issue, update only the relevant workflow or documentation, rerun `npm test`, and commit with a focused message such as:

```bash
git add .github/workflows/atualizar-site-wix.yml docs/CHATGPT-WIX-GITHUB.md
git commit -m "fix: adjust Wix Actions configuration"
```

## Completion checklist

- [ ] Workflow exists at `.github/workflows/atualizar-site-wix.yml`.
- [ ] Local tests pass.
- [ ] GitHub secrets are configured without exposing their values.
- [ ] First manual GitHub run passes through Wix login and release.
- [ ] Official Wix and GitHub MCPs are connected to the intended accounts.
- [ ] Mobile/tablet daily flow has been tested.
- [ ] Client-repository replication checklist is documented.
