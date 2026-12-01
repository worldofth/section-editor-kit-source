# Phase 1 Review — Pro-plugin REST boundary hardening (bsh-1-review)

**Spec**: boundary-safety-hardening
**Phase**: 1 (single implementation task `bsh-1-1`)
**Commit reviewed**: `80df5b4f` (parent `1592089e`)
**Reviewer**: bsh-1-review
**Date**: 2026-06-29

## Summary

Phase 1 closes five high-severity boundary-honesty findings (H1a/b/c, H2, H5) plus the
co-located XOR-medium in one production file,
`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, with regression
coverage in two premium PHPUnit files. The work is exactly what the spec and plan prescribe:
additive observability and additive `args` declarations, landing inside pre-existing in-repo
idioms, with no refactor and no change to wire/response shape.

The central guardrail — the over-surfacing prohibition — held cleanly. Every H1 handler logs
`$e->getMessage()` to `error_log` only; the `WP_Error` wire messages are byte-identical to
HEAD (the diff shows zero edits to those lines), and the H1 tests independently pin this by
seeding SQL-flavoured exception messages and asserting they never reach the wire. The delete
handler's non-capturing catch was correctly restored to capturing before `$e` is referenced.
The validation gate is green across both PHP suites, and the regression coverage lands in the
premium suite as required.

The one deviation (XOR expressed at the route level rather than per-arg) was pre-approved in
the plan, is correctly recorded in `tasks/index.yaml` deviations and the progress session, and
was verified by the generator (iteration 2) to be an active enforcement layer rather than inert
documentation. Assumption A1 is **Confirmed** and the documentation step already advanced the
spec.md AVL row, so no AVL-gap finding applies.

No Critical or High findings. Recommendation: **APPROVE**.

## Changes Overview

| File | Change | Lines |
|------|--------|-------|
| `…/wp-component-editor-pro/includes/RestController.php` | H1a/b/c `error_log` + capturing-catch restore; H2 `minimum`+`validate_callback`; H5 `section_path` arg; XOR route-level `validate_callback` + dispatch-chain comment | +77 |
| `…/wp-component-editor-pro/tests/RestControllerTest.php` | H1 regression tests (3) with `error_log` capture + wire-immutability assertions | +256 |
| `…/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` | H2 (2), H5 (3), XOR (4) schema + behaviour tests; iter-2 methods-array normalisation fix | +255 |
| `…/specs/boundary-safety-hardening/spec.md` | AVL row A1 → Confirmed | 2 |
| `…/specs/…/progress/` + `tasks/index.yaml` + handoffs | Session 001, index updates, handoff artifacts | bookkeeping |

## Validation Results

`make test` was re-run by this review (`config/commands.json` → `php-test`). Both PHP suites
ran and passed; exit code 0.

| Check | Status | Notes |
|-------|--------|-------|
| php-test (`make test`) | PASS | Free: 459 tests / 1388 assertions (1 skipped). Premium: 254 tests / 1353 assertions / 0 failures. Exit 0. Both suites confirmed run (premium suite is where bsh-1-1's regression coverage lands). |
| type-check | N/A | No TypeScript change in Phase 1. |
| lint | N/A | No TypeScript change. |
| test (Vitest) | N/A | No TypeScript change. |
| build | N/A | No TypeScript change. |
| browser | N/A | Server-side observability + schema declaration; no UI flow. |

The gate is GREEN. The premium suite was confirmed to run (not skipped behind a free-only
gate): the `make test` recipe runs the free suite, then runs the premium suite with
`WP_TESTS_LOAD_WPCE_PRO=1` against `../wp-component-editor-pro/tests`, and the premium summary
line (`OK (254 tests, 1353 assertions)`) was observed in this review's own run. The 1-skipped
in the free suite is pre-existing and unrelated to this diff.

## What's Good

- **Over-surfacing guardrail held perfectly.** All three H1 handlers log to `error_log` only;
  wire messages are byte-identical to HEAD. The H1 tests are unusually rigorous — they seed
  exception messages containing SQL-like detail (`'WPDB insert returned false: some-sql-detail'`)
  and assert with `assertStringNotContainsString('WPDB', …)` that this never reaches the wire,
  alongside asserting the `[WCE]`-prefixed log fired. Both branches are pinned per handler.
- **Capturing-catch restore is correct and test-guarded.** `handleDeleteGlobalSection` now uses
  `catch (\RuntimeException $e)` and references `$e` only after restoration; the delete-path test
  doubles as a fatal detector (an unrestored `$e` would fatal before the log write, leaving an
  empty log file the assertion would catch).
- **`error_log` idiom fidelity.** All three handlers mirror the in-repo
  `error_log(sprintf('[WCE] … failed: %s', $e->getMessage()))` house idiom (the
  `wp_save_post_revision` log) — assumption A1 confirmed against real precedent.
- **H2 load-bearing pairing is present.** `post_id` carries both `'minimum' => 1` and
  `'validate_callback' => 'rest_validate_request_arg'`; the negative-value test explicitly pins
  that `absint` alone would have silently coerced `-5 → 5`.
- **H5 absence-safety is explicit.** The `section_path` `validate_callback` returns `true` on
  `null` before any shape check; an absent-path success test (200) and a wrong-shape rejection
  test (400) cover both branches.
- **Defence-in-depth preserved.** The handler's runtime XOR guard is left unchanged and
  authoritative; the route-level callback uses identical error codes, so behaviour is identical
  whichever layer rejects first.
- **Sweep discipline followed.** The generator handoff embeds a full candidate/decision/reason
  sweep table covering the six target sites plus adjacent read-only/write-path/`apply-all` sites,
  each re-located by identifier (lesson `handoff-runtime-read`).
- **Test failures fixed at root cause, not papered over.** The iter-1 schema-introspection
  failures (WordPress `methods`-array normalisation) were fixed by correcting the test idiom
  (`isset($handler['methods']['POST'])`), not by deleting or weakening assertions.

## Section 1 — Code Findings

No Critical, High, or Medium findings.

### Low

**L1 — `section_path` rejection reuses `rest_invalid_param` without a more specific code.**
The `section_path` shape-check `validate_callback` returns `WP_Error('rest_invalid_param', …)`.
That is a reasonable, WordPress-conventional choice and the wrong-shape test only asserts on the
400 status (not the code), so there is no contract risk. A dedicated code (e.g.
`rest_migrations_invalid_section_path`) would aid client-side discrimination, but this is purely
cosmetic and explicitly deferrable. No action required for phase sign-off.

**L2 — H1 test helper duplication (`makeThrowingRepo_create/update/delete`).** Three near-
identical anonymous-class factory helpers differ only in the overridden method. This is
acceptable at N=3 with no observed drift (cf. lesson `cross-spec-test-helper-duplication-silent-drift`:
extraction trigger is first observed drift, not N=3 itself). Informational only; no change
warranted now.

## Section 2 — Lesson Recommendations

### Prescribed vs Applied Analysis

`bsh-1-1` prescribed three lessons. All three were applied, and the code/test evidence confirms
each independently:

| Lesson (weight) | Session reports | Code/test evidence | Verdict |
|-----------------|-----------------|--------------------|---------|
| `handoff-runtime-read` (5) | Each site located by function name / route string; file had drifted from the spec-authoring snapshot line numbers. | Generator sweep table records actual current locations (handlers ~825/898/945; routes ~305/349) distinct from the spec's snapshot lines (728/791/872) — confirming sites were re-located, not edited at frozen lines. | **Applied — confirmed.** Matches the prompt's required check exactly. |
| `premium-suite-default-test` (2) | All regression tests land in the premium suite; gate runs both suites unconditionally. | This review's `make test` run shows the premium suite executing (`WP_TESTS_LOAD_WPCE_PRO=1 … ../wp-component-editor-pro/tests`) and reporting 254 tests / 1353 assertions. Discovery was confirmed by the evaluator via `--testdox --filter`. | **Applied — confirmed.** Premium suite demonstrably ran, not skipped. |
| `test-failures-never-out-of-scope` (5) | Iter-1's 2 failures were root-caused (WP methods normalisation) and fixed, not weakened. | Iter-1 evaluator returned `iterate` (red gate, never a pass); iter-2 fixed root cause; final gate green. | **Applied — confirmed.** Red gate was correctly held as a blocker. |

No discrepancies between prescribed, reported, and evidenced.

### Suggested Actions

No new lessons recommended, and no weight adjustments, summary rewrites, deprecations, or merges
are warranted. Phase 1 is a clean, single-task, single-file application of three already-mature
lessons; it reinforces them but surfaces no new generalisable pattern that the existing 61-lesson
catalogue does not already cover.

Two observations worth noting (informational, not recommendations):
- The generator's process reflection notes the prompt left the `error_log`-capture mechanism
  under-specified ("read the suite first" when the suite had no existing pattern). This is a
  prompt-authoring smoothness item, not a lesson — captured in Section 3 as a template note.
- The WordPress `get_routes()` `methods`-normalisation gotcha (`['POST' => true]` associative
  keying, so use `isset()` not `in_array()`) cost one iteration. The evaluator flagged it as a
  candidate lesson. It is narrow (REST introspection-test authoring) and is already documented
  inline in the test comments; it does not meet the threshold for a standalone catalogue lesson
  but is a good candidate for a one-line note in the REST-endpoint generator template (Section 3).

## Section 3 — Template Catalogue Recommendations

### Task Design Assessment

`bsh-1-1`'s `task-creation-result.md` intent matched execution well. The `coordinated-fix`
generator template was the right backbone for "multiple findings, one file, shared root cause":
the sweep-table discipline it enforces is exactly what guarded against the "fix the obvious one,
miss the sibling" failure mode, and the handoff carries a complete sweep table. The PHP-only-
adapted evaluator (TS checks stripped to N/A, browser phase removed, Docker preflight +
`--testdox`/`--list-tests` discovery retained) fit the PHP-only shape correctly and caught the
iter-1 regression. The `deviation` documentation variant was the right call — the plan pre-flagged
the XOR-at-args expression as the likely in-scope deviation, and the documentation step recorded
it faithfully in both the deviations array and the session. Validations (`[php-test]`) were
correct and complete; the four TS/browser checks were correctly omitted as non-applicable.

### Manifest Summary

| Manifest field | Value |
|----------------|-------|
| Base | `templates/base/standard-pipeline.yaml` |
| Generator | `templates/generator/coordinated-fix.md` |
| Evaluator | `templates/evaluator/prompt.md` (PHP-only adaptation: TS checks stripped → N/A, browser removed, Docker preflight + named-test discovery + premium-suite enforcement retained) |
| Documentation | `templates/documentation/deviation.md` (XOR route-level pre-flagged as the one likely in-scope deviation) |
| Customisations | `{working-directory}` substituted literal in evaluator; generator self-contained with annotated runtime-read list (target + ground-truth + two test harnesses), `context` array left empty per self-contained-prompt pattern |

### Pattern Observations

The pipeline executed cleanly: generator tool-call friction was minimal (all Edits first-attempt;
full-file reads located all sites first pass), the evaluator's two-iteration cycle was textbook
(precise iter-1 root-cause → minimal iter-2 fix → green), and the documentation step had zero
friction. The two friction points both concern WordPress-REST-internals knowledge the generic
templates do not encode: (1) `error_log`-capture mechanism for tests, and (2) route-level
`validate_callback` dispatch + `get_routes()` `methods`-normalisation. Both cost one discovery
round-trip / one iteration respectively. Neither is a template defect; both are candidates for a
small REST-specific note.

### Specific Recommendations

| Template | Proposed change | Evidence | Priority |
|----------|-----------------|----------|----------|
| `templates/generator/rest-endpoint-php.md` (and/or `coordinated-fix.md` when target is REST) | Add a short "WordPress REST gotchas" note: (a) `get_routes()` normalises `methods` to an associative array (`['POST' => true]`) — introspection tests must use `isset($handler['methods']['POST'])`, never `in_array('POST', …)`; (b) route-level `validate_callback` is the supported landing for cross-arg constraints, fires via `has_valid_params()`, and receives the full `WP_REST_Request`. | bsh-1-1 iter-1 burned one iteration on (a); generator process reflection logged one discovery round-trip on (b). | Low–Medium |
| `templates/generator/coordinated-fix.md` (or a PHP-test sub-note) | When the task adds `error_log` and asserts on it, specify the capture mechanism (`ini_set('error_log', $tmp)` + `try/finally` restore) rather than "read the suite first", which fails when the suite has no existing pattern. | Generator process reflection: one search round-trip confirming no existing pattern existed. | Low |

These are low-priority smoothness improvements; nothing about the current template selection was
wrong for this task.

## Phase 1-Specific Analyses

### A1 reality-test (the phase's Review Trigger) — **Confirmed**

The spec deferred confirmation of A1 (`error_log` with the `[WCE]` prefix is the correct
server-side diagnostic sink for the H1 handlers) to this review. Evidence:

- **Idiom fidelity**: All three H1 handlers use `error_log(sprintf('[WCE] … failed: %s', $e->getMessage()))`,
  mirroring the pre-existing in-repo `wp_save_post_revision` failure log (the `[WCE]` house
  prefix). The idiom is established convention, not a new mechanism.
- **Failure-path coverage**: The three premium H1 tests confirm the log fires on the failure
  path — each redirects `error_log` to a temp file via `ini_set`, dispatches a request against a
  repository stub that throws `RuntimeException`, and asserts the log contains both `[WCE]` and
  the exception message.
- **Sink appropriateness**: `error_log` is the correct sink here versus alternatives. A dedicated
  logger or a WP hook (e.g. an `admin_notices` surface) would over-couple a server-side diagnostic
  to a new mechanism and risk surfacing detail operator-side, contradicting the over-surfacing
  guardrail; `error_log` keeps full detail server-side and matches the existing house pattern. The
  spec's principle is "no new mechanism", and `error_log` satisfies it.

**Verdict: Confirmed.** The documentation step already advanced the spec.md AVL row for A1 from
`Pending` to `Confirmed` (verified in current `spec.md`), so there is **no** AVL-gap Medium
finding — the contract is up to date.

### Wire-message immutability audit — **clean (guardrail held)**

Independently confirmed in the diff: no H1 handler appends `$e->getMessage()`, `$wpdb->last_error`,
or any SQL fragment to its `WP_Error` wire message. The diff shows the three `error_log(...)` lines
added *before* the existing `return new \WP_Error(...)` blocks, with **zero** edits to the
`WP_Error` message/code/status lines — the wire messages (`Failed to create/update/delete global
section`, code `rest_global_section_internal_error`, status 500) are byte-identical to HEAD. The
H1 tests reinforce this by seeding SQL-like detail into the thrown exception and asserting it is
absent from the wire body. **No leak. No Critical finding.**

### Capturing-catch restore (H1c) — **correct, test-exercised**

`handleDeleteGlobalSection`'s catch is the capturing `catch (\RuntimeException $e)` form (the diff
shows `- } catch (\RuntimeException) {` → `+ } catch (\RuntimeException $e) {`), and `$e` is
referenced only after the restore, on the `error_log` line. No unrestored reference exists, so no
fatal. The delete-path test (`test_handleDeleteGlobalSection_logs_runtime_exception_and_returns_generic_500`)
exercises this path and asserts the log fired — which would fail (empty log) if a non-capturing
catch had fatally aborted before the write.

### Args-layer XOR expression assessment — **route-level, authoritative runtime guard preserved**

The XOR landed as a route-level `validate_callback` (not per-arg), which is the correct landing —
per-arg callbacks receive only `($value, $request, $key)` and cannot see sibling args. Both
required conditions are satisfied:

- **(a)** The handler's runtime guard returning `rest_migrations_ambiguous_scope` /
  `rest_migrations_missing_scope` (status 400) is present and unchanged (left authoritative for
  defence-in-depth per the brief; the diff does not touch `handleMigrationsPreview`).
- **(b)** The route-level `validate_callback` returns the **same** two error codes at status 400,
  so behaviour is identical whichever layer rejects first. The generator (iter-2) traced the
  WordPress dispatch chain (`dispatch()` → `has_valid_params()` → `$attributes['validate_callback']($request)`)
  and confirmed the callback is an *active* enforcement layer, not inert documentation; the XOR
  behaviour tests pass, demonstrating it fires.

The deviation is correctly recorded in `tasks/index.yaml` (`deviations: [xor-route-level-validate-callback]`)
and in the progress session, and was correctly classified as in-scope — the plan's Deviation
Budget pre-approved exactly this. H2's `minimum` + `rest_validate_request_arg` pairing and H5's
optional-arg absence-safety (both covered above) round out the args-layer work; all three are
present and correct.

### Premium-suite coverage actually ran — **confirmed**

The H1/H2/H5/XOR regression tests are in the premium suite (`wp-component-editor-pro/tests/…`) and
were discovered and executed, not silently skipped. The evaluator (iter-2) used `--testdox --filter`
to confirm the two previously-failing schema-introspection tests now pass, and this review's own
`make test` run shows the premium suite executing under `WP_TESTS_LOAD_WPCE_PRO=1` with 254 tests /
1353 assertions — a count consistent with the new tests being included (up from 254/1350 in iter-1,
the +3 assertions being the two introspection tests now running their full bodies rather than
aborting at `assertNotNull`).

## Recommendation: APPROVE

The changes are sound and complete. The over-surfacing guardrail held (no wire leak — would have
been Critical/BLOCK), the delete-handler catch is correctly capturing and test-guarded (no fatal —
would have been Critical/BLOCK), both PHP suites are green with the regression coverage demonstrably
running in the premium suite, all three prescribed lessons are applied and evidenced, the single
deviation was pre-approved and properly recorded, and assumption A1 is Confirmed with the spec.md
AVL row already advanced. The only findings are two cosmetic/informational Lows, both explicitly
deferrable. Phase 1 is complete and ready to proceed.
