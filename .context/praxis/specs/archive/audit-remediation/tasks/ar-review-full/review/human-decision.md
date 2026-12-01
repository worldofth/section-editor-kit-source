# Human Decision — full-spec review (audit-remediation)

This step pauses the pipeline for human review of the full-spec review report. It runs in the main
conversation thread, not as a subagent. The orchestrator reads the review report
(`reviews/full-spec-review.md`), presents the findings inline across three sequential decision gates, and
writes the human-decision handoff from the human's responses. Complete all three gates before the
orchestrator routes to review-fix or documentation.

This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact.

## Decision 1: Code Findings

Present the review report's code findings grouped by severity, then the human chooses one option for the
set.

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 999-Specific Analyses appendix verdicts inline so the human sees them alongside the
severity findings, since at closure these are the load-bearing checks: the Dual-Write Retroactive Sweep
result (every phase 1–5 has a canonical `reviews/phase-{N}-review.md`; expected OK), the verify-then-act
contract re-affirmation, non-goal preservation across the whole spec (vendored shadcn, the three
`permission_callback` idioms, the `renderEnvelope`/`wce_extension_registry` comments, `ConfigFileManager`/
safety-H3, test-only/intentional/dynamic/vendored exports, and the deferred PHP-REST-error lesson all
untouched), the AVL closure disposition (A1/A2 terminal at Phase 5, A3 at Phase 2, A4 resolved now that
`boundary-safety-hardening` has landed), and the acceptance-criteria closure re-walk (each AC MET / PARTIALLY
MET / UNMET). A failed appendix check — a MISSING canonical review doc, a touched non-goal, an AVL row still
`Pending`, or an UNMET acceptance criterion — should be reflected as a corresponding Section 1 finding the
human is voting on.

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and goes to documentation to
  record the clean pass. Use when there are no Critical/High findings, every declared non-goal is untouched,
  the AVL is terminal, and all acceptance criteria are met.
- **REQUEST_CHANGES** — issues need fixing; the pipeline goes to the review-fix step. Note: "fix all" means
  every severity including Low — do not skip lows unless the human explicitly scopes which severities to
  address. The human may scope (e.g., "REQUEST_CHANGES: propagate the missing phase-3 canonical review doc
  and advance the A4 AVL row").
- **BLOCK** — a fundamental problem undermines the spec's goals and the spec must not close (e.g., a
  declared non-goal was materially modified, or a landed edit broke a validation gate at HEAD in a way that
  can't be resolved inline). The most relevant task is marked `status: failed`.

Response: reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES` (optionally specifying which
findings), or `BLOCK` (with what must be resolved).

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations, or "None". This spec authored two lessons
across its phases (the Phase 1 test-docker-exec discipline and the Phase 5 `ts-export-visibility-discipline`)
and bumped `subprocess-injection-via-args-array` to weight 3, so Section 2 may assess those authored/bumped
lessons (are their weights, categories, and summaries justified across the full-spec view) as well as
recommend any new cross-phase lesson the closure read surfaced (for example, a verify-then-act audit-cleanup
discipline observed across all five phases). For each recommendation: **Approve** (apply as written),
**Modify** (apply with specified changes), or **Skip**. Response format: `L1: Approve` / `L2: Modify — …` /
`L3: Skip`. If none: `No lesson recommendations — proceeding.`

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations, or "None". A full-spec review
aggregates task-design and template-usage patterns across all thirteen tasks, so plausible candidates
include a note on a generator/audit read-only-variant (Phase 5's no-edit sweep), an evaluator markdown-only
adaptation observation, or a create-next-tasks authoring pattern that recurred across phases. Present
whatever the report actually recommends. For each: **Approve**, **Modify**, or **Skip**. Response format:
`T1: Approve` / `T2: Modify — …` / `T3: Skip`. If none: `No template recommendations — proceeding.`

## The Closure-Phase Live-Regression sidebar does NOT apply

The base template carries a `## Closure-Phase Sidebar: Live-Regression Closure Verification` that fires only
when a closure-phase review covers a spec containing live-site reproduction work (named DO-NOT-REVERT posts,
an `agent-browser` browser-gate). `audit-remediation` has NO such tasks — it is TS/PHP hygiene verified by
Vitest, PHPUnit, and the TS gate. There is no deferred live-verification note in the review report to
resolve, and you should not manufacture one. Do not withhold APPROVE waiting on a live agent-browser pass;
the mechanical suite plus the holistic review IS the closure gate for this spec. (If, unexpectedly, the
review report does contain a live-verification deferral, that is itself a finding — flag it, because this
spec has no live-site surface that would have produced one.)

## After all three decisions

The orchestrator routes accordingly: Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for
code remediation; Decision 2 and Decision 3 Approve/Modify entries are applied (inline) by review-fix;
APPROVE with no other changes goes straight to documentation. "Fix all" in any decision means every item in
that category regardless of severity. Write the human-decision handoff recording each gate's verdict so
review-fix (if it runs) and documentation can consume the recorded scope without re-asking.
