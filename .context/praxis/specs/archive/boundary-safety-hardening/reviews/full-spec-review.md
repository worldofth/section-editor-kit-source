# Full-Spec Review: boundary-safety-hardening

**Spec**: boundary-safety-hardening
**Reviewer**: bsh-review-full (phase 999, full-spec holistic review)
**Date**: 2026-06-29
**Commit range reviewed**: `1592089e` (task-index creation) .. `HEAD` (`c302deb1`)
**Production commits**: `80df5b4f` (Phase 1), `bffdf593` (Phase 2), `e101ea72` (Phase 3)

## Executive Summary

The spec is a coherent, disciplined closure of the 2026-06-12-1 audit's five high-severity findings
plus the co-located XOR-medium. Across three deliberately independent phases the governing principle —
*no undocumented swallow, no undeclared precondition* — held uniformly: every catch site now makes a
deliberate, documented classification, and every runtime precondition is also declared in its route's
`args` schema. The over-surfacing guardrail was never breached (full diagnostic detail goes only to
`error_log` / `console.error`; no SQL fragment, `$wpdb->last_error`, or absolute path reaches any wire
response, admin notice, or DOM surface), the carved-out `sectionPath`/`PreviewFailure` cluster stayed
fully carved out, all three AVL rows close as `Confirmed`, the dual-write sweep is clean (all three
canonical phase reviews present), and both PHP suites plus the full TS gate are green on re-run.
Recommendation: **APPROVE** — no Critical, High, or Medium findings; two deferrable Lows.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` | +77 (H1a/b/c `error_log` + capturing-catch restore; H2 `minimum`+`rest_validate_request_arg`; H5 `section_path` arg; XOR route-level `validate_callback`) | PASS |
| `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php` | +256 (3 H1 regression tests with `error_log` capture + wire-immutability assertions) | PASS |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` | +255 (H2 ×2, H5 ×3, XOR ×4 schema + behaviour tests) | PASS |
| `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` | +20 (`addAdminNotice` mirror; notice at constructor / `listSections` / `listPostTypes`) | PASS |
| `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` | +136 (3 H3 regression tests + Phase-2 L1 basename-prefix pins) | PASS |
| `src/admin/mass-migration/MassMigrationPage.tsx` | +4/-3 (background re-fetch catch → `console.error`) | PASS |
| `src/admin/mass-migration/MassMigrationPage.test.tsx` | +53 (H4 regression net) | PASS |

**Validation gate (re-run by this review):**

| Gate | Command | Result |
|------|---------|--------|
| PHP (both suites) | `make test` | **PASS** — free: 462 tests / 1401 assertions (1 skipped, pre-existing); premium: 254 tests / 1353 assertions; exit 0 |
| type-check | `npm run type-check` | **PASS** (clean) |
| lint | `npm run lint` | **PASS** (clean) |
| test (Vitest) | `npm run test -- src/admin/mass-migration/MassMigrationPage.test.tsx` | **PASS** (16/16, incl. H4 regression net) |
| build:free | `npm run build:free` | **PASS** |
| build:premium | `npm run build:premium` | **PASS** |

The gate is fully GREEN across both PHP suites and the full TS gate. The `act()` warnings emitted during
the Vitest run are pre-existing harness noise on unrelated tests (the suite reports 16 passed / 0 failed);
they are not failures and do not constitute a red gate (lesson `test-failures-never-out-of-scope`).

## What's Good

- **One principle, three faithful applications.** The same root cause ("boundary honesty") drives an
  `error_log` upgrade (H1), an `args`-schema precondition declaration (H2/H5/XOR), an admin-notice mirror
  (H3), and a `console.error` upgrade (H4) — four mechanically different idioms, one consistent
  classification discipline. Each fix landed inside a named in-repo sibling rather than inventing a new
  mechanism.
- **The over-surfacing guardrail held perfectly across all three phases.** The H1 tests seed SQL-flavoured
  exception text and assert it never reaches the wire; the H3 notices are `basename`-scoped and `esc_html`'d
  (with the Phase-2 review-fix adding a positive regression pin for exactly that prefix shape); the H4 change
  adds no toast or banner. No diagnostic leak anywhere.
- **The carve-out stayed carved out.** Neither `src/lib/migrations/runner.ts` (the TS edit-time failure
  buffer drained by `useMigrationFailureDrain`) nor the PHP `PreviewFailure` breadcrumb consumed by
  `MassMigrationPage.tsx` was touched. A3 is preserved and the carve-out is recorded as `audit-remediation`
  material in `active.yaml`, not silently dropped.
- **Strong regression nets, not hollow assertions.** Every test drives the real failure path: the H1 tests
  dispatch against a throwing repository stub; the H3 tests assert notice *registration* (callback-count
  delta) plus `do_action` output capture; the H4 test drives the real `userEvent` Accept flow with call 5
  mocked to reject. Each would fail against the pre-fix code.
- **Defence-in-depth preserved.** The XOR runtime guard in `handleMigrationsPreview` (lines 1642/1650,
  returning `rest_migrations_ambiguous_scope` / `rest_migrations_missing_scope`) is left authoritative; the
  new route-level `validate_callback` (lines 319/327) uses the identical error codes, so behaviour is
  identical whichever layer rejects first.
- **All three AVL rows close cleanly,** each advanced by its phase's documentation step before the
  full-spec review, with evidence cited in the source and progress sessions.

---

## Section 1: Code Findings

No Critical, High, or Medium findings across the full spec. Two deferrable Lows, both carried forward from
phase reviews and confirmed still-open (neither is a present defect).

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `section_path` rejection reuses the generic `rest_invalid_param` code (carried from Phase 1 L1).**
The H5 `section_path` `validate_callback` returns `WP_Error('rest_invalid_param', …)` rather than a
dedicated code such as `rest_migrations_invalid_section_path`. This is WordPress-conventional and the
wrong-shape test asserts only on the 400 status, so there is no contract risk; a dedicated code would aid
client-side discrimination. Cosmetic, explicitly deferrable. Status: still open (correctly never escalated).

**L2 — H1 test-helper duplication (carried from Phase 1 L2).** Three near-identical anonymous-class
throwing-repo factories (`makeThrowingRepo_create/update/delete`) differ only in the overridden method.
Acceptable at N=3 with no observed drift (per `cross-spec-test-helper-duplication-silent-drift`: the
extraction trigger is first observed drift, not N=3). Informational only.

> Note: Phase 2's L1 (the over-surfacing guardrail lacked an automated regression pin) was **resolved** in
> the Phase 2 review-fix — see Previous Review Integration — and is therefore not carried forward here.

### End-to-End Data Flow Analysis

The three phases are intentionally orthogonal — they touch three different files in three different
plugins/bundles (pro REST controller, free config-file manager, admin TS bundle) with no `Depends` chain
and no shared data shape between them. There is therefore no inter-phase data handoff to break. The one
data contract that *spans* the spec boundary is the `section_path` / `sectionPath` breadcrumb, and the
flow there is clean and verified:

- **Producer (H5 declaration):** the `migrations/apply` `args` schema now declares `section_path` as an
  optional array of string/int segments (`RestController.php:393–420`), with the absent case explicitly
  valid (`$value === null → return true`).
- **Consumer (apply handler):** `handleMigrationsApply` reads it as
  `is_array($sectionPath) ? array_values($sectionPath) : null` (`RestController.php:1932–1933`) — an opaque
  ordered list, exactly the shape the light schema-check promises. The producer never over-promises and the
  consumer never under-handles the absent case. No deep-validation coupling to the descent walker (the plan's
  rejected alternative was honoured).

The carved-out `PreviewFailure` breadcrumb channel is a separate disjoint flow and was not modified (A3
preserved). No data is produced-but-never-consumed or consumed-but-never-produced.

### Cross-Phase Consistency

Conventions are consistent across all three phases:

- **Diagnostic prefix.** Every server/console diagnostic uses the `[WCE]` house prefix
  (`error_log('[WCE] … failed: %s', …)` ×3 in H1; `console.error('[WCE] background preview refresh failed',
  err)` in H4), mirroring the pre-existing `wp_save_post_revision` log at `RestController.php:2326`.
- **Idiom fidelity.** Each fix mirrors its named sibling: the H1 `error_log` mirrors line 2326; the
  H2/H5 args triad mirrors the rebuild `offset`/`batch_size` at `RestController.php:177–188`; the H3
  `addAdminNotice` is a byte-structural mirror of `ConfigLoader::addAdminNotice` (`ConfigLoader.php:467–472`),
  with message shapes matching `ConfigLoader.php:378/411`. Confirmed by side-by-side read.
- **Self-contained-prompt + runtime-read pattern.** All three implementation tasks used the same
  task-design pattern (empty `context` array, annotated runtime-read list, re-locate by identifier) — a
  consistent application of `handoff-runtime-read` that prevented stale-line-number edits in every phase.
- **Test-net philosophy.** All three phases assert the real failure path rather than the pre-fix return, a
  consistent "would-fail-against-unfixed-code" discipline.

No drift detected: later phases did not diverge from patterns established in Phase 1.

### Completeness Check

Every planned capability was delivered; nothing dropped, nothing silently added:

- **H1a/b/c** — all three write handlers (`handleCreateGlobalSection`, `handleUpdateGlobalSection`,
  `handleDeleteGlobalSection`) log before their existing generic `WP_Error`; the delete handler's catch was
  restored from non-capturing `catch (\RuntimeException)` to capturing `catch (\RuntimeException $e)`.
- **H2** — `post_id` carries both `'minimum' => 1` and `'validate_callback' => 'rest_validate_request_arg'`
  (the load-bearing pairing that converts `absint`'s silent clamp into a 400 rejection).
- **H5** — `section_path` declared as an optional shape-checked array.
- **XOR** — `section`/`content-type` exactly-one precondition declared at the route level, runtime guard
  preserved.
- **H3** — all three `ConfigFileManager` swallow sites surface a notice; the two `readFile`/`duplicateFile`
  `ParseException` sites were correctly ruled out (they re-throw as caller-visible `RuntimeException`).
- **H4** — the background re-fetch catch logs; the badge-fetch catch (a legitimate documented type-c) was
  correctly left unchanged.

The Acceptance Criteria in both `spec.md` and `project-plan.md` are each satisfiable against the landed
code and the green gate. No unplanned additions; the only "extra" work (Phase 2's basename-prefix test pin)
was an approved review-fix remediation, not silent scope creep.

### Component Boundary Analysis

The spec modifies three independent components with clean, non-overlapping boundaries:

- **No overlapping responsibilities** — each finding lives in exactly one file; H1's server-log surface,
  H3's admin-notice surface, and H4's console surface are three distinct diagnostic channels with no shared
  state.
- **No gaps** — the carve-out boundary is the one place a gap could exist, and it is explicitly assigned to
  the downstream `audit-remediation` spec (recorded in `active.yaml`), so the `lib-migrations-bcd-1`
  type/naming hygiene is owned, not orphaned.
- **No stale references** — the H5 schema declaration and the apply-handler consumer agree on shape; the XOR
  route-level callback and runtime guard agree on error codes; the H3 mirror and its `ConfigLoader` reference
  agree on message shape. No component references a capability another moved or removed.

### Previous Review Integration

All three phase reviews recommended APPROVE. Carry-forward tracking:

- **Phase 1 (`bsh-1-review`, APPROVE):** two Lows (L1 generic `rest_invalid_param` code; L2 test-helper
  duplication) explicitly deferred. Both confirmed **still open** and re-surfaced here as L1/L2 — correctly
  never escalated. Two template recommendations (T1, T2) were approved and applied to
  `templates/generator/rest-endpoint-php.md` / `coordinated-fix.md` via the Phase 1 review-fix.
- **Phase 2 (`bsh-2-review`, APPROVE with one Low):** the human-decision gate returned **REQUEST_CHANGES on
  Decision 1** to fix L1 (the over-surfacing guardrail had no automated regression pin after the iter-2
  generator correctly removed the wrong absolute-path-absent assertion). The Phase 2 review-fix **resolved
  this**: all three H3 tests now assert the composed basename-form prefix
  (`ConfigFileManagerTest.php:653/700/747`, e.g. `esc_html('WP Component Editor: Failed to parse section
  config "bad-section.yaml"')`), which pins the prefix shape without colliding with Symfony's trailing
  absolute path. Verified landed and green. **Phase 2 L1 did not fall through the cracks.**
- **Phase 3 (`bsh-3-review`, APPROVE, no findings):** two Low template recommendations approved and applied
  to `templates/generator/react-component.md`. No code carry-forward.

#### §5a Dual-Write Retroactive Sweep — clean

Mechanical sweep against `tasks/index.yaml` `meta.phases`:

| Phase | Canonical `reviews/phase-{N}-review.md` | Per-task `handoffs/review-result-1.md` |
|-------|------------------------------------------|----------------------------------------|
| 1 | **present** (`reviews/phase-1-review.md`) | present (`bsh-1-review`) |
| 2 | **present** (`reviews/phase-2-review.md`) | present (`bsh-2-review`) |
| 3 | **present** (`reviews/phase-3-review.md`) | present (`bsh-3-review`) |
| 999 | n/a (this review) | — |

All three implementation-phase reviews exist in BOTH the per-task handoff path and the canonical per-spec
reading path. No missing canonical copy. The dual-write discipline is satisfied. No finding.

### Spec Fidelity

Implementation matches the spec with one pre-approved, properly-recorded deviation and no silent drift:

- **`xor-route-level-validate-callback`** (`bsh-1-1`): the XOR precondition landed as a route-level
  `validate_callback` rather than per-arg callbacks (which cannot see sibling args). This was explicitly
  pre-approved in the plan's Deviation Budget ("if the cleanest landing is a route-level `validate_callback`
  … that is an acceptable in-scope deviation") and is recorded in `tasks/index.yaml`
  (`deviations: [xor-route-level-validate-callback]`) and session-001. Because it was a pre-flagged,
  as-expected landing, it is correctly carried as `budget_counted: false`, leaving `meta.deviation_tracking.
  current_count: 0` and `tasks_with_deviations: []` — self-consistent with the spec's Deviation Budget
  ("expected ≈ 1") treating the pre-approved branch as not-counted. No fidelity finding.
- **Diagram Impact:** the plan's explicit no-touch verdict held — no diagram was created or modified, which
  is correct (the fixes are additive observability + `args` declarations that change no depicted flow).

No omissions and no silent additions detected.

### Process Observations

Aggregated from all `process-reflection-*.md` files across the six task folders.

#### Systemic Friction Points

Two friction *themes* recurred, both WordPress-internals knowledge gaps rather than pipeline defects:

1. **WordPress REST / hook API mechanics the generic templates don't encode.** Phase 1 burned one
   discovery round-trip confirming route-level `validate_callback` semantics and one iteration on the
   `get_routes()` `methods`-associative-array normalisation. Phase 2 burned one iteration on
   `has_action()` returning boolean (not a count). Different APIs, same shape: a runtime-API claim that
   source-reading alone couldn't settle and the template didn't pre-state.
2. **`error_log` test-capture mechanism under-specified.** Phase 1's generator had to select
   `ini_set('error_log', $tmp)` + try/finally itself because the prompt said "read the suite first" and the
   suite had no existing pattern.

Both themes were already routed to approved template recommendations (Phase 1 T1/T2, Phase 2 R1/R2) and
applied — so the friction is captured at source for future tasks.

#### Phase-over-Phase Improvement

Friction *decreased* monotonically across phases: Phase 1 took two evaluator iterations (REST
introspection normalisation), Phase 2 took one (the `has_action` bug), Phase 3 took zero implementation
iterations (single first-attempt catch + green gate; the only friction was the unavailable live road-test
trigger, an environmental constraint, not a code issue). The self-contained-prompt + runtime-read pattern
proved out in Phase 1 and was reused without friction in Phases 2 and 3.

#### Step-Specific Patterns

Generator reflections cluster on *implementation-mechanism discovery* (REST API surface, capture mechanism,
bundle-chunk identity). Evaluator reflections cluster on *runtime-claim verification via live probes* (the
Phase 2 evaluator ran two `php -r` probes to settle `has_action` and Symfony path-embedding rather than
guessing — exactly the right move). Documentation reflections are near-frictionless across all three phases
(100% first-attempt file ops), with the only recurring nit being a process-reflection template-path lookup.

#### Prompt Improvement Recommendations

The high-impact prompt changes were already identified and applied during the phase reviews (see Section 3).
The one cross-phase observation worth re-stating: a small **"WordPress runtime-API gotchas"** block — covering
`get_routes()` `methods` normalisation, route-level `validate_callback` dispatch, and `has_action()` boolean
semantics — recurred as friction in two separate phases and is the single change with the broadest payoff for
future WP/PHP tasks. It is captured by the approved Phase 1 T1 and Phase 2 R1 edits; no new recommendation is
needed.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Seven distinct lessons were prescribed across the three implementation tasks; every one was applied and the
code/test/build evidence corroborates the progress narratives.

| Lesson (weight) | Prescribed in | Code/test evidence | Verdict |
|-----------------|---------------|--------------------|---------|
| `handoff-runtime-read` (5) | bsh-1-1, bsh-2-1, bsh-3-1 | All sites re-located by identifier; generator sweep tables record actual locations distinct from spec-snapshot line numbers in every phase | **Applied — confirmed** |
| `premium-suite-default-test` (2) | bsh-1-1, bsh-2-1 | `make test` runs both suites; Phase 1 regression lands+ran in premium (254 tests), Phase 2 in free (462 tests) — neither silently skipped | **Applied — confirmed** |
| `test-failures-never-out-of-scope` (5) | all three | Phase 1 iter-1 (2 failures) and Phase 2 iter-1 (3 failures) each returned `iterate` on a red gate and were root-caused, never passed through | **Applied — confirmed** |
| `fixture-isolation-for-round-trip-tests` (5) | bsh-2-1 | Malformed YAML written to `sys_get_temp_dir()/wce-cfm-test-{uniqid}`, torn down in `tearDown`; no committed fixture mutated | **Applied — confirmed** |
| `bundle-rebuild-precondition-for-typescript-regressions` (5) | bsh-3-1 | `build:free && build:premium` run before road-test; `[WCE] …` string verified in `massMigrationAdmin-*.js` chunk | **Applied — confirmed** |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` (4) | bsh-3-1 | agent-browser road-test, no `*.spec.ts` authored; Vitest is the committed net | **Applied — confirmed** |
| `mock-referential-stability` (3) | bsh-3-1 | Module-level `mockApiFetch` + response constants, console spy installed post-reset and `mockRestore`'d | **Applied — confirmed** |

No discrepancies between prescribed, self-reported, and code-evidenced across the full spec.

### Suggested Actions

**No new lessons, no weight adjustments, no summary rewrites, no deprecations, no merges.**

Rationale (full-spec view): the two recurring friction themes (WordPress runtime-API mechanics; `error_log`
test-capture) are *prompt-template* gaps, not generalisable engineering lessons — they were correctly homed
as template recommendations (Section 3), which is the right destination. The honest-code-path-fallback shape
Phase 3 exhibited when the live road-test trigger was unavailable is already covered by
`live-user-reproductions-belong-to-agent-browser-not-playwright` (w4) and `browser-crash-fallback-via-analysis`
(w4); a new entry would add no signal. All seven prescribed lessons fired correctly at their existing
weights; a single confirming spec does not justify a `premium-suite-default-test` bump from weight 2. The
existing catalogue covered this spec's risk surface completely.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis

- **bsh-1-1 (`generator/coordinated-fix.md`)** — *Correct selection.* "Multiple findings, one file, shared
  root cause" is exactly the coordinated-fix shape; its sweep-table discipline guarded against the
  "fix-the-obvious-one-miss-the-sibling" failure mode and the handoff carries a complete sweep. The PHP-only
  evaluator adaptation (TS checks → N/A, browser removed, premium-suite enforcement retained) caught the
  iter-1 introspection regression. The `deviation` documentation variant correctly anticipated the XOR
  landing. Validations (`[php-test]`) correct and complete. The only prompt gaps (REST API discovery,
  `error_log` capture) became approved T1/T2.
- **bsh-2-1 (`generator/general.md`)** — *Correct selection.* Single finding, additive PHP across three
  sites of one pattern, named sibling — not React, not infra, not refactor. The PHP-only evaluator was
  retargeted at the **free** container (`wce_free_php_cli` / `ConfigFileManagerTest`), which is what
  confirmed the free suite genuinely ran. The `standard` documentation variant fit (no pre-flagged
  deviation; none occurred). The one prompt gap (`has_action` boolean wording, which directly caused the
  iter-1 bug) became approved R1.
- **bsh-3-1 (`generator/react-component.md`)** — *Correct selection* despite authoring no new JSX: the
  template carries the `mock-referential-stability` + `wp.apiFetch`-mock + console-spy disciplines this task
  needed. The evaluator *inverts* the gate (php-test N/A, full TS gate run) and **keeps** the browser phase
  because the agent-browser road-test is the A2 resolution surface — the correct, distinctive Phase 3
  adaptation. The `deviation` documentation variant correctly modelled the A2 signal/noise branch.

#### Cross-Phase Task Design Patterns

- **Prompt quality evolution:** quality was high from Phase 1 and *held* rather than needing to climb. The
  self-contained-prompt + annotated-runtime-read pattern (empty `context` array) was established in bsh-1-1
  and reused verbatim in bsh-2-1 and bsh-3-1 — a deliberate, consistent authoring choice. Evaluator-iteration
  count fell 2 → 1 → 0 across phases.
- **Task-creation handoff usefulness:** later task authors visibly inherited earlier intent — each manifest
  explicitly cites "matches bsh-1-1 / bsh-2-1" for the prompt pattern, and the review-task manifests
  explicitly reason about *which* assumption machinery to keep or drop (Phase 2 dropped the A1/AVL appendix;
  Phase 3 reintroduced it for A2). This is strong cross-phase handoff use.
- **create-next-tasks review loop effectiveness:** the human-decision gate caught one genuine code gap that
  the phase review surfaced but did not itself block on — Phase 2's L1 (missing over-surfacing regression
  pin) was escalated to REQUEST_CHANGES and remediated in the review-fix, closing the guardrail-coverage gap
  before spec closure. Phases 1 and 3 routed only template/lesson refinements. The loop worked as designed.
- **Systemic task design patterns:** no systematic misselection. The three generator templates each matched
  their task shape; the single recurring *customisation* (PHP-only-vs-TS evaluator gate inversion + suite
  retargeting) is an expected per-task adaptation, not a template defect.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|---------------|----------------|---------------------|
| bsh-1-1 | 1 | `templates/base/standard-pipeline.yaml` | 5 (PHP-only evaluator; Docker preflight + premium-suite enforcement; deviation doc variant; literal `{working-directory}`; self-contained generator) | None structural; XOR landed route-level (pre-approved) |
| bsh-1-review | 1 | `templates/base/review-pipeline.yaml` | 5 (single-task spine; A1 reality-test appendix + resolution gate; inline-default review-fix) | None |
| bsh-2-1 | 2 | `templates/base/standard-pipeline.yaml` | 5 (free-retargeted PHP-only evaluator; inverse-sense premium-suite rule; standard doc variant; literal `{working-directory}`; self-contained generator) | None |
| bsh-2-review | 2 | `templates/base/review-pipeline.yaml` | 5 (single-task spine; **A1/AVL machinery dropped** — no assumption in scope; likely-fix-shape list) | None |
| bsh-3-1 | 3 | `templates/base/standard-pipeline.yaml` | 4 (TS-gate evaluator + **kept browser phase**; deviation doc variant for A2 branch; literal `{working-directory}`; self-contained generator) | None |
| bsh-3-review | 3 | `templates/base/review-pipeline.yaml` | 5 (single-task spine; **A2 reality-test machinery reintroduced**; AVL-advance verification; likely-fix-shape list) | None |

### Cross-Phase Template Usage

**Template: `templates/base/standard-pipeline.yaml`** (3 tasks across 3 phases)
- Phase 1: bsh-1-1 — followed; PHP-only evaluator, premium retarget.
- Phase 2: bsh-2-1 — followed; PHP-only evaluator, **free** retarget.
- Phase 3: bsh-3-1 — followed; **TS-gate** evaluator, browser phase kept.
- Evolution assessment: **well-evolved / no change needed.** The recurring customisation (evaluator gate
  tailored to the task's language + suite) is intrinsically per-task; it is not a candidate for baking into
  the base pipeline because the tailoring direction differs each phase.

**Template: `templates/evaluator/prompt.md`** (3 tasks across 3 phases)
- Used PHP-only twice (premium-retarget, free-retarget) and TS-gate-with-browser once. Each adaptation was
  correct for its task. Evolution: no change needed.

**Template: `templates/base/review-pipeline.yaml`** + `templates/review/phase-review.md` (3 review tasks)
- The single-task-phase spine was preserved verbatim each time; the *variable* was the assumption machinery
  (A1 in P1, none in P2, A2 in P3), correctly toggled per the AVL row in scope. Evolution: well-evolved; the
  toggle was handled by customisation, appropriately.

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|---------------|-------------|-------|----------------|
| Self-contained generator prompt (empty `context` array + annotated runtime-read list) | 3 | bsh-1-1, bsh-2-1, bsh-3-1 | **Strong signal** — this is the de-facto standard for "re-locate by identifier" tasks across the whole spec. Candidate to formalise as the default in the generator templates (a runtime-read-list section), so it need not be re-described each task. |
| Literal `{working-directory}` substitution in evaluator | 3 | bsh-1-1, bsh-2-1, bsh-3-1 | Mechanical; appears every task. Low-priority candidate for a pipeline-level substitution step rather than a per-task customisation. |
| Evaluator gate tailored to task language + suite | 3 | bsh-1-1, bsh-2-1, bsh-3-1 | Keep as customisation — the tailoring direction differs per task; baking a single direction in would be wrong. |
| Single-task-phase review spine + per-AVL assumption toggle | 3 | bsh-1/2/3-review | Keep as customisation — the toggle is genuinely phase-specific (which AVL row is in scope). |

### Composition Diagram Accuracy

Template selections were correct in all six tasks; the composition diagram's criteria led to the right
generator each time (`coordinated-fix` for the four-finding single-file Phase 1, `general` for the
single-finding additive Phase 2, `react-component` for the `.tsx` Phase 3 — including the non-obvious but
correct choice for a change that authors no new JSX). No systematic misselection. No diagram-accuracy
finding.

### Specific Recommendations

**Recommendation 1** (priority: low, scope: cross-template)
- **Template**: `templates/generator/coordinated-fix.md`, `templates/generator/general.md`,
  `templates/generator/react-component.md`
- **Change**: Formalise the "self-contained prompt with annotated runtime-read list + empty `context` array"
  pattern as an explicit, named section in each generator template, rather than leaving it as a per-task
  customisation re-authored each time.
- **Evidence**: bsh-1-1 (P1), bsh-2-1 (P2), bsh-3-1 (P3) each re-described this identical pattern in their
  manifests ("context array left empty per the self-contained-prompt pattern … matches bsh-1-1").
- **Rationale**: A 3/3 customisation that every task re-states is a textbook "promote to template default"
  signal; formalising it removes per-task boilerplate without changing behaviour.

**Recommendation 2** (priority: low–medium, scope: single-template, already-approved)
- **Template**: `templates/generator/rest-endpoint-php.md` / `coordinated-fix.md` (Phase 1 T1) and
  `templates/generator/general.md` (Phase 2 R1).
- **Change**: The "WordPress runtime-API gotchas" notes (`get_routes()` `methods` normalisation; route-level
  `validate_callback` dispatch; `has_action()` returns boolean) — *already approved and applied* in the phase
  review-fixes.
- **Evidence**: Phase 1 burned one iteration on `methods` normalisation; Phase 2 burned one iteration on
  `has_action`. Two separate phases, same theme.
- **Rationale**: Recorded here for the full-spec audit trail; no further action — the edits already landed.

---

## Phase 999-Specific Analyses — Assumption-Log Closure

All three AVL rows in `spec.md` were walked against the landed source and progress evidence. All three close
as **Confirmed**; none is left at `Pending`/`Assumed` and none carries an `Outcome` unsupported by evidence.
No AVL-gap finding.

| ID | Assumption | Closure verdict | Evidence |
|----|-----------|-----------------|----------|
| **A1** | `error_log` with `[WCE]` prefix is the correct diagnostic sink for H1 | **Confirmed** | Reality-tested in Phase 1 (`bsh-1-1` / `bsh-1-review`). All three H1 handlers use `error_log(sprintf('[WCE] … failed: %s', $e->getMessage()))` (`RestController.php:834/907/954`), mirroring the pre-existing `wp_save_post_revision` failure log at line 2326 — established house idiom, not a new mechanism. The three premium H1 tests redirect `error_log` to a temp file via `ini_set`, dispatch against a throwing repo stub, and assert the `[WCE]` log fired while SQL-flavoured detail stays off the wire. Sink-appropriateness confirmed vs alternatives (a WP-hook surface would over-couple a server diagnostic to an operator surface, contradicting the guardrail). The spec.md AVL row was advanced to `Confirmed` by the bsh-1-1 documentation step. Advancement consistent and well-grounded. |
| **A2** | H4 background-refetch failure is useful to log, not noise | **Confirmed** (reasoned, honestly bounded) | Reality-tested in Phase 3 via agent-browser on the live premium site. The road-test was genuinely performed (logged in, cycled all five section handles) but the failure-forcing condition (a pending change yielding an Accept button) was unavailable, so the generator declared "live observation not obtained" and applied the prompt's documented code-path fallback — *not* a fabricated capture. The reasoned verdict is sound: the re-fetch fires after a mutating action, so a silent failure leaves the operator's table on stale state with no per-action indicator; `console.error` is the minimal honest surfacing (no UI noise), categorically distinct from the once-on-mount badge fetch (legitimate type-c). The phase review judged the argument strong enough to confirm (not downgrade to Refined/Challenged); the AVL row was advanced to `Confirmed` by the bsh-3-1 documentation step. **Durable nuance (not a finding):** this is reasoned-confirmed, not observed-confirmed — a future forced-failure console capture would upgrade it; nice-to-have, not a gap. |
| **A3** | Carved-out `sectionPath`/`PreviewFailure` cluster has no live safety impact | **Confirmed** | Verified at spec authoring (Phase 2 research) and re-confirmed by this review's carve-out integrity check: the two channels are disjoint — the TS edit-time failure buffer (`src/lib/migrations/runner.ts` → `useMigrationFailureDrain`) and the PHP mass-migration `PreviewFailure` breadcrumb (consumed only by `MassMigrationPage.tsx`) never cross. `git diff` confirms neither channel was touched by any phase (no change under `runner.ts`, `useMigrationFailureDrain`, or the `PreviewFailure` shape). The carve-out is recorded as `audit-remediation` material in `active.yaml`, not silently dropped. No future-wiring change in this spec crossed the channels. |

---

## Recommendation: APPROVE

The `boundary-safety-hardening` spec is coherent and complete as a whole. The governing principle — *no
undocumented swallow, no undeclared precondition* — held uniformly across all three independent phases: every
H1 write-handler catch logs via `error_log('[WCE] …')` before its byte-unchanged generic `WP_Error` (delete
handler now capturing); H2's `post_id` rejects `< 1` at the schema layer; H5's `section_path` and the
preview `section`/`content-type` XOR are declared in `args`; the three `ConfigFileManager` sites raise
`basename`-scoped, `esc_html`'d admin notices; and the H4 background re-fetch logs via `console.error`.

The over-surfacing guardrail was never breached — full diagnostic detail goes only to `error_log` /
`console.error`, with no SQL fragment, `$wpdb->last_error`, or absolute path reaching any wire response,
admin notice, or DOM surface (and Phase 2's review-fix added a positive regression pin for exactly that
basename discipline). The carved-out `sectionPath`/`PreviewFailure` cluster stayed fully carved out (A3
preserved; both disjoint channels untouched; ownership recorded in `active.yaml`). All three AVL rows close
as `Confirmed` with grounded evidence. The dual-write sweep is clean — all three canonical phase reviews are
present in both the per-task and per-spec paths. Both PHP suites and the full TS gate are green on re-run.

There are no Critical, High, or Medium findings. The two Lows (L1 generic `rest_invalid_param` code; L2 N=3
test-helper duplication) are cosmetic and explicitly deferrable to future work. No task should be marked
`failed`. The spec is ready to close.
