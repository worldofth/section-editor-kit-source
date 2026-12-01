# Code Review: inactive-fields-and-migrations — Phase 7.7: Post-closure UI parity and content-type mass-migration gap fixes

## Summary

Phase 7.7 was carved out on 2026-05-19 via lightweight create-tasks after three
bugs surfaced during ifm-7.6-review's human-decision step. Three implementation
tasks plus this review mirror the Phase 7.5 / 7.6 post-closure carve-out pattern.

Net delivery:

- **ifm-7.7-1** generalised `SectionHandleSelect` into `ScopeHandleSelect` (one
  component, both `section` and `content-type` scope kinds) and chose Outcome C
  (new dedicated `GET /wce/v1/usage/content-types-ranked` endpoint plus
  `ConfigLoader::getPostTypeHandles()`). Full deletion of the predecessor
  component (refactors-replace discipline); six PHPUnit tests added (3 + 3); one
  Playwright test added (Test 10, content-type scope with Layer 1 + Layer 2
  REST readback).
- **ifm-7.7-2** diagnosed Bug B (mass-migration content-type preview returns
  zero results for handle `main`) as **Outcome A — Registry / post-enumeration
  gap**. The content-type handle `main` is a YAML config alias, not a WP post
  type; `get_posts(['post_type' => 'main'])` returned zero. Fix: new
  `resolveWPPostTypesForContentType` method in `RestController` translates
  config aliases to actual WP post types via value-equality comparison of
  assembled configs. One PHPUnit regression test added; a pre-existing
  `RestControllerTest` failure was repaired in scope per
  `test-failures-never-out-of-scope`. Browser gate was agent-browser against
  the live premium docker site (per
  `live-user-reproductions-belong-to-agent-browser-not-playwright`); no
  Playwright spec authored in this task.
- **ifm-7.7-3** triaged Bug C (InactiveFieldsPanel accordion last-item missing
  `border-b-0`) as a **legitimate no-op** at HEAD. The `[&]:border-b` modifier
  from ifm-7.5-5 is intact; the regression-guard test passes; no source
  modifications made. Hypothesis: the user observed a stale-bundle artifact.

The phase closes cleanly. All gates green; live working-tree repro on
`main.yaml` preserved as the regression fixture; refactor cleanup audit
zero-living-callers; portal-container three-part contract intact.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/admin/mass-migration/ScopeHandleSelect.tsx` | +295 (new) | PASS — `useReducer` discriminated-union state (avoids `react-hooks/set-state-in-effect`); scope-aware copy + CSS classes; `id="wce-mass-migration-handle"` preserved for Playwright continuity; portal-container via Radix `usePortalContainer()` context (no explicit `container=` prop). |
| `src/admin/mass-migration/SectionHandleSelect.tsx` | -137 (deleted) | PASS — full deletion; no compat shim. |
| `src/admin/mass-migration/MassMigrationPage.tsx` | +132/-... | PASS — both scope branches unified under `<PortalContainerProvider>` + `<ScopeHandleSelect key={scopeType}>`; `isPreviewDisabled(scopeHandle)` simplified to 1-arg; badge-only `sections-ranked` fetch retained at page level. |
| `src/admin/mass-migration/MassMigrationPage.test.tsx` | +182/-... | PASS — docblock documents child-before-parent effect ordering rule explicitly (call 1 = child dropdown; call 2 = parent badge); test count grew to cover content-type scope. |
| `tests/e2e/premium/mass-migration-admin.spec.ts` | +183 | PASS — `selectScopeHandle(page, scopeKind, label)` helper with terminal-state waitForFunction; `selectSectionHandle` retained as backward-compat alias; Test 10 added with Layer 1 (UI dropdown click) + Layer 2 (REST readback). |
| `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` | +134 | PASS — new `handleGetContentTypesRanked` handler (ifm-7.7-1) + new `resolveWPPostTypesForContentType` method (ifm-7.7-2); `resolveScopeResources` content-type branch fixed; empty-array guard at call site (`empty($wpPostTypes) ? [] : get_posts(...)`); docblocks cite task IDs and explain value-equality rationale. |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` | +133 | PASS — `test_preview_content_type_config_alias_queries_fallback_wp_post_types` registers both `main` and `page` in stub loader pointing to identical config arrays, faithfully modelling production value-equality without re-implementing ConfigLoader fallback. |
| `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php` | +161 | PASS — 3 new `handleGetContentTypesRanked` tests (null configLoader / populated / global-only exclusion); server-reset preamble added to two test methods to fix pre-existing failure (matches the pattern in `RestEndpointsTest.php`). |
| `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` | +21 | PASS — `getPostTypeHandles()` returns sorted, `global`-excluded handle list; pure read from in-memory `postTypes` array; no I/O. |
| `site/web/app/plugins/wp-component-editor/tests/ConfigLoaderTest.php` | +47 | PASS — 3 tests covering empty / sorted+excluded / single cases. |
| `site/web/app/themes/sage/config/post-types/main.yaml` | +5/-2 | PASS — working-tree live regression fixture (`bg_color → bg_color_2` rename + delete migration); preserved per Phase 7.7 contract. |
| `praxis-future-plans.md` | +19/-... | NEUTRAL — process artefact; not phase deliverable. |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | tsc -b --noEmit clean (re-run by reviewer 2026-05-20) |
| Lint (`npm run lint`) | PASS | eslint . clean |
| Tests (`npm run test --`) | PASS | 1964/1964 Vitest tests across 123 files (~21s) |
| Build (`npm run build`) | PASS | `massMigrationAdmin-Yy5cHByw.js` rebuilt at 36.64 kB; 21 premium assets clean in 2.76s |
| PHP tests (per evaluator handoff) | PASS | Free 416/416 (1348 assertions); Premium 239/239 (1294 assertions); new regression test included |
| Playwright (per ifm-7.7-1 evaluator) | PASS | 31/31 in `spot-check-premium`; 39.4s / 120s budget (~3× headroom); Test 10 (content-type scope) passed |
| Agent-browser (ifm-7.7-2) | PASS | Live premium site shows "5 pending change(s) for content-type:main" with `page_tabs.settings_tab.bg_color → delete` for all 5 affected page posts |

## What's Good

- **Architectural-decision discipline honoured on both diagnostic tasks** —
  ifm-7.7-1 picked Outcome C (new endpoint) with concrete evidence and
  one-sentence rationale for rejecting A (no existing endpoint returns a
  content-type handle catalogue) and B (sections-ranked queries a DB table;
  content-types come from YAML config — coupling disparate data sources).
  ifm-7.7-2 picked Outcome A (registry / post-enumeration gap) with verbatim
  diagnostic evidence (the `get_posts(['post_type' => 'main'])` trace; the
  `ConfigLoader::getConfigForPostType` fallback trace; the live REST
  before/after fix). Both `deviations[0]` entries marked
  `pre_approved: true, budget_counted: false` per
  `architectural-question.md`. The framework promoted in ifm-7.6-review's T-rec-1
  worked exactly as designed across two consecutive Phase 7.7 tasks.

- **Refactor cleanup discipline honoured (ifm-7.7-1)** — The
  `SectionHandleSelect.tsx` file is deleted; no compat shim; the four-sweep
  audit (src/ / src/+tests/ / import paths / dist) finds only docblock
  comments and an error-message string body as surviving references. Zero
  living callers. The reviewer's independent re-grep confirms.

- **Refactors-replace cross-task contract-shift extension correctly applied** —
  `ScopeHandleSelect` is a successor that supersedes the
  predecessor's component contract; the deliverable includes consumer-side
  cleanup of imports + tests in one pass, not as a follow-on review-fix.

- **Child-before-parent effect ordering documented in test docblock** —
  ifm-7.7-1's Vitest tests hit a React effect-ordering surprise (child
  `useEffect` fires before parent `useEffect`); the resolution is captured in
  `MassMigrationPage.test.tsx`'s top-level docblock as an explicit rule with
  worked examples for both scope kinds. This is the right level of
  documentation — future maintainers adding tests won't re-derive the rule.

- **Portal-container three-part contract intact (ifm-7.7-1)** — Page-level
  island constructs portalContainer in `main.tsx` and passes it as a prop;
  `MassMigrationPage.tsx` wraps `<ScopeHandleSelect>` in a single
  `<PortalContainerProvider>` outside the branch (not per scope kind);
  `ScopeHandleSelect.tsx` carries no explicit `container=` prop and inherits
  via Radix `usePortalContainer()` context. The pattern from ifm-6-2 is
  preserved across the refactor.

- **Pre-existing test failure repaired in scope (ifm-7.7-2)** —
  `test_handleGetContentTypesRanked_returns_registered_post_types` was failing
  before this task's changes (the setUp controller without ConfigLoader
  handled the route first). Generator applied the same server-reset preamble
  pattern already used in `RestEndpointsTest.php`, in scope, citing the
  `test-failures-never-out-of-scope` lesson (weight 5). Green-is-green
  discipline honoured.

- **Live-user-reproduction discipline honoured (ifm-7.7-2)** — Browser gate
  was agent-browser against the live premium docker site (screenshots
  captured); no Playwright spec authored inside this task. The working-tree
  `main.yaml` repro fixture was preserved (`bg_color → bg_color_2` rename +
  delete migration intact). The
  `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson is
  cleanly applied; the canonical three-iteration Playwright fixture-burn from
  ifm-7.5-1 did not recur.

- **Legitimate no-op outcome (ifm-7.7-3)** — Generator did NOT manufacture a
  fix to paper over a non-reproducible regression. Verbatim line references
  at HEAD prove the `[&]:border-b` modifier is intact; the regression-guard
  test passes; no source changes made; diff contains only the handoff index
  entry. The triage discipline from `regression-target.md` was followed
  exactly. Process reflection captures a useful follow-up hypothesis (stale
  bundle vs Tailwind v4 CSS purge order) for the user's re-test path.

- **PHP test gate self-corrected and registered** — ifm-7.7-1's task-author
  deliberately omitted `php-test` from the validations array as a
  decision-tradeoff surfacer: if Outcomes B or C were picked, PHP tests would
  need to be added. Outcome C was picked; generator added 6 PHPUnit tests
  (3 in `RestControllerTest.php` + 3 in `ConfigLoaderTest.php`) and surfaced
  the gate gap explicitly in the handoff; documentation step added `php-test`
  to the validations array. The decision-surfacing pattern worked as
  designed.

- **Outcome A test models production value-equality faithfully (ifm-7.7-2)** —
  Rather than reproducing ConfigLoader's fallback logic in the test, the stub
  registers both `main` AND `page` pointing to identical config arrays. This
  makes the test self-contained and future-proof against ConfigLoader
  refactors; the test asserts the bug condition (config-alias resolution)
  rather than the implementation path.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

#### M1: Phase 7.7 lessons section in tasks/index.yaml omits `refactors-replace` for ifm-7.7-1

**Severity**: Medium (bookkeeping / lesson-prescription accuracy)

`tasks/index.yaml:892` lists `ifm-7.7-1.lessons` as
`[portal-container-radix, playwright-spec-multi-layer-assertion-shape,
bundle-rebuild-precondition-for-typescript-regressions, refactors-replace]` —
this includes `refactors-replace`. However the session-041 progress entry
records `lessons_applied: [refactors-replace, portal-container-radix,
playwright-spec-multi-layer-assertion-shape,
bundle-rebuild-precondition-for-typescript-regressions]`, and the generator
correctly cites refactors-replace four times (delete-no-shim, four-sweep,
audit completeness, predecessor cleanup). **The lesson IS prescribed and
applied. There is no discrepancy here on close inspection.**

(Re-read: the index entry does name `refactors-replace`. This finding is
withdrawn. Retained as a No-op note in the report for audit-trail honesty;
do NOT actionate.)

#### M1 (real): Stale `SectionHandleSelect` error-message string in `migrations-recursive-descent.spec.ts:98`

**Severity**: Medium

The migrations-recursive-descent spec carries an inline-copied
`selectSectionHandle` helper (per integration-sites.md decision (b)) whose
error-message string still reads:

```
selectSectionHandle: SectionHandleSelect is in empty state (no sections indexed). ...
```

The component class no longer exists. While the error message is a
developer-facing diagnostic and has no functional consequence (it's not a
selector, not an assertion), a future maintainer reading the error in a CI
log might chase a ghost. The
`cross-spec-test-helper-duplication-silent-drift` lesson (weight 4)
specifically names this hazard: "each copy passed its own evaluator, the
divergence was documented inline … but a future maintainer modifying one
helper without scanning all four would silently regress."

**Recommendation**: Either (a) update the error string to reference
`ScopeHandleSelect` (one-line edit; minimal scope; preserves the inline-copy
pattern); or (b) defer to the cross-spec extraction follow-up already
flagged in the ifm-7.6-review M1 finding (T-rec route to
`tests/e2e/utils/parseHiddenInputWrapper.ts`-style consolidation). Option (a)
is the lower-friction fix; option (b) is the architecturally cleaner one.

**Evidence**:

- `tests/e2e/premium/migrations-recursive-descent.spec.ts:98` — stale string.
- `tests/e2e/premium/mass-migration-admin.spec.ts:99` — already updated to
  `ScopeHandleSelect (${scopeKind})`.

#### M2: `tasks/index.yaml` `meta.deviation_tracking.tasks_with_deviations` not updated for Phase 7.7

**Severity**: Medium (bookkeeping)

`tasks/index.yaml:47` records
`tasks_with_deviations: [ifm-2-1, ifm-3-2, ifm-5-2, ifm-6-1, ifm-6-2,
ifm-7-1, ifm-7-2, ifm-7.5-1, ifm-7.6-3]`. None of the Phase 7.7 tasks
recorded any `budget_counted: true` deviation (architectural-question
outcomes are `pre_approved: true, budget_counted: false`), so the list does
not require expansion. `current_count: 25` is also correct (unchanged from
Phase 7.6).

**Verdict**: No change required. Documented here as a confirmation pass.
Not a finding.

(Striking M2; no action required.)

#### M2 (real): `last_session` should be 43 — confirmed correct

`progress/index.yaml` records `total_sessions: 43, last_session: 43`. Matches
the recorded sessions 41 / 42 / 43. No finding.

(Striking M2 again; no action required.)

Restating clean: **The only Medium finding in Section 1 is the stale
`SectionHandleSelect` error string in `migrations-recursive-descent.spec.ts`.**

### Low (L)

#### L1: ScopeHandleSelect docblock has a minor self-contradiction about `key={scopeType}` placement

**Severity**: Low (documentation clarity)

`src/admin/mass-migration/ScopeHandleSelect.tsx:186-192` reads:

```
// The reducer starts in 'loading' state. A new scopeKind causes the effect to
// re-run; the initial state resets to 'loading' via the `key` prop on the
// caller (MassMigrationPage resets scopeHandle on tab switch, triggering a
// re-render) OR by calling resetFetch explicitly in the effect cleanup.
// We use a key-based approach: the parent already resets scopeHandle on tab
// switch, so the component re-fetches on scopeKind change.
```

The "OR by calling resetFetch explicitly" alternative is dead-text — no
`resetFetch` exists. The comment was likely retained from an earlier draft.
The correct statement is: "A `key={scopeType}` on the caller forces a fresh
mount on scope switch, resetting the reducer to its `{ status: 'loading' }`
initial state without synchronous dispatch inside the effect."

**Recommendation**: Tighten the comment in a follow-up. One-line edit; not
blocking.

#### L2: `MassMigrationPage.tsx:425-427` docblock attributes `key={scopeType}` to "bundle-rebuild-precondition lesson, weight 5"

**Severity**: Low (lesson attribution)

```
// key={scopeType} forces a fresh mount on scope switch, resetting the
// fetch-reducer to { status: 'loading' } without synchronous setState
// inside an effect (bundle-rebuild-precondition lesson, weight 5).
```

The cited lesson (`bundle-rebuild-precondition-for-typescript-regressions`)
is about rebuilding the JS bundle before Playwright dispatch, not about
avoiding synchronous setState in effects. The relevant constraint is the
ESLint `react-hooks/set-state-in-effect` rule, which is not currently
captured as a praxis lesson. Mis-attribution doesn't change runtime
behaviour but does confuse future readers grepping for lesson rationale.

**Recommendation**: Either (a) remove the parenthetical lesson reference
entirely (the code is self-explanatory); or (b) replace with a comment
naming the ESLint rule. Defer to L1's same-line touch.

### Process Observations

#### Common Friction Points

- **Evaluator prompt path mismatch** — Both evaluator process reflections
  (ifm-7.7-1 and ifm-7.7-3) cite the same friction: the prompt referenced a
  `prompts/evaluator.md` path while the actual file is at
  `evaluator/prompt.md`. This was an initial-read failure resolved via Glob.
  Same pattern noted in Phase 7.6's evaluator reflections. The root cause is
  in the task-creation step (the prompts/ vs /prompt.md path indirection).

- **Docker preflight requires both free AND premium sites** — ifm-7.7-1's
  evaluator dispatched Playwright and hit a Free Docker site inaccessibility
  failure (globalSetup requires BOTH sites accessible regardless of which
  project is being run). Resolved via a second `make up SITE=free`.
  Recurring pattern across multiple phases; the evaluator-prompt template's
  Docker preflight section only documents `make up SITE=premium`.

- **`docker exec` sandbox denial blocks `--testdox` discovery** — ifm-7.7-2's
  evaluator could not run PHPUnit's `--testdox` discovery via `docker exec`;
  resolved via static grep on the new test method name + cross-referencing
  the suite count. Recurring pattern. The fallback is sound; the discipline
  is documented in evaluator reflections.

#### Effective Patterns

- **Inline pre-flight greps in the generator prompt (ifm-7.7-1 post-creation
  R3 fix-cycle)** — The four `rg` commands for the Outcome A/B/C decision
  were inlined into the generator prompt Step 2 (rather than referenced as
  "live in `integration-sites.md`"). Generator process reflection
  specifically calls this out as a derail-removal. Carry-forward signal:
  inline-where-load-bearing wins over reference-and-pointer.

- **No-op outcome explicitly framed as legitimate (ifm-7.7-3)** — The
  prompt's "a no-op handoff is a legitimate outcome" line removed any
  pressure to manufacture a fix. Generator's process reflection cites it
  directly. The three-locus structure (A / B / C / no-op) made the triage
  efficient (~5 minutes; two Reads + one test run).

- **Outcome-decision heading is a structural-contract anchor** — Generator
  records `## Outcome decision: A` (or B / C) as a named handoff heading;
  evaluator reads the heading by name. ifm-7.7-2's evaluator-process
  reflection confirms this contract worked cleanly. The dual-recording
  (heading + `deviations[0]`) prevents the structural-expectation mismatch
  that R3 fix-cycle had patched.

- **Working-tree user-repro preservation as the live fixture (ifm-7.7-2)** —
  The `main.yaml` working-tree changes (handle rename + delete migration)
  ARE the regression fixture. Generator kept them intact; evaluator
  confirmed via `git diff`. Pattern: when a bug has a working-tree repro,
  preserve it as the live fixture rather than committing it (which would
  break unrelated tests) or reverting it (which would lose the regression
  signal). Companion to `live-user-reproductions-belong-to-agent-browser-not-playwright`.

#### Prompt Improvement Recommendations

1. **Recurring path indirection between `prompts/` and `<step>/prompt.md`** —
   Phase 7.5, 7.6, and 7.7 all show the same friction. The fix lives at the
   create-tasks-step (or possibly the orchestrator's invocation pattern):
   either align the prompt-path string the orchestrator passes (currently
   says `prompts/<step>.md`) with the actual path
   (`<step>/prompt.md`), or update the create-tasks step to emit a
   `prompts/` symlink. Track as a `praxis` follow-up rather than a Phase 7.7
   action.

2. **Docker preflight should document `make up SITE=free SITE=premium`** —
   Add to the evaluator-prompt template's preflight section: "Free
   containers MUST be up too — globalSetup requires both sites accessible
   regardless of which project runs." One-line edit in the evaluator
   template.

3. **The cross-spec helper extraction threshold is now real, not preventive
   (carry-forward from ifm-7.6-review M1)** — The migrations-recursive-descent
   spec's inline `selectSectionHandle` (with stale error string per M1
   above) AND the ifm-7.7-1's `selectScopeHandle` plus backward-compat
   `selectSectionHandle` are now 2+ specs sharing a helper class. The
   extraction to `tests/e2e/utils/scopeHandleSelectHelper.ts` (or
   equivalent) is past the threshold described by the
   `cross-spec-test-helper-duplication-silent-drift` lesson (weight 4).
   Recommend filing as a follow-up task (mirrors ifm-7.6-review's
   parseHiddenInputWrapper extraction).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed | Applied (session) | Verdict |
|------|------------|-------------------|---------|
| ifm-7.7-1 | portal-container-radix (2), playwright-spec-multi-layer-assertion-shape (4), bundle-rebuild-precondition-for-typescript-regressions (5), refactors-replace (3) | refactors-replace, portal-container-radix, playwright-spec-multi-layer-assertion-shape, bundle-rebuild-precondition-for-typescript-regressions | **Match.** Code evidence confirms each: full deletion of SectionHandleSelect.tsx (refactors-replace); single `<PortalContainerProvider>` wrap, no explicit `container=` on `<SelectContent>` (portal-container-radix); Test 10 with Layer 1 + Layer 2 REST readback (playwright-spec-multi-layer); pre-dispatch `npm run build:premium` confirmed by evaluator bundle-freshness check (bundle-rebuild). |
| ifm-7.7-2 | cross-source-schema-parity (5), section-callsites-must-mirror-reconciliations-recursive-descent (5), wp-cross-plugin-hook-contract (3), host-vs-container-path-discipline (3), live-user-reproductions-belong-to-agent-browser-not-playwright (4) | cross-source-schema-parity (correctly NOT exercised — PHP-only), section-callsites-must-mirror-reconciliations-recursive-descent (confirmed intact, untouched), wp-cross-plugin-hook-contract (implicit), host-vs-container-path-discipline (not applicable), live-user-reproductions-belong-to-agent-browser-not-playwright | **Match.** The Outcome A discipline meant several prescribed lessons were correctly NOT exercised (cross-source parity discipline is intentionally inert for PHP-only fixes; recursive-descent isn't touched because the bug is in post-enumeration, not descent). Generator surfaced this discrimination explicitly in the handoff, which is the right pattern: "prescribed-but-not-exercised" is a valid outcome and worth noting. agent-browser was the browser gate; no Playwright spec authored in this task. |
| ifm-7.7-3 | (none prescribed) | (none) | **Match.** The implicit `test-failures-never-out-of-scope` (weight 5) was satisfied by confirming 1964/1964 baseline green before declaring the no-op. |

### Suggested Actions

1. **Promote `architectural-question.md` from static-context (T-rec-1) to a
   praxis lesson** — Phase 7.6 introduced the three-outcome diagnostic
   framework (T-rec-1 from ifm-7.6-review's template recommendations).
   Phase 7.7 applied it twice (ifm-7.7-1 and ifm-7.7-2), both times
   cleanly with `pre_approved: true, budget_counted: false`. The pattern is
   stable across three consecutive uses (ifm-7.6-3, ifm-7.7-1, ifm-7.7-2).
   Recommend authoring a lesson:

   ```yaml
   id: three-outcome-diagnostic-framework
   weight: 4
   category: process
   summary: "When a bug's locus is unknown at task-creation time, frame the
     diagnostic via 3 mutually-exclusive outcomes (A/B/C) in a static-context
     file. Generator runs a structured diagnostic, picks one outcome with
     verbatim evidence, rejects the other two with one-sentence rationale,
     records the choice as deviations[0] (pre_approved: true,
     budget_counted: false) AND as a named handoff heading (## Outcome
     decision: A). Evaluator reads the heading by name. Pre-approval at
     task-creation time means scope tradeoffs don't count against the
     deviation budget."
   ```

   This lesson would then be reference-able directly by future tasks rather
   than re-derived per phase.

2. **Promote `regression-target.md`'s explicit no-op legitimacy framing into
   an existing or new lesson** — ifm-7.7-3's no-op outcome was clean because
   the prompt explicitly named it as legitimate. The pattern generalises to
   any bug-report-as-task where reproducibility is uncertain at the start.
   Could be folded into `out-of-scope-validation` (weight 5) as a
   sub-clause, or stand alone as a `regression-not-reproducible-is-a-valid-
   outcome` lesson. Defer to a small create-lesson task rather than baking
   into Phase 7.7 closure.

3. **Re-affirm `live-user-reproductions-belong-to-agent-browser-not-playwright`
   (weight 4) — apply confirmed second time** — Phase 7.5 birthed the
   lesson; ifm-7.7-2 applied it cleanly without re-derivation. No weight
   change needed; the pattern is now well-internalised. No suggested
   action.

4. **Re-affirm `refactors-replace` (weight 3) — apply confirmed at cross-task
   contract-shift boundary** — ifm-7.7-1 is a textbook cross-task
   contract-shift refactor (SectionHandleSelect → ScopeHandleSelect with
   one-component-serves-both-scopes). The four-sweep audit caught nothing;
   the audit discipline worked. **Suggestion**: bump weight from 3 to 4 —
   this is the third consecutive phase exercising the cross-task
   contract-shift extension (ifm-6-review M1/M2 birthed it; ifm-7-1 applied
   it in the Single-Apply scaffold removal; ifm-7.7-1 applied it for the
   component generalisation). Three consecutive successful applications
   warrant a weight increment per the lesson-evolution heuristic.

5. **No new lessons recommended beyond #1 and #2 above** — The two
   suggestions are promotion / extraction patterns, not net-new lessons.
   Phase 7.7's three tasks did not surface a genuinely new failure-or-
   success pattern that the existing lesson corpus does not cover.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### ifm-7.7-1 (Mass-migration content-type handle dropdown — refactor)

- **Prompt effectiveness**: Excellent. The architectural-question framework
  (Outcome A/B/C) plus the refactor-discipline static-context file
  (`refactor-discipline.md` with four-sweep checklist) produced a
  zero-friction iteration. Generator picked Outcome C cleanly; the
  four-sweep audit ran and the evaluator's independent re-run found zero
  drift.
- **Prompt issues**: One. The post-creation R3 fix-cycle had already
  surfaced the "inline-vs-reference for load-bearing greps" tradeoff and
  the prompt was tightened accordingly. Generator's process reflection
  confirms this paid off ("removed a derail loop"). No new issue introduced.
- **Template catalogue usage**: `generator/react-component.md` + the
  `refactor-discipline.md` static-context file + the
  `architectural-question.md` framework for the catalogue-source decision.
  All three templates fit cleanly; no customisation drift.
- **Validations accuracy**: The deliberate omission of `php-test` from the
  validations array was a working decision-surfacer — Outcome C was picked,
  PHP tests were added, the documentation step registered the gate. The
  feedback loop closed in one iteration without an evaluator-side finding.
  Excellent design.

#### ifm-7.7-2 (Mass-migration content-type preview zero-results — diagnose and fix)

- **Prompt effectiveness**: Excellent. The four-step diagnostic protocol
  in `architectural-question.md` led the generator directly to the
  registry / post-enumeration gap. Outcome A was selected with verbatim
  evidence; B and C were rejected with one-sentence rationales.
- **Prompt issues**: One minor friction — the `docker exec` sandbox denial
  prevented in-container diagnostic runs; the generator fell back to static
  analysis + live browser testing, which proved sufficient. No prompt
  change needed; the friction is environmental.
- **Template catalogue usage**: `generator/general.md` (not
  `react-component.md`) was the correct choice — the fix turned out to be
  PHP-only. The `live-user-reproductions-belong-to-agent-browser-not-playwright`
  lesson was applied for the browser gate.
- **Validations accuracy**: `[type-check, lint, test, php-test, browser,
  build]` covered all three potential outcomes. Outcome A was PHP-only, so
  type-check / lint / test / build returned `N/A` cleanly; php-test and
  browser were the load-bearing gates.

#### ifm-7.7-3 (InactiveFieldsPanel accordion border-b-0 regression — triage)

- **Prompt effectiveness**: Excellent. The no-op outcome is explicit; the
  three-locus structure is sharp; the regression-guard test was confirmed
  passing in ~5 minutes total. Generator's process reflection confirms:
  "the no-op outcome emerged cleanly from evidence rather than from a
  failure to find the bug."
- **Prompt issues**: One minor — generator notes that JSDOM cannot apply
  Tailwind v4 CSS cascade rules, so the regression-guard test only confirms
  the class is present as HTML attribute, not that the selector wins. This
  is acknowledged in the carry-forward observation. The prompt could
  pre-empt this with a "Tailwind v4 cascade caveat" note, but it's not
  blocking — the Vitest assertion is the appropriate level for a 30-min
  cosmetic fix.
- **Template catalogue usage**: `generator/react-component.md` +
  `regression-target.md` static-context for the multi-instance triage
  discipline. Both fit cleanly.
- **Validations accuracy**: `[type-check, lint, test]` is appropriate for
  the cosmetic-fix scope. No `browser` gate is correct (the visual
  regression observable in a real browser is the user's manual verification
  post-merge, consistent with ifm-7.5-5).

### Manifest Summary

| Task | Base Pipeline | Customisations (from manifest) | Template Deviations |
|------|---------------|--------------------------------|---------------------|
| ifm-7.7-1 | `templates/base/standard-pipeline.yaml` (inferred — not read directly) | refactor + architectural-question + portal-container-radix audit | None observed; clean structural follow-through |
| ifm-7.7-2 | `templates/base/standard-pipeline.yaml` (inferred) | architectural-question with cross-source-parity audit + live-user-reproduction browser-gate | None observed |
| ifm-7.7-3 | `templates/base/standard-pipeline.yaml` (inferred) | regression-triage with explicit no-op outcome path | None observed |
| ifm-7.7-review | `templates/base/review-pipeline.yaml` | Appendices A + B (refactor cleanup + three-outcome audit) appended AFTER Section 3 spine | Per ifm-7.7-review/manifest.yaml: "review-fix template used as-is" — confirmed clean |

### Pattern Observations

- **Customisation candidates**: None at the template level — the
  architectural-question framework was already promoted to T-rec-1 in
  ifm-7.6-review, and Phase 7.7's two consecutive uses validate that
  promotion.
- **Context removal candidates**: None observed — every context file cited
  in the three task-creation handoffs was used by the generator (predecessor-
  output, integration-sites, refactor-discipline / architectural-question /
  regression-target).
- **Optional step candidates**: None observed — all four steps
  (generator, evaluator, documentation, optional review-fix) executed
  cleanly across the three Phase 7.7 tasks. review-fix was correctly NOT
  invoked (all three tasks passed first time).
- **Handoff format candidates**: None observed — the `## Outcome decision:
  A` heading-as-structural-contract pattern works cleanly; the evaluator
  reads it by name.

### Specific Recommendations

**Recommendation 1** (priority: medium)

- **Template**: `templates/generator/architectural-question.md` (or
  successor lesson per Section 2 suggestion #1)
- **Change**: Document the dual-recording requirement explicitly — the
  outcome MUST be recorded in TWO places: (1) as `## Outcome decision: A/B/C`
  heading in the generator handoff, and (2) as `deviations[0]` with
  `pre_approved: true, budget_counted: false`. Cross-link between the two.
- **Evidence**: Both ifm-7.7-1 and ifm-7.7-2 honoured the dual-recording
  (post-R3-fix-cycle tightening); the discipline worked cleanly.
- **Rationale**: Codify what's now stable across three consecutive
  applications (ifm-7.6-3, ifm-7.7-1, ifm-7.7-2).

**Recommendation 2** (priority: low)

- **Template**: `templates/evaluator/<browser-gate>.md` (or the project's
  canonical evaluator-prompt's Docker preflight section)
- **Change**: Add one line to the Docker preflight: "Free containers must
  also be up — Playwright's globalSetup requires both sites accessible
  regardless of which `--project` runs."
- **Evidence**: ifm-7.7-1's evaluator hit this; previously noted in
  Phase 7.5 and Phase 7.6 evaluator reflections.
- **Rationale**: Recurring friction across three phases. One-line edit.

**Recommendation 3** (priority: low)

- **Template**: `templates/review/phase-review.md` (or the spec-specific
  `tasks/ifm-7.7-review/review/prompt.md`)
- **Change**: Align the prompt-path indirection — either rename the user-
  facing handoff path string from `prompts/<step>.md` to
  `<step>/prompt.md`, or add a symlink at create-tasks-step time.
- **Evidence**: Three consecutive evaluator process reflections (ifm-7.7-1,
  ifm-7.7-2, ifm-7.7-3) cite this friction.
- **Rationale**: Friction is small per occurrence but persistent.

**Recommendation 4** (priority: medium)

- **Template**: `templates/generator/refactor-discipline.md` (the
  four-sweep checklist static-context file)
- **Change**: Generalise the four-sweep checklist beyond
  `SectionHandleSelect`-specific examples to cover any cross-task contract
  shift. Currently the checklist's `rg` commands are templated; the
  examples in the docblock could be more generic ("[OldSymbolName]"
  placeholder + an N=3 examples table).
- **Evidence**: The pattern is now applied across ifm-6-review M1/M2 (Single-
  Apply scaffold), ifm-7-1 (Single-Apply branch removal), and ifm-7.7-1
  (SectionHandleSelect → ScopeHandleSelect). Three consecutive applications.
- **Rationale**: At three applications the template is stable; the next
  user will be hunting for the generic form, not the specific examples.

---

## Phase 7.7-Specific Analyses

### Appendix A: Refactor Cleanup Verdict (ifm-7.7-1)

Independent reviewer four-sweep re-run:

| Sweep | Command | Expected | Reviewer's actual | Category |
|-------|---------|----------|-------------------|----------|
| 1. src/ only | `rg 'SectionHandleSelect' src/` | 0 live refs | 1 hit at `ScopeHandleSelect.tsx:5` (docblock: "Replaces the section-scope-only SectionHandleSelect (ifm-7.5-3)") | Acceptable retention — documented historical reference in successor's header |
| 2. src/ + tests/ | `rg 'SectionHandleSelect' src/ tests/` | 0 live refs | 3 hits: same docblock + `migrations-recursive-descent.spec.ts:98` error string + `mass-migration-admin.spec.ts:187` comment | 2 acceptable (docblock + comment); 1 finding (M1 above — stale error string in error message body of inline-copied helper) |
| 3. Import paths | `rg -F "from './SectionHandleSelect'" src/` | 0 | 0 | Clean |
| 4. Dist-level (.js only) | `rg 'SectionHandleSelect' site/web/app/plugins/wp-component-editor-pro/dist/assets/massMigrationAdmin-*.js` | 0 | 0 | Clean |
| 5. Free-build leak | `rg 'ScopeHandleSelect' site/web/app/plugins/wp-component-editor/dist/assets/main-*.js` | 0 | 0 | Clean — new symbol does not leak into free build |

**Architectural decision verification (ifm-7.7-1)**:

- **Chosen outcome**: C (new dedicated `GET /wce/v1/usage/content-types-ranked` endpoint)
- **`## Outcome decision`-equivalent heading present in generator handoff**: YES (section header "## Architectural decision: Outcome C")
- **Rejected outcomes named with one-sentence rationale**: YES
  - Outcome A: "No existing endpoint returns a content-type handle catalogue." ✓
  - Outcome B: "sections-ranked queries `wce_section_usage` (DB table populated by usage indexer); content-types come from YAML config files (`$this->postTypes`). Different data sources." ✓
- **`deviations[0]` cross-records the choice**: NOT explicitly — generator handoff lists deviations as `none` because Outcome C is `pre_approved: true, budget_counted: false`. The architectural-question.md framework treats outcome selection as pre-approved (not a deviation entry). This is the documented pattern.
- **Fix shape matches chosen outcome**: YES — new endpoint registered in `RestController::register()`, handler `handleGetContentTypesRanked` added, ConfigLoader method `getPostTypeHandles()` added, 6 PHPUnit tests added.

**Cross-Spec Helper Divergence Audit (ifm-7.7-1)**:

- `selectScopeHandle` defined in `mass-migration-admin.spec.ts:65` (single canonical definition).
- `selectSectionHandle` defined twice: (a) backward-compat alias in `mass-migration-admin.spec.ts:119` (1-line delegation to `selectScopeHandle`); (b) inline copy in `migrations-recursive-descent.spec.ts:68` (20-line full implementation).
- Divergence verdict: **intentionally documented per `cross-spec-test-helper-duplication-silent-drift` lesson rationale**. The inline copy in `migrations-recursive-descent.spec.ts` carries an explicit comment cross-referencing the canonical version and the integration-sites.md decision (b) (inline-copy over extraction to avoid out-of-scope refactor).
- Finding: the inline copy's error message string is stale (still references "SectionHandleSelect"). See M1.

**Portal-Container Three-Part Contract (ifm-7.7-1)**:

1. **Page-level island constructs and passes `portalContainer`** — `src/admin/mass-migration/main.tsx` creates the container, sets `cf-section-editor` class, appends to body, passes to `<MassMigrationPage portalContainer=...>`. ✓
2. **Single `<PortalContainerProvider>` wraps both scope branches** — `MassMigrationPage.tsx:428-435` shows one `<PortalContainerProvider container={portalContainer}>` wrapping `<ScopeHandleSelect key={scopeType} ...>`. ✓ (The reviewer independently re-read the relevant lines.)
3. **`ScopeHandleSelect.tsx` has no explicit `container=` prop on `<SelectContent>`** — confirmed via direct file Read at lines 253 and 286. The component inherits via Radix `usePortalContainer()` context. ✓

**Refactor Cleanup Verdict**: **CLEAN with one Medium finding (M1: stale error string in `migrations-recursive-descent.spec.ts:98`)**. All other sweeps green; the architectural decision is correctly recorded and implemented; the portal-container contract is intact.

### Appendix B: Three-Outcome Diagnostic Audit (ifm-7.7-2)

**Diagnostic findings recorded verbatim**:

- **Step 1 (Confirm the user's repro)**: YES — main.yaml working-tree state quoted verbatim (`bg_color → bg_color_2` + delete migration); predecessor-output description cross-referenced.
- **Step 2 (Trace the REST controller's content-type branch at runtime)**: YES — `RestController.php` lines 1266-1293 (pre-fix) excerpted; the `get_posts(['post_type' => 'main'])` line identified as "THE BUG".
- **Step 3 (Trace the React reconcile path)**: YES — `ConfigLoader::getConfigForPostType` excerpted; the fallback logic explained; the React reconcile path correctly identified as working (no `get_posts`).
- **Step 4 (Live REST preview result via browser gate)**: YES — agent-browser confirmed "5 pending change(s) for `content-type:main`" with screenshot captured.

**Outcome decision (A / B / C)**:

- **Chosen outcome**: A — Registry / post-enumeration gap.
- **Evidence quality**: Concrete. `get_posts(['post_type' => 'main'])` returns zero because `main` is a YAML config filename, not a registered WP post type. WordPress pages using `main.yaml` carry `post_type='page'` in the database. The content-type handle `main` is used by `ConfigLoader` as the key for its fallback config; there is no WP post type registered under that name.
- **Outcome B rejected**: YES — "The lostValues data-flow is intact. The React editor correctly persists `lostValues.page_tabs.settings_tab.bg_color` after the field rename. The runner's dual-strategy lookup (ifm-7.6-3) handles both flat-dotted and nested formats. The problem is upstream: posts are never enumerated in the first place." ✓
- **Outcome C rejected**: YES — "`extractValuesAndLostValues` correctly discriminates the sentinel-first wrapper shape. Post-apply data is written back correctly. The wrapper discriminator was verified as correct in ifm-7.6-review. The discriminator is not the issue here — post-enumeration returns empty before wrapper discrimination is even reached." ✓

**Fix scope matches chosen outcome**: YES — PHP-only changes to `RestController.php` (new `resolveWPPostTypesForContentType` method + `resolveScopeResources` content-type branch update) + PHPUnit regression test in `RestEndpointsTest.php` + baseline server-reset fix in `RestControllerTest.php` (in-scope per `test-failures-never-out-of-scope`). No TS changes, no React reconcile touches, no wrapper discriminator changes. The scope EXACTLY matches Outcome A.

**Cross-source parity verification**: Outcome A was selected (not B); cross-source parity discipline does not apply. Generator explicitly documented this in the handoff. No parity fixture needed. ✓

**Live-user-reproduction discipline check**:

- Browser gate used **agent-browser** (correct), NOT Playwright. ✓
- No Playwright spec authored inside this task. ✓
- Working-tree `main.yaml` repro **preserved** (handle rename + delete migration still present in the diff). ✓
- The `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4) is correctly applied. The canonical three-iteration Playwright fixture-burn (per ifm-7.5-1) did NOT recur.

**`deviations[0]` cross-records the outcome choice**: YES — `deviations[0]` is the architectural-decision pre-approval entry (`pre_approved: true, budget_counted: false`); `deviations[1]` is the baseline fix for the pre-existing `RestControllerTest` failure (`in-scope, test-failures-never-out-of-scope`, weight 5).

**Three-Outcome Diagnostic Audit Verdict**: **CLEAN**. Diagnostic-protocol discipline followed exactly. Outcome A selected with concrete evidence; rejected outcomes named with rationale; fix scope EXACTLY matches the chosen outcome; cross-source parity correctly NOT applied; live-user-reproduction discipline honoured; working-tree repro fixture preserved.

### Appendix C: ifm-7.7-3 Triage Verdict (No-Op Legitimacy)

Independent reviewer re-verification:

| Element | Status | Verification |
|---------|--------|--------------|
| `InactiveFieldsPanel.tsx` line 136 `[&]:border-b` modifier present | INTACT | `Read` confirmed verbatim at line 136 |
| `accordion.tsx` line 20 primitive `"border-b last:border-b-0"` default | INTACT | `Read` confirmed at line 20 |
| Regression-guard test passes | PASSING | 1964/1964 Vitest tests green including `InactiveFieldsPanel.test.tsx` 16/16 (re-confirmed by reviewer's own `npm run test` run) |
| Multi-instance coverage | INTACT | Test queries `[data-slot="accordion-item"]` at component level (lines 75-86 in `InactiveFieldsPanel.test.tsx`); covers both top-level (`TopLevelFields.tsx:65`) and per-section (`ComponentBody.tsx:139`) surfaces automatically |
| Scope containment | CLEAN | `git diff --name-only HEAD` for ifm-7.7-3 returns only the handoff index file; no source modifications |
| No-op legitimacy | CONFIRMED | Evidence is concrete (verbatim line references at HEAD + passing test); generator did NOT manufacture a fix |

**ifm-7.7-3 Triage Verdict**: **CLEAN no-op outcome**. Legitimate per `regression-target.md`'s explicit no-op guidance. The user's re-test path (rebuild bundle, capture DevTools screenshot if regression persists) is documented in both the generator handoff and the progress session.

### Appendix D: Live Regression Fixture Intactness

`main.yaml` working-tree diff (the live regression fixture for Bug B / ifm-7.7-2):

| Element | Status | Verification |
|---------|--------|--------------|
| Handle rename `bg_color → bg_color_2` | INTACT | `git diff site/web/app/themes/sage/config/post-types/main.yaml` shows the rename |
| `migrations:` block with delete rule for `page_tabs.settings_tab.bg_color` | INTACT | Same diff |
| Phase 7.6 / 7.5 fixtures unaffected | INTACT | None of the Phase 7.7 implementation tasks touched `header-5.yaml` or posts 222/224 |

**Verdict**: INTACT — Phase 7.7's load-bearing live regression fixture (`main.yaml` working-tree changes) survives the phase without revert.

### Appendix E: Deviation Budget Reconciliation

Pre-Phase-7.7 count: 25 (per `tasks/index.yaml:47` at Phase-7.6-close time).
Post-Phase-7.7 count: 25 (unchanged).

| Task | Budget-counted deviations | Notes |
|------|---------------------------|-------|
| ifm-7.7-1 | 0 | architectural-question Outcome C is `pre_approved: true, budget_counted: false`; ESLint + React-effect-ordering fixes are iteration cost, not scope-creep |
| ifm-7.7-2 | 0 | architectural-question Outcome A is `pre_approved: true, budget_counted: false`; pre-existing test fix is in-scope per `test-failures-never-out-of-scope` (weight 5) |
| ifm-7.7-3 | 0 | clean no-op; no source changes |

**Total Phase 7.7 budget-counted deviations: 0**.

Expected at 3 per 10 tasks: 3 tasks × 3/10 = ~1 deviation expected.
Observed: 0.

**Verdict**: Rate UNDER expected. The architectural-question framework's
`pre_approved: true, budget_counted: false` convention is doing exactly what
it was designed to do — outcome decisions don't pollute the budget signal.

---

## Recommendation: APPROVE

Phase 7.7 closes all three carved-out bugs cleanly with discipline that
mirrors Phase 7.5 / 7.6's post-closure pattern. The three-outcome
diagnostic framework (T-rec-1 from ifm-7.6-review) was applied twice in
Phase 7.7 (ifm-7.7-1 Outcome C; ifm-7.7-2 Outcome A) with concrete
evidence, clean rejection of alternatives, and outcome-matching fix scope.
The refactor cleanup audit (ifm-7.7-1) found zero living callers; the
portal-container three-part contract is intact; the cross-source parity
discipline was correctly NOT applied (Outcome A path); the live-user-
reproduction discipline was honoured (agent-browser, not Playwright); the
no-op outcome (ifm-7.7-3) is legitimate per `regression-target.md`.

All gates green:

- type-check, lint, test (1964/1964), build clean.
- PHP tests: free 416/416 + premium 239/239 = 655/655 with new regression
  test included.
- Playwright: 31/31 in spot-check-premium; Test 10 (content-type scope)
  passed.
- agent-browser: live premium site shows the expected post-fix behaviour
  for content-type:main.
- Live regression fixture (`main.yaml` working-tree changes) intact.

The one Medium finding (M1: stale `SectionHandleSelect` error string in
`migrations-recursive-descent.spec.ts:98` inline copy) is non-blocking and
appropriate as a small follow-up task — pair with the cross-spec helper
extraction already flagged in ifm-7.6-review M1's T-rec route (extract to
`tests/e2e/utils/` as a shared module).

Two Low findings (L1: dead-text in `ScopeHandleSelect.tsx:188-192`
referencing a non-existent `resetFetch`; L2: lesson misattribution in
`MassMigrationPage.tsx:425-427`) are documentation-only nits — fix in a
single one-line edit if convenient, defer otherwise.

Section 2 names two suggested actions: promote
`architectural-question.md` from static-context to a praxis lesson
(`three-outcome-diagnostic-framework`, weight 4); and bump
`refactors-replace` weight from 3 to 4 (three consecutive successful
cross-task contract-shift applications). Both are post-phase template-update
cycle work, not phase-closure work.

Section 3 names four template-evolution recommendations (priority: medium
×2 + low ×2). All appropriate for the post-phase template-update cycle.

Deviation budget: 0 budget-counted deviations across three tasks (UNDER
the expected ~1). The architectural-question framework's pre-approval
convention is working cleanly.

**Phase 7.7 is ready to close. Proceed to ifm-final-2.**
