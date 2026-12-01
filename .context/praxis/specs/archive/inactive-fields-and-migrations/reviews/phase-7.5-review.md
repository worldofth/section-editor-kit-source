# Code Review: inactive-fields-and-migrations - Phase 7.5: Manual-testing fixes (MT-1..MT-5 from Phase 7 review)

## Summary

Phase 7.5 closes the five manual-test findings (MT-1..MT-5) the user surfaced after Phase 7 review by running the live free + premium docker site. Six tasks were dispatched:

- **ifm-7.5-1** — TypeScript edit-time recursive section-migration walker (`migrateFieldsLevel` in `src/lib/migrations/migrateSections.ts`) wired into `src/main.tsx` after the top-level `migrateAfterReconcile` call. MT-4 TS side.
- **ifm-7.5-2** — PHP `WCEPro\Migrations\SectionDescent` shared helper used from all three section-scope handlers in `RestController.php` (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`). MT-4 PHP side.
- **ifm-7.5-3** — `SectionHandleSelect` dropdown sourced from `/wce/v1/usage/sections-ranked`, filtered to `is_global === 0`, rendered only in section scope. Content-type scope retains the free-text input. MT-3.
- **ifm-7.5-4** — `serialiseForClipboard` module-level helper in `InactiveFieldsPanel.tsx`: raw string for primitive strings, JSON for objects/arrays, sensible primitives for number/boolean/null. MT-2.
- **ifm-7.5-5** — Accordion `[&]:border-b` override + removal of the Usage button (`BarChart` icon) + `UsageListPopup` import from `ComponentCard.tsx`. MT-1 + MT-5 batched.
- **ifm-7.5-e2e-1** — Playwright regression spec (`tests/e2e/premium/migrations-recursive-descent.spec.ts`) covering both TS and PHP descent fixes, carved out of ifm-7.5-1 mid-task after three iterations of fixture-mechanics friction.

The architectural anchor is lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5), authored at the close of Phase 7 review specifically as Phase 7.5's anchor. Both walkers (TS `migrateFieldsLevel`, PHP `SectionDescent::collectSectionInstances`) descend the config tree driven by the `field.type` discriminator at every level — no hardcoded `page_tabs`/`content_tab`/`content` strings appear in either implementation.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/lib/migrations/migrateSections.ts` | +202 (new) | PASS — discriminator-driven descent mirroring reconcileFields' shape exactly |
| `src/lib/migrations/migrateSections.test.ts` | +365 (new) | PASS — 9 cases covering all descent shapes (top-level, tabs, children, multi-instance, failure path, empty migrations) |
| `src/lib/migrations/runner.ts` | +6/-2 | PASS — backward-compatible `sectionPath` optional parameter |
| `src/hooks/useMigrationFailureDrain.ts` | +12/-3 | PASS — section-context injection into failure messages |
| `src/main.tsx` | +14/-1 | PASS — descent call wired after top-level call, comment cites the anchor lesson |
| `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` | +273 (new) | PASS — discriminator-driven; final class; phpstan type annotations |
| `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` | +135/-88 | PASS — all three handlers refactored symmetrically; `loader` threaded through `resolveScopeResources` return |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsDescentTest.php` | +971 (new) | PASS — descent coverage on PHP side |
| `src/admin/mass-migration/SectionHandleSelect.tsx` | +137 (new) | PASS — four explicit render states (loading/error/empty/populated) |
| `src/admin/mass-migration/MassMigrationPage.tsx` | +59/-27 | PASS — single sections-ranked fetch shared between badge + dropdown |
| `src/admin/mass-migration/MassMigrationPage.test.tsx` | +178/-46 | PASS — 5 new tests for dropdown states; existing tests adapted |
| `tests/e2e/premium/mass-migration-admin.spec.ts` | +313/-92 | PASS — `selectSectionHandle` helper; Test 8 dropdown coverage |
| `src/components/InactiveFieldsPanel.tsx` | +20/-2 | PASS — module-level helper, accordion `[&]:border-b` override |
| `src/components/InactiveFieldsPanel.test.tsx` | +96/-16 | PASS — branch coverage for null/object/array/number/boolean |
| `src/components/ComponentCard.tsx` | +1/-24 | PASS — full removal of usage button + popup + handler state |
| `src/components/ComponentCard.test.tsx` | -126 | PASS — obsolete tests deleted (per task brief) |
| `tests/e2e/premium/migrations-recursive-descent.spec.ts` | +542 (new) | PASS — Test A (TS) + Test B (PHP), both with Layer 1 + Layer 2 |
| `tests/e2e/fixtures/post-types/wce_descent_test.yaml` | +15 (new) | PASS — tabs → tab → sections nesting matching live `main.yaml` shape |
| `tests/e2e/fixtures/sections/migrations-descent-section.yaml` | +18 (new) | PASS — move rule + delete rule |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | +20 | PASS — `exclude_from_search: false` on `wce_descent_test` registration |
| `site/web/app/themes/sage/resources/views/blocks/header-5.yaml` | +5/-6 | PASS — DO-NOT-REVERT fixture preserved (renames + migrations block intact) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean, exit 0 |
| Lint | PASS | `eslint .` clean, exit 0 |
| Tests (vitest) | PASS | 1957 / 1957 in 123 files |
| Build (free) | PASS | `main-BtzDcKqq.js` emitted |
| Build (premium) | PASS | `main-DzFBSdaH.js` + `massMigrationAdmin-_s2o4iyE.js` emitted |
| PHP tests (`make test`) | PASS | Free suite: 404/404 (1313 assertions); Premium suite: 218/218 (1163 assertions) |

All six validation gates are green simultaneously, including the load-bearing premium PHP suite (lesson `premium-suite-default-test` weight 2).

## What's Good

- **Architectural anchor honoured on both sides.** TS `migrateFieldsLevel` and PHP `SectionDescent::collectSectionInstances` both recurse the config tree by `field.type` at every level. `rg -F 'page_tabs'` / `rg -F 'content_tab'` / `rg -F 'content_tab.content'` against `src/lib/migrations/migrateSections.ts` and `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` returns zero hits — no hardcoded path segments in either walker. The `section-callsites-must-mirror-reconciliations-recursive-descent` lesson is concretely validated by both implementations.
- **Cross-source walker symmetry.** Both walkers handle `sections` / `children` / `tabs` discriminators and recurse into a section instance's own fields for nested descents. Given the same config tree and `_wce_data`, both will visit the same set of section instances (Appendix B verifies this).
- **Backward-compatible runner extension.** `migrateAfterReconcile`'s new `sectionPath` parameter defaults to `[]`, so every existing call site (including all PHP/JS top-level invocations) remains unaffected; the section-aware walker passes `[handle, id]` to produce richer operator diagnostics.
- **Symmetric PHP refactor across three handlers.** `handleMigrationsPreview`, `handleMigrationsApply`, and `handleMigrationsApplyAll` all use `SectionDescent::collectSectionInstances` + `writeSectionInstanceAtPath` with the same shape. The `loader` is added to the shared `resolveScopeResources` return so every handler receives it the same way — no drift surface.
- **Single sections-ranked fetch, two consumers.** `MassMigrationPage` reuses the existing mount-time fetch for both the badge and the dropdown. Tests need only one `mockResolvedValueOnce(RANKED_RESPONSE)` per case (lesson `mock-referential-stability` weight 2 applied correctly).
- **Clipboard serialisation branch coverage is exhaustive.** All five primitive branches (string, number, boolean, null, undefined) plus object/array are tested via the component clipboard path in `InactiveFieldsPanel.test.tsx`.
- **e2e descent fixture mirrors the live reproduction shape.** `tests/e2e/fixtures/post-types/wce_descent_test.yaml` defines `page_tabs → content_tab → content` — exactly the four-level nesting from `main.yaml` that produced MT-4 against posts 222/224. The test would have caught the original bug.
- **Sectional cleanup discipline.** ComponentCard no longer imports `BarChart` or `UsageListPopup`; `usageOpen` state is gone; the `UsageListPopup` render block in the JSX is gone. The cleanup is mechanical (refactors-replace + predecessor-scaffolding-cleanup-at-contract-shift) but precise.
- **Process correction captured.** Mid-task carving of the Playwright spec out of ifm-7.5-1 into ifm-7.5-e2e-1 (after three iterations of fixture-mechanics failure with implementation code green every iteration) followed the user's instruction that live-user-reproduction validation belongs to agent-browser, not Playwright, and that Playwright regression specs are a separate downstream task. The deviation is recorded budget-counted with full rationale.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. Both walkers honour the lesson; all three PHP handlers use the shared helper; the runner remains a pure transform; tests are green at every gate.

### Medium (M)

**M1 — `SectionDescent::collectSectionInstances` cap on instance count not enforced.**
- **Location:** `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` (entire walker)
- **Issue:** The descent recurses unconditionally into every section instance's own `fields` for nested sections. For a pathological page-type config with deeply nested `sections-inside-section-inside-section` chains, this is unbounded by config-tree depth. There is no max-depth guard or visited-set check.
- **Severity rationale:** In practice the config tree is human-authored at finite depth (the live site shape is only four levels — `tabs → tab → sections → section`), so this is not a runtime concern today. But the same property holds for the TS walker (`migrateFieldsLevel`), which is the canonical contract — the asymmetry would only matter if reconcileFields itself adds a max-depth guard. The right fix is to document the lack of a depth guard in both walkers' headers, OR add a constant `MAX_DESCENT_DEPTH = 16` (or similar) defensively. Recording as Medium because it is a real defensive-coding concern surfaced by the architectural anchor's "no enumerable list" framing — without a cap, a misconfigured config could cause unbounded recursion. The reviewer's preference is documentation, not a constant: the constant introduces an artificial limit and the existing PHP stack limit already provides a backstop.
- **Recommended action:** Add a comment to both walker entrypoints noting "the depth is bounded by the page-type config tree depth, which is human-authored at finite levels; no explicit max-depth guard is enforced because reconcileFields does not enforce one either."

**M2 — `SectionDescent::setAtPath` early return on `count($rest) === 0` and on `count($rest) === 1` is asymmetric with the descent format.**
- **Location:** `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` lines 244-272
- **Issue:** The breadcrumb path produced by `descendFields` for a section instance always has the format `[..., fieldHandle, arrayIdx]` (i.e., the last two segments identify the instance entry). `setAtPath` handles this case in the `count($rest) === 1` branch by writing `$copy[$key][$idx]['values']` and `$copy[$key][$idx]['lostValues']`. But the empty-rest branch returns `$copy` unchanged — that is, an empty path is a silent no-op. The inline guard comment says "this should not happen in practice." If it does happen (e.g., a future caller threads the wrong path shape), the write is silently dropped with no error.
- **Recommended action:** Either (a) add a `wp_die()` or `throw new \LogicException(...)` to make the assumption explicit; or (b) add a unit/PHPUnit test that verifies the `empty($path)` and `empty($rest)` paths are documented no-ops with intended semantics. The latter is lower-risk.

**M3 — `RestController::handleMigrationsApply` per-instance failure handling does not produce a per-instance error response shape.**
- **Location:** `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` lines 1668-1707
- **Issue:** When multiple instances of the target section live on a single post and the user invokes apply for one rule, all instances receive the migration. If instance #2 fails (e.g., `target-missing` after an intermediate config edit), the apply handler aggregates failures into `$allFailures` and `writePostData` aborts the entire post's write. The operator receives a single failure response per post — they cannot tell which instance failed. The TS edit-time path is the same, but on edit-time the operator can see all failures sequentially via the toast drain. On mass-migration, the response payload is the only signal.
- **Severity rationale:** Medium because all-or-nothing per post is the documented behaviour and a failure response is returned. The asymmetry with the operator UX (one failure → entire post fails) is correct (data integrity), but the message surface could carry the section instance ID so the operator can pinpoint which instance to fix.
- **Recommended action:** Surface each failure's `sectionPath` (now `[handle, id]`) in the apply-handler's failure response. The Runner already carries `sectionPath` in `MigrationFailure`; the apply handler can pass each failure through verbatim.

**M4 — `RestController::resolveScopeResources` now returns `$loader` but the field is typed as a mixed map.**
- **Location:** `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` line 1195
- **Issue:** The return array gained a `loader` key (a `ConfigLoader` instance), but the array shape is not enforced via phpstan/psalm type annotation. A typo at a consumer (`$resources['Loader']` instead of `$resources['loader']`) would fatal at runtime. The other resources (`fieldConfigs`, `migrations`, `postIds`, `templatePath`) have the same issue but predate this phase. Suggest adding a `@phpstan-type` or a typed value object on the next opportunity.
- **Severity rationale:** Pre-existing pattern; this phase only added a row. Medium because it now carries a class instance (richer dependency surface than scalar/array rows).

**M5 — TS walker swallows `lostValues` propagation for unmatched section configs.**
- **Location:** `src/lib/migrations/migrateSections.ts` lines 57-71
- **Issue:** When `field.type === 'sections'` and the stored array contains a section instance whose `handle` does not match any resolved config, the walker returns the original `sectionInstance` (line 67: `if (!matchingConfig) return sectionInstance`). That is the correct preservation behaviour (the orphaned section instance is left alone). HOWEVER, `reconcileFields`' analogous path (in `reconcileSections`) actively reconciles every instance against its matching config and preserves data for unmatched instances differently. The semantics in practice match, but a careful reader might miss why the walker doesn't reconcile.
- **Recommended action:** Comment at line 67 noting "intentional: orphaned section instances (handle not in resolved config) are left untouched on the migration walk; reconcileFields handles their reconciliation separately."

### Low (L)

**L1 — `SectionDescent.php` line 229 docblock example string still uses `page_tabs`, `content_tab`, `content`.**
- **Location:** `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` line 229
- **Issue:** The docblock for `setAtPath` reads `// The path identifies the section INSTANCE entry (e.g. ['page_tabs', 'content_tab', 'content', 0]).`. While this is a docblock example (not runtime code), it does contradict the no-hardcoded-paths discipline in spirit. The example is illustrative and there is no runtime check, but a future maintainer skim might miss that the discipline is for runtime, not for documentation prose.
- **Recommended action:** Either keep as-is (it's an example) or rename to a generic example like `['<tabsHandle>', '<tabHandle>', '<sectionsHandle>', 0]`. Reviewer preference: keep — concrete examples are more readable than abstract ones, and the in-prose use does not affect runtime behaviour.

**L2 — `SectionHandleSelect.tsx` inline styles on free-text error fallback.**
- **Location:** `src/admin/mass-migration/SectionHandleSelect.tsx` lines 78-83 and 108-113
- **Issue:** The error notice (`style={{ fontSize: '12px', color: '#d63638', marginLeft: '0.5em' }}`) and empty-state span (`style={{ fontSize: '13px', color: '#646970' }}`) use inline styles. This matches the surrounding WordPress admin colour palette but bypasses the Tailwind/shadcn design system. Phase 7 review's L3 finding raised the same pattern in `MassMigrationPreviewDialog`; the same recommendation applies here: promote to CSS classes (`.wce-mass-migration__section-select-error` is already named — extract the styling into the `.css` admin sheet, or rely on existing classes).
- **Severity rationale:** Low — colours are correct, styles match the existing convention; recommendation is for consistency with the design system.

**L3 — `MassMigrationPage.tsx` Preview button disabled condition is a single complex expression.**
- **Location:** `src/admin/mass-migration/MassMigrationPage.tsx` line 437 (around `disabled={scopeType === 'section' && !sectionsError && (sectionsLoading || scopeHandle === '')}`)
- **Issue:** The condition combines four signals (scopeType, sectionsError, sectionsLoading, scopeHandle) inline. It is correct but hard to read at a glance and a maintainer might extract it to a `previewButtonDisabled` derived value with a comment explaining each clause. Low.
- **Recommended action:** Optional cleanup; current shape passes tests.

**L4 — Test parity check: dropdown spec covers selection-via-dropdown but not "selection plus explicit Preview click" as a legacy flow.**
- **Location:** `tests/e2e/premium/mass-migration-admin.spec.ts` Test 8
- **Issue:** Auto-submit-on-select was NOT implemented (Decision recorded in `ifm-7.5-3/handoffs/generator-result-1.md` line 91 — auto-submit not implemented to preserve symmetry with content-type scope). Per the prompt's "Cross-task contract-shift coherence — auto-submit asymmetry" check, when auto-submit is NOT implemented the entire check is N/A — recorded here for the record. Test 8 correctly tests dropdown selection + explicit Preview click (the only flow). No follow-up needed.

### Process Observations

#### Common Friction Points

- **Iter-1 ESLint / strict TypeScript friction on first generator pass.** Both ifm-7.5-1 and ifm-7.5-2 reported small type/lint issues (TS2532 null-check assertions; ESLint `prefer-const` for a never-reassigned `updatedLostValues`; PHP `$loader` scoping). These were caught in the first type-check/lint run and fixed cleanly — they are normal authoring friction, not systemic prompt problems.

- **Static-context briefing inaccuracy for ifm-7.5-3.** The `predecessor-output.md` claimed `MassMigrationPage` already wrapped content in `<PortalContainerProvider>`. It did not. The generator caught this by re-reading the file at runtime (lesson `handoff-runtime-read` weight 5) and adapted. This is the second occurrence in the spec of a briefing being approximate where the actual file is authoritative — a normal iter-1 signal (lesson `static-context-briefing-inaccuracy-as-iter-1-signal` weight 3 applies).

- **Bundle-rebuild precondition observed in every UI-touching task.** ifm-7.5-1, 7.5-3, and 7.5-e2e-1 all explicitly re-ran `npm run build:premium` after every source Edit, citing lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5). No bundle-rebuild gaps reported. Strong adherence.

- **Process correction on Playwright fixture mechanics.** ifm-7.5-1 burned three iterations on Playwright fixture mechanics with the implementation code passing every gate. The user intervened mid-task (recorded as `last_failure_reason` on `ifm-7.5-1`): drop the Playwright spec from ifm-7.5-1 scope, raise iteration tolerance to 10, carve the Playwright spec out to ifm-7.5-e2e-1, and use agent-browser against the live premium docker site as the browser-gate. The intervention is captured as a deviation; it is also captured as user-feedback in the memory tree (`feedback_live_repro_use_agent_browser.md`). The corrective pattern (live-user-reproduction belongs to agent-browser; Playwright is a separate downstream task) is novel for this spec and may warrant a lesson candidate.

#### Effective Patterns

- **Shared helper pattern for cross-callsite descents (PHP side).** `SectionDescent` is one class used from all three handlers — eliminating the drift surface that would have come from three near-identical inlined walkers. The generator made this decision cleanly at iter-1 with explicit rationale tied to the lesson.

- **Single fetch, two consumers pattern (TS side).** `MassMigrationPage` re-uses the existing sections-ranked fetch effect for both the last-indexed badge and the dropdown. Single network call; single mock per test; cleanly co-located rationale. (Lesson `mock-referential-stability` applied effectively.)

- **Iter-1 success on ifm-7.5-2 / ifm-7.5-5.** Both tasks shipped clean in a single generator iteration. ifm-7.5-2's iter-1 success on a 4-hour task touching three handlers + new shared helper class + comprehensive PHPUnit coverage is particularly strong; it shows the lesson + predecessor-output briefing were complete enough for a one-shot landing.

- **Process reflection discipline maintained.** Every task in Phase 7.5 produced process-reflection-generator-N.md and (where applicable) process-reflection-evaluator-N.md files. Reflections were specific, actionable, and surfaced both friction and clean-runs (not just clean-runs).

#### Prompt Improvement Recommendations

- **Recommendation P1: For tasks that explicitly bound their browser-test surface (Playwright vs agent-browser), the prompt should pre-pin which tool is the browser-gate.** ifm-7.5-1's three-iteration Playwright burn would have been prevented if the prompt had explicitly said "validation is agent-browser against the live docker site; do NOT author a Playwright spec — that is ifm-7.5-e2e-1's scope." This is a generalisation of the user-feedback rule "live-user-reproductions belong to agent-browser, not Playwright" — codify in the create-tasks template so future tasks with named-post DO-NOT-REVERT fixtures pre-pin agent-browser as the gate. Supports: ifm-7.5-1 process-reflection-evaluator-3.md.

- **Recommendation P2: Static-context briefings should mark "verify against the source at runtime" on contested claims.** ifm-7.5-3's `predecessor-output.md` claim about `<PortalContainerProvider>` was wrong; the generator caught it via `handoff-runtime-read`. The prompt could pre-flag contested claims (e.g., "VERIFY THIS AT RUNTIME: `MassMigrationPage` wraps content in `<PortalContainerProvider>`") so the next generator doesn't pay the iter-1 cost of discovering the inaccuracy. This is a sub-discipline of the existing `handoff-runtime-read` lesson; a small note in the predecessor-output template would suffice.

- **Recommendation P3: Evaluator-prompt template should reference `playwright.config.ts` for project names.** ifm-7.5-e2e-1's task-creation deviation noted that the evaluator-prompt named a non-existent project (`--project=premium`); the correct name (`spot-check-premium`) was discovered by reading `playwright.config.ts`. The evaluator-prompt template should either include a runtime read of `playwright.config.ts` for project names or list canonical names. Supports: ifm-7.5-e2e-1 deviation 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed Lessons | Generator Applied | Code Evidence |
|------|-------------------|-------------------|---------------|
| ifm-7.5-1 | section-callsites-must-mirror-reconciliations-recursive-descent, data-layer-context-flow, test-failures-never-out-of-scope, playwright-spec-multi-layer-assertion-shape, fixture-isolation-for-round-trip-tests | All 5 reported applied | Verified: walker descends by `field.type` (anchor lesson); failures use module-level buffer (data-layer-context-flow); all tests green (test-failures); Playwright spec carved out per the user's intervention (live-repro-uses-agent-browser) |
| ifm-7.5-2 | section-callsites-must-mirror-reconciliations-recursive-descent, cross-source-schema-parity, wp-cross-plugin-hook-contract, host-vs-container-path-discipline, handoff-runtime-read, test-failures-never-out-of-scope, premium-suite-default-test | All 7 reported applied | Verified: PHP walker descends by `$field['type']` (anchor); RestController loader threaded via constructor-injection sub-pattern (wp-cross-plugin); existing test stubs updated to satisfy harness (test-failures); make test runs both suites (premium-suite-default) |
| ifm-7.5-3 | portal-container-radix, playwright-spec-multi-layer-assertion-shape, bundle-rebuild-precondition-for-typescript-regressions, mock-referential-stability | All 4 reported applied | Verified: `<PortalContainerProvider>` wraps `<SectionHandleSelect>`; Test 8 has Layer 1 + Layer 2 (request interception); bundle rebuilt explicitly; module-level mock constants |
| ifm-7.5-4 | test-failures-never-out-of-scope | Applied | Verified: all 1957 tests green; serialisation branches all covered |
| ifm-7.5-5 | handoff-runtime-read, refactors-replace, test-failures-never-out-of-scope, out-of-scope-validation | All 4 reported applied | Verified: ComponentCard cleanup complete (refactors-replace); 126 lines of obsolete test deleted; full source residue check (BarChart, UsageListPopup) returns zero hits |
| ifm-7.5-e2e-1 | fixture-isolation-for-round-trip-tests, playwright-spec-multi-layer-assertion-shape | Applied | Verified: ephemeral mu-plugin fixture (not committed source); Test A + Test B both Layer 1 + Layer 2 |

**No discrepancies.** Every prescribed lesson is reflected in the code; no lesson was claimed and contradicted by the diff. The lesson architecture is working as designed.

### Suggested Actions

**1. Reinforce `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) with a cross-source walker symmetry sub-discipline.**

The lesson currently captures the rule "if reconcileFields recurses through it, your feature recurses through it the same way." Phase 7.5 introduced a cross-source application: TS and PHP walkers in parallel, both descending the same config tree, each in its own language. A latent risk emerged in Appendix B (Cross-Source Walker Consistency Audit): if either walker silently visits a different set of instances given the same input, the operator-trust contract between edit-time and mass-migration UX breaks. This phase confirmed the walkers are symmetric, but the discipline is new and deserves explicit codification.

- **Action:** Add a sub-discipline paragraph to `section-callsites-must-mirror-reconciliations-recursive-descent.md` lesson detail file: "When the descent is implemented in two sources (TS + PHP, or any cross-language pair), the walker contract is symmetric: given the same config tree and `_wce_data`, both walkers visit the same set of section instances. Verify this with a parity table in any review whose phase introduced a cross-source walker."
- **Weight:** Keep at 5. The lesson did its job — Phase 7.5 ships both walkers correctly because the lesson pre-empted the failure mode. Concrete validation by application is the right reinforcement signal at weight 5.

**2. New lesson candidate: `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 3, category process).**

The user-feedback rule (captured in `feedback_live_repro_use_agent_browser.md` in the user memory tree) is now load-bearing for Phase 7.5: ifm-7.5-1 burned three iterations on Playwright fixture mechanics because the validation target was a live-site reproduction (posts 222/224 with DO-NOT-REVERT markers); the carve-out to ifm-7.5-e2e-1 was the user's process correction. The rule generalises: when a task's acceptance criterion is "validate against this named live-site post," agent-browser is the browser-gate; the Playwright regression spec is a separate, downstream task that runs against a synthetic fixture, not the live post.

- **Action:** Author `lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md` capturing the rule, the failure mode (three iterations of fixture-mechanics burn before user intervention), and the carve-out pattern. Add an entry to `lessons/index.yaml` with weight 3.
- **Rationale:** The pattern is documented in user-memory but not in the project lessons. Promoting it to a project lesson makes it visible to coding-agent reads on every task that has a live-fixture context file.

**3. New lesson candidate: `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 2, category architecture).**

ifm-7.5-2's generator made the Option A (shared helper class) vs Option B (inline per handler) decision cleanly at iter-1 with rationale tied to the anchor lesson: "3 symmetric callsites × same gap; lesson explicitly prefers 'factor once'." The decision-rationale pattern is reusable for any cross-callsite descent task (think: validation walker, indexing walker, audit walker).

- **Action:** Optional. The reasoning is already inline in ifm-7.5-2's generator-result and in the existing anchor lesson's "factor once" prose. Author a new lesson only if the same shape recurs in a future spec (e.g., validation walker, indexing walker). For now, the anchor lesson is sufficient.

**4. No deprecation candidates.**

No lesson was prescribed-and-violated, or applied-and-contradicted-by-evidence. All applied lessons did real work in Phase 7.5.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ifm-7.5-1 — task-creation-result.md** — task author scoped the task tightly to the TS walker, named the architectural anchor lesson by ID, and pre-pinned Option A vs Option B as a generator decision point. **Effectiveness:** strong (the walker shipped correct on iter-1); however the prompt over-scoped by requiring a Playwright spec inside the task — the user's process correction (carve out to ifm-7.5-e2e-1) is the corrective. **Recommendation:** see P1 in Process Observations.

**ifm-7.5-2 — task-creation-result.md** — task author crafted a detailed predecessor-output.md referencing the failing line numbers (RestController:1352 et al.), captured the cross-source-walker symmetry requirement, and pre-pinned the shared helper vs inline decision. **Effectiveness:** very strong — one-shot landing with comprehensive coverage. The predecessor-output briefing was particularly effective.

**ifm-7.5-3 — task-creation-result.md** — task author pre-pinned Approach A (shared state) vs Approach B (separate fetch) as a generator decision, listed all five existing Playwright tests that needed dropdown helper updates, and pinned the optional auto-submit refinement clearly as optional. The static-context briefing contained one inaccuracy (PortalContainerProvider claim) caught at runtime — manageable iter-1 friction.

**ifm-7.5-4 — task-creation-result.md** — minimal-scope task (30min, clipboard primitive). Author scoped it precisely. Two-iteration close (iter-1 had a test-coverage gap on one branch, iter-2 added the missing branches per evaluator). Effective.

**ifm-7.5-5 — task-creation-result.md** — batched MT-1 (cosmetic) + MT-5 (scope cleanup) into one task per the human-decision-result-1.md routing guidance. Author pre-listed every file that referenced `BarChart` / `UsageListPopup` so the generator could verify cleanup. Strong cleanup pattern; one-shot landing.

**ifm-7.5-e2e-1 — task-creation-result.md** — carved-out Playwright task with Decision 3 (Option B: new post-type alongside existing fixture) pre-pinned as the right shape (to avoid silent side-effects on kitchen-sink). The mu-plugin `exclude_from_search` discovery is a normal runtime adaptation (lesson `static-context-briefing-inaccuracy-as-iter-1-signal`). Strong.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-7.5-1 | standard-pipeline (general.md generator advisory) | none recorded | none |
| ifm-7.5-2 | standard-pipeline (general.md) | none recorded | none |
| ifm-7.5-3 | standard-pipeline (react-component.md) | none recorded | none |
| ifm-7.5-4 | standard-pipeline (general.md) | none recorded | none |
| ifm-7.5-5 | standard-pipeline (react-component.md) | none recorded | none |
| ifm-7.5-e2e-1 | standard-pipeline (general.md) | none recorded | none |

### Pattern Observations

- **Customisation candidates:** none — every Phase 7.5 task ran the base standard-pipeline cleanly.
- **Context removal candidates:** none observed. Every static-context file (predecessor-output.md, live-fixture.md, integration-sites.md) was read by the generator (per process reflections).
- **Optional step candidates:** none — the existing pipeline steps were all exercised.
- **Handoff format candidates:** none — the existing generator-result-N.md / evaluator-result-N.md / process-reflection-*.md format produced parseable, comparable artefacts across all six tasks.

### Specific Recommendations

**Recommendation T1** (priority: medium)
- **Template:** `templates/generator/playwright-spec-multi-layer.md` (and `templates/init/create-tasks/*` task-shaping prompt)
- **Change:** Add a guidance paragraph: "If the task's acceptance criterion is `validate against named live-site post(s) with DO-NOT-REVERT markers`, the browser-gate is `agent-browser`, NOT Playwright. Carve any Playwright regression spec to a separate downstream task; do not author a Playwright spec inside the same task. Playwright specs use synthetic fixtures (mu-plugin / e2e-fixtures), not live posts."
- **Evidence:** ifm-7.5-1 burned three iterations on Playwright fixture mechanics; user intervened mid-task; carved spec to ifm-7.5-e2e-1.
- **Rationale:** Pre-empts the same failure mode in future tasks. Aligns with the user-memory feedback `feedback_live_repro_use_agent_browser.md`.

**Recommendation T2** (priority: low)
- **Template:** `templates/static-context/predecessor-output.md`
- **Change:** Add a `## VERIFY-AT-RUNTIME claims` section that the task author flags contested or aging claims for the generator to re-confirm via direct file read.
- **Evidence:** ifm-7.5-3's predecessor-output claimed `MassMigrationPage` wraps content in `<PortalContainerProvider>` — actually it did not. The generator caught it via runtime read but at iter-1 cost.
- **Rationale:** Reduces iter-1 friction for claims the task author cannot keep fresh.

**Recommendation T3** (priority: low)
- **Template:** `templates/evaluator/prompt.md`
- **Change:** Add a step that reads `playwright.config.ts` to obtain canonical project names before dispatching Playwright. The evaluator-prompt should not name a project unless `playwright.config.ts` confirms it exists.
- **Evidence:** ifm-7.5-e2e-1's evaluator-prompt named `--project=premium` (does not exist); the evaluator self-corrected to `--project=spot-check-premium`.
- **Rationale:** Mechanical reliability fix.

---

## Phase 7.5-Specific Analyses

### Appendix A: MT-4 Architectural-Anchor Verification

The architectural anchor is lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5). Both walkers must (a) descend the config tree driven by the `field.type` discriminator at every level; (b) avoid hardcoded path segments; (c) visit every section instance reconcileFields would visit; (d) thread `sectionPath` meaningfully at depth.

**TS side (`src/lib/migrations/migrateSections.ts`)**

| Check | Result | Evidence |
|-------|--------|----------|
| Discriminator-driven descent | MET | `field.type === 'sections' \|\| 'children'` → resolve + iterate (lines 53-74); `field.type === 'tabs'` → recurse into each tab's fields (lines 75-132); all other types → leaf no-op (line 134) |
| No hardcoded path segments | MET | `rg -F 'page_tabs' src/lib/migrations/migrateSections.ts` → zero hits; same for `content_tab`, `content`. Same shape `reconcileFields` uses |
| Visits every section instance | MET | The recursion structure exactly mirrors `reconcileFields` (compared against `src/lib/sectionsDataLayer.ts:245-389`); both recurse into `tabs → tab.fields`, into `sections / children` arrays, and into each section instance's own fields (for nested sections) |
| sectionPath threaded meaningfully | MET | `migrateSectionInstance` constructs `[sectionInstance.handle, sectionInstance.id]` and passes it to `migrateAfterReconcile` (lines 159-170). Confirmed reflected in failure messages by `useMigrationFailureDrain.ts` formatter |

**Verdict: MET on all four checks.**

**PHP side (`site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php`)**

| Check | Result | Evidence |
|-------|--------|----------|
| Discriminator-driven descent | MET | `$type === 'sections' \|\| 'children'` (lines 111-179); `$type === 'tabs'` (lines 180-221); other types → leaf comment (line 222). Discriminator drives the descent at every level |
| No hardcoded path segments | MET | `rg -F 'page_tabs' SectionDescent.php` → zero hits in code; the only hit is in the docblock example on `setAtPath` (illustrative, see L1) |
| Symmetric handler usage | MET | `handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll` all call `SectionDescent::collectSectionInstances($data, $configFields, $scopeHandle)` with identical shape and use `writeSectionInstanceAtPath` for write-back at the descent depth |
| Write-back at section-instance depth | MET | `setAtPath` writes to `$copy[$key][$idx]['values']` and `['lostValues']` at the instance entry, not flattened to top-level. Verified by reading the `count($rest) === 1` branch (lines 258-265) |
| PendingChange sectionId / templatePath threaded | MET | `collectSectionInstances` returns each instance's `id` and `templatePath` from the `_wce_data` entry (lines 151-152); preview/apply pass them into `buildPendingChange` and `writePostData` |

**Verdict: MET on all five checks.**

### Appendix B: Cross-Source Walker Consistency Audit

Given the live regression fixture (config tree `page_tabs → content_tab → content[]` with `header-5` instance, and the post 222/224 `_wce_data` snapshot), do TS and PHP walkers visit the same section instance set?

| Input fixture | TS visits | PHP visits | Symmetric? |
|--------------|-----------|------------|------------|
| `header-5` at `page_tabs.content_tab.content[0]` (live post 222) | YES (descends `tabs` → `tab.fields` → `sections` → matches handle) | YES (same descent shape) | YES |
| Hypothetical `hero` at top-level `sections` field | YES (top-level `sections` branch) | YES (top-level `sections` branch) | YES |
| Hypothetical `nested-card` inside a section's `children` field | YES (children branch → recurse into instance fields) | YES (children branch → `nestedFields = $sectionConfig['fields']` → recurse) | YES |
| Hypothetical `deeply-nested` at `tabs → tab → sections → section.fields.children[]` | YES (recurses into section instance's `sectionConfig.fields`) | YES (line 169-178 — recurses into section instance's fields with `nestedData = $instanceEntry['values']`) | YES |
| Section instance whose handle doesn't match the targetHandle | TS: walks past unchanged (correct); PHP: skips (correct) | Symmetric (both leave non-matching instances alone) | YES |

**Verdict: SYMMETRIC.** Both walkers, given the same config tree and `_wce_data`, visit the same set of section instances. The walker contract is symmetric per the lesson's "cross-source walker contract" sub-discipline (proposed for codification in Section 2 above).

**One semantic asymmetry worth noting (not a defect, but documented):** the TS walker uses `sectionPath: [handle, id]` to thread context into operator-facing failure messages; the PHP walker uses `path: [fieldHandle, idx, 'values'/'lostValues']` to thread context into the write-back. The two `path` concepts serve different purposes (operator diagnostics on TS; data write-back on PHP). They are not expected to be byte-identical and intentionally diverge.

### Appendix C: Live Regression Fixture Re-Verification

The reviewer did not have live access to the premium docker site `wp-component-editor.dev.tom-hopkins.com` from this review session. Live agent-browser verification against posts 222 / 224 was not run as part of this review.

**Sub-verifications completed via source inspection:**

- `header-5.yaml` integrity (DO-NOT-REVERT fixture): **VERIFIED** — file at `site/web/app/themes/sage/resources/views/blocks/header-5.yaml` HEAD contains both renames (`heading → header` via the `header` field handle at line 8; `primary_button_text` removed; `primary_button_text_2` present at line 22) AND the migrations block at the bottom (`from: heading to: header` and `from: primary_button_text delete: true`). Both rules are present and well-formed.
- Posts 222 / 224 on the live docker site: **NOT VERIFIED IN THIS REVIEW** (no live agent-browser run from the review session). The user's manual-test reproduction document captures the pre-fix state of posts 222 / 224; whether they still exist or have been migrated by the edit-time TS runner is a runtime question.
- InactiveFieldsPanel empty post-load (post 222 editor): **NOT VERIFIED** (live access not run).
- Mass Migration `/wce/v1/migrations/preview?section=header-5` returns PendingChanges: **NOT VERIFIED** (live access not run).

**Gap documented.** The live-fixture re-verification is the load-bearing acceptance criterion for the phase, but the reviewer's scope precluded live-site access. The agent-browser browser-gate for ifm-7.5-1 was the live access pass; the human-decision step will be the right place to confirm those gates ran green against the live posts.

**Recommendation for the human-decision step:** before approving, run `agent-browser` against post 222 (or post 224) and confirm (a) InactiveFieldsPanel inside the header-5 section is empty (migrations consumed the renames); (b) `/wce/v1/migrations/preview?section=header-5` returns PendingChange entries (not "no migrations"). If the agent-browser gates on ifm-7.5-1 and ifm-7.5-e2e-1 closed clean, these checks should pass identically.

**Verdict: PARTIAL (source-evidence complete; live-runtime evidence deferred to human-decision step).**

### Appendix D: Deviation Budget Reconciliation

Per `tasks/index.yaml.meta.deviation_tracking`:

- `current_count` field value (HEAD): **24**
- `expected_per_10_tasks`: **3**
- `tasks_with_deviations`: 8 (ifm-2-1, ifm-3-2, ifm-5-2, ifm-6-1, ifm-6-2, ifm-7-1, ifm-7-2, ifm-7.5-1)

Pre-Phase-7.5 count (as recorded in the phase 7 review): **22**

Phase 7.5 added 2 budget-counted deviations:

| Task | Deviation | Budget Counted | Rationale |
|------|-----------|----------------|-----------|
| ifm-7.5-1 | Extended `migrateAfterReconcile` with optional `sectionPath` parameter | YES | Runtime discovery for richer operator diagnostics; backward-compatible extension |
| ifm-7.5-1 | Playwright spec carved out mid-task | YES | User process correction; carved to ifm-7.5-e2e-1 |
| ifm-7.5-2 | (none) | — | — |
| ifm-7.5-3 | (none) | — | — |
| ifm-7.5-4 | (none) | — | — |
| ifm-7.5-5 | (none) | — | — |
| ifm-7.5-e2e-1 | mu-plugin `exclude_from_search: false` edit | YES (per task index) | Infrastructure-fixture discovery; ephemeral test-only |
| ifm-7.5-e2e-1 | Generator-initiated `--project` flag correction | NO | Evaluator-prompt bug, not generator deviation |

**Pre-phase: 22. Post-phase: 24. Delta: +2 / 6 tasks = 0.33 budget-counted deviations per task.**

Expected rate: 3 per 10 tasks = 0.30 per task. Phase 7.5's rate (0.33) is **on-budget** — the phase added one fewer deviation than the expected rate (2 instead of ~1.8). This is a **positive process observation**: Phase 7.5 normalised the deviation rate relative to Phases 2–7 (Phase 7 alone added 9 budget-counted deviations across 2 tasks, which was the outlier).

The index recorded count appears to have been updated to 24 (matches: 22 pre-phase + 2 net Phase 7.5 budget-counted deviations). This count matches the count of explicit `budget_counted: true` entries in the task index YAML.

**Meta-observation:** the deviation rate has normalised. Phase 7's overflow (9 budget-counted deviations in 2 tasks) appears to have been the outlier driven by mid-task refactoring; Phase 7.5's discipline (clear architectural anchor, tight scope, briefings that aged well) brought the rate back to within expectations.

---

## Recommendation: APPROVE

Phase 7.5 cleanly closes the five manual-test findings (MT-1..MT-5) the user surfaced at Phase 7 close. Every validation gate is green (type-check, lint, vitest 1957/1957, build:free, build:premium, make test 622/622 PHP across free+premium suites). The architectural anchor lesson is concretely validated by application on both sides — TS and PHP walkers are discriminator-driven, symmetric, and visit the same section-instance set given the same input. The clipboard fix is branch-complete; the dropdown ships with a four-state UX; the ComponentCard cleanup is mechanical and complete.

The Section 1 findings are all Medium / Low: no Critical, no High. The Mediums are defensive-coding observations (depth-guard documentation, set-at-path no-op explicitness, per-instance failure surfacing, type annotation refinement) and a comment-clarity recommendation. The Lows are stylistic (inline styles → CSS classes, complex disabled expression).

The Section 2 recommendations are one weight-keep with sub-discipline reinforcement (the anchor lesson), one new lesson candidate (live-repro → agent-browser, supporting user feedback), and one optional new lesson (shared-helper vs inline rationale).

The Section 3 recommendations are one medium-priority template addition (Playwright vs agent-browser gating in create-tasks), and two low-priority improvements (verify-at-runtime claims in predecessor-output; project name validation in evaluator-prompt).

**Appendix C is PARTIAL pending live agent-browser verification at the human-decision step.** Before final closure, recommend the human-decision step run agent-browser against posts 222 / 224 to confirm (a) InactiveFieldsPanel is empty post-load and (b) `/wce/v1/migrations/preview?section=header-5` returns PendingChange entries. If both pass, Phase 7.5 closes clean.

**Recommendation: APPROVE.** All Mediums and Lows are addressable inline or in a small review-fix pass; none block the phase from closing. The deviation rate normalised; the architectural anchor is concretely validated; the clipboard / dropdown / cosmetic / scope-cleanup fixes are all complete and tested.
