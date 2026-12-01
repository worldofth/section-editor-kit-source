---
task_id: ftc-8-review
authored_by: opus
authored_at: 2026-05-27
phase: 8
---

# Task Creation Result — ftc-8-review

## Task overview

- **ID**: ftc-8-review
- **Title**: Phase 8 review
- **Phase**: 8 — Extend Kitchen-Sink
- **What it accomplishes**: Reviews Phase 8's two implementation tasks (ftc-8-1 free-tier + ftc-8-2 premium-tier kitchen-sink extensions) holistically. The load-bearing Phase 8 signal is cross-task pattern consistency — the review ensures the two tasks produced a coherent kitchen-sink extension, not two divergent ones. Closes the loop with ftc-1-1's coverage table via the Kitchen-Sink Coverage Verdict appendix. Audits the mu-plugin extension discipline (env-gate, idempotency, cross-source parity) introduced by ftc-8-2.

## Template catalogue patterns referenced

### Review pipeline (4 prompts: review + human-decision + review-fix + documentation)

#### `review/prompt.md` adapts `templates/review/phase-review.md`

The master template's three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim with equal prominence. Phase-specific dimensions are layered as **five appendices after Section 3** per the canonical Phase 4 / Phase 7.5 worked-example pattern:

- **Appendix A — Cross-Task Pattern Consistency Audit**: the load-bearing Phase 8 signal. Tabulates ftc-8-1 vs ftc-8-2 choices for Chain 1 shape / chain-split / helper reuse, with verdicts MATCH / JUSTIFIED-DIVERGE / SILENT-DIVERGE.
- **Appendix B — Kitchen-Sink Coverage Verdict**: closes the structural loop with ftc-1-1's coverage table. Tabulates each ❌ row's post-Phase-8 status as MATCH / MISS / FAIL.
- **Appendix C — Mu-Plugin Extension Audit** (ftc-8-2 only): env-gate-first, getenv vs $_ENV, no namespace, function_exists guards, idempotency.
- **Appendix D — Reachability-Annotation Audit**: per-field structural-gap annotations OR in-scope fixes.
- **Appendix E — Test-Failures-Never-Out-of-Scope Audit**: walks each task's evaluator-result handoffs for `baseline:true` entries.

The Output Format section is explicit that the three-section spine is non-negotiable and the appendices are additive (not a replacement). The recommendation rubric at the end maps to APPROVE / REQUEST_CHANGES / BLOCK with concrete severity-based criteria.

#### `review/human-decision.md` adapts `templates/review/human-decision.md`

Three-gate structure preserved intact (Code Findings, Lessons, Template Catalogue). The adaptation adds Phase 8-specific framing:

- The "load-bearing Phase 8 signal is Appendix A" emphasis directs the human to weight cross-task consistency findings heavily.
- Pre-curated lesson candidates (cross-task pattern-consistency lesson, weight adjustments for helper-duplication, four-way schema parity lesson) so the human has a starting list when reading Section 2.
- Pre-curated template catalogue candidates (`playwright-kitchen-sink-with-fixture.md`, `playwright-kitchen-sink-with-mu-plugin.md`, Cross-Task Consistency subsection, `references/mu-plugin-fixture-recipes.md`) so the human has a starting list when reading Section 3.

#### `review/review-fix.md` adapts `templates/review/review-fix.md`

Generic template; minimal adaptation. Adds Phase 8 specifics:

- **Remediation Categories** — five inline mechanisms (fixture YAML edit / spec.ts edit / mu-plugin edit / generator-result handoff update for SILENT-DIVERGE downgrades / task-creation route).
- **Cross-Source Schema Parity Discipline** — when remediating any handle identifier, edit ALL N sources in lockstep (re-grep after edit).
- **Bundle Rebuild Precondition** — if any `.ts` source touched, rebuild before declaring done.
- **What You Do NOT Do** — do not edit the coverage table or prevention diagram (Phase 10 owns them); do not introduce new field types beyond the table's scope.

#### `documentation/prompt.md` adapts `templates/documentation/review.md`

Standard review-task documentation flow. Adds Phase 8 specifics:

- **A-row audit**: A5 should already be Confirmed from Phase 1; this task touches it only if review-fix surfaced a coverage-table claim that contradicts reality. New A-row candidates (A8 free reachability, A9 premium fixture-instance reachability) surface as proposals to the spec author.
- **Diagrams**: empty by default; conditional flag-of-the-flag if review-fix touched the coverage table (which it shouldn't, per Phase 10's ownership).
- **Commit type**: `review`.

## Validations rationale

`validations: []`

Review tasks produce a markdown deliverable (the review report); the validation is the report's content quality, not a mechanical check. The Phase 8 review subagent will re-run validation commands (type-check, lint, test, build, lint:config, lint:config:field-types, Playwright dispatch) as part of its own due diligence, but those aren't this task's validations — they're verifications of the predecessors' state.

## Prompt design choices

- **No static context files**: The review subagent has access to the spec path and reads everything dynamically. Pinning a snapshot would invite drift (e.g., between ftc-8-1's generator-result handoff and the review's read of it).
- **In-spec worked exemplar cite** (post-phase-8-review L1): the review prompt cites `.context/praxis/specs/field-type-coverage-audit/reviews/phase-7.5-review.md` as the most-recent in-spec exemplar of the three-section spine + appendix-layering pattern. This supplements the abstract template prescription with a concrete, byte-accessible example the review subagent can read at execution time to ground its own report's shape.
- **Five appendices** (vs Phase 4 / 7.5's four): Phase 8's two-task shape requires the explicit Cross-Task Pattern Consistency Audit (Appendix A) on top of the standard phase appendices. The five-appendix structure is novel for this spec but extends the worked-example pattern cleanly.
- **Cross-Task Pattern Consistency is the load-bearing dimension**: this signal is explicitly named in the review prompt's Context Loading (Step 4 of the procedure), in Focus area F1, and in Appendix A's prominence. The human-decision template also emphasises it. The discipline is "the two tasks must produce a coherent kitchen-sink extension; inconsistency without justification is a High finding."
- **Kitchen-sink coverage verdict closes the spec's structural loop with ftc-1-1's table**: Appendix B is the structural close-the-loop. A MATCH row across the table confirms the audit's deliverable; a MISS row is a scope failure; a FAIL row (silent coverage gap) is a Critical finding.
- **Phase 8 vs Phase 10 boundary**: explicit in every prompt. Phase 8 does NOT touch the coverage table — Phase 10 owns it. The review-fix prompt's What-You-Do-NOT-Do constraint is the canonical safeguard.

## Concerns and risks

1. **The review subagent's findings depend on ftc-8-1 + ftc-8-2 being executed first**. Until both implementation tasks are complete, the review task is a placeholder. The orchestrator runs review tasks only after all phase tasks reach `passed` status.

2. **The cross-task consistency check requires the subagent to read both tasks' handoffs**. If only one task has run (e.g., ftc-8-1 is `passed` and ftc-8-2 is still in progress), the review subagent should NOT run — the orchestrator's trigger condition (all phase tasks passed) handles this.

3. **The mu-plugin extension is novel for this spec**. The Appendix C audit is the first instance of mu-plugin discipline in the spec; the review subagent should re-read `generator/mu-plugin.md` (not assume familiarity) to apply the discipline.

4. **The DB cleanup check (global-section instance) is environmental**. If the premium Docker site is down or the DB query times out, the audit cannot complete. The review subagent should escalate as an environmental issue, not paper over with a passing verdict.

5. **The five-appendix structure is novel**. The Phase 4 / Phase 7.5 worked examples use four appendices; this is the first phase to use five. If the review subagent inherits drift from the Phase 7.5 review's four-appendix structure (per `feedback_phase_review_format_drift`), the additional Appendix A may be silently omitted. The review prompt explicitly names all five appendices in the Output Format section to defend against this drift.

## Lesson alignment

The review task has no prescribed `lessons:` array in `tasks/index.yaml` (review tasks typically rely on the master review template's discipline rather than per-task lessons). The review prompt's Context Loading step 8 reads the lessons prescribed in Phase 8's IMPLEMENTATION tasks (ftc-8-1 + ftc-8-2's prescribed lessons): `playwright-spec-multi-layer-assertion-shape`, `bundle-rebuild-precondition-for-typescript-regressions`, `regression-net-chain-pair-and-reachability`, `cross-spec-test-helper-duplication-silent-drift`, `host-vs-container-path-discipline`.

Phase 8-specific lessons applied at review prompt level (not in any prescribed array but enabling the discipline):
- `phase-review-format-drift` (the user feedback at `feedback_phase_review_format_drift.md`) — the prompt explicitly names all five appendices verbatim to defend against silent omission.
- `pause-at-review-decision-gate` (user feedback) — the human-decision step is explicit; the orchestrator pauses for the human's three decisions and does NOT pre-apply reviewer-suggested fixes.

## Catalogue feedback

- **Five-appendix Phase 8 review prompt is a novel pattern**. If a future spec has a similarly-paired-task phase, the structure (Appendix A Cross-Task Consistency + Appendix B Coverage-Verdict + Appendix C Mu-Plugin (or Cross-Cutting) Discipline + Appendix D Reachability-Annotation + Appendix E Test-Failures-Never-Out-of-Scope) is reusable. Propose codifying as a `phase-review-paired-task.md` variant if the pattern recurs.
- **The Cross-Task Pattern Consistency Audit is the single most load-bearing dimension** when two tasks within a phase ship a coupled deliverable. If three or more future specs have paired-task phases, propose extending `phase-review.md`'s base template with a "Cross-Task Consistency" focus-area subsection.
