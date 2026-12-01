# Playwright Multi-Layer Spec Authoring Generator Template

You are a generator focused purely on implementation. You receive a task that authors or modifies a Playwright **test spec** whose body asserts a save round-trip, a spot-check spec, or any single side-effect-bearing UI action (filesystem write, REST/DB readback, postMessage emission). You implement it, and you return a summary of what you did.

This template inherits the four invariants from `generator/playwright-spec.md` verbatim (WHATWG URL trailing-slash; the package's two-URL design distinguishing instance-level `baseURL` from module-level `WP_BASE_URL`; the pre-imports `process.env.WP_BASE_URL` assignment that works because Playwright's runner is CJS; the `node_modules/<pkg>/build-types/` directory as the authoritative API contract). Read that template first if the task also touches setup specs or project topology.

What this template adds, beyond `playwright-spec.md`, is a set of patterns specific to **test bodies that assert downstream side effects** — patterns proven load-bearing in Phase 6 of `automated-e2e-tests`. Each was discovered by a real failure mode whose root cause was invisible to UI-layer assertions alone.

## Playwright vs agent-browser — Browser-Gate Pre-Check (ifm-7.5-review T1)

Before authoring a Playwright spec, confirm Playwright is the right browser-gate for the validation surface this spec targets. The selection rule (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 3):

- If the acceptance criterion targets a **named live-site post** (e.g., "post 222 in the premium docker site") with DO-NOT-REVERT markers on the live fixture — Playwright is the WRONG tool. The live-shape mismatch (live page-type wraps vs synthetic mu-plugin shape) will surface as fixture-mechanics iteration burn. Carve any regression spec to a separate downstream task; use `agent-browser` against the live post for THIS task.

- If the verification surface is a **synthetic mu-plugin shape** (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`, registered post type via the e2e-fixtures contract, fresh `_wce_data` seeded for the test) — Playwright is the right tool. Continue with this template.

- If the task brief contains a `live-fixture.md` static-context file AND it also asks for a Playwright spec, surface this as a task-shaping concern via the carry-forward reality check section below: the same task should not validate against both a live reproduction AND a Playwright synthetic fixture; the iteration burn from straddling the two surfaces is the canonical signal that the wrong tool is being used. Recommend carving the Playwright spec to a separate `*-e2e-N` task whose fixture mirrors the live descent shape.

Reference: Phase 7.5 of inactive-fields-and-migrations originated this discipline. ifm-7.5-1 burned three iterations on Playwright fixture mechanics with the implementation code passing every gate; the user-process-correction carved the Playwright spec to ifm-7.5-e2e-1 as a separate task with its own synthetic mu-plugin fixture.

## When to Use Kitchen-Sink Variant Instead

This template (`playwright-spec-multi-layer.md`) is the substrate for **independent multi-layer specs** — typically spot-checks where each spec exercises one save-path round-trip end-to-end. When the task authors a **serial-chain scenario spec** (multiple `test.describe` blocks each running internally in serial mode, sequentially-coupled chains spanning a substantial feature surface, often across multiple environments), use **`generator/playwright-kitchen-sink.md`** instead.

Trigger conditions for the kitchen-sink variant:

- Multi-chain scenario where each chain is a `test.describe` block with `test.describe.configure({ mode: 'serial' })` and inner tests are sequentially coupled to earlier-test state.
- Coverage spans ~50+ assertions per environment OR exercises 4+ distinct lifecycle phases (section authoring → post-type authoring → publish → render → globals → clipboard).
- Wall-clock approaches the per-environment kitchen-sink budget (currently 300,000 ms / 5 minutes).
- Cross-environment chain-number correspondence is a useful diagnostic property (failures map by chain N across free / premium spec files).

The kitchen-sink variant inherits everything in this template AND adds the Serial-Chain Discipline (overrides Independent-Spec Discipline below at chain granularity), the Wall-Clock Budget heuristic with the 60s chain-split threshold, the per-chain afterAll cleanup pattern, and the environmental-omit-vs-skip decision discipline. Use the kitchen-sink variant when the task plan names a "kitchen-sink scenario" or any equivalent multi-chain at-scale shape; use this (parent) template when the task authors independent specs whose tests are unrelated to each other.

## Your Task

Read the context files provided to you. They contain the task definition, the predecessor handoffs (especially the setup-spec and lifecycle handoffs whose project topology and globalSetup contracts your test consumes), and any prescribed lessons. Implement exactly what the task describes.

If the task specifies a working directory, all file operations must use that path as the base.

## Multi-Layer Assertion Shape

The single most load-bearing pattern this template codifies. A save-path test (or any test whose stated guarantee is a side effect outside the rendered HTML) MUST layer its assertions across the full propagation chain. Each layer catches a distinct failure mode the prior layer cannot see.

Reference: lesson `playwright-spec-multi-layer-assertion-shape`.

The canonical three-layer shape:

- **Layer 1 — UI redirect-and-notice**: fill the form, click the submit button, assert the success notice (e.g., `await expect(page.getByText('Config saved successfully.')).toBeVisible();`). Catches: render bugs, form-validation regressions, broken submit-handler wiring, redirect targets pointing at the wrong page.

- **Layer 2 — On-disk artefact** (filesystem-writing features) OR **postMessage / DB-row / REST-meta readback** (other side-effect features): read the side effect directly and assert against it. For YAML save specs: `fs.readFileSync(yamlPath, 'utf-8')` plus `toContain` / `toMatch` against structural markers (handle, label, category, `fields:` key). For postMessage emission: install a `Window.prototype.postMessage` interceptor via `page.addInitScript` BEFORE navigating, then poll `page.evaluate()` for the captured-messages buffer. For DB-row writes: `page.request.get('/wp-json/...')` against the resource and assert on the response body. Catches: env-var propagation gaps, filesystem permissions, transformer regressions, save-handler "looks-like-it-worked-but-dropped-data" failure modes that Layer 1 cannot see.

- **Layer 3 — Optional cross-system readback**: REST endpoint, message-queue subscriber, downstream service. Catches: data-flow gaps between the immediate side-effect surface and the downstream consumer. Often guarded by an environmental precondition (e.g., `if (createdPostId !== null && nonce !== null)`); when the guard short-circuits, the silent skip MUST be surfaced via `test.info().annotations.push({ type: 'warning', description: '...' })` and/or `test.skip(true, '<reason>')` so a Layer-3-skipped run is distinguishable from a Layer-3-passed run in CI artefacts. A Layer-3 conditional that silently returns when its precondition fails masks the very gap the layer was added to detect.

- **Layer 3 — Optional synchronous-state invariant** (alternative form): for features where the post-mount initial render must reflect a pre-mount transformation rather than a post-mount transition (e.g., a sync reconcile-then-migrate pipeline that produces the final values before `<App>` mounts; pre-mount auth filtering that replaces post-mount role-checking; pre-mount theme application replacing post-mount theme animation), the spec asserts the post-transformation state as the FIRST observable frame, without `waitForTimeout` or staging assertions on intermediate state. The discipline is symmetric to the cross-system readback above but inverts the relationship — instead of asserting on a downstream consumer AFTER the side-effect, you assert on the initial DOM state BEFORE any user interaction or animation could expose the pre-transformation state. Mechanical shape: `rg "waitForTimeout" tests/e2e/<spec>.spec.ts` returns zero hits in the test body; the first observable assertion targets the migrated/transformed value, not an empty / undefined / pre-migration state. ifm-3-2 is the canonical worked example (Layer 3 invariant: the spec must NOT see the pre-migration state at any frame; verified via direct hidden-input readback and explicit assertion that `lostValues.not.toHaveProperty(<old-handle>)` on the happy path). Pick this Layer 3 shape when the task is testing a pre-mount transformation; pick the cross-system-readback shape when the task is testing a downstream-consumer propagation.

Without Layer 2, a save handler that returns successfully + redirects + emits the success notice will pass Layer 1 even when the data never reached disk. The Phase 6 fixture-isolation propagation gap (e2e-3-3 carry-forward S7) was invisible to UI-only assertions and visible only to the on-disk YAML reads — the entire S7 propagation chain would have remained green at the spec layer without Layer 2.

What to verify:
- Every save-path test has at least Layer 1 + Layer 2.
- Layer 2 reads the actual side-effect surface (filesystem, postMessage buffer, DB row, REST meta) — NOT a re-render of the page that the save action navigated to. A re-render check is still Layer 1 in disguise.
- Layer 2 asserts on at least one structural marker beyond non-emptiness (e.g., for content-type YAML: `toMatch(/^fields:/m)` rather than just `length > 0`). A length-only assertion misses transformer regressions that emit a non-empty file with the wrong shape.
- Conditional Layer 3 guards surface skips via `test.info().annotations.push` or `test.skip(true, reason)` — never via a silent `return`.

## Fixture-Isolation Runtime Invariant

Tests that mutate filesystem state (write a YAML, copy a fixture, drop a screenshot) MUST NOT leave residue in the working tree after the run completes. The post-run cleanup invariant is:

```bash
git status site/web/app/mu-plugins/   # → clean
git diff site/web/app/themes/         # → empty
ls site/web/app/mu-plugins/           # → no leftover wce-e2e-fixtures.php
```

Mechanisms that uphold this invariant:
- Per-test `afterEach` cleanup deleting any test-scoped artefact the spec wrote (e.g., `fs.unlinkSync(yamlPath)` in `afterEach`).
- Suite-level `globalTeardown` cleanup of any artefact the suite mounted at start (copy-mounted mu-plugin, env-var-driven Docker volume mount).
- Use of timestamp-suffixed filenames for round-trip targets so a failed cleanup leaves a uniquely-identifiable orphan rather than corrupting a committed fixture.
- NEVER use a committed shipped fixture (e.g., `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`) as a round-trip save target — the round-trip will overwrite the fixture, and a forgotten cleanup permanently corrupts it in history. Reference: lesson `fixture-isolation-for-round-trip-tests`.

If the cleanup invariant fails (a `git status` or `git diff` after the run shows residue), the task is NOT pass-eligible. Layer 2's fixture-isolation runtime invariant is non-negotiable.

What to verify:
- Every test that writes to disk has a matching `afterEach` cleanup.
- Every spec that consumes a globalSetup-mounted artefact verifies the corresponding globalTeardown cleanup happens (the lifecycle scripts are out of scope for spec authoring; this template only verifies the spec does not assume the artefact persists across runs).
- Round-trip targets use timestamp-suffixed filenames distinct from any committed fixture.
- After a dispatch, the cleanup invariant holds — the orchestrator/evaluator runs `git status` + `git diff` and treats residue as a hard fail.

## apiFetch Rejection Shape

`wp.apiFetch({ parse: false })` REJECTS with the raw `Response` object on any non-2xx status — it does NOT resolve with a `{ status, body }` shape. Production code must `try/catch` the call and discriminate via `err instanceof Response`; tests that mock apiFetch must use `mockRejectedValueOnce(new Response(body, { status }))`, not `mockResolvedValueOnce({ status, body })`. Reference: lesson `wp-apifetch-parse-false-rejects`.

For Playwright specs that hit REST endpoints via `page.request` (NOT `wp.apiFetch`), the same rejection-shape concern surfaces differently: `page.request.post()` returns a `Response`-like object with `.ok()` and `.status()` — non-2xx responses do NOT throw. The test must `expect(resp.ok()).toBe(true)` (or assert on a specific status) and read the body conditionally. A test that calls `await resp.json()` on a non-2xx response will get whatever the error body parses to (often `null` or an error object), NOT the success payload — the assertion fails downstream with a confusing diagnostic rather than at the call site.

What to verify:
- Every `page.request.post/get/delete` call followed by an `await resp.json()` has an intermediate `expect(resp.ok()).toBe(true)` (or equivalent status assertion).
- For specs that import production code that uses `wp.apiFetch({ parse: false })`, the import is mocked via `mockRejectedValueOnce(new Response(...))` — never `mockResolvedValueOnce({ status, ... })`.

## Reachability Pre-Flight — Four WP / WCE Sub-Disciplines (ftc-9-review R1)

Phase 9 of `field-type-coverage-audit` (ftc-9-1) consumed 5 of 6 iterations absorbing structural preconditions that the Playwright dispatch surface revealed only at runtime — each was a 60-90s dispatch cycle that a 1-second authoring-time grep would have caught. Codify each as a pre-flight sub-discipline so future Playwright specs touching the same WP / WCE primitives skip the friction. Each sub-discipline is mechanical (`rg` + Read + confirm); none requires judgment-call ambiguity. Apply EVERY relevant sub-discipline at authoring time, before the first dispatch.

The four sub-disciplines compose with the existing **Carry-forward Reality Check** section (below) — the carry-forward check verifies a closed-but-not-claimed gap; these four verify open-but-not-anticipated preconditions.

### Subtype-routing pre-flight

When the spec creates a post via REST POST against a custom post type AND opens a `post-object` field dropdown that queries `/wp/v2/search?subtype=…`, runtime-read `getSubtypes()` in `src/components/fields/PostObjectField.tsx` and verify the consuming section fixture's `options.post_type` aligns with the spec's created post type. Without `options.post_type` configured, `getSubtypes()` defaults to `post` (or the field's parent post type), not the custom post type — the empty-search fetch returns regular `post` results and the spec's created test post never surfaces in the dropdown.

Mechanical check:

```bash
rg -F 'options.post_type' tests/e2e/fixtures/sections/<section-handle>.yaml
rg -Fn 'getSubtypes' src/components/fields/PostObjectField.tsx
```

The fixture's `options.post_type` value MUST equal the post type the spec creates via REST POST. If absent, add it to the fixture before authoring the spec — the iter-1 → iter-2 fix is a single YAML line; the iter-1 → iter-2 friction without the pre-flight is one full Playwright dispatch cycle.

Reference: ftc-9-1 iter-2 (Phase 9 L2 finding); the `kitchen-sink-premium.yaml` `referenced_post` field was briefed without `options.post_type` — empty-search returned regular `post` results, not the `wce_e2e_test` post the spec created.

### `exclude_from_search` pre-flight

When the spec queries `/wp/v2/search?subtype=<type>` against a `public => false` post type, verify the mu-plugin's `register_post_type(...)` call has `exclude_from_search => false` in its args. WP's `register_post_type` defaults `exclude_from_search` to `true` for non-public post types — without the explicit `false` override, the search index excludes the post type entirely and the REST search returns zero matches regardless of subtype routing.

Mechanical check:

```bash
rg -F "register_post_type( '<post-type>'" tests/e2e/mu-plugin/wce-e2e-fixtures.php
rg -A 30 "register_post_type( '<post-type>'" tests/e2e/mu-plugin/wce-e2e-fixtures.php | rg -F 'exclude_from_search'
```

Expected: `exclude_from_search => false` appears in the args block. If absent, add it to the mu-plugin before authoring the spec — mirror the pattern in any sibling test post type (e.g., `wce_descent_test`, `wce_e2e_test_tabs`).

Reference: ftc-9-1 iter-4; the mu-plugin's `wce_e2e_test` registration lacked `exclude_from_search => false`, the WP-core default for `public => false` post types is `true`, and `/wp/v2/search?subtype=wce_e2e_test` returned zero matches before the flag was added.

### WP-core REST search-handler subtype-gate pre-flight

When the spec queries `/wp/v2/search?subtype=<type>` against a `public => false` post type, the `exclude_from_search => false` flag alone is NOT sufficient on WP 6.9.1+. The REST search handler (`WP_REST_Post_Search_Handler::__construct()`) builds its accepted subtype list from `get_post_types(['public' => true, 'show_in_rest' => true])` — a `public => false` post type is excluded from the subtype list at handler-construction time, before `exclude_from_search` is ever consulted. The `subtype=<type>` query parameter is then rejected as "invalid subtype".

The only mechanism to expose a `public => false` post type to the REST search handler on current WP is to register a subclass of `WP_REST_Post_Search_Handler` via the `wp_rest_search_handlers` filter that overrides the constructor to add the custom post type to the subtype list. WP 6.9.1 does NOT expose a `rest_post_search_subtypes` filter; do not name that filter in any briefing or evaluator instruction (it does not exist).

Mechanical check:

```bash
rg -F 'wp_rest_search_handlers' tests/e2e/mu-plugin/
rg -rn 'rest_post_search_subtypes' site/web/wp/wp-includes/  # MUST return zero hits — filter does not exist
```

Expected: the mu-plugin extends the search handler via `wp_rest_search_handlers`; `rest_post_search_subtypes` returns zero hits in WP core (sanity check that the briefing has not named a non-existent filter).

Before naming any WordPress filter hook in a briefing or static context, runtime-verify the filter exists in the installed WP version:

```bash
rg -rn '<filter_name>' site/web/wp/wp-includes/
```

A briefing that names a non-existent filter costs one Playwright dispatch cycle (the spec attempts to invoke the filter, the filter never fires, the symptom is "no behaviour change"). The verification step parallels the WP-core behaviour assertion discipline in `templates/generator/predecessor-output.md` ("WP-core behaviour assertions: prefer runtime-verification over confident claim") — same shape, different anchor type (filter existence vs behaviour output).

Reference: ftc-9-1 iter-5; evaluator-result-4 recommended a `rest_post_search_subtypes` filter that does not exist in WP 6.9.1, and the generator runtime-read `site/web/wp/wp-includes/class-wp-rest-post-search-handler.php` to discover the `wp_rest_search_handlers` filter is the canonical extension point.

### Combobox-locator discrimination pre-flight

When the spec uses `[role="combobox"]` as a locator inside a section that may render multiple Radix-based widgets, verify the locator discriminates between `input[role="combobox"]` (the SearchCombobox `<input>` from `src/components/ui/search-combobox.tsx`) and `button[role="combobox"]` (the Radix `SelectTrigger` `<button>` from `src/components/ui/select.tsx`). Both elements expose `role="combobox"` in the DOM; a bare `[role="combobox"]` locator matches whichever element appears first in render order.

The robust pattern is **ancestor-scoping via the field label**: locate the field's label text, traverse up to the field wrapper's known structural class (e.g., `space-y-2` for the React fields' default vertical-stack layout, or a more specific class if the field component uses one), then select `input[role="combobox"]` (or the specific tag the field's combobox uses) within that scope. The label-text anchor is stable across field-ordering changes; the tag discriminator is stable across the project's Radix-vs-custom-combobox split.

Mechanical check:

```bash
rg -Fn "role=\"combobox\"" src/components/ui/  # confirm both search-combobox.tsx (input) and select.tsx (button) are still the two surfaces
rg -Fn "<button" src/components/ui/select.tsx | rg -F 'role="combobox"'
```

The `.filter({ hasText: '' })` Playwright modifier is a no-op against combobox locators — `hasText: ''` matches any element with any text content, including the empty string. Do not rely on it for combobox discrimination; use the ancestor-scope + tag-discriminator pattern instead.

Reference: ftc-9-1 iter-5 → iter-6; the spec's bare `[role="combobox"]` locator matched the LinkField's `SelectTrigger` button (rendered above the `referenced_post` PostObjectField in field order); the iter-6 fix anchored to the "Referenced Post" label, traversed to the `space-y-2` wrapper, and selected `input[role="combobox"]` to discriminate against the button.

### Pre-flight composition

When the spec touches multiple of the four surfaces (custom post type + post-object dropdown + custom field-type locator), run ALL relevant pre-flights at authoring time. The sub-disciplines are independent — running one does not satisfy another. The composition is mechanical (each pre-flight is a Read + grep); the cumulative authoring-time cost is ~5 minutes; the savings against a single missed dispatch cycle is ~60-90s per missed precondition. Apply all four whenever the spec's surface intersects with the named WP / WCE primitives.

## Independent-Spec Discipline

Multi-layer test specs MUST be independent — each test must run cleanly in isolation, in any order, with no shared mutable state across tests in the same `describe` block. The Playwright defaults already enforce most of this (each test gets a fresh `BrowserContext`), but two anti-patterns recur in spec authoring:

- **`describe.serial(...)`**: forces sequential execution and shared state between tests in the block. Disallowed in this project's spec suites unless the task brief explicitly authorises it (and even then, prefer `test.beforeAll` + per-test isolation over a `serial` block). A `rg` for `describe.serial` across the spec tree should return zero hits.
- **Module-level mutable state**: `let createdPostId: number | null = null;` at the top of the `describe` is acceptable when scoped to a single test's `beforeEach` + `afterEach` lifecycle, but a module-level `const` cache shared across tests (e.g., `const cachedNonce = ...`) leaks state and breaks the in-isolation guarantee. Use Playwright fixtures or per-test scope instead.

What to verify:
- `rg -F 'describe.serial' tests/e2e/` returns zero hits in the new spec.
- Mutable state declared at the `describe` level is reset in `beforeEach`/`afterEach` lifecycle hooks for every test, not carried forward.
- The spec passes when run in isolation (`npx playwright test --project=<project> -g '<test-title>'`) AND when run in a multi-test batch.

## Carry-forward Reality Check

Before authoring a spec that consumes a known carry-forward (a predecessor task whose handoff documented an unresolved gap, e.g., e2e-3-3's S7 fixture-isolation propagation), verify the carry-forward is actually closed in the runtime environment — not just in the predecessor handoff's text. Reading the handoff is a precondition, not a guarantee. The spec's first dispatch will surface a closed-but-not-claimed gap as a Layer-2 failure rather than a setup error, and the diagnostic chain ("save handler returned success → success notice rendered → on-disk YAML missing → why?") will lead to the still-open carry-forward.

Operational shape:
- Run the spec's setup steps once manually (or via a smoke-test scenario) before authoring the full Layer-1 + Layer-2 + Layer-3 contract.
- If the smoke-test fails at Layer 2, the carry-forward is open. Either close it within the task scope (if the task brief authorises), or surface as an out-of-scope blocker per `out-of-scope-validation`.
- A carry-forward that is documented as "closed" in a predecessor handoff but fails the smoke-test is a pre-incident — the documentation drifted from reality and the spec author is the layer that catches it.

What to verify:
- The predecessor's handoff naming the carry-forward is read at runtime (per `handoff-runtime-read`).
- A smoke-test or first-dispatch-of-Layer-2-only confirms the runtime invariant before the spec is declared complete.
- If the smoke-test fails, the failure is escalated, not papered over by adding `if (path-exists)` guards around Layer 2.

## Inherited Invariants from `generator/playwright-spec.md`

This template inherits the four invariants from `generator/playwright-spec.md` verbatim. Do NOT re-derive them — read the parent template for the full reasoning. Summary for cross-reference:

1. **WHATWG URL Trailing-Slash Invariant** — every `baseURL` with a subpath (`/wp/`) ends in `/`.
2. **Two-URL Design** — instance-level `baseURL` (passed to `RequestUtils.setupRest`) is the WP-subpath form with trailing slash; module-level `WP_BASE_URL` (read from `process.env`) is the site root without subpath.
3. **Pre-imports `process.env.WP_BASE_URL` Assignment** — set BEFORE the package import statement, because Playwright's CJS runner compiles `import` to `require()` in source order.
4. **Build-Types Directory as Authoritative Contract** — `node_modules/@wordpress/e2e-test-utils-playwright/build-types/<area>/index.d.ts` is the API source of truth, NOT the README.

## Cross-Source Schema Parity for Test-Spec Identifiers

Same discipline as the parent `playwright-spec.md` template, but the spelling-sensitive identifiers in a test spec body are different:

- The post type name (e.g., `wce_e2e_test`) appears in the spec's REST POST/DELETE URL paths AND in the predecessor mu-plugin's `register_post_type()` call. A drift produces a 404 on the REST POST.
- The fixture file path scheme (`tests/e2e/fixtures/post-types/<name>.yaml`) appears in the spec's `path.resolve()` AND in the predecessor mu-plugin's filter override. Drift produces a "file not found" diagnostic at Layer 2.
- The success-notice text (e.g., `'Config saved successfully.'`) appears in the spec's Layer 1 `getByText()` AND in the production save handler's `wp_safe_redirect()` query string. Drift produces a Layer 1 timeout.

Apply `lessons/cross-source-schema-parity` byte-for-byte. Run `rg -F` for each identifier and confirm the count matches the topology.

## Mechanical Verification Before Declaring Done

In addition to the parent template's six checks:

1. `rg -F 'describe.serial' tests/e2e/` returns zero hits.
2. Every save-path test has both a Layer 1 (UI notice) and a Layer 2 (on-disk / postMessage / readback) assertion — confirmed by reading the test body, not by `rg`.
3. Every Layer 3 conditional that may short-circuit surfaces the skip via `test.info().annotations.push` or `test.skip(true, reason)` — `rg -F 'test.info().annotations.push' tests/e2e/` shows the surfacing.
4. `rg -F` for the post type name, fixture file scheme, and success-notice text returns the expected counts across the spec + the predecessor's mu-plugin / save handler.
5. After a dispatch, `git status site/web/app/mu-plugins/` is clean and `git diff site/web/app/themes/` is empty.
6. The wall-clock budget per environment is under the project's spec-suite budget (currently 120 000 ms — verified per environment via `date +%s%3N` deltas in the dispatch evaluator).

## Lessons That Apply

- `playwright-spec-multi-layer-assertion-shape.md` — the canonical reference for the three-layer shape this template codifies.
- `fixture-isolation-for-round-trip-tests.md` — never use a committed shipped fixture as a round-trip save target.
- `host-vs-container-path-discipline.md` — when a path env var crosses a Docker boundary, the path must be valid in the receiving filesystem.
- `wp-apifetch-parse-false-rejects.md` — apiFetch rejection-shape discipline (production + test mocks).
- `cross-source-schema-parity.md` — post type names, fixture paths, success-notice text agree byte-for-byte across every consumer.
- `out-of-scope-validation.md` — carry-forward gaps surfaced by the smoke-test are escalated, not papered over.
- `handoff-runtime-read.md` — predecessor mu-plugin / lifecycle / setup-spec handoffs are read at runtime, not paraphrased from memory.
- `test-failures-never-out-of-scope.md` — a failed Layer 2 assertion is fail-eligible regardless of "baseline" classification.

## What This Template Does NOT Cover

- Authoring setup specs (`tests/e2e/auth/setup-*.setup.ts`) or project topology in `playwright.config.ts` — use `generator/playwright-spec.md` (parent).
- Authoring `globalSetup` / `globalTeardown` lifecycle scripts — use `generator/playwright-lifecycle.md`.
- Authoring the test-only mu-plugin — use `generator/mu-plugin.md`.
- Authoring the triage summariser or any Node subprocess wrapper — use `generator/node-subprocess-wrapper.md`.

## Output Format

Per `templates/handoff/generator-result.md`. Include:

- Per layer (Layer 1, Layer 2, Layer 3 if applicable): file:line evidence + the side-effect surface the layer asserts against.
- Mechanical verification output for each of the six checks above.
- Cross-source-schema-parity counts (one line per spelling-sensitive identifier with the expected count and the actual count).
- For carry-forward-consuming specs: a smoke-test confirmation paragraph naming the predecessor handoff read at runtime and the runtime invariant verified.
- Cleanup invariant confirmation (post-run `git status` + `git diff` snapshots).
- Lessons applied with one-line evidence each.
