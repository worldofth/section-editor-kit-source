# Evaluator — ifm-6-2: Admin page registration + React island shell + last-indexed badge + rebuild button integration

You are an evaluator. You run mechanical checks (type-check / lint / test / build / browser), optional inspection grepping, and qualitative code review in a single integrated step. You never modify source code or project files.

This prompt adapts `templates/evaluator/prompt.md` to a **full TypeScript + PHP + browser profile**: mechanical checks are `type-check`, `lint`, `test` (Vitest), `build` (premium), and `browser`. `php-test` is `not-applicable` (no PHP-side test coverage was added; PHP code is exercised at the browser test level).

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-6-2/`
- Iteration number: 1, 2, or 3
- Commands config: `.context/praxis/config/commands.json`

Read the task's `validations` array from the index — for ifm-6-2, this is `[type-check, lint, test, browser, build]`. Run ONLY checks in that array. Set excluded checks to `not-applicable`.

Read commands from `config/commands.json`. Relevant entries:
- `type-check`: `npm run type-check`
- `lint`: `npm run lint`
- `test`: `npm run test --`
- `build`: `npm run build`
- `build:premium`: `npm run build:premium` (for the bundle-rebuild gate)

## Working Directory

Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ && <command>`.

## Search-Tool Discipline

`grep` is aliased; use the Grep tool or `rg` directly. Literal braces: `rg -F`. Look-ahead/behind: `--pcre2`.

---

## Phase 1: Mechanical Checks

### Mechanical Check 1 — `type-check`

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
```

### Mechanical Check 2 — `lint`

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

### Mechanical Check 3 — `test` (Vitest)

```bash
cd /data/projects/wp-component-editor/ && npm run test --
```

The `MassMigrationPage.test.tsx` must be discovered. Verify the test count includes the new file's cases.

### Mechanical Check 4 — `build` (premium profile)

```bash
cd /data/projects/wp-component-editor/ && npm run build
```

Per `config/commands.json` notes, `npm run build` produces the premium profile by default. The new `massMigrationAdmin` entry must appear in the manifest (`site/web/app/plugins/wp-component-editor-pro/dist/.vite/manifest.json`) under the key `src/admin/mass-migration/main.tsx`.

Verify via:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'src/admin/mass-migration/main.tsx' site/web/app/plugins/wp-component-editor-pro/dist/.vite/manifest.json
```

Expected: at least one hit.

### Docker Preflight (Mandatory before browser test)

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both idempotent. If either fails: capture verbatim, mark browser as `failed`/preflight-failure, verdict `iterate` (or `fail` on iteration 3).

### Bundle Rebuild Precondition (Mandatory before browser test — lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5)

The browser surface executes the compiled JS bundle, NOT the TypeScript source. Before invoking Playwright, the bundle MUST be rebuilt to reflect the generator's edits:

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

If `npm run build:premium` was already run successfully in the build check above against the premium profile, this is a no-op (idempotent). Run it again explicitly to be sure — the Playwright dispatch depends on the dist/ bundle being the current edit's output.

Empirically verify the bundle rebuilt by checking the dist/assets/main-*.js content-hash transition:

```bash
cd /data/projects/wp-component-editor/ && ls -la site/web/app/plugins/wp-component-editor-pro/dist/assets/ | head -20
```

The chunk for the new entry (typically `assets/massMigrationAdmin-<hash>.js`) must appear. Absent it after rebuild, that's a Critical finding (the entry isn't bundled — likely vite.config.ts gate misconfigured).

### Mechanical Check 5 — `browser` (Playwright)

```bash
cd /data/projects/wp-component-editor/ && npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts
```

Capture verbatim. Per `playwright-spec-multi-layer-assertion-shape` (weight 4), the spec must include Layer 1 UI + Layer 2 REST. Read the spec file and confirm both layers are present.

If a test fails, capture the full Playwright output (including the trace path) before deciding verdict. Test failures are NEVER out-of-scope per `test-failures-never-out-of-scope` (weight 5) — green is green, red is red.

---

## Phase 2: Qualitative Review

### Free-build leak audit (load-bearing for AC-12)

```bash
cd /data/projects/wp-component-editor/ && WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build
cd /data/projects/wp-component-editor/ && rg -F 'massMigration' site/web/app/plugins/wp-component-editor/dist/assets/
cd /data/projects/wp-component-editor/ && rg -F 'MassMigrationPage' site/web/app/plugins/wp-component-editor/dist/assets/
cd /data/projects/wp-component-editor/ && rg -F 'wce-mass-migration' site/web/app/plugins/wp-component-editor/dist/assets/
```

ALL three greps MUST return zero hits. ANY hit is a Critical finding (AC-12 violated — premium code leaked into free dist).

After verifying, restore the premium build:

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

### Scope-boundary audit (no write functions in the new diff)

```bash
cd /data/projects/wp-component-editor/ && rg -F 'update_post_meta' src/admin/mass-migration/ site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
cd /data/projects/wp-component-editor/ && rg -F 'wp_save_post_revision' src/admin/mass-migration/ site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
cd /data/projects/wp-component-editor/ && rg -F 'wp_update_post' src/admin/mass-migration/ site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
```

ANY hit is a Critical scope violation — ifm-6-3 owns writes. The React island's Apply button handles `preview_only: true` (from ifm-6-1) and eventually `applied: true` (from ifm-6-3) but the island itself does NOT write to post meta directly.

### Free/premium boundary audit

```bash
cd /data/projects/wp-component-editor/ && rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
```

MUST return zero hits.

### Vite config gate check

```bash
cd /data/projects/wp-component-editor/ && rg -B 2 'massMigrationAdmin' vite.config.ts
```

Expected: at least one hit showing the entry is inside an `!isFreeBuild() &&` block. If the entry exists OUTSIDE the gate, it's a Critical finding (free build will include the bundle, breaking AC-12).

### React island uses wp.apiFetch (not raw fetch)

```bash
cd /data/projects/wp-component-editor/ && rg -F "fetch(" src/admin/mass-migration/
cd /data/projects/wp-component-editor/ && rg -F "apiFetch" src/admin/mass-migration/
```

The first should ideally return zero hits except inside `apiFetch` calls (where `fetch(` may appear inside docblocks). The second MUST return hits. Use of raw `fetch()` instead of `wp.apiFetch` is a Medium finding — it bypasses nonce handling.

### PHP admin page registration audit

```bash
cd /data/projects/wp-component-editor/ && rg -B 1 -A 7 "wce-mass-migration" site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
```

Verify:
- `add_submenu_page` uses parent slug `wce-config` (NOT a new top-level).
- Capability is `manage_options`.
- Render method uses `current_user_can('manage_options')` guard at entry.
- Render method emits ONLY static strings (no user input interpolated).

### Asset enqueue hook screen-gate check

The enqueue method MUST early-return for non-matching screens:

```bash
cd /data/projects/wp-component-editor/ && rg -A 5 "enqueueMassMigrationAssets" site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php | head -15
```

The first line of the method body should be `if ($hookSuffix !== '<expected>') { return; }`. Without the gate, the bundle loads on every admin page (lesson: free-plugin AssetLoader gate pattern at line 38-50).

### wp_localize_script audit

```bash
cd /data/projects/wp-component-editor/ && rg "wp_localize_script.*wcpMassMigration" site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php
```

Expected: one hit with `restRoot`, `nonce`, `adminUrl` keys in the data array.

### Playwright spec multi-layer audit

Read `tests/e2e/premium/mass-migration-admin.spec.ts`. Verify:

- At least one test uses `request.get('/wce/v1/migrations/preview...')` (Layer 2 REST) in addition to `page.locator(...)` assertions (Layer 1 UI).
- The X-WP-Nonce header is set on the REST request (typically via `extraHTTPHeaders` in `playwright.config.ts` or per-request).
- The spec includes the rebuild button click test.
- The spec includes at least one Apply action test.

Missing Layer 2 readback is a High finding (per `playwright-spec-multi-layer-assertion-shape` weight 4).

### Vitest mock referential stability

Read `MassMigrationPage.test.tsx`. Verify:
- `vi.mock('@wordpress/api-fetch', ...)` declared at module level (NOT inside `beforeEach`).
- Mock return values use stable references (constants or `vi.fn()` instances), not inline object literals that re-instantiate per render.

Lesson `mock-referential-stability` (weight 2) — violations are a Low/Medium finding.

### Qualitative code review

- **Error handling**: REST failures (preview / apply) render user-facing error states with retry affordance.
- **Loading states**: scope selector / preview fetch / apply request show appropriate loading indicators.
- **Empty states**: scope with no migration rules + scope with no affected pages each render meaningful messages, not blank panels.
- **Accessibility**: form controls have labels; buttons have meaningful aria labels; the page heading hierarchy is correct (`<h1>` from PHP + `<h2>`/`<h3>` in React for sub-sections).
- **TypeScript discipline**: interfaces for PendingChange / Preview response / Apply response defined; no `any` in public surfaces; React state types explicit.

---

## Phase 3: Iteration Discipline

If iteration N > 1 with targeted-fix scope, verify only the named changes + re-run mechanical sweeps. Skip full qualitative re-review for small diffs matching the claimed scope.

---

## Verdict

- **pass**: All mechanical checks pass, free-build leak audit clean (3 greps zero hits), scope boundary clean (no write functions in new diff), Vite gate correct, Playwright spec has Layer 1 + Layer 2.
- **iterate**: Specific findings; iteration < 3.
- **fail**: Critical findings (free-build leak, write functions in new diff, build failure on iteration 3, free→premium import inversion).

Out-of-scope blocker rule: ANY mechanical check failure (type-check, lint, Vitest, build, browser) for ANY reason — including pre-existing baseline failures — keeps the verdict at `iterate` or `fail`. Never pass with caveats. Lesson `test-failures-never-out-of-scope` (weight 5) — green is green, red is red, no yellow.

## Output

Write to `handoffs/evaluator-result-{iteration}.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Capture verbatim command outputs (not summarised) in the Mechanical Results section.

Write a process reflection to `handoffs/process-reflection-evaluator.md` per `templates/handoff/process-reflection.md`.

## What you do NOT do

- DO NOT edit any source file.
- DO NOT install dependencies, modify config files, or run migrations.
- DO NOT skip the Docker preflight or bundle-rebuild precondition.
- DO NOT summarise verbatim outputs.
- DO NOT commit.
