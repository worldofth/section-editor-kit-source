# Code Review: field-type-coverage-audit - Phase 8: Extend Kitchen-Sink

## Summary

Phase 8 is the largest phase in the spec by complexity (6hr total, the only phase with two paired implementation tasks). Two sibling tasks close the kitchen-sink-coverage gap that ftc-1-1's coverage table named: `ftc-8-1` extends the free-tier kitchen-sink with all 27 in-scope free-tier field types; `ftc-8-2` extends the premium-tier kitchen-sink with all 10 in-scope premium-tier field types and extends `tests/e2e/mu-plugin/wce-e2e-fixtures.php` with env-gated fixture-instance registrations for relational + shortcode fields. The pair landed across two commits (`d8cf7c62`, `ee376492`) post-Phase-7.5 (`0acb858c`).

The phase's load-bearing structural contract is **cross-task pattern consistency** — the two tasks must produce a coherent kitchen-sink extension. Both tasks chose **Chain 1.0** (Layer-0 read-only `fs.readFileSync` fixture-coverage check) over the alternative **Chain 1.2** (UI-driver shape), neither task triggered the 60s chain-split heuristic for Chain 4, and neither task introduced a new shared helper. All three consistency points: **MATCH**.

The phase's kitchen-sink-coverage verdict closes the loop with ftc-1-1's coverage table cleanly. Every free-tier `kitchen-sink: ❌` cell except the three intentional absences (`auto-uuid`, `migration-path`, `section-picker`) is now present in `kitchen-sink-free.yaml`. Every premium-tier `❌` cell is now present in `kitchen-sink-premium.yaml`. The three intentional absences are correctly absent from both fixtures. (The coverage-table cells themselves remain `❌` post-Phase-8 — Phase 10 owns the table re-walk per the spec design; this is correct, not a finding.)

The mu-plugin extension (ftc-8-2) is discipline-clean: env-gate-first ordering preserved (line 9 file-level return), `getenv()` used throughout (no `$_ENV`), no namespace introduced, `function_exists` guard preserved for the Acorn `app()` helper, and every `wp_insert_*` / `add_shortcode` registration carries an idempotency guard.

Reachability-annotation discipline is honoured. ftc-8-1 reported zero reachability gaps (all 27 free-tier types verified across React component / YAML / Blade data-dump). ftc-8-2 surfaced five potential reachability gaps for relational/oembed/global-section fields and annotated each via `test.info().annotations.push({ type: 'structural-gap', ... })` with conditional Layer-3 assertions — the canonical `out-of-scope-validation` (weight 5) shape.

The test-failures-never-out-of-scope discipline was honoured in both tasks. ftc-8-1 surfaced two pre-existing failures in `tests/e2e/free/migrations-per-page.spec.ts` (IFM-M2 sentinel-shape discriminator missing branch; IFM-M3 `not.toHaveProperty` assertion error) and fixed both in scope per `regression-net-layer-2-surfaces-real-production-bugs` (weight 4). ftc-8-2 entered iteration 2 with two evaluator-surfaced failures (Chain 4.3 `reusable_section: null` → `""` coercion; Chain 5.1 `global.yaml` + `kitchen-sink-premium` "globals of globals" collision causing REST 404) and resolved both via fixture/assertion corrections; no `baseline:true` failure was passed through.

Re-running all mechanical gates at review time: type-check, lint, lint:config (11+3 files), lint:config:field-types (29+10 files), full Vitest test suite (2037 tests / 130 files), and full premium build all pass clean exit 0.

The substantive findings are two Medium items inherited from the prior phase (recipe-file drift in `field-type-yaml-recipes.md` referenced by ftc-8-2's prompt; ftc-8-1 surfaced the same shape) plus one Medium for a path-drift friction repeatedly surfaced in ftc-8-2's process reflection. One Low finding flags an unused fixture nesting pattern and one Low surfaces an audit-trail observation in the ftc-8-2 deviation classification.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` | +244/-1 | PASS — 27 new field types; schema correct via `lint:config:field-types` |
| `tests/e2e/free/kitchen-sink.spec.ts` | +258/-0 (additive) | PASS — Chain 1.0 added; Chain 4 + Chain 4.3 sectionValues extended; Layer-3 toMatchObject extended; no helper duplication |
| `tests/e2e/free/migrations-per-page.spec.ts` | +59/-21 | PASS (with attribution) — IFM-M2 sentinel-shape branch added; IFM-M3 assertion corrected; both in-scope fixes per `test-failures-never-out-of-scope` |
| `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` | +50/-1 | PASS — 10 new field types; schema correct via `lint:config:field-types` |
| `tests/e2e/premium/kitchen-sink.spec.ts` | +399/-13 | PASS — Chain 1.0 added; Chain 4 beforeAll/afterAll extended (REST resolvers + global-section setup/teardown); Chain 4.1 extended (global-section POST + structural-gap annotations); Chain 4.2 Layer-3 extended for all 13 fields with conditional shape; Chain 4.3 sectionValues extended; cleanup intact |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | +55/-0 | PASS — five fixture-instance registrations inside env-gated `init` block; each guarded for idempotency |
| `tests/e2e/fixtures/post-types/global.yaml` | +0/-1 | PASS (iteration-2 Fix) — `kitchen-sink-premium` removed from allowed sections (now contains `global-section` field; cannot itself be inside a global) |

The progress-tracking churn (task indexes, progress sessions, handoffs, task folders) is large but routine pipeline bookkeeping; the load-bearing source-tree changes are the seven files above.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` — `tsc -b --noEmit` exit 0 |
| Lint | PASS | `npm run lint` — `eslint .` exit 0 |
| Tests | PASS | `npm run test` — 2037 passed / 130 files / 21.22s |
| Build | PASS | `npm run build` — premium profile built in 2.85s; all chunks emitted |
| lint:config | PASS | 11 section YAMLs + 3 post-type YAMLs checked, 0 failed |
| lint:config:field-types | PASS | 29 free + 10 pro field-type YAMLs checked, 0 failed |
| Playwright `kitchen-sink-free` | PASS (per ftc-8-1 evaluator) | 25 passed, 2 premium-only skips; setup-free 7,185ms; chain 27,014ms |
| Playwright `kitchen-sink-premium` | PASS (per ftc-8-2 evaluator-2) | 32 passed; setup-premium 6,957ms; chain 42,261ms |

All five canonical mechanical gates from `.context/praxis/config/commands.json` re-run at review time pass without regression. The two Playwright dispatch results are inherited from the evaluator handoffs (re-dispatch from the review session was not feasible in the sandbox without the user's docker compose context); the iteration-2 evaluator handoff is the authoritative source for `kitchen-sink-premium` 32/32.

## What's Good

- **Cross-task consistency contract held without drift.** Chain 1 shape, chain-split decision, and helper-reuse discipline all MATCH between ftc-8-1 and ftc-8-2 (per Appendix A). The Cross-Task Pattern Consistency section authored into ftc-8-2's prompt (with the "mirror by default" language from a prior phase-review feedback) worked exactly as intended — ftc-8-2's generator runtime-read ftc-8-1's `generator-result-1.md` and mirrored the Chain 1.0 / no-split / no-new-helper choices.
- **Kitchen-sink coverage verdict closes the loop cleanly.** Every in-scope field type for each tier is in the corresponding fixture YAML. The three intentional absences (`auto-uuid`, `migration-path`, `section-picker`) are absent from both. Per Appendix B: every row is MATCH (the fixture contains the type) with the YAML row independently confirmed by re-reading both kitchen-sink fixtures. No FAIL rows (silent coverage gaps).
- **Mu-plugin extension is discipline-clean across all five F3 disciplines** (per Appendix C). Env-gate-first at line 9, `getenv()` not `$_ENV`, no namespace, `function_exists('app')` guard preserved on the Acorn helper, idempotency on every registration via check-then-insert (`get_posts` / `term_exists` / `username_exists` / `wp_get_nav_menu_object` + `add_shortcode`-idempotent-by-design). The new fixture-instance registrations were correctly placed INSIDE the existing `add_action('init', ...)` callback (no second `init` action introduced).
- **Reachability-annotation discipline honoured per the canonical `out-of-scope-validation` (weight 5) shape.** ftc-8-2 surfaces five potential reachability gaps (referenced_post, referenced_term, referenced_user, referenced_menu, embedded_video oembed url-key, global-section REST) and annotates each via `test.info().annotations.push({ type: 'structural-gap', ... })` with conditional Layer-3 assertions. Six `structural-gap` annotations confirmed in `tests/e2e/premium/kitchen-sink.spec.ts` lines 705–735, 894. The test proceeds and asserts what it can — no global `test.skip` or silent skipping.
- **test-failures-never-out-of-scope (weight 5) was honoured in both tasks**, per Appendix E. ftc-8-1 surfaced and fixed two pre-existing `migrations-per-page` failures in scope (IFM-M2 sentinel-shape; IFM-M3 reconciled-empty-string). ftc-8-2 entered iteration 2 with two evaluator-surfaced failures (Chain 4.3 null→"" coercion; Chain 5.1 globals-of-globals collision) and resolved both before pass — no `baseline:true` was passed through.
- **Layer-3 assertion shape was correctly applied to compound fields.** Chain 4.2's Layer-3 `toMatchObject` covers all 10 premium field types with sub-key-level shape (address: street/city/state/zip/country; map: lat/lng/zoom; location: lat/lng/place_name; oembed: url with html/provider annotated-if-absent; global-section: unique_id; shortcode: tag string). This is the `playwright-spec-multi-layer-assertion-shape` (weight 4) discipline at its load-bearing application — Layer 2 alone would silently pass for a server-side rendering regression that drops sub-keys.
- **Cross-source schema parity (weight 5) was maintained at the 4-way level for premium.** Handle keys are byte-identical across `kitchen-sink-premium.yaml`, Chain 4 `sectionValues`, Chain 4.3 `sectionValues`, and the Layer-3 `toMatchObject` assertion. Relational fixture-identifier strings between mu-plugin PHP (`'WCE E2E Fixture Post for post-object'` etc.) and spec REST-resolver query (`WCE+E2E+Fixture+Post+for+post-object`) match byte-for-byte after URL decode.
- **Helper-duplication discipline held.** `rg -F '$wceWrapper' tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts` returns zero hits in both files. `rg -F 'topLevelKeys' tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts` returns zero hits. Neither task re-inlined the `parseHiddenInputWrapper` shared utility; ftc-8-1's IFM-M2 fix to `migrations-per-page.spec.ts` modified an existing inline copy with a documented cross-link to the shared utility (per the lesson's "intentionally divergent" counter-example — the inline copy returns lostValues as well as values, which the shared utility's return shape does not expose).
- **Wall-clock budget held with headroom.** Premium chain at 42,261ms / 60,000ms threshold = 70% utilisation; free chain at 27,014ms / 60,000ms = 45% utilisation. Neither tipped the 60s chain-split heuristic. The premium chain is closer to threshold than free (the REST relational lookups + global-section REST setup add latency), but the budget held with ~17.7s headroom even on premium.
- **Evaluator-iteration-2 workflow was clean.** Iteration 1 surfaced two real failures via the regression-net's Layer 2 + Layer 3 — exactly what the layers exist to catch. Iteration 2 applied two targeted fixes (one fixture line removal, one assertion-value swap) and converged to 32/32 passing tests. The `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3) pattern fired correctly: the `fixture-instance-registration.md` static context briefed `{ uuid: string }` for the global-section REST response, the runtime-read of `RestController.php` (per `handoff-runtime-read` weight 5) surfaced the actual `{ unique_id, section_data, name }` shape, and iteration 1's generator authored against the live source. Three iteration-1 deviations recorded with clear justifications; iteration 2 added no new deviations.
- **Latitudinal decision (Chain 1.0) documented at code-comment level.** ftc-8-1's `tests/e2e/free/kitchen-sink.spec.ts` lines 165–179 carry an explicit code-comment citation of `playwright-kitchen-sink.md §"Latitudinal Decision Points"` with the (1.0)-over-(1.2) rationale named. ftc-8-2's Chain 1.0 mirrors the choice without re-explaining (correct — single-source-of-truth at ftc-8-1's spec).

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Recipe-file schema drift persists in `field-type-yaml-recipes.md`** (inherited from ftc-8-1 evaluator-result-1's Low finding; promoted to Medium given the second occurrence in ftc-8-2).

ftc-8-1's evaluator surfaced three recipe-file inaccuracies in `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-1/generator/field-type-yaml-recipes.md`:

- `checkbox` was described as "boolean field, NO `options:` array" but the live schema requires `options: { options: [...] }` with multiple-choice entries.
- `range` was documented as requiring top-level `min`/`max`/`step` but the live schema wraps these under `options:`.
- `children` was documented with a `fields:` block but the live schema uses `sections:` with inline child-section configs.

The generator correctly prioritised live schema (lint output) over the stale prose per the recipe file's own canonical-fallback rule. The deliverable YAML is correct. But the recipe file is consumed by every future kitchen-sink-extension task and the drift will burn future generators. ftc-8-2 hit a related shape — the `fixture-instance-registration.md` static context briefed `{ uuid: string }` for the global-section REST response when the live shape is `{ unique_id, section_data, name }`. Two consecutive tasks in the same phase hitting briefing-drift is the threshold for promotion from Low (ftc-8-1's single occurrence) to Medium (the cross-task recurrence pattern is now established).

The fix shape is one of:
- (a) Update both recipe files inline to match live source-of-truth and add a `last-verified-against: <date>` marker so future readers can sense-check staleness.
- (b) Delete the recipe files entirely; rely on the `cross-source-schema-parity` (weight 5) sub-discipline (4) — *"renamed-identifier sweep across legend, glossary, and cross-reference prose, not just data rows / code symbols"* — to discipline future generators to runtime-read the canonical YAML examples.
- (c) Replace the recipe-file prose with a short pointer to the canonical live YAML + the live schema source. This is the most cost-effective fix because the recipe file becomes a thin shim ("read these files at runtime"), not a parallel source of truth that can drift.

Option (c) is recommended. The recipe files were created to spare the generator from re-deriving shapes on every iteration; they have instead become a parallel source of truth that drifts silently. The shim-pointer pattern preserves the bootstrap-speed benefit while eliminating the drift hazard.

**M2 — Path-drift in static-context references caused two friction points in ftc-8-2's generator iteration.**

ftc-8-2's `process-reflection-generator.md` (lines 17–22) documents two file-path mismatches the generator hit on iteration 1:

- The prompt referenced `src/components/FieldRenderer.tsx` but the file lives at `src/components/fields/FieldRenderer.tsx`.
- The prompt referenced `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-premium.blade.php` but the file lives at `tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php`.

Both required a `Bash find` discovery loop to locate the actual file. Both paths are stable today — they have not moved since (the generator correctly identified the live paths after the second attempt). The first path-drift (`src/components/` → `src/components/fields/`) is plausibly downstream of the refactor that moved the FieldRenderer to a `fields/` subdirectory; the second is downstream of the fixture-tree extraction that moved the kitchen-sink Blade templates from `site/web/app/themes/sage/resources/views/blocks/` to `tests/e2e/fixtures/views/blocks/`.

Both prompts (ftc-8-1 and ftc-8-2) appear to carry the stale paths. The fix is a one-line correction in each task's `generator/prompt.md` Step 1 reading list; the broader implication is that future task-creation-result handoffs should verify path references against `git ls-files` at authoring time. The friction was bounded (one discovery loop per file), but it bites the iteration budget directly — the same pattern is the most-likely-to-recur generator-side friction.

**M3 — global.yaml fixture collision was discoverable at iteration-1 authoring time and would have saved one full Playwright dispatch cycle.**

ftc-8-2's iteration 1 added `type: global-section` to `kitchen-sink-premium.yaml` but did not check whether `tests/e2e/fixtures/post-types/global.yaml` listed `kitchen-sink-premium` as an allowed section. It did, and the premium plugin's `ConfigLoader::n()` validation rejected the configuration ("globals of globals" guard) at boot time, causing `Bootstrap.php` to catch the exception and set `$globalConfig = null`. The REST routes for `/wce/v1/global-sections` were never registered; Chain 5.1's REST POST returned 404.

The fix was trivial (one YAML line removed from `global.yaml`), but the discovery required a full Playwright dispatch cycle to surface the failure shape. A pre-dispatch sanity check — *"if I'm adding a `type: global-section` field to a section that could appear in `global.yaml`'s sections list, verify that section is NOT in the list before authoring"* — would have caught this at authoring time.

The ftc-8-2 generator's own process reflection (line 28) explicitly names this friction and suggests adding `tests/e2e/fixtures/post-types/global.yaml` to the Step 1 reading list. Per the same recommendation. The structural pattern matches `regression-net-chain-pair-and-reachability` (weight 4): walk the data flow before authoring (in this case, walk the fixture topology before adding a global-section-typed field to a section), not after. Recommend adding a sub-discipline to the lesson or to `cross-source-schema-parity` (weight 5) specifically for the "globals of globals" topology: any new `type: global-section` field requires a grep against all fixture `global.yaml` files for the parent section's handle.

### Low (L)

**L1 — `sections_field` and `children_field` ship with empty array values; the round-trip exercises type compatibility but not nesting semantics.**

`tests/e2e/fixtures/sections/kitchen-sink-free.yaml` lines 203–225 define `sections_field` (handle, type: sections, sections: [kitchen-sink-free]) and `children_field` (handle, type: children, multiple: true, sections: [...one inline child section config]). The corresponding Chain 4 sectionValues set both to `[] as unknown[]` (per ftc-8-1's generator handoff line 38). The Layer-3 `toMatchObject` assertion correspondingly only verifies the empty-array round-trip.

This is sufficient for kitchen-sink coverage (the contract is "field type exists and round-trips"), but the depth-of-nesting regression coverage is thin. ftc-8-1's task-creation-result (line 75) explicitly flagged this risk as "Thin validation coverage for layout fields" and called it grounds for a follow-up spot-check, not a Phase 8 expansion. Recording as Low (informational) — the choice is defensible per the kitchen-sink-as-coverage-not-as-depth discipline, and any layout-field regression that surfaces in production would warrant a dedicated regression-net chain rather than an in-band kitchen-sink extension.

**L2 — Deviation classification audit-trail observation on ftc-8-2.**

ftc-8-2's three iteration-1 deviations are all classified `pre_approved: false, budget_counted: false`. Per the spec's deviation tracking (`tasks/index.yaml` `meta.deviation_tracking`), `current_count` advanced to 1 after ftc-8-1 (regression-net Layer-2 production-bug fix) and remains at 1 — ftc-8-2's three deviations did not increment the counter because they are not `budget_counted: true`.

Two of the three are clearly defensible:
- Deviation 1 (REST response key `unique_id` not `uuid`) is a briefing-inaccuracy correction per `handoff-runtime-read` (weight 5) — not a scope change, correctly not counted.
- Deviation 2 (global-section creation deferred to test 4.1 because nonce unavailable in beforeAll) is a structural infrastructure constraint — correctly not counted.

The third (Deviation 3 — Chain 4.3 relational IDs set to null) is borderline. The generator's rationale is that null is valid round-trip test data for `reconcileFields` and re-resolving relational IDs adds complexity without regression coverage. This is defensible, but the deliverable diverges from the prompt's explicit "mirror Chain 4's sectionValues" instruction. Recording as Low (informational) because the divergence is clearly justified in the generator handoff and the test passes, but flagging that a stricter audit trail would record this as `budget_counted: true` with `pre_approved: true` to make the budget-vs-rationale tradeoff explicit. The current `budget_counted: false` treatment effectively silences the deviation from the budget signal while keeping it in the narrative — defensible, but the precedent could erode the signal over time.

### Process Observations

#### Common Friction Points

- **Static-context briefing-inaccuracy is a recurring iter-1 → iter-2 trigger across both tasks.** ftc-8-1 surfaced three recipe-file inaccuracies (`field-type-yaml-recipes.md` — checkbox, range, children); ftc-8-2 surfaced one REST-response-key inaccuracy (`fixture-instance-registration.md` — uuid vs unique_id) plus one fixture-topology omission (`global.yaml` not in the Step 1 reading list). Both tasks correctly fired the `handoff-runtime-read` (weight 5) discipline and read the live source; both convergence loops were bounded (single iteration). This is the `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3) lesson firing correctly across two consecutive tasks. The pattern is well-internalised — the friction is the briefing-author's-edit-time inaccuracy, not the generator's runtime workflow.
- **Path-drift in static-context references** (M2). Two distinct file-path mismatches in ftc-8-2's iteration 1 prompt forced `Bash find` discovery loops. The friction is preventable at task-creation time with a `git ls-files | rg -F <path>` sanity check on each path reference in the prompt's reading list.
- **Pre-existing failures in adjacent specs surfaced by Playwright dispatch** (ftc-8-1). The IFM-M2 and IFM-M3 failures in `tests/e2e/free/migrations-per-page.spec.ts` were pre-existing (not introduced by ftc-8-1) but only surfaced when the kitchen-sink dispatch ran the full suite. ftc-8-1's generator correctly fixed both in scope per `test-failures-never-out-of-scope` (weight 5); the friction is that adjacent-spec failure surfacing is a recurring cost of running the full free dispatch suite.

#### Effective Patterns

- **Cross-task pattern consistency authored explicitly into ftc-8-2's prompt + runtime-read of ftc-8-1's handoff.** The combination of (a) the "mirror by default; diverge only with explicit recorded justification" prompt language from a prior phase-review feedback and (b) the runtime-read discipline of `handoff-runtime-read` (weight 5) produced zero silent divergences. This is the pattern catalogue's "Cross-Task Pattern Consistency" novel pattern (per ftc-8-2's task-creation-result line 103) working at its intended steady-state.
- **Layer-2 + Layer-3 regression-net surfaced two real production behaviours that Layer-1 alone would not have caught.** ftc-8-2 iteration-1's two failures (`reusable_section: null → ""` and `kitchen-sink-premium` globals-of-globals collision) are exactly the `regression-net-layer-2-surfaces-real-production-bugs` (weight 4) pattern at work. Both were caught and resolved before pass.
- **Single-pass success on iteration 2 fixes.** Both ftc-8-2 fixes (one fixture line removal + one assertion-value swap) converged to 32/32 passing on first dispatch after fixes. The bounded-fix pattern held — no second iteration loop required.
- **Helper-duplication discipline maintained without any extraction.** Neither task re-inlined `parseHiddenInputWrapper`; neither task introduced a new shared helper. ftc-8-1's IFM-M2 fix to the inline `readHiddenInputState` in `migrations-per-page.spec.ts` is correctly classified per the lesson's "intentionally divergent" counter-example (different return type that exposes `lostValues` alongside `values`). The discipline held without overuse.

#### Prompt Improvement Recommendations

See Section 3 R1–R3.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

ftc-8-1's prescribed lessons (from `tasks/index.yaml`):

| Lesson | Weight | Prescribed | Self-Reported | Code Verdict | Status |
|---|---|---|---|---|---|
| `playwright-spec-multi-layer-assertion-shape` | 4 | Yes | Yes (Chain 4 Layer-3 extended to 30 fields with type-correct values) | Confirmed — `tests/e2e/free/kitchen-sink.spec.ts` Chain 4.2 / Chain 4.3 / Chain 4.4 carry the multi-layer shape; Layer-3 `toMatchObject` covers all 27 new field types | EFFECTIVE |
| `bundle-rebuild-precondition-for-typescript-regressions` | 5 | Yes | Yes (build:free + build:premium executed after edits before dispatch) | Confirmed — evaluator handoff records bundle mtime check (latest bundle post-dates all source files) | EFFECTIVE |
| `regression-net-chain-pair-and-reachability` | 4 | Yes | Yes (all 27 types verified reachable: React component / YAML / Blade data-dump) | Confirmed — evaluator's Phase 3.4 reachability table records pass for all 27 | EFFECTIVE |
| `cross-spec-test-helper-duplication-silent-drift` | 4 | Yes | Yes (no $wceWrapper / topLevelKeys hits in kitchen-sink spec) | Confirmed — `rg -F '$wceWrapper' tests/e2e/free/kitchen-sink.spec.ts` returns zero hits | EFFECTIVE |

ftc-8-2's prescribed lessons:

| Lesson | Weight | Prescribed | Self-Reported | Code Verdict | Status |
|---|---|---|---|---|---|
| `playwright-spec-multi-layer-assertion-shape` | 4 | Yes | Yes (Chain 4 Layer-3 extended to all 13 fields with sub-key shape; conditional on non-null IDs) | Confirmed — `tests/e2e/premium/kitchen-sink.spec.ts` Chain 4.2 lines 837–906 carry the full Layer-3 shape; conditional assertions on relational fields are correct | EFFECTIVE |
| `bundle-rebuild-precondition-for-typescript-regressions` | 5 | Yes | Yes (build:free + build:premium executed before dispatch) | Confirmed — evaluator-2 handoff records both builds clean exit; mtime freshness verified | EFFECTIVE |
| `regression-net-chain-pair-and-reachability` | 4 | Yes | Yes (4-check reachability: React component / YAML / Blade data-dump / fixture instance queryable) | Confirmed — evaluator-2's Phase 3.4 reachability table records pass for all 10 | EFFECTIVE |
| `cross-spec-test-helper-duplication-silent-drift` | 4 | Yes | Yes (no $wceWrapper / topLevelKeys hits in premium kitchen-sink spec) | Confirmed — `rg -F '$wceWrapper' tests/e2e/premium/kitchen-sink.spec.ts` returns zero hits | EFFECTIVE |
| `host-vs-container-path-discipline` | 3 | Yes | Yes (no new path-carrying env var introduced; existing WCE_E2E_FIXTURES_PATH propagation chain verified intact) | Confirmed — no new path-carrying env vars; the mu-plugin extension does not introduce a Docker boundary path-pinning requirement | EFFECTIVE |

Additional lessons applied not in the prescribed list but firing correctly:

- `handoff-runtime-read` (weight 5) — ftc-8-2 read ftc-8-1's generator-result-1 at runtime; also caught the `unique_id` vs `uuid` REST response key divergence by runtime-reading `RestController.php`.
- `cross-source-schema-parity` (weight 5) — 4-way parity audit confirmed in evaluator-2's Phase 3.2.
- `out-of-scope-validation` (weight 5) — five structural-gap annotations in ftc-8-2's spec; relational gaps non-fatal per `scope.md`.
- `test-failures-never-out-of-scope` (weight 5) — ftc-8-1's two pre-existing IFM-M2/M3 fixes; no `baseline:true` passed through.
- `regression-net-layer-2-surfaces-real-production-bugs` (weight 4) — ftc-8-1's IFM-M2 sentinel-shape fix + ftc-8-2's two iteration-1 surfaced behaviours.
- `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3) — ftc-8-2's iteration 1 was a clean low-cost briefing correction, not a generator defect.

Summary: all four shared lessons (ftc-8-1) + all five prescribed lessons (ftc-8-2) demonstrably fired in the diffs and handoffs. No prescribed lesson was claimed-but-not-applied. No non-prescribed lesson was clearly violated. The lesson prescription quality is high — the prescribed set covers exactly the disciplines that ended up being load-bearing during execution.

### Suggested Actions

**Action 1: No weight changes recommended.** The phase-8 application set is well-aligned with current weights. `playwright-spec-multi-layer-assertion-shape` (4) and `regression-net-chain-pair-and-reachability` (4) both fired at full prescribed strength; raising either to 5 would be defensible per the per-spec record (two consecutive successful applications) but the prior phase-review recommendations already queued these for compact-lessons weight-bump consideration (see `playwright-spec-multi-layer-assertion-shape` lesson body's "queue for compact-lessons weight bump 4 → 5"). No new recommendation needed.

**Action 2: Sharpen `regression-net-chain-pair-and-reachability` (weight 4) with a sub-discipline for fixture-topology preflight.** ftc-8-2's M3 finding (the `global.yaml` + `kitchen-sink-premium` "globals of globals" collision) is exactly the lesson's "walk the data flow from PHP/REST/fixture through to the TS/React condition" shape, applied to a new direction: walk the fixture topology before authoring a new field-type addition. The current lesson body covers walking the data flow before authoring a regression-net chain; the sub-discipline extension covers walking the fixture topology before adding a new field-type to a kitchen-sink fixture that participates in other fixtures.

Proposed wording (delta to current `When it applies` list):

> - Authoring a field-type addition to a fixture YAML that participates in other fixtures via `sections:`, `fields:`, or similar topology relationships — verify the new field-type doesn't create a structural validation conflict downstream (e.g., a `type: global-section` field added to a section that is itself listed as an allowed global section triggers the "globals of globals" guard). Walk the fixture topology before authoring.

The M3 finding would be filed as the validation-case for this sub-discipline. Cost is one-line lesson-body addition; benefit is preventing the same friction recurring in any future kitchen-sink-extension-of-globally-referenced-section task.

**Action 3: Consider a new lesson on `recipe-file-staleness-vs-runtime-read-canonical-source`.**

The phase surfaced two distinct briefing-inaccuracy patterns that share a shape:
- ftc-8-1: recipe-file prose (`field-type-yaml-recipes.md`) drifted from live YAML schema for `checkbox`/`range`/`children`.
- ftc-8-2: static-context briefing (`fixture-instance-registration.md`) drifted from live REST response shape for global-section endpoint.

Both required the `handoff-runtime-read` (weight 5) discipline at runtime to recover. Both were caught and corrected without significant friction. The pattern is: **when a static context file describes a shape that lives in source somewhere, the static context drifts and the runtime source is canonical**. The recovery mechanism is `handoff-runtime-read`, but the prevention mechanism would be a lesson framing for "do not duplicate shapes from canonical source into static context files; reference instead".

The pattern recurs across specs (the same lesson would have applied to several `automated-e2e-tests` Phase 7.5 tasks per `static-context-briefing-inaccuracy-as-iter-1-signal`'s origin story). The new lesson would name the prevention shape (reference, don't duplicate) and cite the recovery shape (runtime-read trumps static context).

Proposed lesson summary (one-liner):

> "Static context files that duplicate shapes from canonical source (live YAML, REST controllers, schema files) drift silently — prefer a static context that references the canonical source by path + lines, not a parallel restatement that can drift. The recovery mechanism (handoff-runtime-read, weight 5) handles drift well, but the prevention mechanism is shape-reference-not-shape-duplication."

Weight: 3 (established — three consecutive specs have demonstrated the recovery; the prevention pattern is the next logical codification). Category: process.

Recommend bringing this to the next compact-lessons cycle for authoring; the deferred-bump-at-compact-lessons-time discipline is the canonical lesson-system shape per the same template the prior phase-reviews have used.

**No new lessons authored inline.** All findings in this phase are downstream applications of existing lessons or candidate sharpenings of existing lessons (Actions 2 + 3). No novel pattern emerges that isn't already captured or queued for next compact-lessons.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**ftc-8-1** (`tasks/ftc-8-1/handoffs/task-creation-result.md`):

- **Prompt effectiveness**: HIGH. The task author's load-bearing decisions (Chain 1 shape ambiguity acknowledged as latitudinal; reachability check operationalised as three concrete checks; helper discipline pointed at the existing shared utility) all played out as intended. The generator picked Chain 1.0 with code-comment-level rationale, ran the three-check reachability matrix without re-prompting, and avoided introducing any new shared helper. The deliverable converged in single-iteration with two pre-existing failure fixes-in-scope.
- **Prompt issues**: One minor — the `field-type-yaml-recipes.md` static context drifted at three points (M1 finding). The generator correctly fell through to lint output as the canonical source per the recipe file's own canonical-fallback rule, but the friction cost was 3 lint-feedback loops. The friction is the static-context-drift pattern, not a prompt-shape problem.
- **Template catalogue usage**: GOOD. Pipeline base `templates/base/standard-pipeline.yaml`. Generator template: `playwright-kitchen-sink.md` combined with `generator/general.md` for the fixture YAML edit. Per the task-creation-result line 95: this is the second time in this spec that two templates were combined for a single deliverable. The catalogue-feedback section recommends extracting a `playwright-kitchen-sink-with-fixture.md` if the pattern recurs at ftc-8-2; ftc-8-2 did combine the same two templates + a third (`generator/mu-plugin.md`), suggesting both compositions are now stable candidates for extraction (see Recommendation R3).
- **Validations accuracy**: GOOD. `[type-check, lint, test, build, browser]` is correct and complete. The browser key correctly invokes the Playwright-Dispatch Variant of `evaluator/prompt.md` Phase 2; the evaluator's Phase 1.5 pre-dispatch sanity check correctly verified bundle freshness via mtime. `php-test` correctly excluded (no PHP edits).

**ftc-8-2** (`tasks/ftc-8-2/handoffs/task-creation-result.md`):

- **Prompt effectiveness**: HIGH. The Cross-Task Pattern Consistency section with the "mirror by default" language worked exactly as intended — ftc-8-2's generator runtime-read ftc-8-1's `generator-result-1.md` and mirrored every consistency point (Appendix A). The Mu-Plugin Extension Scope section codified the discipline that the evaluator's Phase 3.6 audited. The Reachability Check's four-check shape (one more than ftc-8-1's three) correctly added "fixture instance queryable" for relational/global-section/shortcode.
- **Prompt issues**: Three friction points, all surfaced in `process-reflection-generator.md`:
  - Two stale file-path references (M2 finding) — `src/components/FieldRenderer.tsx` should be `src/components/fields/FieldRenderer.tsx`; kitchen-sink-premium.blade.php location.
  - One static-context briefing inaccuracy (`fixture-instance-registration.md` — uuid vs unique_id REST response key) — recoverable via `handoff-runtime-read`.
  - One omitted fixture-topology read (`global.yaml`) — caused the M3 finding's full-dispatch-cycle discovery.
  All four are bounded prompt-level fixes; none indicate a deeper template-shape problem.
- **Template catalogue usage**: GOOD. Pipeline base `templates/base/standard-pipeline.yaml`. Generator template: `playwright-kitchen-sink.md` + `generator/general.md` + `generator/mu-plugin.md` triple-combination (first instance in this spec of a three-template combination per ftc-8-2's task-creation-result line 102). The combination worked as designed; the catalogue-feedback section recommends extracting a `playwright-kitchen-sink-with-mu-plugin.md` if this recurs (R3 below). The Cross-Task Pattern Consistency section is a novel pattern catalogue addition (per the task-creation-result line 103) that worked at its load-bearing application.
- **Validations accuracy**: GOOD. Same `[type-check, lint, test, build, browser]` shape as ftc-8-1; mu-plugin PHP edit correctly does not require `php-test` (the mu-plugin is loaded by WP, exercised via Playwright, not under PHPUnit coverage). The evaluator's Phase 1.5 mu-plugin fixture-instance verification + Phase 3.6 mu-plugin discipline audit + Phase 3.7 cross-task consistency audit + Phase 2 DB cleanup check all fired as designed.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| `ftc-8-1` | `templates/base/standard-pipeline.yaml` | Generator: `playwright-kitchen-sink.md` + `generator/general.md` combined with five adaptation points (Extension Scope; Predecessor Output; Reachability Check; Helper Discipline; Bundle Rebuild Precondition). Evaluator: `evaluator/prompt.md` with Playwright-Dispatch Variant + six task-specific audits (A.1–A.6). Documentation: `documentation/standard.md` with A-row + deviation-counter rules. | None at the template-shape level; the recipe-file drift (M1) is a prompt-content issue, not a template-shape deviation. |
| `ftc-8-2` | `templates/base/standard-pipeline.yaml` | Generator: `playwright-kitchen-sink.md` + `generator/general.md` + `generator/mu-plugin.md` triple-combination with seven adaptation points (Cross-Task Pattern Consistency; Mu-Plugin Extension Scope; Reachability Check four-check; Predecessor Output adds ftc-8-1; plus ftc-8-1's five). Evaluator: same as ftc-8-1 plus Phase 1.5 mu-plugin fixture verification, Phase 3.6 mu-plugin audit, Phase 3.7 cross-task consistency audit, Phase 2 DB cleanup. Documentation: standard.md plus A-row candidates A8/A9. | None at template-shape level; the three path-drift / briefing-inaccuracy / fixture-topology friction points (M2, M3) are prompt-content issues, not template-shape deviations. |
| `ftc-8-review` | `templates/base/review-pipeline.yaml` | 1 customisation (review/phase-review.md adapted with phase-specific focus areas F1–F6 + five phase-specific appendices). | This task is the review currently in progress; deviation assessment N/A. |

### Pattern Observations

- **Customisation candidates** (templates that needed customisation in 2+ tasks): Both ftc-8-1 and ftc-8-2 combined `playwright-kitchen-sink.md` + `generator/general.md`. ftc-8-2 added `generator/mu-plugin.md` as the third template. The two-template combination is the second instance in the spec (ftc-7.5-1 was the first, combining `refactor.md` with implicit `config-file-edit.md` mechanics per the task-creation-result line 95). The combination pattern is now established as a recurring kitchen-sink shape; recommend extracting per R3.
- **Context removal candidates** (context files unused by generator in 2+ tasks): None. Every static context file referenced in both task prompts was read by the generator and used (the `scope.md` + `field-type-yaml-recipes.md` + `fixture-instance-registration.md` files all directly informed the deliverable). The drift problems with the latter two are content drift, not unused-file drift.
- **Optional step candidates** (pipeline steps skipped in 2+ tasks): None. Every prescribed step in both task pipelines fired and produced its expected handoff. ftc-8-2 fired the evaluator step twice (iteration 1 + iteration 2) and the generator step twice; the documentation step fired once at the end. This is normal evaluator-triggered re-iteration, not a skipped step.
- **Handoff format candidates** (handoff formats that caused downstream problems): None. All handoffs are well-structured, parseable, and produce sufficient context for downstream steps. The five-handoff-file read at this review pass was unproblematic.

**Cross-phase pattern (informational)**: The cross-task pattern-consistency contract in ftc-8-2's prompt (with the "mirror by default" framing) is a novel template addition that worked at its load-bearing application. If future specs have similar sibling-task structures (free/premium splits, multi-environment variants), the contract shape should be reused. The recommendation here is to codify it as a template pattern, not to claim it as a finding.

### Specific Recommendations

**Recommendation R1** (priority: medium)

- **Template**: `templates/generator/playwright-kitchen-sink.md` (or a new sibling `playwright-kitchen-sink-with-fixture.md`)
- **Change**: Add an explicit "Static-Context Drift Discipline" sub-section that frames any recipe-file-style static context as a thin pointer to canonical live source, not a parallel restatement. Recommend the pattern: brief generator with `<path-to-live-canonical-source> lines N–M`, NOT a verbatim restatement of the shape. When restatement is genuinely needed (e.g., the live source is hard to extract from), add a `last-verified: <date>` marker and a verification protocol ("at task-authoring time, re-read the canonical source and confirm the restatement matches").
- **Evidence**: ftc-8-1 surfaced three recipe-file drift points (`field-type-yaml-recipes.md` — checkbox/range/children); ftc-8-2 surfaced one briefing inaccuracy (`fixture-instance-registration.md` — uuid vs unique_id). Both required iteration-time runtime-read recovery per `handoff-runtime-read` (weight 5).
- **Rationale**: The recovery mechanism is well-internalised; the prevention mechanism (don't duplicate canonical shapes into static contexts) is the next codification step. R1 aligns with Section 2 Action 3's lesson-authoring suggestion.

**Recommendation R2** (priority: medium)

- **Template**: `templates/generator/playwright-kitchen-sink.md` (Reachability Check sub-section) AND `templates/skills/create-next-tasks` (path-reference verification step at task-authoring time)
- **Change**: (a) Add a "Fixture Topology Preflight" sub-discipline to the Reachability Check section: when adding a new field-type to a kitchen-sink fixture, grep all other fixtures that reference the kitchen-sink section by handle and verify the new field-type is compatible with each consuming context (specifically: `type: global-section` cannot live in a section that is itself listed in `global.yaml`'s allowed sections). (b) At task-creation time, run `git ls-files | rg -F <path>` on every file-path reference in the prompt's Step 1 reading list to detect drift before dispatch.
- **Evidence**: ftc-8-2 M3 finding (global.yaml + kitchen-sink-premium globals-of-globals collision) consumed one full Playwright dispatch cycle to surface; ftc-8-2 M2 finding (two stale file-path references) consumed two `Bash find` discovery loops in iteration 1.
- **Rationale**: Both friction patterns are preventable at task-creation time with a one-shot grep. The cost of the grep is seconds; the cost of the discovery loop is minutes-to-an-hour per iteration. The friction is the right shape to codify because it's recurring across specs (the path-drift friction has the most likelihood of recurring on any task that references project file paths).

**Recommendation R3** (priority: low)

- **Template**: New catalogue addition — `templates/generator/playwright-kitchen-sink-with-fixture.md` (or `-with-mu-plugin.md`)
- **Change**: Extract the two-template (`playwright-kitchen-sink.md` + `generator/general.md`) combination shape into a single catalogue entry that codifies the joint-deliverable pattern (Playwright spec + structural fixture YAML edit landed in the same task). Optionally, extract the three-template (`+ generator/mu-plugin.md`) combination shape into a second catalogue entry for the env-gated mu-plugin extension case.
- **Evidence**: ftc-8-1 combined the two-template shape (per task-creation-result line 95). ftc-8-2 combined the three-template shape (per task-creation-result line 102, called out as the first instance in the spec of a three-template combination). The pattern has now recurred and is a candidate for canonicalisation.
- **Rationale**: Future kitchen-sink extension tasks (a likely shape for the spec's Phase 10 audit closure, and for any new spec that adds a field-type and wants kitchen-sink coverage) would benefit from a pre-composed template. Priority is low because the current combination shape is self-documenting via the task-creation-result handoffs; the catalogue extraction is a productivity improvement, not a correctness fix.

---

## Phase 8-Specific Analyses

### Appendix A — Cross-Task Pattern Consistency Audit

The load-bearing audit for Phase 8 — the two tasks must produce a coherent kitchen-sink extension.

| Consistency point | ftc-8-1 choice | ftc-8-2 choice | Verdict | Rationale (if diverged) |
|---|---|---|---|---|
| Chain 1 shape | Chain 1.0 (Layer-0 read-only `fs.readFileSync` fixture-coverage check) | Chain 1.0 (Layer-0 read-only `fs.readFileSync` fixture-coverage check) | **MATCH** | N/A |
| Chain-split decision | No split — Chain 4 ran in ~27s, well under 60s threshold | No split — Chain 4 ran in ~42s, well under 60s threshold | **MATCH** | N/A |
| Helper reuse | No new shared helper introduced; `parseHiddenInputWrapper` not re-inlined (Chain 4.3 reads `wce_data` directly); IFM-M2 fix to `migrations-per-page` modified existing inline copy with cross-link documentation | No new shared helper introduced; `parseHiddenInputWrapper` not re-inlined (Chain 4.3 reads `wce_data` directly, same pattern as existing premium Chain 4.3) | **MATCH** | N/A |
| Per-chain wall-clock | 27,014 ms (~45% of 60,000 ms budget; ~17.7s headroom to threshold) | 42,261 ms (~70% of 60,000 ms budget; ~17.7s headroom to threshold) | Informational | Both well under threshold; premium is closer due to REST relational lookups + global-section REST setup |

**Zero SILENT-DIVERGE rows.** Zero JUSTIFIED-DIVERGE rows. All three consistency points are MATCH.

The Cross-Task Pattern Consistency contract authored into ftc-8-2's prompt (per the task-creation-result's "mirror by default; diverge only with explicit recorded justification" framing) worked at its intended steady-state. The pattern is established as a recurring shape; the catalogue-feedback recommendation to codify it (R3 area) holds.

### Appendix B — Kitchen-Sink Coverage Verdict

Closes the loop with ftc-1-1's coverage table. Independent reviewer re-read of both kitchen-sink YAMLs vs the coverage table's `kitchen-sink: ❌` rows. (Coverage table cells themselves remain `❌` post-Phase-8; Phase 10 owns the table re-walk per spec design — this is not a finding.)

**Free-tier (drawn from `kitchen-sink-free.yaml` vs the coverage table's free-tier `❌` rows):**

| Field type | Table status (before Phase 8) | YAML status (after Phase 8) | Verdict |
|---|---|---|---|
| `auto-uuid` | ❌ (intentional absence — system field) | absent (correctly) | INTENTIONAL-ABSENCE |
| `block-padding` | ❌ | present (`block_padding_field`) | MATCH |
| `button-group` | ❌ | present (`button_group_field`) | MATCH |
| `calendar` | ❌ | present (`calendar_field`) | MATCH |
| `checkbox` | ❌ | present (`checkbox_field`) | MATCH |
| `children` | ❌ | present (`children_field`) | MATCH (L1: empty value — type-coverage only, not depth-coverage) |
| `color` | ❌ | present (`color_field`) | MATCH |
| `date-range` | ❌ | present (`date_range_field`) | MATCH |
| `datetime` | ❌ | present (`datetime_field`) | MATCH |
| `email` | ❌ | present (`email_field`) | MATCH |
| `file` | ❌ | present (`file_field`) | MATCH |
| `gallery` | ❌ | present (`gallery_field`) | MATCH |
| `hidden` | ❌ | present (`hidden_field`) | MATCH |
| `icon` | ❌ | present (`icon_field`) | MATCH |
| `image` | ❌ | present (`image_field`) | MATCH |
| `link` | ✅ (premium) ⚠️ tier-mismatch | present (`link_field`) | MATCH (resolves the ⚠️ tier-mismatch) |
| `migration-path` | ❌ (intentional absence — system field) | absent (correctly) | INTENTIONAL-ABSENCE |
| `number` | ❌ | present (`number_field`) | MATCH |
| `password` | ❌ | present (`password_field`) | MATCH |
| `radio` | ❌ | present (`radio_field`) | MATCH |
| `range` | ❌ | present (`range_field`) | MATCH |
| `repeater` | ❌ | present (`repeater_field`) | MATCH |
| `section-picker` | ❌ (intentional absence — premium meta-control, layout) | absent (correctly) | INTENTIONAL-ABSENCE |
| `sections` | ❌ | present (`sections_field`) | MATCH (L1: empty value — type-coverage only) |
| `select` | ❌ | present (`select_field`) | MATCH |
| `switch` | ❌ | present (`switch_field`) | MATCH |
| `tab` | ❌ (intentional absence — control-plane internal; consumed by tabs) | absent (correctly) | INTENTIONAL-ABSENCE |
| `tabs` | ❌ | present (`tabs_field`) | MATCH |
| `time` | ❌ | present (`time_field`) | MATCH |
| `url` | ❌ | present (`url_field`) | MATCH |
| `wysiwyg` | ❌ | present (`wysiwyg_field`) | MATCH |

**Premium-tier (drawn from `kitchen-sink-premium.yaml` vs the coverage table's premium-tier `❌` rows):**

| Field type | Table status (before Phase 8) | YAML status (after Phase 8) | Verdict |
|---|---|---|---|
| `address` | ❌ | present (`office_address`) | MATCH |
| `global-section` | ❌ | present (`reusable_section`) | MATCH |
| `location` | ❌ | present (`event_location`) | MATCH |
| `map` | ❌ | present (`office_map`) | MATCH |
| `menu` | ❌ | present (`referenced_menu`) | MATCH |
| `oembed` | ❌ | present (`embedded_video`) | MATCH |
| `post-object` | ❌ | present (`referenced_post`) | MATCH |
| `shortcode` | ❌ | present (`registered_shortcode`) | MATCH |
| `taxonomy` | ❌ | present (`referenced_term`) | MATCH |
| `user` | ❌ | present (`referenced_user`) | MATCH |

**Zero MISS rows.** **Zero FAIL rows.** All 37 in-scope rows are MATCH (27 free + 10 premium). Four INTENTIONAL-ABSENCE rows correctly absent (`auto-uuid`, `migration-path`, `section-picker`, `tab`).

Coverage verdict: the phase closed every in-scope kitchen-sink coverage cell. The coverage-table cells themselves remain `❌` post-Phase-8 — Phase 10 (`ftc-10-1`) owns the table re-walk per spec design.

### Appendix C — Mu-Plugin Extension Audit (ftc-8-2 only)

Per Focus area F3.

| Discipline | Verdict | Evidence |
|---|---|---|
| Env-gate-first ordering | **PASS** | `tests/e2e/mu-plugin/wce-e2e-fixtures.php` line 9: `if (getenv('WCE_E2E_FIXTURES') !== '1') { return; }` is the first executable statement after the plugin header (line 7). All five new fixture-instance registrations are inside the env-gate. |
| `getenv()` not `$_ENV` | **PASS** | `rg -F '$_ENV' tests/e2e/mu-plugin/` returns zero hits. Lines 9 and 13 use `getenv()`. |
| No namespace | **PASS** | `rg '^namespace' tests/e2e/mu-plugin/` returns zero hits. The file remains namespace-less. |
| `function_exists` for Acorn | **PASS** | Lines 132–142: existing `wp_loaded` action guards `app()` with `if (!function_exists('app')) { return; }`. The new fixture-instance registrations do not introduce any new Acorn helper usage; the existing guard is preserved verbatim. |
| Idempotency per registration | **PASS** | post-object (line 26–37): `get_posts([...]) → if empty → wp_insert_post`. taxonomy (line 42–44): `if (!term_exists(...)) → wp_insert_term`. user (line 47–55): `if (!username_exists(...)) → wp_insert_user`. menu (line 58–61): `wp_get_nav_menu_object → if not found → wp_create_nav_menu`. shortcode (line 67–69): `add_shortcode` is idempotent by WP design (replaces handler). |

All five disciplines PASS. The mu-plugin extension is discipline-clean. No findings.

One observation: the new fixture-instance registrations are placed inside the existing `add_action('init', ...)` callback (line 16) alongside the existing `register_post_type` calls. This is correct — they share the same `init` hook callback (preserving WP's hook firing semantics) rather than registering a second `init` action.

### Appendix D — Reachability-Annotation Audit

For each field type the generator flagged as reachability-blocked (in the generator-result handoffs), confirm the spec annotates the gap or the generator fixed it in scope.

**Free (from ftc-8-1):**

| Field type | Reachability gap surfaced? | Resolution (annotation / in-scope fix / no gap) | Annotation present in spec? | Verdict |
|---|---|---|---|---|
| (all 27 free-tier types) | No gap surfaced | No gap — three-check reachability (React component / YAML / Blade data-dump) confirmed for all 27 | N/A (no gap → no annotation) | PASS |

ftc-8-1's reachability matrix confirmed all 27 free-tier types reachable. No annotations needed. No `test.skip` invocations introduced.

**Premium (from ftc-8-2):**

| Field type | Reachability gap surfaced? | Resolution (annotation / in-scope fix / no gap) | Annotation present in spec? | Verdict |
|---|---|---|---|---|
| `post-object` (referenced_post) | Yes (mu-plugin env-gate may not be active in some dispatches) | Annotation + conditional Layer-3 assertion | `tests/e2e/premium/kitchen-sink.spec.ts` line 713–717 | PASS |
| `taxonomy` (referenced_term) | Yes (same) | Annotation + conditional Layer-3 assertion | line 719–722 | PASS |
| `user` (referenced_user) | Yes (same) | Annotation + conditional Layer-3 assertion | line 725–728 | PASS |
| `menu` (referenced_menu) | Yes (`/wp/v2/menus` endpoint may not be registered in older WP) | Annotation + conditional Layer-3 assertion | line 731–734 | PASS |
| `oembed` (embedded_video) | Yes (server-resolved url-key may be absent without active oEmbed cache) | Annotation + conditional Layer-3 assertion | line 893–897 | PASS |
| `global-section` (reusable_section) | Yes (REST POST may fail if `/wce/v1/global-sections` route not registered) | Annotation + conditional Layer-3 assertion | line 705–708 | PASS |
| `address`, `map`, `location` (compound; no fixture instance) | No gap — compound, literal values; reachable | N/A | N/A | PASS |
| `shortcode` (registered_shortcode) | No gap — mu-plugin add_shortcode + unconditional Layer-3 assertion | N/A | N/A | PASS |

All gap-surfacing rows have annotations present per the `out-of-scope-validation` (weight 5) shape — `test.info().annotations.push({ type: 'structural-gap', ... })` with conditional Layer-3 assertions. Zero Medium findings (silent gaps). Zero Low findings (gaps that should have been fixed in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral`).

The annotation discipline is correctly applied: relational ID resolution failures are non-fatal (annotated; assertion conditioned on non-null) rather than blocking the entire test. This matches the canonical `out-of-scope-validation` pattern.

### Appendix E — Test-Failures-Never-Out-of-Scope Audit

Per Focus area F5. Walk each task's evaluator-result handoffs and tabulate any `baseline:true` entries.

| Task | Iteration | Failure | `baseline:true`? | Resolution before pass? | Verdict |
|---|---|---|---|---|---|
| ftc-8-1 | 1 | IFM-M2 (migrations-per-page.spec.ts): readHiddenInputState discriminator missing sentinel-shape branch | No (pre-existing; not classified as baseline) | Yes — fixed in scope per `test-failures-never-out-of-scope` (weight 5); recorded as deviation (`regression-net-layer-2-surfaces-real-production-bugs`, `budget_counted: true, pre_approved: true`) | PASS |
| ftc-8-1 | 1 | IFM-M3 (migrations-per-page.spec.ts): not.toHaveProperty('newHandle') assertion false for reconciled-text-field | No (pre-existing; not classified as baseline) | Yes — fixed in scope (same deviation grouping); recorded as same deviation entry | PASS |
| ftc-8-2 | 1 | Chain 4.3: `reusable_section: null` coerced to `""` (Layer-2 readback mismatch) | No (introduced by ftc-8-2's `null` value choice; surfaced by Layer-2 dispatch) | Yes — Fix 2 applied in iteration 2: changed `null` to `''` in Chain 4.3 sectionValues with explanatory comment | PASS |
| ftc-8-2 | 1 | Chain 5.1: POST /wce/v1/global-sections returns 404 ("globals of globals" boot-time exception) | No (introduced by `kitchen-sink-premium` gaining a `type: global-section` field; surfaced by Layer-2 dispatch) | Yes — Fix 1 applied in iteration 2: removed `kitchen-sink-premium` from `global.yaml`'s sections list | PASS |
| ftc-8-2 | 1 | mass-migration-admin "loads preview for a live section scope" | Flagged as pre-existing-or-environmental in evaluator-result-1 line 132–137; iteration 2's evaluator confirmed it passes after iteration-2 fixes (state issue resolved by PHP-FPM force-recreate) | N/A — passed in iteration 2 without targeted intervention | PASS (environmental, resolved) |
| ftc-8-2 | 2 | (none) | N/A | N/A — 32/32 passing | PASS |

**Zero `baseline:true` failures passed through.** Every failure was either (a) fixed in scope per `test-failures-never-out-of-scope` (weight 5) with deviation recording, or (b) resolved before the task passed via targeted fixes in the next iteration. The discipline is honoured.

One observation: the ftc-8-1 deviation entry in `tasks/index.yaml` (lines 381–385) groups both IFM-M2 and IFM-M3 fixes as a single deviation (`regression-net-layer-2-surfaces-real-production-bugs`) with `budget_counted: true, pre_approved: true`. This is the canonical shape for the discipline. The grouping is appropriate (both fixes share the same lesson basis and the same in-scope justification). The deviation counter advanced to 1; this is a faithful record of the budget consumption.

---

## Recommendation: APPROVE

Phase 8 successfully closed the largest coverage gap in the spec — kitchen-sink absence for 37 in-scope field types across both tiers — without violating any of the load-bearing disciplines. The cross-task pattern consistency contract held across all three consistency points (Chain 1 shape, chain-split decision, helper reuse) with zero silent divergences. The coverage verdict closes the loop cleanly with ftc-1-1's coverage table — every in-scope `❌` cell is now present in the corresponding fixture, every intentional absence remains absent. The mu-plugin extension passed all five F3 disciplines (env-gate-first, getenv-not-$_ENV, no-namespace, function_exists-for-Acorn, idempotency-per-registration). The reachability-annotation discipline was honoured (six structural-gap annotations correctly placed per `out-of-scope-validation`). The test-failures-never-out-of-scope discipline was honoured (two pre-existing failures fixed in scope on ftc-8-1; two iteration-1 dispatched failures resolved in iteration 2 on ftc-8-2; zero `baseline:true` passed through). All five mechanical validation gates re-run at review time pass clean exit 0.

Three Medium findings surface — M1 (recipe-file drift continuing pattern), M2 (path-drift in static-context references), M3 (global.yaml fixture topology preflight not done at authoring time). All three are bounded prompt-content or static-context issues, not deliverable defects. The deliverables themselves are correct and the regression-net layers (Layer 1 + Layer 2 + Layer 3) functioned exactly as designed — the iteration-1 → iteration-2 loop on ftc-8-2 surfaced two real production behaviours that Layer 1 alone would not have caught, and the iteration loop converged to 32/32 passing on the first dispatch after the targeted fixes.

Two Low findings surface — L1 (sections_field / children_field thin nesting coverage) and L2 (deviation classification audit-trail observation on ftc-8-2's Deviation 3). Both are informational and do not affect the phase's verdict.

The substantive Medium findings are aspirational template/lesson improvements for future tasks — they do not block Phase 8 closure. M1 (recipe-file drift) and M3 (fixture-topology preflight) would benefit from the Section 2 Action 2 (sharpen `regression-net-chain-pair-and-reachability` with fixture-topology preflight sub-discipline) and Action 3 (new lesson on recipe-file-staleness-vs-runtime-read-canonical-source) at the next compact-lessons cycle, plus the Section 3 R1 (static-context drift discipline) and R2 (fixture topology preflight + path-reference verification) template additions. M2 (path-drift) maps directly to R2's path-reference verification step.

Phase 8 is APPROVE-ready and Phase 9 (data-refresh dropdown spot-check) can begin per the dependency chain (`ftc-9-1` depends on `ftc-7-1`; not gated on Phase 8). The path to Phase 10 (audit closure) is now unblocked — `ftc-10-1`'s coverage-table re-walk has every dependency met (`ftc-5-1`, `ftc-6-1`, `ftc-7-1`, `ftc-7.5-1`, `ftc-8-1`, `ftc-8-2` all PASSED).
