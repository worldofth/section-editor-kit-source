# Generator Prompt: e2e-6-1 — Author 4–6 Spot-Check Specs Across Free + Premium

You are the generator authoring six independent Playwright spot-check spec files distributed across `tests/e2e/free/` and `tests/e2e/premium/`. The spot-checks pin contracts the historical PHP-WP-React-PHP cycle regressions revealed: config-editor save round-trip on both environments, premium-only live-preview fragment update, and clipboard between pages. Each spec is independent (no `describe.serial`), each is parallel-safe within its project, each uses the per-project `storageState` from Phase 2, and each applies multi-layer assertions where applicable: UI action → on-disk YAML → optional REST meta.

This adapts `.context/praxis/templates/generator/playwright-spec.md`. That template is the structural backbone — its four invariants (WHATWG URL trailing-slash, two-URL design, pre-imports `WP_BASE_URL` assignment, build-types directory as the contract) and the cross-source-schema-parity discipline apply unchanged. Read the template first if you have not internalised those invariants. The notes below add task-specific guidance for spot-check authoring that the template does not cover: the multi-layer assertion shape, the fixture-isolation runtime invariant, the `apiFetch parse:false` rejection-shape discipline, and the Phase 3 carry-forward reality check.

## Working Directory

All commands and file operations run from the project root: `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace searches use `rg -F`. For PCRE look-around, prepend `--pcre2`.

## Predecessor Output (read at runtime)

Read `generator/predecessor-briefing.md` BEFORE drafting any spec file. It quotes the surface from e2e-1-1, e2e-1-2, e2e-2-1, e2e-3-1, e2e-3-2, e2e-3-3, e2e-4-1, e2e-5-1, and e2e-5-2 verbatim — every byte-sensitive identifier (project names, storageState paths, section handles, post-type slug, filter hook name, fixture paths) appears in the cross-source schema-parity table.

After reading the briefing, re-read the live files at the cited paths to confirm the briefing is in sync. The live files win when they diverge — the briefing is a snapshot at task-creation time. Particular attention to:

- `playwright.config.ts` — confirm the four primary projects' `testDir` and `storageState` values match the briefing's claim. The spot-check projects are `spot-check-free` (testDir `tests/e2e/free`) and `spot-check-premium` (testDir `tests/e2e/premium`).
- `tests/e2e/auth/setup-{free,premium}.setup.ts` — confirm the storage-state writers exist and target the paths the briefing names.
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — confirm the env-gate, filter override, and post-type registration are in place.
- `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` — confirm the section handles, field definitions, and field types match what your assertions will reference.
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — confirm the post-type's section list includes both starter handles.

## Files to Produce

Six new `.spec.ts` files. The paths are pinned by the project plan and by the project topology (premium-only specs MUST live under `tests/e2e/premium/` so the `spot-check-free` project does not pick them up):

1. `tests/e2e/free/spot-check-section-yaml-save.spec.ts` — config-editor saves valid section YAML when section is created and saved (free build).
2. `tests/e2e/premium/spot-check-section-yaml-save.spec.ts` — same as free, but premium build; premium-capable field types (e.g., `link`) preserved through round-trip.
3. `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts` — config-editor saves valid post-type YAML when content type is created and saved (multi-layer: UI → on-disk YAML).
4. `tests/e2e/premium/spot-check-post-type-yaml-save.spec.ts` — same as free; premium build.
5. `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` — live preview emits fragment update on field change (premium-only feature; `__FEATURE_LIVE_PREVIEW__` is true on premium per `vite.config.ts:62`).
6. `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` — clipboard copy between pages persists section data correctly.

You do NOT modify `playwright.config.ts` (the spot-check projects are already wired by e2e-1-1 + e2e-2-1), `package.json` (deps already installed), `vite.config.ts` (Vitest excludes already configured), `.frameworks/praxis/routes/run-e2e/SKILL.md` (Phase 5 closed), or any fixture YAML / mu-plugin file (Phase 3 closed). If the deliberate-regression sanity test reveals a Phase 1/2/3/5 artefact has drifted out of sync with the spot-checks' assumptions, escalate via the handoff Deviations section — do NOT fix the predecessor artefact in this task.

If a spot-check needs a shared helper (e.g., a `readSectionYaml(handle: string)` utility used by multiple specs), place it under `tests/e2e/shared/` as a separate `.ts` module — but only introduce shared helpers if at least three specs would consume them. Page Object Model is deliberately deferred to e2e-7-1 per the project plan; do not introduce `tests/e2e/shared/pages/` in this task.

## The Four Invariants (from playwright-spec.md, applied to spot-checks)

The four invariants from `playwright-spec.md` apply transitively. Spot-check specs do not call `RequestUtils.setupRest()` themselves (the setup specs at `tests/e2e/auth/setup-{free,premium}.setup.ts` did that), so:

### 1. WHATWG URL trailing-slash invariant — INHERITED

The setup projects' `baseURL` (`https://free.wp-component-editor.dev.tom-hopkins.com/wp/`, `https://wp-component-editor.dev.tom-hopkins.com/wp/`) end in `/` because they are subpath-bearing URLs and the package's `login()` resolves `wp-login.php` against them. The primary `spot-check-{free,premium}` projects use the BARE site root (no subpath, no trailing slash) because they navigate to admin paths through the bare-domain prefix. Do NOT add trailing slashes to bare-domain URLs in your specs (e.g., `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config` is correct without a leading slash on the bare-domain part). The trailing-slash rule is specific to subpath-bearing URLs.

### 2. Two-URL design — DOES NOT APPLY DIRECTLY

The two-URL design (`baseURL` for `login()` vs. module-level `WP_BASE_URL` for `getAPIRootURL()`) was the setup specs' concern. Spot-checks consume `admin` and `requestUtils` from `@wordpress/e2e-test-utils-playwright`'s test fixture, which uses the project's `baseURL` directly. If a spot-check needs to construct a REST URL, prefer `requestUtils.rest({ method, path })` over hand-rolled URL composition — the package handles the API-root resolution.

### 3. Pre-imports `WP_BASE_URL` assignment — DOES NOT APPLY

Spot-checks do NOT need the pre-imports `process.env.WP_BASE_URL` assignment pattern. That pattern exists because `@wordpress/e2e-test-utils-playwright`'s `config.js` reads `WP_BASE_URL` as a module-level constant at first `require()` time, and `getAPIRootURL()` consumes it. Spot-checks that go through `admin.visitAdminPage()` or `requestUtils.rest()` use the project-level `baseURL` from `playwright.config.ts` — `WP_BASE_URL` does not need to be set.

### 4. Build-types directory is the contract — APPLIES

When you call any method on `admin`, `requestUtils`, `editor`, `pageUtils`, or any other fixture surface, the authoritative shape is `node_modules/@wordpress/e2e-test-utils-playwright/build-types/<area>/index.d.ts`. The README is descriptive, not authoritative. Read the build-types file BEFORE calling a fixture method you have not used previously — type-check failures naming a fixture's property are signals to read the build-types, not to try alternative spellings.

Useful build-types entry points for spot-check authoring:
- `node_modules/@wordpress/e2e-test-utils-playwright/build-types/admin/index.d.ts` — `Admin` class with `visitAdminPage(adminPage, query)`, `createNewPost`, etc.
- `node_modules/@wordpress/e2e-test-utils-playwright/build-types/request-utils/index.d.ts` — `RequestUtils` class with `rest({ method, path, ... })`, `setupRest`, etc.
- `node_modules/@wordpress/e2e-test-utils-playwright/build-types/test/index.d.ts` — the `test` fixture surface (what each fixture returns).

## Cross-Source Schema Parity — Spot-Check-Specific

Beyond the project-topology identifiers from `playwright-spec.md`, spot-check authoring introduces additional spelling-sensitive identifiers. After writing each spec, run `rg -F "<identifier>"` from the project root and verify the count matches the topology you authored:

- **Section handles** `kitchen-sink-free` and `kitchen-sink-premium` appear in: the fixture YAML files, the post-type YAML, and any spot-check spec that asserts on those handles. If your spec creates a new section with a different handle (e.g., `spot-check-test-section`), the new handle is a new spelling-sensitive identifier — register it consistently across the spec body, the on-disk YAML assertion, and any teardown step.
- **Post-type slug** `wce_e2e_test` (note: underscore form, not hyphen) appears in the mu-plugin's `register_post_type` call, the fixture YAML filename, and any spot-check spec that creates or queries a `wce_e2e_test` post via REST. Drift to `wce-e2e-test` will produce 404s on REST queries and `register_post_type`-not-found errors during navigation.
- **Filter hook** `wpce/theme_directory` (underscore form, slash-namespaced) is the override point. Specs do not name it, but if a spec does fail because saves land at `site/web/app/themes/sage/...` instead of `tests/e2e/fixtures/...`, the filter override is broken — DO NOT proceed by editing the spec to read from the shipping theme; escalate (the mu-plugin or env-var propagation is the bug).
- **Fixture file path** `tests/e2e/fixtures/sections/<handle>.yaml` (NOT `tests/e2e/fixtures/views/blocks/<handle>.yaml`). Per e2e-3-2's deviation: `.wce.yml`'s `sections:` value is `sections` (a directory name), so YAML configs live at `tests/e2e/fixtures/sections/`. The `views/blocks/` directory is registered separately as a Blade view location.

After all six specs are authored, run `rg -F` for each new section handle, post-type slug, and fixture path. The expected counts depend on how many specs touch each identifier — write the expected counts down, then verify.

## Spec Authoring Patterns

Each spec uses `@wordpress/e2e-test-utils-playwright`'s test fixture. The canonical import + `test()` shape:

```ts
import { test, expect } from '@wordpress/e2e-test-utils-playwright';

test.describe('<spec name>', () => {
  test.beforeEach(async ({ requestUtils }) => {
    // per-test setup via REST (not via shared state)
  });

  test.afterEach(async ({ requestUtils }) => {
    // per-test teardown via REST
  });

  test('does the thing', async ({ admin, page, requestUtils }) => {
    // navigate, interact, assert (multi-layer)
  });
});
```

Key fixture entry points:

- `admin.visitAdminPage(adminPage, query)` — navigates to `wp-admin/{adminPage}` with optional query params. For the config-editor: `await admin.visitAdminPage('admin.php', 'page=wce-config')` for the Sections list page; `'page=wce-config-content-types'` for the Content Types list page; `'page=wce-config-edit'` for the edit page (typically reached via row action).
- `page` — the standard Playwright `Page` object. Use locators (`page.getByLabel(...)`, `page.getByRole(...)`) over CSS selectors when possible.
- `requestUtils.rest({ method, path, data })` — direct REST call. Use for fixture cleanup (e.g., deleting a `wce_e2e_test` post created during a test) and for asserting REST-side state.

For driving the React `Save` button: it is a standard form-submit button rendered by the React tree. Use `await page.getByRole('button', { name: 'Save' }).click()` (or whatever role/name the React renders — verify against a real session). Wait for the success notice with `await expect(page.getByText('Saved')).toBeVisible()` (or the project's equivalent toast text — verify before authoring).

For React combobox/select widgets (Radix-based), the `agent-browser`-flavoured three-step click pattern from the evaluator template does NOT apply here — Playwright's `page.locator('[role="combobox"]').click()` followed by `page.getByRole('option', { name: '...' }).click()` is the standard idiom. Verify against a real session if a select widget proves unresponsive.

## Multi-Layer Assertion Shape

This is the load-bearing pattern for the regression-net function of spot-checks. UI alone is insufficient — the historical regressions specifically broke the UI→YAML save handoff, which a UI-only assertion would not catch.

For each save-path spot-check (`spot-check-section-yaml-save`, `spot-check-post-type-yaml-save`):

1. **Layer 1 — UI**: navigate to the config editor, fill the form, click Save, assert the success notice (`expect(page.getByText('Saved')).toBeVisible()` or equivalent). This confirms the UI-side flow completed without a React error.

2. **Layer 2 — On-disk YAML** (REQUIRED for save-path specs): read the target YAML from disk and assert its contents match the saved values. The mu-plugin redirects ConfigLoader's discovery to `tests/e2e/fixtures/`, so saves land at `tests/e2e/fixtures/sections/<handle>.yaml` (NOT in the shipping theme).

   ```ts
   import fs from 'node:fs';
   import path from 'node:path';

   const yamlPath = path.resolve(
     process.cwd(),
     'tests/e2e/fixtures/sections',
     `${handle}.yaml`
   );
   const yaml = fs.readFileSync(yamlPath, 'utf-8');
   expect(yaml).toContain(`handle: ${handle}`);
   expect(yaml).toContain('label: <expected label>');
   // ... per-field assertions for the saved values
   ```

   `process.cwd()` resolves to the project root because Playwright runs from there. If the spec needs `__dirname` for any reason, use the ESM pattern (`fileURLToPath(import.meta.url)` + `path.dirname()`) per e2e-3-3's lesson.

3. **Layer 3 — REST meta** (OPTIONAL — include when post meta matters; relevant for the post-type spec since post-type configs can be queried via REST): query `requestUtils.rest({ path: '/wp/v2/...' })` and assert the returned JSON contains the expected fields. Skip this layer for purely-YAML-driven configs (sections), include for `wce_e2e_test` posts.

The order matters: UI assertion FIRST (so the test fails fast on a UI-side break before reading from disk); on-disk YAML SECOND (so the regression-net catches save-handoff breaks). Layer 3 is gravy.

## Fixture-Isolation Runtime Invariant

The `tests-never-commit` discipline is load-bearing for this spec: after every suite run, `git status site/web/app/mu-plugins/` MUST be clean (no uncommitted `wce-e2e-fixtures.php`) and `git diff site/web/app/themes/` MUST be empty (no test modifications leaked into the shipping theme).

If a save-path spec causes a write to land in `site/web/app/themes/sage/resources/views/blocks/<handle>.yaml`:

1. The mu-plugin's `wpce/theme_directory` filter override is not running. Causes: `WCE_E2E_FIXTURES` env var not set, mu-plugin not mounted, or the mu-plugin's runtime copy at `site/web/app/mu-plugins/wce-e2e-fixtures.php` is missing.
2. OR: The mu-plugin IS running but its `WCE_E2E_FIXTURES_DIR` resolves to the wrong path. Causes: `WCE_E2E_FIXTURES_PATH` env var not propagated to the PHP-FPM container, falling through to `dirname(__FILE__) . '/../fixtures'` which at the mounted location resolves to `site/web/app/fixtures` (does not exist).

In either failure mode, **DO NOT proceed by editing the spec to read from the shipping theme**. The spec is correct in expecting saves at the fixture tree; the mu-plugin or env-var propagation is the bug. Escalate via the handoff Deviations section, recording the failure mode you observed (which path the save landed at, which env vars were set in the runner, what `git status` shows). The Carry-forward Reality Check section below specifies the verification protocol you must run BEFORE authoring any save-path assertion.

## Carry-forward Reality Check (run BEFORE authoring save-path assertions)

The e2e-3-3 review carry-forward S7 documented that `WCE_E2E_FIXTURES_PATH` is set on the runner's `process.env` but the env-var-to-PHP-FPM-container propagation half (Docker-compose `environment:` block + PHP-FPM pool conf `env[]` directive) was flagged as out-of-scope for that task and a prerequisite for Phase 6/7. Status as of task-creation: not verified.

Before authoring on-disk YAML assertions in any save-path spec, run a smoke verification:

1. Bring up Docker: `make up-all`.
2. Run a minimal Playwright command that triggers `globalSetup` (which mounts the mu-plugin and sets the env vars). Example: `WCE_E2E_FIXTURES=1 npx playwright test --project=spot-check-free --list` — `--list` prints test names without running them but still triggers `globalSetup` and `globalTeardown`. Or run `setup-free` directly: `npx playwright test --project=setup-free`.
3. While the suite is running (or by pausing globalTeardown), open a shell into the PHP-FPM container and check the env vars:
   - `docker exec <free-fpm-container-name> env | grep WCE_E2E_FIXTURES` — both `WCE_E2E_FIXTURES=1` and `WCE_E2E_FIXTURES_PATH=...` should be set.
   - `docker exec <free-fpm-container-name> ls /path/to/mu-plugins/` — `wce-e2e-fixtures.php` should be present (mounted via the bind that `globalSetup` arranged, OR the file is copied to the container's mu-plugins location; verify which mechanism is in use).
4. If either env var is missing inside the container, the propagation chain is broken. Document the failure mode in your handoff Deviations section and escalate. The fix is NOT in scope for e2e-6-1 — the Phase 3 carry-forward needs to be closed first.
5. If the env vars are set inside the container, drive a single save through the config editor manually (via `agent-browser` if quick, or via a throwaway spec) and verify with `git status` that the save lands at `tests/e2e/fixtures/sections/...` and NOT at `site/web/app/themes/sage/...`. This is the only authoritative confirmation that fixture isolation holds end-to-end.

After the smoke verification confirms isolation works, proceed to author the save-path specs. If the verification reveals a broken propagation chain, escalate IMMEDIATELY via the handoff — authoring six save-path assertions against a broken propagation chain wastes evaluator iterations and burns three failure-count slots.

## `wp.apiFetch({ parse: false })` Rejection Shape

If any spot-check reads non-2xx REST responses (e.g., asserting that creating a duplicate handle returns 409), the request must be made through `requestUtils.rest()` (not `wp.apiFetch` directly — that's the production code's concern). However, if any helper or test asserts behaviour driven by production code that USES `wp.apiFetch({ parse: false })` (e.g., the editor's RowActions component handling 409 conflicts), the rejection-shape discipline applies:

- `wp.apiFetch({ parse: false })` REJECTS with the raw `Response` object on non-2xx, NOT resolves with `{ status, body }`.
- Production code consuming non-2xx must use `try { ... } catch (err) { if (err instanceof Response) ... }`.
- Mocks in unit tests must use `mockRejectedValueOnce(new Response(JSON.stringify(body), { status }))`, not `mockResolvedValueOnce({ status, ... })`.

Your spot-checks do NOT mock anything (they drive the real production code via the browser), so this section is mostly a sanity check: if a spot-check observes that the React side does NOT surface a non-2xx response correctly, the bug is in production code (a missed `instanceof Response` branch), not in the spec. Surface it as a finding via the handoff, do NOT work around it.

## Independent-Spec Discipline

Each spec is independent. No `describe.serial`. No shared state across specs. Per-test setup and teardown via `requestUtils.rest()` calls in `beforeEach`/`afterEach`, NOT via global state mutation.

For specs that create posts (e.g., the post-type spec creates a `wce_e2e_test` post), teardown via `requestUtils.rest({ method: 'DELETE', path: '/wp/v2/wce_e2e_test/<id>?force=true' })`. The `force=true` flag bypasses the trash. The post ID is captured during creation.

For specs that mutate fixture YAMLs (the section save-path specs write to `tests/e2e/fixtures/sections/<handle>.yaml`), teardown is FILESYSTEM cleanup — not REST. Use `git checkout -- tests/e2e/fixtures/sections/<handle>.yaml` in `afterEach`, OR (preferred) save the file's pre-test contents in `beforeEach` and restore them in `afterEach`. The `tests-never-commit` invariant verified by the evaluator's post-run `git status` check enforces this — a fixture YAML drifted out of sync with HEAD after the suite is a hard finding.

**Do NOT** save through to a committed shipped fixture as a save target. Per `fixture-isolation-for-round-trip-tests` (lesson, weight 2): clone the fixture to a throwaway path or use `git stash` + restore. Saving directly through the YAML in `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` is acceptable ONLY IF the spec restores the file to HEAD in `afterEach` AND the evaluator's post-run `git status` confirms zero drift. If the spec creates a NEW handle (e.g., `spot-check-temp-section`) and writes a new fixture YAML, that new file must also be cleaned up in `afterEach` (`fs.unlinkSync` + verify it's not in `git status`).

The cleanest pattern: each save-path spec creates a new handle scoped to the spec (e.g., `spot-check-section-yaml-${Date.now()}` for uniqueness across runs), saves through the editor to create the new YAML, asserts on-disk shape, then deletes the YAML in `afterEach`. The committed fixture YAMLs (`kitchen-sink-{free,premium}.yaml`) remain untouched — they exist for kitchen-sink-scenario use in Phase 7.

## Pre-flight (mandatory before browser dispatch)

The evaluator will run these checks before dispatching `npx playwright test --project=spot-check-{free,premium}`. Your generator's process reflection should confirm you ran the equivalents during authoring:

1. `make up-all` — both Docker sites accessible. The route's `globalSetup` calls `make isAccessible SITE=free` and `make isAccessible SITE=premium`; if either throws, no test runs.
2. `npm run build:free` — produces the free build with feature flags off.
3. `npm run build:premium` — produces the premium build with all features.
4. `npm run type-check && npm run lint && npm run test --` — TypeScript, lint, and Vitest sanity.
5. `npm run build` — full build (default profile).

After all pre-flight checks pass, the evaluator runs:

6. `npx playwright test --project=spot-check-free` (must complete under 120s wall-clock per acceptance criterion).
7. `npx playwright test --project=spot-check-premium` (same budget).

The wall-clock budget IS the acceptance criterion — measure it explicitly via the evaluator's `Date.now()` delta around the dispatch.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` must include an Acceptance Reasoning section enumerating, for each contract element, where in the deliverable the criterion is verifiable:

- **Six spec files exist at named paths** — list each `.spec.ts` with the project root–relative path verified via `ls`.
- **Each spec is independent (no `describe.serial`)** — `rg -F "describe.serial" tests/e2e/free/ tests/e2e/premium/` should return zero matches in the new files.
- **Each save-path spec has UI + on-disk YAML assertions** — cite the spec file + line for the UI assertion (`expect(page.getByText('Saved'))...`) and the on-disk YAML assertion (`expect(yaml).toContain(...)`) for each of the four save-path specs (section-free, section-premium, post-type-free, post-type-premium).
- **Premium-only specs are project-resolved correctly** — the live-preview spec lives at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`; verify with `ls tests/e2e/free/ | rg -F live-preview` returning empty.
- **Cross-source schema parity** — list each spelling-sensitive identifier with its expected count and the actual count from `rg -F`. Cover at minimum: section handles used by spot-checks, post-type slug `wce_e2e_test`, fixture YAML path `tests/e2e/fixtures/sections/`.
- **Fixture-isolation runtime verification (carry-forward)** — describe the smoke verification you ran (Docker container env-var inspection, optional manual save check) and its outcome. If the verification revealed a broken propagation chain, this section instead names the failure mode and the escalation in the Deviations section.
- **Independent-spec teardown** — cite each spec's `afterEach` block (or equivalent cleanup) and verify it leaves no `tests/e2e/fixtures/sections/` drift in `git status` after a sample run.
- **Wall-clock budget verifiability** — the evaluator measures it; your generator does not need to assert it. State that the spec file count (six) and the test-body sizes are within the budget envelope (each spec ~30s × 6 specs at parallel-2 ≈ 90s per environment, well under 120s).

The evaluator's qualitative review reads this section to spot-check; a thin enumeration forces the evaluator into a more expensive Pass-2 read-from-scratch.

## Out-of-Scope

Deliberate non-goals — do NOT do any of these as part of e2e-6-1:

1. **Do NOT introduce `describe.serial`** anywhere. Spot-checks are independent by design — the kitchen-sink (e2e-7-1) is where serial chains live.
2. **Do NOT introduce a Page Object Model** under `tests/e2e/shared/pages/`. Per the project plan: "Pattern: Page Object Model split into helpers under `tests/e2e/shared/pages/` … Multi-layer assertion shape proven in Phase 6 carries forward." POM is e2e-7-1's responsibility; spot-checks are simple enough to author inline. Shared helpers under `tests/e2e/shared/` (e.g., a `readSectionYaml` utility) are acceptable IF at least three specs would consume them — but POM as a deliberate abstraction is deferred.
3. **Do NOT modify `playwright.config.ts`**. The four primary projects + two setup projects are in place; the spot-check projects' `testDir` already resolves to `tests/e2e/free` / `tests/e2e/premium`. If you find a config drift that blocks spot-check execution, escalate via the handoff.
4. **Do NOT modify `package.json`** beyond observation. The deps are installed; `pwtrace` is on PATH; `@playwright/test` is the runner; `@wordpress/e2e-test-utils-playwright` is the test utility surface.
5. **Do NOT modify any Phase 1/2/3/5 artefact**: `vite.config.ts`, `wp-component-editor.php`, `tests/e2e/auth/setup-{free,premium}.setup.ts`, `tests/e2e/mu-plugin/wce-e2e-fixtures.php`, `tests/e2e/shared/global-{setup,teardown}.ts`, `tests/e2e/fixtures/**/*`, `tests/e2e/shared/triage-summariser.ts`, `tests/e2e/shared/triage-summariser.test.ts`, `.frameworks/praxis/routes/run-e2e/SKILL.md`. If a spec's authoring reveals a broken predecessor artefact, escalate; do NOT fix in scope.
6. **Do NOT add `npm run e2e` or any new npm script alias**. The route invokes `npx playwright test` directly per the SKILL.md.
7. **Do NOT introduce kitchen-sink scenarios** (e2e-7-1 territory) or **deliberate-regression sanity tests** (e2e-7-2 territory). Spot-checks pin contracts; they don't drive cycle-spanning scenarios.

## Lessons to Apply

Three lessons are prescribed for this task. Read each detail file before authoring the relevant specs and apply the lesson by designing the spec to naturally avoid the pitfall it describes — not by copying the lesson text verbatim.

- **`data-layer-context-flow`** (weight 4) — the regression-pattern these spot-checks pin. Three surfaces share the invariant: load-time reconciliation, mutation-wiring at provider entry points, and compound-field transparency. The save-path spot-checks specifically exercise surface 2 (the React provider's mutation wiring → PHP transformer → YAML on disk → ConfigLoader's reconciliation on next load). A multi-layer assertion (UI + on-disk YAML) is the regression-net mechanism — surface-1 reconciliation drops surface up only when the saved YAML is read back, which is what the on-disk assertion approximates without requiring a full reload cycle.

- **`fixture-isolation-for-round-trip-tests`** (weight 2) — committed shipped fixtures must NEVER be used as the target of a round-trip save test. The mu-plugin's filter redirect routes saves to `tests/e2e/fixtures/`, but YOU must still avoid saving directly through the committed `kitchen-sink-{free,premium}.yaml` files (those are kitchen-sink-scenario inputs in Phase 7). Use a unique handle per spot-check (e.g., timestamp-suffixed) so each spec creates a new fixture YAML it then deletes in teardown.

- **`wp-apifetch-parse-false-rejects`** (weight 1) — `wp.apiFetch({ parse: false })` REJECTS with the raw `Response` on non-2xx. Spot-checks do not mock apiFetch, but if a spec observes the production code mishandling a non-2xx response (e.g., a 409 conflict for duplicate handles), the bug is in the production code (missing `err instanceof Response` branch) — surface as a finding, do NOT work around in the spec.

## Output Format

Per `templates/handoff/generator-result.md`, plus the Acceptance Reasoning section described above. After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: agent-browser sessions that errored on first attempt, Bash commands that needed retries, files that were hard to locate, package-API misses caught only by reading build-types. Do not describe what you authored — that belongs in the generator-result handoff.

## Boundaries

You do not run validation checks. The evaluator handles that.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, or `git log` to understand the current state during authoring (and the carry-forward reality check explicitly requires `git status` after a sample save).

You do not spawn sub-agents. You are a leaf-level specialist.
