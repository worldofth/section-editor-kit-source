# Generator Prompt — ftc-9-1: Spot-Check Spec for Relational Dropdown Data Refresh

You are a generator implementing one new Playwright spec that regression-pins the dropdown UX fix landed in ftc-7-1. You author exactly one file plus the supporting handoff; you do NOT modify production code.

Working directory: `/data/projects/wp-component-editor/`

## Deliverable

Author one new Playwright spec file:

- `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`

The spec validates that newly-created posts appear in a `post-object` relational-field dropdown **without typing a search term**, by:

1. Creating a deterministic post via REST against the existing `wce_e2e_test` post type.
2. Navigating to an edit screen for a `wce_e2e_test` post that uses a section containing a `post-object` field.
3. Opening the post-object dropdown (focus / click, NO typing).
4. Asserting the new post appears in the dropdown's result list within a reasonable timeout (Layer 1).
5. Asserting the same post is server-side queryable via REST `GET /wp/v2/search?search=…&type=post` (Layer 2).
6. Cleaning up the created post via REST DELETE in `afterEach` (with `force=true`).

This regression-pins ftc-7-1's removal of the `search.trim().length > 0` empty-search length-gate from `usePostSearch` and `useUserSearch`. **The spec MUST fail if ftc-7-1's fix is reverted** — see the Regression-Net Invariant section below.

## Predecessor Output (ftc-7-1)

Read `generator/predecessor-output.md` for verbatim file:line references and parity counts. The summary:

- `src/hooks/usePostSearch.ts` lines 43–48: `enabled` is now passed directly to `useInfiniteQuery` (the length gate has been removed). Inline comment at lines 46–47 documents the empty-search behaviour. **Do not re-derive this from memory — read the file.**
- `src/components/ui/search-combobox.tsx` line 130: `showDropdown` OR-chain includes `loading` as a trigger condition. Line 192: `data-testid="search-loading"` spinner renders when `loading=true`.
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` lines 24–27: the `referenced_post` post-object field exists in `kitchen-sink-premium`.
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` lines 3–8: the `wce_e2e_test` post type already binds `kitchen-sink-premium` via its `content` sections field. **No fixture authoring is required** — the existing committed fixture supports the spec end-to-end.

Read the current state of these files at runtime — task-prompt line numbers may have drifted, and the hook implementation is the authoritative source.

## Multi-Layer Assertion Shape

Apply the canonical multi-layer shape (lesson `playwright-spec-multi-layer-assertion-shape`, weight 4 — pending bump to 5):

### Layer 1 — UI observable

After opening the dropdown without typing:

- Wait for the SearchCombobox to mount and the dropdown to surface its results list. The `data-testid="search-loading"` spinner may appear briefly during the fetch; the test does NOT have to assert on the spinner mid-flight (the showDropdown OR-chain triggers both loading and result rendering). The load-bearing Layer 1 assertion is that the newly-created post's title resolves in the dropdown's option list within a generous timeout (e.g., `page.getByRole('option', { name: testPostTitle })` — or the equivalent role/locator the SearchCombobox renders).
- Inspect `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` for the existing locator patterns against the editor mount on a `wce_e2e_test` post edit screen.

### Layer 2 — REST readback (server-side queryability)

After Layer 1 resolves, issue a REST request: `page.request.get('/wp-json/wp/v2/search?search=<encoded title>&type=post')`. Apply the apiFetch rejection-shape discipline: `expect(resp.ok()).toBe(true)` BEFORE `await resp.json()`. Assert the response body contains an entry whose `id` equals the created post id. This proves the post is indexed and queryable, not merely cached in a React result list.

### Layer 3 — not applicable

The deliverable does not require a Layer 3 cross-system readback; Layer 1 + Layer 2 suffice. Do not invent one.

## Regression-Net Invariant

This is a single-chain spec, not a chain-pair: only the "fix is intact" branch is exercised. The regression-net invariant is that **the spec fails if ftc-7-1's hook fix is reverted**. The evaluator will verify this empirically (revert + run + observe failure + restore). Your job: structure the assertions so the failure mode is deterministic when the length-gate is re-introduced.

Concretely:
- Open the dropdown WITHOUT calling `.fill()` / `.type()` on the search input. If you type a search term first, you exit the regressed branch (the gate's condition `search.trim().length > 0` becomes true and the fetch fires regardless of the fix).
- Use a `page.getByRole('option', …)` (or equivalent) assertion that depends on the fetch actually running — not on an empty dropdown render.

### Reachability Pre-Flight

Before writing the test body, read `src/components/fields/PostObjectField.tsx` to confirm the `useSearch` call site at line 67 forwards `enabled` correctly and the SearchCombobox is rendered when no selection exists. Walk: fixture (`wce_e2e_test` → `content` sections field → `kitchen-sink-premium`) → server-emitted `_wce_data` (empty for a freshly-created post) → React PostObjectField mounts → SearchCombobox visible → user clicks → `usePostSearch({ search: '', enabled: true })` → fetch fires → results appear. The reachability is unblocked because the fresh post has no `_wce_data` payload that could pre-populate `value`, so the SearchCombobox (not a selected-value chip) is what renders.

## Fixture-Isolation Discipline (lesson: `fixture-isolation-for-round-trip-tests`, weight 5)

- The test creates its OWN post in `beforeEach` or inline in the test body. NEVER modify the committed fixtures (`tests/e2e/fixtures/post-types/wce_e2e_test.yaml`, `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`).
- Use a timestamp-suffixed title (e.g., `Spot Check Post ${Date.now()}`) so a failed cleanup leaves a uniquely-identifiable orphan rather than a name collision on the next run.
- `afterEach` REST DELETE with `force=true` (bypasses trash). Catch errors and log; do NOT fail the teardown on cleanup error (best-effort cleanup) but DO surface the orphan as a `test.info().annotations.push` entry.
- Post-run invariant: `git status site/web/app/` is clean. `git diff tests/e2e/fixtures/` is empty.

## page.request + Nonce Pattern

Pattern proven in `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` and `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`. See `generator/spec-patterns.md` for the distilled excerpt.

Summary:
1. Use `page.request` (NOT `requestUtils.rest`) — `page.request` shares the BrowserContext cookie jar with the page itself, so the storageState's `wordpress_logged_in_*` cookie travels with the request and satisfies nonce auth.
2. Visit a WCE config-edit admin page first (e.g., `admin.visitAdminPage('admin.php', 'page=wce-config-edit&type=section&action=create')`) to surface `window.wpApiSettings.nonce`. The sections list / content-types list pages do NOT enqueue `wp-api-fetch`, so the nonce is undefined there.
3. Extract via `page.evaluate(() => (window as unknown as { wpApiSettings?: { nonce: string } }).wpApiSettings?.nonce ?? null)`.
4. Pass `'X-WP-Nonce': nonce` in the headers of every `page.request.post/get/delete` call.

## apiFetch Rejection Shape

`page.request.post/get/delete` returns a Response-like object. Non-2xx responses do NOT throw — `await resp.json()` on a non-2xx response yields whatever the error body parses to, NOT the success payload. Discipline:

- Every `page.request.<method>` call followed by `await resp.json()` MUST have an intermediate `expect(resp.ok()).toBe(true)` (or an explicit status assertion).
- For REST 4xx/5xx responses, capture the body text up to ~500 chars for diagnostic surfaces (mirror the live-preview spec's `restCreateBody` capture pattern).

## Cross-Source Schema Parity

Identifiers that must agree byte-for-byte across the spec body and the existing fixture / mu-plugin surfaces:

- Post type slug: `wce_e2e_test` — appears in the spec's REST URL paths (`/wp-json/wp/v2/wce_e2e_test`) AND in `tests/e2e/mu-plugin/wce-e2e-fixtures.php`'s `register_post_type()` call. Drift → 404 on the REST POST.
- Section handle: `kitchen-sink-premium` — already bound via the fixture; do not author a new binding.
- Field handle: `referenced_post` — the post-object field whose dropdown the test exercises.

Run `rg -F 'wce_e2e_test' tests/` at runtime and confirm the spec's REST URLs match the mu-plugin's registration exactly.

## Independent-Spec Discipline

- No `test.describe.serial(...)`. No `test.describe.configure({ mode: 'serial' })`. The spec is a single test inside a single describe block, with all mutable state scoped to `let` inside the describe (reset in `beforeEach` / `afterEach`).
- `rg -F 'describe.serial' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` returns zero hits.

## Bundle Rebuild Precondition (lesson: `bundle-rebuild-precondition-for-typescript-regressions`, weight 5)

Although this task authors only a new Playwright spec (no `.ts` / `.tsx` source edits), the spec exercises the compiled bundle that ships ftc-7-1's hook fix. Before declaring the task done — and certainly before any local Playwright dispatch you may run as a smoke-test — verify the premium bundle is fresh:

```bash
stat -c "%y %n" site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js
```

If the timestamp is older than `src/hooks/usePostSearch.ts` or `src/hooks/useUserSearch.ts`, run `npm run build:premium` before dispatch. The evaluator will run the same check.

## Live-vs-Synthetic Browser-Gate Pre-Check (lesson: `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4)

Playwright IS the right tool for this task because the verification surface is synthetic:
- The test creates its own post via REST against the existing `wce_e2e_test` mu-plugin-registered post type.
- There is no DO-NOT-REVERT marker, no named live-site post (222 / 224), no live-fixture.md context file.
- The `wce_e2e_test` fixture topology mirrors the descent shape; the synthetic fixture and the live shape are structurally equivalent for the dropdown-data-refresh validation surface.

If you find yourself reaching for `agent-browser` or fixture mechanics that mirror the live page-type shape, stop — that is the canonical "wrong tool" signal. The spec's contract is "newly-created post appears in dropdown without typing"; the rest of the descent shape is incidental.

## Project / Playwright Configuration

- Premium spot-check project name: `spot-check-premium` (confirmed in `playwright.config.ts` line 74). Dependencies: `setup-premium` (line 76). Output directory: `test-results/premium`.
- Test fixtures use `@wordpress/e2e-test-utils-playwright` — import via `import { test, expect } from '@wordpress/e2e-test-utils-playwright';` (mirror existing spot-checks).
- The premium admin URL and credentials are in `.context/praxis/config/commands.json` under `wordpress.premium`. Use the project-level baseURL (the setup-premium project already authenticates).

## What You Do NOT Do

- Do not edit `src/hooks/usePostSearch.ts` or `src/hooks/useUserSearch.ts` or any other production source file. ftc-7-1 is closed; this task only authors a regression-net.
- Do not modify the committed fixtures (`tests/e2e/fixtures/**`).
- Do not author a Layer 3 unless a clear value emerges (none is expected).
- Do not run `git commit`, `git add`, or any state-modifying git command. The orchestrator owns commits.
- Do not run `npm run build:*` or `npx playwright test` as part of completing the task — the evaluator dispatches the build + playwright run.

## Mechanical Verification Before Declaring Done

Run these checks and report results in the handoff:

1. `rg -F 'describe.serial' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` → zero hits.
2. Layer 1 assertion is present and reads the dropdown option list (not just the spinner).
3. Layer 2 assertion is present and uses `page.request.get('/wp-json/wp/v2/search?…')` with `expect(resp.ok()).toBe(true)` before `await resp.json()`.
4. `afterEach` REST DELETE with `force=true` exists for the created post.
5. Cross-source-schema-parity counts: `rg -F 'wce_e2e_test' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` returns at least 1 hit; `rg -F 'wce_e2e_test' tests/e2e/mu-plugin/wce-e2e-fixtures.php` (or wherever `register_post_type` lives — check at runtime) returns at least 1 hit; both spellings agree byte-for-byte.
6. The test body never calls `.fill()` / `.type()` on the search input before the Layer 1 assertion (the regression-net invariant requires the empty-search code path).
7. No new inline parsing or REST helper exceeds ~5 lines without being extracted; if it does, place it in `tests/e2e/utils/` per `cross-spec-test-helper-duplication-silent-drift`.

## Output Format

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- Files created (the new spec file path).
- The Layer 1, Layer 2 assertion shapes with file:line evidence in the new spec.
- The Regression-Net Invariant: a one-paragraph narrative explaining how the spec will fail if `enabled = enabled && search.trim().length > 0` is reintroduced to `usePostSearch.ts`.
- Cross-source-schema-parity counts (one line per identifier: expected ≥ 1, actual N).
- Reachability pre-flight result (which files were Read, which line numbers were verified at runtime).
- Bundle-freshness state observed (`stat -c` output).
- Lessons applied with one-line evidence each.
- Mechanical verification output for each of the seven checks above.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
