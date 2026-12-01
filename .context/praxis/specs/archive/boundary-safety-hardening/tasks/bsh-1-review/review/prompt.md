# Review — bsh-1-review: Phase 1, Pro-plugin REST boundary hardening

Conduct a single-phase code review of Phase 1 of the `boundary-safety-hardening` spec. Phase 1 is one
implementation task, `bsh-1-1`: a coordinated boundary-honesty fix (H1 + H2 + H5 + XOR) in
`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` plus premium PHPUnit
regression coverage. Produce a structured review report as the handoff artifact.

This prompt adapts the canonical phase-review methodology. The three-section spine and the pre-spine
headers below are the structural contract — honour them verbatim. The phase-specific focus areas in
"Phase 1 Focus" layer ON TOP of the spine (as Section 1 subsections or as the appendix), they do not
replace or flatten it.

## The three-section spine — non-negotiable

The report has three equally prominent sections, in this order, followed by the final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical `C{n}` / High `H{n}` / Medium `M{n}`
   / Low `L{n}`)
2. **Section 2 — Lesson Recommendations** (new lessons, weight adjustments, summary rewrites,
   deprecations, merges — or "no new lessons recommended" with rationale; the section still appears)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or
   selection-guidance updates)

Do not collapse these into a flat numbered list, do not subordinate Section 2 or 3 under Section 1,
and do not omit a section because it is empty (an empty section keeps its heading and states the
null result). Section 2 must carry its two sub-headers (`### Prescribed vs Applied Analysis`,
`### Suggested Actions`); Section 3 must carry its four (`### Task Design Assessment`,
`### Manifest Summary` with the table, `### Pattern Observations`, `### Specific Recommendations`).

The pre-spine headers, in order before Section 1, are also mandatory: `## Summary`,
`## Changes Overview` (file table), `## Validation Results` (check table), `## What's Good`.

## Context loading

1. `tasks/index.yaml` — the `bsh-1-1` entry (status, complexity, `deviations`, `lessons`:
   `handoff-runtime-read`, `premium-suite-default-test`, `test-failures-never-out-of-scope`).
2. `progress/index.yaml` — filter for `bsh-1-1` sessions; read every matching `session-*.md` for the
   narrative (deviations, retries, lessons-applied, the XOR-expression decision).
3. `tasks/bsh-1-1/handoffs/task-creation-result.md` — the task author's intent (template choices,
   validations rationale, named concerns) to assess against actual execution.
4. `tasks/bsh-1-1/handoffs/` — the generator-result, evaluator-result, and `process-reflection-*.md`
   files for what was implemented, what validated, and any friction.
5. `tasks/bsh-1-1/manifest.yaml` — template provenance for the Manifest Summary.
6. `spec.md` — Requirements, Acceptance Criteria, Architecture Overview (the over-surfacing
   guardrail), and the Assumption Validation Log (A1 is the row this phase reality-tests).
7. `project-plan.md` — Phase 1 task description, gotchas, and the deviation budget.
8. `.context/praxis/templates/composition-diagram.md` — the catalogue, to assess template usage.
9. `lessons/index.yaml` plus the detail files for `bsh-1-1`'s three prescribed lessons.
10. `config/commands.json` — validation commands.
11. Git: `git log --oneline` to find Phase 1's commit(s); `git diff <phase-start>..HEAD` for the
    changes (scope to remediation commits if this is a re-review and a prior report exists).

## How to work

Review the diff across the standard dimensions (security, type/logic correctness, pattern
consistency, performance, test coverage). Run the validation gate from `config/commands.json`
(`make test`) and record the result in the Validation Results table — confirm it reflects **both** PHP
suites, since the regression coverage lands in the premium suite (lesson `premium-suite-default-test`).
A red gate is a finding, never a pass, regardless of cause (lesson `test-failures-never-out-of-scope`).

Perform the lesson-alignment verification for `bsh-1-1`: what was prescribed
(`handoff-runtime-read`, `premium-suite-default-test`, `test-failures-never-out-of-scope`), what the
progress session reports applying, and what the code/test evidence shows. Flag discrepancies. In
particular confirm `handoff-runtime-read` shows in the generator's record as each site being
re-located by identifier (the ground-truth line numbers were snapshots), not edited at frozen lines.

### Phase 1 Focus — layer these on top of the spine

These are Section 1 subsections where they produce code-level findings, routed to Section 2/3 where
lesson- or catalogue-flavoured, or rendered as the `## Phase 1-Specific Analyses` appendix (after
Section 3, before the Recommendation) where they are phase-scoped verifications the spine does not
otherwise surface. Do NOT list them as top-level peers of the three sections.

- **A1 reality-test (the phase's Review Trigger).** The spec defers confirmation of assumption A1 —
  *`error_log` with the `[WCE]` prefix is the correct server-side diagnostic sink for the H1
  handlers* — to this review. Assess the evidence: does the H1 implementation mirror the in-repo
  `error_log(sprintf('[WCE] …'))` idiom faithfully; do the premium tests confirm the log fires on the
  failure path; is `error_log` the right sink versus an alternative (a dedicated logger, a WP hook)?
  Render the A1 verdict in the appendix (Confirmed / Refined / Challenged) with the evidence cited.
  If A1 is confirmed and the `bsh-1-1` documentation step did not already advance the spec.md AVL row,
  that gap is a Medium finding (the AVL row is the contract; a now-confirmed assumption left at
  `Pending` is a documented miss).
- **Wire-message immutability audit.** Independently confirm in the diff that NO H1 handler leaks
  `$e->getMessage()`, `$wpdb->last_error`, or any SQL fragment to its `WP_Error` wire message — the
  detail goes to `error_log` only, the wire message stays byte-identical to HEAD. A leak is Critical.
  This is the spec's central over-surfacing guardrail; verify it held.
- **Capturing-catch restore (H1c).** Confirm `handleDeleteGlobalSection`'s catch is the capturing
  `catch (\RuntimeException $e)` form and `$e` is referenced only after the restore (an unrestored
  reference is a fatal). Confirm a test exercises the delete failure path.
- **Args-layer XOR expression assessment.** The XOR (`section`/`content-type` exactly-one) precondition
  cannot cleanly be expressed per-arg. Assess where it landed — per-arg vs a route-level
  `validate_callback` — and confirm (a) the runtime guard returning `rest_migrations_ambiguous_scope`
  / `rest_migrations_missing_scope` (status 400) is still present and authoritative, and (b) if a
  route-level `validate_callback` was added, it returns the same error codes + 400 so behaviour is
  identical. If this landed as a deviation, confirm it is recorded in the task's `deviations` and the
  progress session, and assess whether it was correctly classified as in-scope (the plan pre-approved
  it). H2's `minimum` + `rest_validate_request_arg` and H5's optional-arg absence-safety belong in
  this analysis too.
- **Premium-suite coverage actually ran.** Confirm the H1/H2/H5/XOR regression tests are in the
  premium suite and were discovered + executed (not silently skipped behind a free-only gate). If the
  evaluator used `--testdox`/`--list-tests` to confirm discovery, note it; if not, assess whether the
  reported test count plausibly includes the premium suite.

### Task design and template evolution

Compare `bsh-1-1`'s `task-creation-result.md` intent against execution: did the `coordinated-fix`
generator template, the PHP-only-adapted evaluator, and the `deviation` documentation variant fit the
task shape? Was the sweep-table discipline followed? Were the validations correct and complete? Read
the `process-reflection-*.md` files and aggregate friction into Process Observations. Surface
template-catalogue recommendations in Section 3 with template path, proposed change, evidence (task
ID + specific observation), and priority. Populate the Manifest Summary table from `manifest.yaml`.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale. APPROVE if the
changes are sound (minor issues deferrable); REQUEST_CHANGES if findings should be fixed before the
phase is considered done; BLOCK only for a Critical (e.g. a confirmed wire-leak or a fatal in a write
handler) — in which case name the most relevant task to mark `failed`.

## Output

Save the report to `{spec_path}/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior
report exists — preserve the original). Then write a brief process reflection to
`handoffs/process-reflection-review.md` per `handoff/process-reflection.md`.
