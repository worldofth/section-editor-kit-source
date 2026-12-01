# Review — ifm-3-review: Phase 3 review

You are conducting a single-phase code review for Phase 3 of the
inactive-fields-and-migrations spec. This adapts
`templates/review/phase-review.md`. The three-section spine is
non-negotiable; phase-specific concerns are layered as appendices
after Section 3.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this
order**, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical /
   High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening,
   deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template
   additions, modifications, or selection-guidance updates)

These three sections are the spine. Section 2 and Section 3 must
NOT be subordinated to Section 1 or collapsed into a flat numbered
list of "things the report must include". Empty sections still keep
their headings — "No new lessons recommended" is a valid Section 2
outcome, but Section 2 must still appear.

Phase-3-specific concerns are layered as **appendices** under `##
Phase 3-Specific Analyses` after Section 3, before the final
Recommendation. See the appendix section below for the canonical
four appendices for this phase.

## Your Task

Review all changes made during Phase 3 of the
inactive-fields-and-migrations spec. Analyse every commit, file
change, and decision for quality, correctness, and consistency.
Generate a structured review report with findings categorised by
severity.

## Context

You are reviewing phase `3` of spec `inactive-fields-and-migrations`.
The spec directory is at
`.context/praxis/specs/inactive-fields-and-migrations`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read
   `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`.
   Phase 3 contains three tasks: `ifm-3-1` (`migrateAfterReconcile`
   + failures buffer), `ifm-3-2` (wiring + post-mount toast drain
   + Playwright spec), and `ifm-3-review` (this review). Note their
   IDs, statuses, complexity, deviations, and `lessons` fields.
   ifm-3-1's lessons array is empty in the global index; ifm-3-2's
   prescribed lesson is `post-mount-async-reconciliation`; universal
   lessons load via the harness.

2. **Progress sessions**: Read
   `.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml`.
   Filter the `sessions` array for entries whose `task_id` matches
   Phase 3 tasks (ifm-3-1, ifm-3-2, ifm-3-review). Read every
   matching session `.md` file in full — decisions, deviations,
   retries, reflections.

3. **Task-creation handoffs**: Read
   `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-3-1/handoffs/task-creation-result.md`
   and
   `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-3-2/handoffs/task-creation-result.md`
   to understand the task author's intentions (template selection,
   expected deviations, why the static-context files were
   structured as they were). Compare against actual execution.

4. **Previous review check**: Glob
   `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-3-review.md`
   and `phase-3-re-review.md`. If a previous report exists, this is
   a **re-review** — read the previous report and filter
   `progress/index.yaml` for sessions with `type: review-fix`
   related to Phase 3.

5. **Git history**: Run `git log --oneline` to identify Phase 3's
   start and end commits. Phase 2's closing commit is
   `74859393 [ifm-2-review]: chore - Close Phase 2 review (6
   findings fixed, lessons + templates updated)` — Phase 3 starts
   after that.

6. **Git diff**: Run `git diff <phase-3-start-commit>..HEAD` to see
   all changes. For re-reviews, scope to remediation commits.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` for
   summaries. Read the detail files for any lessons the review
   identifies as relevant to Phase 3's findings — in particular
   `post-mount-async-reconciliation.md` (the prescribed lesson for
   ifm-3-2), `strict-mode-mounted-ref.md` (weight 2 — load-bearing
   for the drain hook),
   `bundle-rebuild-precondition-for-typescript-regressions.md`
   (weight 5), `playwright-spec-multi-layer-assertion-shape.md`
   (weight 4), `mock-referential-stability.md` (weight 2),
   `out-of-scope-validation.md` (weight 5),
   `test-failures-never-out-of-scope.md` (weight 5),
   `handoff-runtime-read.md` (weight 5),
   `premature-abstraction.md` (weight 2).

8. **Spec context**: Read
   `.context/praxis/specs/inactive-fields-and-migrations/spec.md`
   FR-5 (TS migration runner), FR-6 (failure toast surfacing),
   the Architecture Overview "Reconcile→migrate composition" and
   "Failure buffering" subsections, and the Assumption Validation
   Log rows A6 and A7. The review must verify these requirements
   are met by the actual code.

9. **Config**: Read `.context/praxis/config/commands.json` for
   validation commands.

## How to Work

### Analysis Dimensions

Analyse all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorisation,
  input sanitisation, secrets exposure. (Limited scope for Phase 3
  — TS/React work only. The runner operates on already-trusted
  in-memory data; the failures buffer carries `MigrationRule`
  objects which come from author-trusted YAML.)
- **Type safety**: Violations or potential runtime errors from
  type mismatches. Particularly check `migrateAfterReconcile`'s
  return-shape annotation matches `reconcileValues`' return shape;
  `MigrationFailure` type's `reason` union is exhaustively handled
  in the toast format function; the `Path` type is imported via
  `import type` per verbatim-module-syntax.
- **Logic correctness**: Logic errors, edge cases not handled,
  off-by-one errors, race conditions. Particular focus: the
  eleven enumerated rule cases for the runner (move/delete ×
  source-in-lostValues vs in-values + target-missing /
  target-is-array / source-missing-no-op / multi-rule ordering /
  empty migrations / tabs traversal); the buffer atomicity
  contract (`drainFailures` returns + clears in one call); the
  StrictMode mountedRef shape in the drain hook (`{ current: true
  }` set at effect start, NOT `useRef(true)`); the
  `config.migrations ?? []` fallback in main.tsx; the wrapper-vs-
  flat hidden-input shape discrimination in the Playwright spec.
- **Pattern consistency**: Adherence to patterns established in
  the existing codebase. The runner must be a pure module mirroring
  `src/lib/sectionsDataLayer.ts`'s discipline (no side effects
  beyond the one tolerated buffer write; deterministic;
  immutable inputs). The drain hook must mirror
  `useGlobalSectionOrphanReconciliation`'s shape. The Playwright
  spec must mirror `tests/e2e/free/inactive-fields.spec.ts`'s
  multi-layer assertion shape and DnD-kit-aware locator
  conventions.
- **Performance**: Inefficiencies, unnecessary re-renders, O(n²)
  where O(n) would work. Limited scope here; the migration step
  runs once at mount and operates on small data.
- **Test coverage**: Missing tests for the runner's eleven cases,
  the buffer's drain atomicity, the hook's six cases (empty
  buffer, single failure × 2 reasons, multiple failures,
  StrictMode double-mount, source-missing fall-through), and the
  Playwright spec's two scenarios (happy-path + failure-toast).
- **Assumption Validation Log audit**: A7 (module-level buffer +
  post-mount drain pattern surfaces all reconciliation-time
  migration failures correctly under StrictMode) is primed to
  confirm at ifm-3-2. Verify the documentation step's Step 3a
  performed the row-status shift. If the row is still Pending
  despite ifm-3-2's evidence (unit test for StrictMode double-mount
  + Playwright failure-toast scenario both passing), that is a
  Low/Medium finding (audit-trail gap, not a code defect). A6
  (TS/PHP parity) may shift to a more specific intermediate
  status — verify per documentation handoff.

### Phase 3 Focus Areas

These are the concerns most likely to surface findings for this
phase. Audit them deliberately, not just incidentally:

1. **Reconcile→migrate composition shape**. `migrateAfterReconcile`
   runs in `src/main.tsx` between the existing `reconcileValues`
   call and the `<App>` mount — NOT inside `reconcileValues` or
   inside any React effect. The Architecture Overview's "Reconcile
   →migrate composition" section frames this as an external
   wrapper, not an internal step. Folding the migrate call into
   `reconcileValues` is a Critical finding (couples two unrelated
   operations, complicates testability, expands the reconciler's
   surface area — all rationale from the spec).

2. **Runner purity**. `migrateAfterReconcile` does NOT mutate its
   `values` or `lostValues` inputs or any nested object within
   them. The single tolerated side effect is the explicit
   `appendFailure` call into the module-level buffer. Verify by
   reading the runner source: it should use spreads / recursive
   object reconstruction. Verify also by reading the tests: at
   least one test should assert input identity preservation (e.g.,
   `expect(out.values).not.toBe(values)` for mutated branches
   confirms the return is a new object). A runner that mutates
   inputs in-place is a High finding (silent contract violation
   with the rest of the data layer).

3. **Buffer atomicity** (`drainFailures` shape). The drain operation
   must return the buffer's contents AND clear the buffer in one
   call. The canonical shape is `const out = buffer.splice(0);
   return out`. A two-step `[...buffer]; buffer.length = 0` is also
   acceptable. A shape that returns the buffer reference and then
   clears it (`return buffer; buffer.length = 0`) is wrong — the
   caller holds an empty array reference. Critical finding (this
   pattern is the load-bearing contract for the StrictMode
   double-mount producing one toast per failure rather than two).

4. **StrictMode mountedRef shape**. The drain hook uses
   `mountedRef = { current: true }` set at effect start, NOT
   `useRef(true)`. The latter only initialises on first render;
   StrictMode's unmount+remount sequence would leave the ref's
   `.current` as `false` after the first cleanup and suppress the
   second drain — wrong because the buffer is already empty after
   the first drain. The `strict-mode-mounted-ref` lesson is the
   canonical rule. Finding (High) if `useRef(true)` is used.

5. **FR-6 verbatim toast message format**. The format string for
   `target-missing` failures must match FR-6 verbatim:
   `Migration failed: target path \`<to>\` does not exist in the
   current config.` The backticks around the path are
   intentional (code-style quotation). Inspect the formatted
   string in the hook source. Verbatim divergence is a Medium
   finding (user-facing surface contract).

6. **`source-missing` is reserved but unused at v1**. The runner
   does NOT append `source-missing` failures. The reason slot
   exists in the `MigrationFailure` type for forward compatibility
   only. Verify by greping the runner for `'source-missing'` — it
   should appear only in the type declaration and the toast format
   function's defensive fall-through, NOT in any `appendFailure`
   call. A runner that emits `source-missing` is a Medium finding
   (over-eager case coverage; will confuse the toast surface with
   no-op-after-migration cases).

7. **The `config.migrations ?? []` fallback**. The migrate call
   in main.tsx must guard against `config.migrations` being
   `undefined`. Without the fallback, the runner receives
   `undefined` and either crashes or produces undefined behaviour.
   Critical finding (every existing config in the repo has no
   `migrations` key, so a missing fallback would break the
   production load path on the first deployment).

8. **Main.tsx wrapper-shape detection NOT regressed**. The
   wrapper-shape detection block at main.tsx (the lines that
   discriminate `{values, lostValues}` from flat-shape payloads)
   should be unchanged from before Phase 3 began. Compare via
   `git diff` against the Phase 2 close commit (74859393) for
   `src/main.tsx`. Any structural change to the detection block
   is a High finding (regression on ifm-1-3's deliverable).

9. **Playwright spec multi-layer assertion shape**. The spec at
   `tests/e2e/free/migrations-per-page.spec.ts` MUST have Layer
   1 (UI: toast surface / absence, migrated field value visible,
   InactiveFieldsPanel state), Layer 2 (hidden-input readback:
   parsed wrapper-vs-flat discrimination + assertions on
   `parsed.values` and `parsed.lostValues`), AND Layer 3 (the
   synchronous reconcile-then-migrate invariant — the spec does
   NOT see the pre-migration state at any frame). A spec missing
   any layer is a High finding for missing layers 1 or 2, Medium
   for missing layer 3.

10. **Bundle rebuild precondition**. The evaluator's Phase 1 must
    have run `npm run build:free && npm run build:premium` after
    the last TypeScript edit and before the Playwright dispatch.
    Verify by checking the evaluator handoff's mechanical-checks
    output. If the build command was not in the iteration loop's
    mechanical-checks (or if the bundle file timestamps on
    `site/web/app/plugins/wp-component-editor/dist/assets/main-*.js`
    are older than the generator's last `.tsx` edit), the
    Playwright dispatch ran against a stale bundle and the test's
    pass verdict is unreliable. Weight-5 lesson; High finding.

11. **Mock referential stability in hook test**. The
    `vi.mock('sonner', ...)` factory must return module-level mock
    objects, not inline objects rebuilt per test. Verify by
    reading the test file's mock setup. Inline mocks are a
    Low/Medium finding (`mock-referential-stability` weight 2).

12. **No premature abstraction in `src/lib/migrations/`**. The
    runner's internal helpers (path traversal of fieldConfigs,
    failure formatting, etc.) must be private to the runner
    module. If a `pathOptions.ts` or `ruleValidator.ts` or
    similar has been added under `src/lib/migrations/`, that is
    Phase 4's deliverable and a Medium finding for Phase 3
    (`premature-abstraction` weight 2).

13. **Drain hook location in AppContent (not App)**.
    `useMigrationFailureDrain()` lives in `AppContent`,
    immediately after the existing
    `useGlobalSectionOrphanReconciliation(config.fields)` call.
    NOT in `App` (outside `EditorStateProvider`). Finding if the
    call is at the wrong nesting level. (Note: technically
    `toast` from sonner is a free function and works regardless
    of provider nesting, but the precedent and mirror-symmetry
    constraint mean `AppContent` is the correct site.)

### Task Design Assessment

Read the task-creation-result handoffs for ifm-3-1 and ifm-3-2 and
compare task author intent against actual outcomes:

1. **Prompt effectiveness**: Did each generator produce what the
   task-creation reasoning intended? Did ifm-3-1's generator
   produce a pure module without React entanglement? Did ifm-3-2's
   generator follow the wiring-sites recommended architecture
   (Shape A hook + inline format function), or did it deviate
   substantively?
2. **Prompt issues**: Were generator struggles (visible in
   `process-reflection-generator.md` for each task) traceable to
   ambiguous instructions in the prompts? Cite specifics.
3. **Template catalogue usage**: Was `general.md` the right choice
   for ifm-3-1? Was `react-component.md` + the wiring-sites
   architectural-decision-context the right combination for
   ifm-3-2?
4. **Validations accuracy**: Were `[type-check, lint, test]`
   correct for ifm-3-1 (no build, no browser)? Were `[type-check,
   lint, test, browser]` correct for ifm-3-2 (browser yes, build
   captured by evaluator's Phase 1 not the array)?

Summarise per-task, then identify cross-task patterns. This
informs Section 3.

### Process Observations

Read `tasks/ifm-3-1/handoffs/process-reflection-generator.md`,
`process-reflection-evaluator.md`, and
`process-reflection-documentation.md` (once those exist), and the
same set under `tasks/ifm-3-2/handoffs/`. Aggregate friction
points and effective patterns. Use this to inform Section 1's
Process Observations subsection and Section 3's Specific
Recommendations.

### Template Evolution Analysis

Read `tasks/ifm-3-1/manifest.yaml` and
`tasks/ifm-3-2/manifest.yaml`. The customisations lists explicitly
name which templates were adapted and how. Compare against the
actual deliverables — were the customisations load-bearing, or
did the templates fit without them? Were any customisations
redundant?

Cross-task patterns to watch:
- Did both tasks use the predecessor-output static context shape
  the same way? Is the pattern stable across three+ tasks now
  (ifm-2-1, ifm-3-1, ifm-3-2) — worth promoting from "pattern
  observation" to "standard recommendation"?
- Did the test-case-enumeration-in-prompt discipline (eleven
  cases for ifm-3-1, six cases for ifm-3-2's hook) work? Any
  cases missed despite enumeration?

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks,
  crashes, authentication/authorisation bypass. Must be resolved
  before merging.
- **High** (`H{n}`): Type safety violations, missing error handling
  at system boundaries, logic errors, potential bugs. Should be
  fixed.
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases,
  suboptimal approaches. Worth addressing.
- **Low** (`L{n}`): Style preferences, minor optimisations,
  documentation improvements. Nice to have but still actionable.

Number findings sequentially within each severity: C1, C2, H1, H2,
M1, etc.

### Re-Review Verification

When a previous review report exists, for each previous finding:

- **RESOLVED**: Fix confirmed in the remediation diff
- **PARTIALLY_RESOLVED**: Attempted but incomplete
- **UNRESOLVED**: Not addressed in remediation commits
- **REGRESSED**: Fix introduced new problems

Also check whether remediation introduced any new issues not
present in the original review.

### Lesson Alignment Verification

For ifm-3-1, the global tasks index's `lessons` field is empty.
Universal lessons load via the harness. For ifm-3-2, the prescribed
lesson is `post-mount-async-reconciliation`. Verify by reading each
progress session's `### Lessons Applied` narrative and confirming
the code evidence matches:

- `post-mount-async-reconciliation` (load-bearing for ifm-3-2) —
  the drain hook must follow the post-mount shape, not be folded
  into the sync reconciler. Verify by reading the hook source AND
  confirming the migrate call in main.tsx is synchronous.
- `strict-mode-mounted-ref` (weight 2, load-bearing for ifm-3-2's
  drain hook) — the `{ current: true }` shape vs `useRef(true)`.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight
  5) — applied in ifm-3-2 between source edit and Playwright
  dispatch.
- `playwright-spec-multi-layer-assertion-shape` (weight 4) —
  applied in ifm-3-2's spec.
- `test-failures-never-out-of-scope` (weight 5) — any baseline-
  classified failure in either task's evaluator handoff that was
  passed through is a High finding.
- `premature-abstraction` (weight 2) — applied across both tasks.
- `handoff-runtime-read` (weight 5) — applied as a runtime-read
  discipline for predecessor API surfaces.

Where lessons were claimed as applied but the code contradicts
them: High finding. Where lessons were prescribed in the harness
but the progress session does not mention them despite being
load-bearing: Low/Medium finding (audit-trail gap).

### Running Validation

Run validations from `config/commands.json` and record:

- `cd /data/projects/wp-component-editor/ && npm run type-check`
- `cd /data/projects/wp-component-editor/ && npm run lint`
- `cd /data/projects/wp-component-editor/ && npm run test --`
- `cd /data/projects/wp-component-editor/ && npm run build:free`
- `cd /data/projects/wp-component-editor/ && npm run build:premium`

Optionally re-run the Playwright spec if you suspect the prior
dispatch was against a stale bundle:

- `cd /data/projects/wp-component-editor/ && npx playwright test tests/e2e/free/migrations-per-page.spec.ts --output test-results/migrations-per-page-review`

Capture exit codes and key error lines per check.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed
  later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. The
  human will run review-fix to address findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark
  the most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to
`.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-3-review.md`
(or `phase-3-re-review.md` if re-reviewing). The report has three
equally prominent sections — Code Findings, Lesson Recommendations,
and Template Catalogue Recommendations — followed by Phase
3-specific appendices, followed by the final decision.

```markdown
# Code Review: inactive-fields-and-migrations — Phase 3: TS migration runner

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file.ts | +50/-20 | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | |
| Lint | PASS/FAIL | |
| Tests | PASS/FAIL | X/Y passing |
| Build (free) | PASS/FAIL | |
| Build (premium) | PASS/FAIL | |
| Playwright (optional re-run) | PASS/FAIL/SKIP | wall-clock |

## What's Good
[Positive aspects — good patterns used, clean code, thorough tests, elegant solutions]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by
severity and numbered sequentially (C1, H1, M1, L1, etc.). All
severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Security vulnerabilities, data loss risks, crashes, authentication/authorization issues. Must be resolved before merging.]

### High (H)
[Type safety violations, missing error handling, logic errors, potential bugs. Should be fixed.]

### Medium (M)
[Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches. Worth addressing.]

### Low (L)
[Style preferences, minor optimisations, documentation improvements. These are equally actionable — do not skip.]

### Process Observations

#### Common Friction Points
[Issues reported in process-reflection-*.md files for ifm-3-1 and ifm-3-2]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific
recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For ifm-3-1: lessons array is empty in the global index; universal
lessons applied. For ifm-3-2: prescribed `post-mount-async-reconciliation`
plus universal lessons. Note where lessons were effective or
ineffective.]

### Suggested Actions
[Specific actionable suggestions, each with rationale:]
- New lessons: e.g., "atomic single-shot buffer drain for pre-mount
  → post-mount data flow" — generalised from ifm-3-1's
  `drainFailures` + ifm-3-2's hook shape. Confirm whether this is
  general enough to codify as a new lesson, or whether it is a
  clarification to `post-mount-async-reconciliation`.
- Weight adjustments: `strict-mode-mounted-ref` is cited in three
  places (the lesson, useGlobalSectionOrphanReconciliation, this
  prompt). Worth promoting from 2 → 3?
- Summary rewrites
- Deprecation suggestions
- Merge suggestions

Empty section is acceptable as "No new lessons recommended" — but
Section 2 must still appear.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template
catalogue evolution.

### Task Design Assessment
[For ifm-3-1: pure-module work; was `general.md` the right choice?
Were the eleven enumerated cases sufficient? For ifm-3-2: was
`react-component.md` + wiring-sites the right combination? Did the
Layer 3 invariant audit dimension work?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-3-1 | templates/base/standard-pipeline.yaml | 6 customisations | brief summary |
| ifm-3-2 | templates/base/standard-pipeline.yaml | 7 customisations | brief summary |

### Pattern Observations
- **Customisation candidates**: predecessor-output static context
  is now a pattern across ifm-2-1, ifm-3-1, ifm-3-2. Worth
  codifying explicitly in the composition diagram?
- **Test-case-enumeration-in-prompt** discipline: was it the right
  call? Did the enumeration successfully drive evaluator audit
  coverage?
- **Context removal candidates**: were both static context files
  load-bearing for ifm-3-2? Cite evidence from process reflection.
- **Optional step candidates**: N/A for standard pipeline tasks.
- **Handoff format candidates**: Did the generator-result handoffs
  capture deviations clearly across both tasks?

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description
- **Evidence**: ifm-3-1 / ifm-3-2 experienced X (cite progress
  session or handoff)
- **Rationale**: why this change would prevent the observed
  problem

Empty section is acceptable as "No template catalogue changes
recommended" — but Section 3 must still appear.

---

## Phase 3-Specific Analyses

Four appendices specific to Phase 3's deliverables. Layered after
Section 3, before the final Recommendation.

### Appendix A: Runner Purity Audit

For each of the eleven enumerated rule cases in
`src/lib/migrations/runner.test.ts`, confirm the test asserts (or
the runner source obviously demonstrates) that the input objects
are not mutated:

1. **Move from lostValues to a primitive in values** — input
   `lostValues` not mutated — Y/N. Input `values` not mutated
   (new object returned) — Y/N.
2. **Move from values to a primitive in values** — Y/N.
3. **Delete from lostValues** — Y/N.
4. **Delete from values** — Y/N.
5. **Source missing entirely (no-op return)** — Y/N. Buffer
   remains empty (no `'source-missing'` failure emitted) — Y/N.
6. **Target missing in fieldConfigs** — Y/N. Buffer has one
   `target-missing` failure — Y/N.
7. **Target is an array field** — Y/N. Buffer has one
   `target-is-array` failure — Y/N.
8. **Multi-rule chain (a→b then b→c)** — final state has `c`
   populated AND `a`+`b` absent — Y/N.
9. **Multi-rule with mixed success and failure** — first rule's
   effect preserved AND second rule's failure recorded — Y/N.
10. **Empty migrations array** — inputs returned structurally
    unchanged — Y/N.
11. **Dotted-path traversal into a tabs branch** — Y/N.

Any "N" is a High finding (missing test case or mutated input).
Cite file:line for each verification.

Additional verification: read `src/lib/migrations/runner.ts` and
grep for in-place mutation patterns — `delete`, `obj.x = y`, or
direct array index assignment on inputs. The runner should use
spreads, object reconstruction, or library helpers (e.g., immer
if introduced); direct mutation of input objects is a High
finding regardless of test coverage.

### Appendix B: Buffer Atomicity Trace

Trace the buffer's lifecycle:

1. **Append** — `appendFailure(failure)` pushes to the module-level
   buffer. Verify the buffer is a single module-scoped array
   (NOT a class instance, NOT inside a singleton wrapper) — Y/N.
   Verify the array is not exported directly (accessor functions
   only) — Y/N.
2. **Drain** — `drainFailures()` returns the current contents AND
   empties the buffer in a single call. Canonical shape: `const
   out = buffer.splice(0); return out`. Verify the source — Y/N.
   Verify the StrictMode double-mount unit test asserts that
   total `toast.error` calls equal failure count, not 2× count
   — Y/N.
3. **Peek** — `peekFailures()` returns the current contents
   WITHOUT clearing. Verify the source — Y/N. Verify the
   `peekFailures` return type is `readonly MigrationFailure[]`
   — Y/N.
4. **Test isolation** — `beforeEach` drains the buffer between
   tests to prevent cross-test pollution — Y/N.

Any "N" on append/drain/peek is a High finding. "N" on test
isolation is Medium.

### Appendix C: Wiring Trace

Trace the migrate call's wiring from main.tsx through to React:

1. **Main.tsx call-site**: `migrateAfterReconcile` is called
   between `reconcileValues` and the `<App>` mount — Y/N. The
   call passes `config.migrations ?? []` (with the nullish
   fallback) — Y/N. The runner's output (`migratedValues`,
   `migratedLostValues`) flows into the `<App>` props, replacing
   the previous `initialValues` / `initialLostValues` pass-through
   — Y/N.

2. **Wrapper-shape detection NOT regressed**: the discriminator
   block at main.tsx (the lines that parse the hidden-input value
   and discriminate `{values, lostValues}` vs flat shape) is
   unchanged from before Phase 3. Compare via
   `git diff 74859393..HEAD -- src/main.tsx` and verify the only
   changes are additions for the migrate step, NOT modifications
   to the existing discrimination logic — Y/N.

3. **App.tsx hook location**: `useMigrationFailureDrain()` is
   called inside `AppContent`, immediately after the existing
   `useGlobalSectionOrphanReconciliation(config.fields)` call
   — Y/N. NOT in `App` (outside EditorStateProvider) — Y/N.

4. **No EditorStateContext mutation from drain effect**: the
   drain effect calls `toast.error(...)` only. It does NOT call
   `setLostValues`, `removeSectionLostValue`, or any other
   context mutator — Y/N. (The runner's output flows through
   `initialLostValues` prop at mount; the post-mount drain only
   surfaces user-facing toasts.)

5. **StrictMode discipline**: the drain hook's effect body
   declares `const mountedRef = { current: true }` at the start
   of `useEffect`, NOT via `useRef(true)` outside the effect
   body — Y/N. The cleanup return sets `mountedRef.current =
   false` — Y/N.

Any "N" on main.tsx call-site or wrapper-shape detection is
Critical (regresses the core invariant). "N" on App.tsx hook
location or context mutation is High. "N" on StrictMode shape is
High.

### Appendix D: Playwright Multi-Layer Audit (with Layer 3 invariant)

Audit `tests/e2e/free/migrations-per-page.spec.ts` against the
multi-layer assertion shape extended with the Phase 3 sync
invariant:

- **Layer 1 — happy-path test**:
  - Migrated field's value visible at the destination handle —
    Y/N.
  - No toast surfaces (assert via timeout or explicit
    `expect(page.getByText('Migration failed')).not.toBeVisible()`)
    — Y/N.
  - InactiveFieldsPanel does NOT list the source handle (or, if
    the panel is absent, the absence is asserted) — Y/N.
- **Layer 1 — failure test**:
  - Toast surfaces with the FR-6 verbatim message format
    ("Migration failed: target path `<to>` does not exist in
    the current config.") — Y/N.
  - InactiveFieldsPanel still lists the source handle (no data
    destruction) — Y/N.
- **Layer 2 — happy-path readback**: hidden input parsed,
  wrapper-vs-flat discrimination applied, `parsed.values`
  contains the new handle, `parsed.lostValues` (if present) does
  NOT contain the old handle — Y/N each.
- **Layer 2 — failure readback**: parsed `lostValues` still
  contains the old handle, `parsed.values` does NOT contain the
  declared non-existent destination — Y/N each.
- **Layer 3 — synchronous invariant** (NEW for Phase 3): the
  happy-path test does NOT observe the pre-migration state at any
  frame. Specifically:
  - The spec's first assertion on the destination field reads its
    moved value, NOT empty / undefined — Y/N.
  - The spec's first assertion on the source handle (if any) is
    that it is absent, NOT that it is present-then-gone — Y/N.
  - No `page.waitForTimeout()` is used to "wait for migration to
    complete" — the migrate step is synchronous, so any wait is
    a code smell suggesting the author thought it was async —
    Y/N (no waits) is the correct answer.

- **Spec independence**:
  - No `test.describe.configure({ mode: 'serial' })` invocations
    — Y/N.
  - Each test creates and tears down its own fixture in try/
    finally — Y/N.
  - No shared `createdPostId` variable across tests — Y/N.

- **Cleanup**: spec restores any modified fixture via
  `git checkout -- <path>` in `afterEach` or `afterAll` — Y/N.

- **Bundle precondition**: Playwright dispatched after `npm run
  build:free && npm run build:premium` in the most recent
  iteration loop — Y/N (verify via evaluator handoff and
  `dist/assets/main-*.js` timestamps).

Any "N" on Layer 1 happy-path/failure items: Medium finding. Any
"N" on Layer 2 items: High finding. Any "N" on Layer 3 invariant:
Medium finding (the sync invariant is the canonical Phase 3
quality bar). Any "N" on spec independence, cleanup, or bundle
precondition: High finding.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Changes are sound, minor issues can be addressed
  later
- **REQUEST_CHANGES**: Issues need to be fixed before merging
- **BLOCK**: Critical issues must be resolved immediately
```
