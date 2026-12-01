# Human Decision Prompt — ftc-8-review

This is the human-decision step of the Phase 8 review. It runs in the main conversation thread (not a subagent) because it requires live dialogue with the human.

This prompt adapts `.context/praxis/templates/review/human-decision.md`. The three-gate structure (Code Findings, Lessons, Template Catalogue) is preserved verbatim. The phase-specific framing below highlights the Phase 8 signals the human should weigh when deciding.

## Working Directory

`/data/projects/wp-component-editor/`. The review report lives at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-8-review.md`.

## Pre-Decision Context

Phase 8 is the largest implementation phase in this spec — two paired tasks (ftc-8-1 free, ftc-8-2 premium) collectively closing every kitchen-sink-coverage gap named by ftc-1-1's coverage table. The review has produced a structured report with the three-section spine + five Phase-8-specific appendices.

**The load-bearing Phase 8 signal is Appendix A (Cross-Task Pattern Consistency Audit).** Phase 8's coherence depends on ftc-8-1 and ftc-8-2 producing structurally consistent extensions. The human-decision step should weight Appendix A findings particularly heavily.

The second-most load-bearing signal is Appendix B (Kitchen-Sink Coverage Verdict). This is the structural close-the-loop with ftc-1-1's coverage table; any MISS row is a Phase 8 scope failure.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Walk through the report's Section 1 + Appendices A–E before deciding.

**Present findings from the review report here, grouped by severity** (the orchestrator extracts from `reviews/phase-8-review.md`):

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Phase 8-specific signals to weigh:**

- Appendix A: SILENT-DIVERGE rows are High findings (cross-task inconsistency without justification). JUSTIFIED-DIVERGE rows are informational. If Appendix A shows ALL MATCH, the cross-task contract held cleanly.
- Appendix B: MISS rows (table says ❌, fixture didn't close it) are High findings. FAIL rows (silent coverage gap — YAML claims the field but no assertion exercises it) are Critical findings.
- Appendix C (ftc-8-2 mu-plugin discipline): every FAIL is at the severity prescribed by Focus area F3 in the review prompt.
- Appendix D: silent reachability gaps (no annotation) are Medium findings; should-have-been-fixed-in-scope rows are Low findings.
- Appendix E: `baseline:true` failures that slipped through are Critical findings.

### Options

**APPROVE** — No code issues need fixing.

Use when:
- No Critical or High findings exist.
- All Appendix A rows are MATCH or JUSTIFIED-DIVERGE.
- All Appendix B rows are MATCH.
- Appendix C (if applicable) is all PASS.
- Appendix D reachability gaps are properly annotated or fixed in scope.
- Appendix E is empty (no `baseline:true` slipthroughs).

**REQUEST_CHANGES** — Issues need fixing.

Use when:
- One or more Critical / High findings can be remediated inline (e.g., a silent cross-task divergence is recorded retroactively with a generator-result handoff update; a missing field-type entry is added to the fixture; an env-gate violation is corrected in the mu-plugin).
- The remediation is bounded and does not require a new phase.

Note: "Fix all" means every severity level — High, Medium, AND Low. Do not skip Low findings unless explicitly scoping (e.g., "REQUEST_CHANGES: fix all Highs only").

**BLOCK** — Critical issues must be resolved immediately.

Use when:
- The coverage verdict (Appendix B) shows Critical FAIL rows where the YAML claims a field but no assertion exercises it (this is a silent coverage gap that requires re-work, not inline fix).
- The mu-plugin discipline is violated in a way that requires reverting the entire mu-plugin extension (e.g., the env-gate was bypassed).
- BLOCK is rare for Phase 8; prefer REQUEST_CHANGES.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 (Appendix A SILENT-DIVERGE), all Highs in Appendix B, and Mediums M1, M2")
- `BLOCK` — with a brief explanation

---

## Decision 2: Lessons

The review report may contain lesson recommendations in Section 2. Phase 8 lesson candidates that recur in retrospective from this kind of phase:

- A new lesson capturing the cross-task pattern-consistency contract (if the consistency check was load-bearing here and similar paired-task phases will recur in future specs).
- Weight adjustments for `cross-spec-test-helper-duplication-silent-drift` (if Phase 8's evaluator successfully caught a near-miss).
- A new lesson capturing the four-way schema parity audit (vs ftc-8-1's three-way) if it surfaced a near-miss in ftc-8-2.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Phase 8 template-catalogue candidates per ftc-8-1 + ftc-8-2's task-creation-result handoffs:

- A new `playwright-kitchen-sink-with-fixture.md` pattern codifying the two-source extension shape (chain-extension + structural fixture YAML edit). Both Phase 8 tasks combined `playwright-kitchen-sink.md` + `generator/general.md` for this — if a third such task lands in a future spec, the combination is canonical.
- A new `playwright-kitchen-sink-with-mu-plugin.md` pattern (the three-template combination from ftc-8-2). If future tasks need similar premium-fixture-with-mu-plugin shape, this codifies the pattern.
- A "Cross-Task Pattern Consistency" subsection inside `playwright-kitchen-sink.md` itself, for any future paired-task phase.
- A `references/mu-plugin-fixture-recipes.md` project-level reference if the fixture-instance-registration.md content recurs in non-kitchen-sink contexts.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — ...
T3: Skip
```

If no template catalogue recommendations: `No template catalogue recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator writes the human-decision handoff capturing the three decisions and routes flow accordingly:

- All three APPROVE → documentation step (skip review-fix).
- Any REQUEST_CHANGES → review-fix step (with the scoped change list), then documentation.
- Any BLOCK → mark the most relevant task as `failed`, documentation step records the blocked state.
