# Generator: Author the kitchen-sink scenario across six describe.serial chains

You are a generator authoring a Playwright **scenario suite** that exercises the spec's central thesis (PHP→JSON→React→PHP cycle regression-catching) at scale. You will produce two spec files (`tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts`) plus two Blade templates (`tests/e2e/fixtures/views/blocks/kitchen-sink-{free,premium}.blade.php`). The free and premium spec files together hold six `describe.serial` chains across both environments.

This is the largest task in the spec (16hr complexity, ~70 assertions across 6 chains). It composes Phase 6's three-layer assertion shape with serial-chain sequencing and free/premium build-profile separation.

## Working Directory

All file operations use `/data/projects/wp-component-editor/` as the base.

## Read These Files Before Starting

In this order:

1. `generator/predecessor-briefing.md` (in this task folder) — synthesised state of every Phase 1–6 deliverable, including verbatim deviation quotes. **Read every section.** Especially: the "Final State of Key Artefacts" tables, the "Phase 6 production-code fixes that affect Phase 7" section, and the "Verbatim Deviations from Predecessor Handoffs" quotes — those are the audit trail your work depends on.
2. `generator/six-chain-breakdown.md` (in this task folder) — chain-by-chain table of pre-actions, UI assertions, side-effect surfaces, and data-dump assertions. Use it as the per-chain implementation reference; the prompt does not duplicate it.
3. `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` and `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` — the Phase 6 specs whose patterns you are scaling up. The clipboard spec is the canonical reference for nonce extraction and `page.request`; the live-preview spec is the canonical reference for the postMessage interceptor.
4. `tests/e2e/free/spot-check-section-yaml-save.spec.ts` and `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts` — the canonical Layer 1 + Layer 2 (UI-and-on-disk) shape. Mirror them for Chain 1 and Chain 2.
5. `playwright.config.ts` — to confirm the `kitchen-sink-free` and `kitchen-sink-premium` projects' baseURL and storageState before authoring against them.
6. `tests/e2e/shared/global-setup.ts` — to confirm what env vars are set, so your spec doesn't re-derive them.
7. `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — to confirm which post type the spec creates posts of (`wce_e2e_test`) and which views are injected.
8. `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` and `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — the committed fixtures Chains 3+ consume directly (Chain 1 must NOT overwrite them — see `generator/six-chain-breakdown.md` Strategy A).
9. `.context/praxis/lessons/data-layer-context-flow.md`, `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md`, `.context/praxis/lessons/wp-apifetch-parse-false-rejects.md`, `.context/praxis/lessons/browser-crash-fallback-via-analysis.md`, `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md` — the prescribed lessons for this task. Read each in full and internalise before authoring.

If `Read` blocks any of the above due to size, use `offset` + `limit` to chunk the read; do not skip the file.

---

## Predecessor Output (read this carefully)

The Phase 1–6 outputs your code consumes are summarised in `generator/predecessor-briefing.md`. The single most-load-bearing facts:

- **`kitchen-sink-*` projects use bare-domain baseURL (no `/wp/`).** This is a deliberate split from the `spot-check-*` projects (which DO use `/wp/`). Use `admin.visitAdminPage('admin.php', 'page=...')` from `@wordpress/e2e-test-utils-playwright` for navigation — the package internally resolves the WP install path correctly via the storageState's auth cookie. Do NOT hand-roll `page.goto()` calls; the WP install path will not resolve.
- **The mu-plugin's filter override is active** at runtime when `WCE_E2E_FIXTURES === '1'` (set by `globalSetup`). Section/post-type saves write to `tests/e2e/fixtures/{sections,post-types}/<file>.yaml`. The filter is wired through `AdminPages.php` lines 553 + 577 (Phase 6 iter-5 fix); free-site permalink_structure is `/%postname%/` (Phase 6 iter-7 fix); `WP_DEBUG_DISPLAY = false` in `site/config/environments/development.php` (Phase 6 iter-6 fix). All three closures are required for chains that exercise saves and REST routing.
- **Nonce extraction** must happen on a `wce-config-edit` admin page (NOT a list page), because the list pages don't enqueue `wp-api-fetch`. Re-read the nonce after each navigation.
- **`page.request`, NOT `requestUtils.rest`**, for REST calls inside chains — `page.request` shares the BrowserContext cookie jar with the page; `requestUtils` uses a separate `APIRequestContext` cookie jar that doesn't share storageState's auth cookies.
- **Page Object Model is a decision point.** Phase 6 did not extract POMs. The plan asks for extraction; you decide. Record the choice and rationale in the handoff.

**Read the current state of these files before making any changes** — do not assume original contents from the plan. The plan was written against task-creation-time assumptions; predecessor edits have shifted line numbers and cement decisions.

---

## What This Task Produces

Four files, all new:

- `tests/e2e/free/kitchen-sink.spec.ts` — chains that run on the free build (Chains 1, 2, 4, 5, 6 — Chain 3 is premium-only)
- `tests/e2e/premium/kitchen-sink.spec.ts` — chains that run on the premium build (Chains 1, 2, 3, 4, 5, 6)
- `tests/e2e/fixtures/views/blocks/kitchen-sink-free.blade.php` — section template `@include`-ing `_test-data-dump.blade.php`
- `tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php` — premium variant of the section template

Optionally (decision point — see `generator/six-chain-breakdown.md` "Page Object Model — Decision Point"):

- `tests/e2e/shared/pages/ConfigEditorPage.ts`
- `tests/e2e/shared/pages/PostEditorPage.ts`
- `tests/e2e/shared/pages/GlobalSectionPage.ts`

The acceptance contract: `npx playwright test --project=kitchen-sink-free` and `npx playwright test --project=kitchen-sink-premium` both pass within 10-minute total wall-clock (per spec acceptance criterion); the post-run cleanup invariant holds (`git status site/web/app/mu-plugins/` clean; `git diff site/web/app/themes/` empty).

---

## Multi-Layer Assertion Shape — Non-Negotiable

Every save-path test (Chains 1, 2, 4) MUST have **at least Layer 1 + Layer 2**. Chains that exercise the rendered HTML (Chain 4, Chain 5) MUST have **Layer 3** (rendered HTML data-dump readback).

The three layers, per `lessons/playwright-spec-multi-layer-assertion-shape`:

- **Layer 1 — UI redirect-and-notice**: fill form, submit, assert the success notice (`expect(page.getByText('Config saved successfully.')).toBeVisible()`). Catches: render bugs, form-validation regressions, broken submit-handler wiring.
- **Layer 2 — Side-effect surface**: read the actual artefact (filesystem YAML, postMessage buffer, REST response, DB row). Catches: env-var propagation gaps, transformer regressions, save-handler "looks-like-it-worked-but-dropped-data" failure modes Layer 1 cannot see.
- **Layer 3 — Cross-system readback** (where applicable): rendered HTML data-dump, downstream REST endpoint, frontend page render. Catches: data-flow gaps between the immediate side-effect and the downstream consumer.

A Layer-3 conditional that may short-circuit MUST surface the skip via `test.info().annotations.push({ type: 'warning', description: '...' })` and/or `test.skip(true, '<reason>')` — never via a silent `return`. A silent skip masks the very gap the layer was added to detect.

**Layer 2 must assert on a structural marker beyond non-emptiness.** For YAML: `toMatch(/^fields:/m)` or `toContain('handle: <value>')`, NOT just `length > 0`. A length-only assertion misses transformer regressions that emit non-empty files with the wrong shape.

---

## Serial-Chain Discipline (Phase 7-Specific Override)

Phase 6's spot-check suite required `rg -F 'describe.serial' tests/e2e/` to return zero hits. **Phase 7 deliberately authorises `describe.serial` at chain granularity** — each chain is sequentially coupled by design (section authoring → post-type → page+preview → publish+render → globals → clipboard within a flow). The Phase 6 prohibition is overridden here; do NOT inherit it from `generator/playwright-spec-multi-layer.md`.

Use the `test.describe.configure({ mode: 'serial' })` form — NOT the older `test.describe.serial(...)` form — per spec.md "Gotchas". Apply it inside each chain's `test.describe()` block:

```typescript
test.describe('Chain 1 — Section authoring (free)', () => {
  test.describe.configure({ mode: 'serial' });
  // tests in this chain run sequentially
});

test.describe('Chain 2 — Post-type authoring (free)', () => {
  test.describe.configure({ mode: 'serial' });
  // independent of Chain 1
});
```

**Cross-chain independence is preserved**: each chain is its own `test.describe` block; Playwright runs them sequentially within a project but they do not share state across blocks. Within a single chain, tests share state via `test.beforeAll` + module-level `let` declarations scoped to the chain. Across chains, no shared state.

The kitchen-sink chain authoring is the only place in this project where `describe.serial` (in its `configure({ mode: 'serial' })` form) is authorised. If a future spot-check author copies this pattern outside the kitchen-sink files, the Phase 6 prohibition still applies.

---

## Fixture-Isolation Runtime Invariant

After every test run, the working tree must be clean:

```bash
git status site/web/app/mu-plugins/   # → clean
git diff site/web/app/themes/         # → empty
ls site/web/app/mu-plugins/           # → no leftover wce-e2e-fixtures.php
```

Mechanisms that uphold this invariant in your spec:

- **Per-test `afterEach` cleanup**: every test that writes to disk (Chains 1, 2, 5) MUST `fs.unlinkSync(yamlPath)` in `afterEach`, tolerating ENOENT. Use timestamp-suffixed handles/filenames so the YAML never collides with committed fixtures.
- **Per-chain `afterAll` cleanup** (alternative): if multiple tests in a chain share a single created artefact (e.g., a single test post for Chains 3, 4, 5, 6), `afterAll` cleanup is acceptable — but confirm the artefact is unique to the chain run (timestamp suffix or REST id captured at create time).
- **REST cleanup for posts and clipboard entries**: every test that creates via `page.request.post(...)` MUST delete via `page.request.delete(...)` in `afterAll` (or `afterEach` if per-test). Capture the created id at creation time; tolerate failures in cleanup.
- **NEVER use a committed shipped fixture as a round-trip save target.** The committed fixtures are `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` and `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`. Chain 1's section save creates a NEW timestamped YAML; Chain 2's post-type save creates a NEW timestamped YAML; downstream chains consume the COMMITTED fixtures directly via the mu-plugin filter — they never re-save through the form against the committed paths.

If the cleanup invariant fails after a dispatch (a `git status` or `git diff` shows residue), the task is NOT pass-eligible. Per `lessons/fixture-isolation-for-round-trip-tests` and the evaluator's three-mode post-run cleanup verification.

---

## apiFetch Rejection Shape

For `page.request.post/get/delete` calls (the kitchen-sink uses these, NOT `wp.apiFetch`):

- Non-2xx responses do NOT throw. The returned `Response`-like object exposes `.ok()` and `.status()`.
- ALWAYS assert `expect(resp.ok()).toBe(true)` (or a specific status) before calling `await resp.json()`. A `.json()` on a non-2xx response will get `null` or an error object, and the downstream assertion fails with a confusing diagnostic rather than at the call site.
- On failure, capture the response body via `await resp.text()` (truncated to ~500 chars) and surface it in the test failure message — the spec live-preview spec does this at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:81-93`. Mirror that pattern.

The `wp.apiFetch({ parse: false })` rejection shape (REJECTS with raw Response on non-2xx) is a different contract — relevant only if you import production code that uses `wp.apiFetch` into a Vitest unit test. The kitchen-sink does not exercise this path directly; the prescribed lesson `wp-apifetch-parse-false-rejects` is informational here, not actionable in your spec body.

---

## Cross-Source Schema Parity

Per `lessons/cross-source-schema-parity`. The kitchen-sink spec body contains spelling-sensitive identifiers that must agree byte-for-byte across the spec + the predecessors:

| Identifier | Spec body uses it... | Authoritative source |
|------------|------------------------|-----------------------|
| `wce_e2e_test` | REST POST/DELETE URL paths | `tests/e2e/mu-plugin/wce-e2e-fixtures.php` `register_post_type()` call |
| `kitchen-sink-free`, `kitchen-sink-premium` | Section handle references; data-dump JSON readbacks | `tests/e2e/fixtures/sections/kitchen-sink-{env}.yaml` `handle:` field |
| `tests/e2e/fixtures/sections/<handle>.yaml` | Layer 2 `path.resolve(...)` for the on-disk read | mu-plugin's filter override + `WCE_E2E_FIXTURES_DIR` resolution |
| `Config saved successfully.` | Layer 1 `getByText` for the success notice | `AdminPages.php` `wp_safe_redirect()` query string + the WP admin notice text |
| `wce:update`, `wce:status` | Layer 2 postMessage contract assertion (Chain 3) | The premium plugin's `usePreview` hook which dispatches the messages |
| `.cf-section-editor__root`, `.cf-section-editor--preview-active` | Layer 1 UI assertion classes (Chain 3) | The `<SectionEditor>` React component's render output |

After authoring, run `rg -F` for each identifier and confirm the count matches the topology. A drift here produces a Layer 1 or Layer 2 timeout that's hard to diagnose without the parity-grep evidence.

---

## Build Step Before Browser Validation

The kitchen-sink spec exercises both build profiles. Before declaring done:

```bash
npm run type-check
npm run lint
npm run test --        # Vitest — must remain green
npm run build          # default (premium)
npm run build:free
npm run build:premium
```

Then the suite dispatch (the evaluator runs this; you do not need to dispatch yourself unless smoke-testing). Per `generator/playwright-spec-multi-layer.md` carry-forward reality check: smoke-test Layer 2 of one chain against the actual runtime before declaring the suite complete. A "spec body looks correct but Layer 2 fails on first dispatch" outcome means a predecessor closure has regressed (compose `down`/`up` cycle wiped permalinks; new dev removed the WP_DEBUG_DISPLAY override; etc.). Surface that as an out-of-scope blocker; do NOT paper over with `if (path-exists)` guards.

---

## Wall-Clock Budget

Per spec acceptance criterion: full kitchen-sink runs to completion against both environments inside **10 minutes total** (~5 minutes per environment).

Plan estimate: ~70 test steps × 5–10s each = 6–12 minute envelope per environment. If first dispatch blows the budget, split a chain at a natural reset point (see `generator/six-chain-breakdown.md` chain-splitting heuristic). Document the split decision as a deviation in the handoff.

The evaluator will measure per-environment wall-clock with millisecond resolution via `date +%s%3N` deltas and report headroom against the 5-minute-per-environment budget.

---

## Decision Points to Record as Deviations

The plan gives you latitude on three task-shaping decisions. Each must be recorded in the generator-result handoff under Deviations with rationale:

1. **Page Object Model extraction**: extract POMs (`tests/e2e/shared/pages/{ConfigEditorPage,PostEditorPage,GlobalSectionPage}.ts`) OR keep logic inline. Phase 6 precedent is inline. See `generator/six-chain-breakdown.md` "Page Object Model — Decision Point" for trade-offs.

2. **Chain-split decisions**: if any chain blows the wall-clock budget, split at a natural reset point. Name which chain was split, where, and why.

3. **Live-preview free-build branch handling**: Chain 3 is premium-only. Either skip via `test.skip(true, '<reason>')` keyed on `process.env.WCE_BUILD_PROFILE`, OR omit the chain from `tests/e2e/free/kitchen-sink.spec.ts` entirely (cleaner; matches the project's testDir split). Choose one; explain why.

A clean chain authoring with no architectural latitude is unrealistic here; the deviation budget is reflective, not punitive.

---

## Lessons That Apply

- `data-layer-context-flow` (weight 4) — Chain 4 and Chain 5's Layer 3 data-dump readback IS the regression net for the data-layer-context-flow class of bugs. The whole point of the kitchen-sink is to exercise the PHP→JSON→React→PHP cycle that unit tests miss; Chain 4's published-page data-dump is the canonical assertion.
- `fixture-isolation-for-round-trip-tests` (weight 5) — every save-path chain uses timestamp-suffixed handles/filenames; afterAll/afterEach cleanup deletes; committed fixtures are never round-trip targets.
- `wp-apifetch-parse-false-rejects` (weight 2) — informational; the kitchen-sink uses `page.request` not `wp.apiFetch`. Apply the analogous rejection-shape discipline to `page.request` (assert `.ok()` before `.json()`).
- `browser-crash-fallback-via-analysis` (weight 4) — if a chain step crashes the page (fixture template bug, fatal PHP error), use the procedure: document the crash → fall back to code analysis + WP-CLI meta + static template inspection → optionally Option A (temporarily comment problem code, re-test, restore byte-identical) → ground verdicts in available evidence. **Restore is mandatory** before handoff; verify `git diff` empty.
- `acceptance-criteria` (weight 4) — the kitchen-sink's stated goal is "the suite catches PHP-WP-React-PHP cycle regressions". Each chain's assertion shape must verify a specific cycle facet (Chain 4: PHP write → REST read → frontend render); a chain that "passes" without exercising its cycle facet is not pass-eligible per the lesson's reinforcement on round-trip verification.
- `cross-source-schema-parity` (weight 5; not in the prescribed list but applicable) — see the table above.
- `out-of-scope-validation` (weight 5; not in the prescribed list but applicable) — if a predecessor closure has regressed (e.g., free-site permalink_structure went back to empty, mu-plugin's PHP-FPM env var propagation broke), surface it as a blocker; do NOT paper over.
- `test-failures-never-out-of-scope` (weight 5; not in the prescribed list but applicable) — if `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`, or either build profile fails (even classified as "baseline"), it is the task's job to fix it; baseline-failing-but-not-our-fault is not pass-eligible.

For each lesson cited, the generator-result handoff's "Lessons applied" section names the file:line evidence in the spec body where the lesson was applied.

---

## Mechanical Verification Before Declaring Done

Run all of these and confirm clean before writing the generator-result handoff:

1. `rg -F 'test.describe.serial' tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts` returns zero hits (use the `configure({ mode: 'serial' })` form, NOT the older `describe.serial(...)`).
2. Every save-path test (Chains 1, 2, 4) has both Layer 1 (UI notice) AND Layer 2 (on-disk YAML / REST meta) assertions — confirmed by reading each test body.
3. Chain 4 and Chain 5 each have Layer 3 (rendered HTML data-dump readback) — confirmed by reading the test body.
4. Every Layer 3 conditional that may short-circuit surfaces the skip via `test.info().annotations.push` or `test.skip(true, reason)`.
5. `rg -F 'wce_e2e_test'`, `rg -F 'kitchen-sink-free'`, `rg -F 'kitchen-sink-premium'`, `rg -F 'Config saved successfully'` return the expected counts across the spec + mu-plugin + production save handler.
6. Every `page.request.post/get/delete` followed by `await resp.json()` has an intermediate `expect(resp.ok()).toBe(true)`.
7. `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`, `npm run build:free`, `npm run build:premium` all green.
8. After a smoke-test of one chain (e.g., Chain 1 free), `git status site/web/app/mu-plugins/` clean, `git diff site/web/app/themes/` empty, `ls site/web/app/mu-plugins/` shows no leftover.

---

## Boundaries

- You do not run tests or validation checks beyond the smoke-test described above. The evaluator handles full validation.
- You do not write progress entries or update task status. The documentation step handles that.
- You do not run git commands for staging or committing. The orchestrator handles commits.
- You do not modify production code (`site/web/app/plugins/wp-component-editor/**`, `site/web/app/themes/**`, `site/web/app/plugins/wp-component-editor-pro/**`) — those closures were applied in Phase 6 and are baseline. If a production-code change is required, escalate as out-of-scope per `lessons/out-of-scope-validation`.
- You do not modify `playwright.config.ts`, `tests/e2e/shared/global-{setup,teardown}.ts`, the mu-plugin, or any Phase 1–6 artefact. The kitchen-sink consumes them; it does not author them.
- You do not spawn sub-agents. You are a leaf-level specialist.

---

## Output Format

When you finish, return a summary following the generator result handoff format (`templates/handoff/generator-result.md`):

1. **What was implemented** — concise description: which chain authored which assertions; whether POMs were extracted; whether any chain was split; the live-preview free-build branch handling decision.
2. **Files changed** — list of file paths with brief descriptions of each change. Confirm the four committed deliverables (`tests/e2e/{free,premium}/kitchen-sink.spec.ts` + `tests/e2e/fixtures/views/blocks/kitchen-sink-{free,premium}.blade.php`) plus any optional POM files. Confirm that the four Phase 1–6 artefacts (mu-plugin, fixtures, playwright.config.ts, global-setup/teardown) are byte-identical to HEAD.
3. **Deviations** — under three named subsections corresponding to the decision points: (a) Page Object Model extraction or inline; (b) chain-split decisions if any; (c) live-preview free-build branch handling. For each, name the choice and the rationale.
4. **Lessons applied** — for each prescribed lesson (data-layer-context-flow, fixture-isolation-for-round-trip-tests, wp-apifetch-parse-false-rejects, browser-crash-fallback-via-analysis), name the file:line evidence in the spec body. Plus the same for cross-source-schema-parity and the multi-layer assertion shape lesson (which is the substrate of every save-path chain).
5. **Mechanical verification output** — for each of the eight checks above, the command run and its result.
6. **Cross-source-schema-parity counts** — one line per identifier with the expected count and the actual count from `rg -F`.
7. **Carry-forward reality check** — name the predecessor handoffs read at runtime; the runtime invariant smoke-tested; the outcome (clean / surfaced regression / surfaced gap).
8. **Cleanup invariant confirmation** — post-smoke-test `git status` + `git diff` snapshots.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, CLI discovery loops, repeated search attempts. Do not describe what you implemented — that belongs in the result handoff.
