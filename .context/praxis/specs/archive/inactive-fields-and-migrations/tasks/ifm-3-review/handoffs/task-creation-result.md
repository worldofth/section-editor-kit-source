# Task Creation Result — ifm-3-review

## Task Overview

- **ID**: ifm-3-review
- **Title**: Phase 3 review
- **Phase**: 3 — TS migration runner
- **Complexity**: 1hr
- **Dependencies**: ifm-3-1, ifm-3-2
- **What it accomplishes in context**: Closes Phase 3 with a
  structured review of `migrateAfterReconcile` + the failures
  buffer + the post-mount toast drain + the Playwright spec. The
  review uses the three-section spine (Code Findings / Lesson
  Recommendations / Template Catalogue Recommendations) extended
  with four Phase-3-specific appendices: Runner Purity Audit
  (eleven rule cases × input-mutation check), Buffer Atomicity
  Trace (four lifecycle steps), Wiring Trace (five trace items
  across main.tsx + App.tsx), and Playwright Multi-Layer Audit
  extended with a Phase-3-novel Layer 3 invariant (the
  synchronous reconcile-then-migrate invariant — the spec does
  NOT see the pre-migration state at any frame).

## Template Catalogue Patterns Referenced

- **Review**: adapted from `templates/review/phase-review.md`.
  Adaptations:
  - The three-section spine is preserved verbatim — Section 1
    (Code Findings) / Section 2 (Lesson Recommendations) /
    Section 3 (Template Catalogue Recommendations). The
    appendices live after Section 3, before the final
    Recommendation, under a single `## Phase 3-Specific
    Analyses` heading.
  - The phase-specific focus areas (13 enumerated) layer on top
    of the base template's analysis dimensions without competing
    with them. Each focus area names the file path, the
    invariant being audited, and the canonical severity for
    violations.
  - The Layer 3 invariant is novel for this phase — Phase 2's
    multi-layer audit had Layer 1 + Layer 2 only. The Layer 3
    framing extends the
    `playwright-spec-multi-layer-assertion-shape` lesson with a
    synchronous-state invariant clause. If the pattern surfaces
    in a third concrete task (Phase 5 or later), it earns
    catalogue codification.
  - The Appendix D format includes a `page.waitForTimeout` smell
    test — explicit instruction that no wait should be needed
    because the migrate step is synchronous. A spec author who
    instinctively adds a wait reveals a misunderstanding of the
    invariant.

- **Human-decision**: adapted from
  `templates/review/human-decision.md`. The canonical three-gate
  script is preserved (code findings, lessons, template
  catalogue). Adaptations:
  - The "Likely candidates" subsections under Decisions 2 and 3
    are specific to Phase 3 — they name the most plausible
    lesson and template recommendations the review might
    surface (atomic-buffer-drain lesson; predecessor-output
    pattern codification; Layer 3 invariant extension to the
    multi-layer lesson). The candidates are non-binding — they
    help the human predict what the review subagent might
    recommend, but the actual recommendations come from the
    review report.

- **Review-fix**: adapted from `templates/review/review-fix.md`.
  Minimal adaptation — the template is largely generic.
  Adaptations:
  - The Phase-3-specific inline-fix shapes section enumerates
    the most common remediation patterns (runner mutation
    rewrites, drain atomicity rewrite, migrate-call relocation,
    fallback addition, wrapper-shape detection restoration,
    hook nesting-level move, StrictMode shape correction, Layer
    3 invariant violation fix, Layer 2 readback addition,
    procedural rebuild fix, mock hoisting, premature
    abstraction inlining). Each names the expected file count
    and the canonical fix shape.

- **Documentation**: adapted from
  `templates/documentation/review.md` (the review-task variant).
  Adaptations:
  - Step 4 task-status update names the expected `next_task`
    (`ifm-4-1`) on clean close, and notes that Phase 5 (`ifm-5-1`)
    is also unblocked at this point — the orchestrator's
    priority logic typically picks lower phase numbers first.
  - Step 5 diagram evaluation references
    `architecture/reconciliation-flow.md` (the diagram ifm-3-2's
    documentation step is expected to flag STALE). The review's
    documentation step inherits the STALE flag if review-fix
    did not touch the relevant code, and re-evaluates if it did.

## Validations Rationale

Task validations: `[]` (empty).

Review tasks have no automated validation by design. The
review-fix step (when it runs) executes its own validation against
the commands in `commands.json`, and the documentation step
records the results. The review-task validations array stays empty
because there is no machine-checkable verdict for "the review
identified the right findings" — that judgement is the human's.

## Prompt Design Choices

- **Four appendices rather than three** (Phase 2 had three). The
  novelty is Appendix B (Buffer Atomicity Trace) — Phase 2's
  scope did not require a single-shot drain pattern, so atomicity
  was not a phase-specific concern. Phase 3 adds the buffer
  lifecycle as a first-class audit dimension because the
  StrictMode double-mount × single-toast guarantee depends on it.
- **Layer 3 invariant framing** introduces a new audit dimension
  to the Playwright multi-layer shape. The framing names what the
  invariant is (no pre-migration state observed at any frame),
  what code smell signals violation (`page.waitForTimeout`),
  and the canonical "first-assertion-is-the-migrated-state"
  pattern. If a future task hits the same invariant requirement
  (e.g., a pre-mount synchronous transform that must not be
  observable as a state transition), the Layer 3 framing carries.
- **The 13 focus areas** are exhaustive within the scope of the
  Phase 3 deliverables. The review subagent does not need to
  re-derive the audit dimensions from spec.md; the prompt
  enumerates them with canonical severity classification. This
  matches the discipline the ifm-3-1 and ifm-3-2 prompts use
  for test-case enumeration — pin the contract in the prompt so
  the auditor and the executor audit against the same list.
- **Critical findings explicitly enumerated** in Decision 1's
  BLOCK criteria: migrate folded into `reconcileValues`, missing
  `?? []` fallback, wrapper-shape detection regressed, non-atomic
  drain. These are the four "structurally fatal" Phase 3
  failure modes — naming them in the BLOCK criteria gives the
  human a fast-path to BLOCK without re-deriving severity.
- **Critical vs High vs Medium severities calibrated** against
  spec.md's invariants and the project's lesson catalogue:
  Critical = breaks core invariants that propagate to downstream
  phases (Phase 5 parity, Phase 6 mass migration), High = breaks
  StrictMode discipline or runner purity contracts, Medium =
  user-facing surface phrasing or layered-assertion gaps that
  would catch the same bug later, Low = documentation /
  audit-trail gaps without behavioural consequence.

### Context files chosen

None. The review subagent reads from the spec's existing
artefacts (tasks index, progress sessions, task-creation
handoffs, generator/evaluator/documentation handoffs, git diff,
the lessons index, the templates) — adding a static context file
to the review step would duplicate or compete with those inputs.

## Concerns and Risks

- **Layer 3 invariant is novel** — only one application data
  point. The review subagent may struggle to apply it correctly
  without a worked example. Mitigation: the prompt names what
  the invariant is, what code smell signals violation, and what
  the correct pattern looks like (first-assertion-is-migrated-
  state). If Phase 5 or later introduces a second concrete
  application, the pattern can be promoted to a lesson clause.
- **Atomic drain semantics depend on ifm-3-1** — Appendix B's
  buffer-atomicity audit is downstream of ifm-3-1's
  implementation. If ifm-3-1's drain is non-atomic, the
  StrictMode unit test in ifm-3-2 should have caught it. Risk:
  if both tasks shipped with non-atomic drain AND a fragile
  test that happened to pass, the review's appendix would
  catch it — but only by reading the source, not by re-running
  the test. The prompt directs the reviewer to read both the
  source AND the test for this case.
- **Diagram STALE flag carry-forward** — the
  `architecture/reconciliation-flow.md` diagram is expected to
  be STALE after Phase 3 (ifm-3-2's documentation step flags it).
  The review's documentation step's Step 5 needs to inherit the
  STALE flag if review-fix did not touch the wiring code, and
  re-evaluate if it did. Risk: the documentation agent treats
  STALE as a closeable issue when it is actually a
  carry-forward — the prompt names this distinction explicitly.
- **The runner's `target-is-array` reason language is not pinned
  by spec** — only the `target-missing` message is verbatim in
  FR-6. The review's "FR-6 verbatim toast message format" focus
  area applies only to `target-missing`. The `target-is-array`
  message is acceptable in any reasonable user-facing form; the
  reviewer should NOT flag it for verbatim mismatch with FR-6
  (because FR-6 does not specify it). The prompt names this
  explicitly to prevent over-flagging.

## Catalogue Notes for the Phase Review

- **Pattern observation**: The "test-case-enumeration-in-prompt"
  discipline (eleven cases for ifm-3-1's runner, six cases for
  ifm-3-2's drain hook) has worked across two tasks now. The
  enumeration is the contract the evaluator audits against —
  same list both sides reference. Worth promoting in the
  composition diagram from observation to standard recommendation
  for any task with a well-specified test surface.
- **Pattern observation**: The "predecessor-output static context
  file" shape now applies across three tasks (ifm-2-1, ifm-3-1,
  ifm-3-2). Each carries verbatim API surface from predecessors,
  absolute file paths, and quoted deviations. Worth promoting in
  the composition diagram from observation to standard
  recommendation for any task with non-trivial predecessor
  dependencies.
- **Possible new lesson candidate**: "Atomic single-shot buffer
  drain for pre-mount → post-mount data flow" — generalised from
  ifm-3-1's `drainFailures` shape + ifm-3-2's hook's atomic drain
  semantics. The pattern is: when a buffer is populated
  synchronously pre-mount and consumed post-mount, the consumer
  must drain in a single atomic call (`splice(0)`) so StrictMode
  double-mount produces N consumers, not 2N. The Phase 3 review
  may surface this as a Section 2 recommendation; the human
  decides whether to codify.
- **Possible weight adjustment**: `strict-mode-mounted-ref`
  (currently weight 2) is now cited in the lesson detail, the
  `useGlobalSectionOrphanReconciliation` source, and ifm-3-2's
  prompt/evaluator. Three citations across two specs may justify
  promotion to weight 3. The Phase 3 review's Section 2 may
  surface this.
