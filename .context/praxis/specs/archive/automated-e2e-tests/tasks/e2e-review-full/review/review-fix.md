# Review Fix Prompt — e2e-review-full

This prompt adapts `templates/review/review-fix.md` minimally for the full-spec review-fix step. The parent template is generic and covers the inline-fix vs task-creation paths; full-spec scope-specific notes layer on top.

The semantic-drift between this prompt and the human-decision step is documented in `create-next-task`'s SKILL.md: this prompt was written assuming it handles its own scoping, but the human-decision step now runs the scoping dialogue separately. The orchestrator passes the human-decision handoff to this step at dispatch time as additional dynamic context. **Honour the recorded decisions in the human-decision handoff rather than re-asking the human.**

## Working directory

`/data/projects/wp-component-editor`

Prefix shell commands with `cd /data/projects/wp-component-editor && …`.

## Your Task

Read the full-spec review report, read the human-decision handoff (which contains the human's scoping decisions for Decision 1 / 2 / 3 plus the binding D2 architectural verdict), then execute the approved remediation. You are both an executor (inline fixes for spec.md row updates, follow-up.md authoring, lesson detail file edits, template catalogue edits) and a planner — but full-spec scope's planner role is constrained: you MUST NOT scaffold a Phase 9.5 carve-out and MUST NOT autonomously invoke create-spec for a successor spec.

## Context

The full-spec review report is at `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md` (and at `tasks/e2e-review-full/handoffs/review-result-{N}.md` per the dual-write discipline). The human-decision handoff is at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-review-full/handoffs/human-decision-result-{N}.md` (latest iteration).

### Context Loading Procedure

Per the parent template:

1. **Review report** — Read the full-spec review report. Parse all findings by severity prefix (C{n}, H{n}, M{n}, L{n}). Parse Sections 2 and 3 for lesson and template catalogue recommendations. Parse the appendix dimensions D1–D9, especially D2's verdict and D3's proposed A1–A10 closures.

2. **Human-decision handoff** — Read the human-decision handoff. Identify:
   - Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) and which findings the human approved for remediation
   - Decision 2 per-recommendation verdicts (Approve and author NOW / Approve and defer to successor spec / Reject)
   - Decision 3 per-recommendation verdicts (Approve and apply / Approve and defer / Reject)
   - The binding D2 architectural verdict (a / b / c) and any closure-note text the human authored inline

   The human's scoping is FINAL. Do not re-ask. If the handoff is ambiguous, fall back to "Fix all" semantics and apply every approved recommendation, but flag the ambiguity explicitly in the review-fix handoff.

3. **Lessons index** — Read `.context/praxis/lessons/index.yaml` for current lesson state.

4. **Task index** — Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` for current task state.

5. **Config** — Read `.context/praxis/config/commands.json` for validation commands.

6. **Spec-closure-specific context**:
   - `.context/praxis/specs/automated-e2e-tests/spec.md` (verify A1–A10 row state per the review's D3 verifications and the human-approved closures)
   - `.context/praxis/specs/automated-e2e-tests/project-plan.md` (verify spec-fidelity per D7 — phase table alignment)
   - `.context/praxis/specs/active.yaml` (DO NOT modify — that is e2e-final's job)
   - The new lesson detail files Phase 8 authored (named in e2e-8-1's handoff Files Changed section)
   - `tasks/e2e-7.6-review/handoffs/review-fix-result-1.md` lines 153–163 (the three Phase 7.6 carry-forwards)

## Spec-closure-specific Constraints

- **MUST NOT scaffold a Phase 9.5 carve-out.** Project-memory codifies this prohibition. Any architectural questions surface as Phase-9 follow-up notes in spec.md or as create-spec scope for a successor spec, not as new task scaffolding.
- **MUST NOT autonomously invoke create-spec for a successor spec.** Conversational Task Delegation rule. If the review surfaced successor-spec work, the human-decision handoff should have recorded that as a flag-for-human deferral, not a remediation for this step.
- **MUST NOT modify any task's generator-result / evaluator-result / documentation-result handoff** (audit trail preservation). The exception is your own handoff at `tasks/e2e-review-full/handoffs/review-fix-result-{N}.md`.
- **MUST NOT modify any phase-N-review.md report** (audit trail preservation).
- **MUST NOT modify source code under `src/` or `tests/`.** The spec's source code is frozen at closure time. If the review surfaced a code finding requiring code changes, the correct disposition was BLOCK at human-decision time, with the change scoped to a successor spec at create-spec time.
- **MAY modify `spec.md`** to apply A1–A10 final-status closures per Decision 1 / D3 verdict and any closure notes the human approved.
- **MAY modify `project-plan.md`** if D7 surfaced spec-fidelity drift the human approved fixing inline (e.g., the original phase table needs realignment to capture Phases 7.5 / 7.6).
- **MAY author `reviews/follow-up.md`** per D9 with the proposed stub content the review report contained, IF the human approved authoring it now.
- **MAY modify `.context/praxis/lessons/` entries** (detail files, index.yaml) per Decision 2 verdicts.
- **MAY modify template catalogue files** (`.context/praxis/templates/*`) per Decision 3 verdicts. `composition-diagram.md` sync is mandatory if any template file is added, removed, renamed, or materially changed (per the parent template's Verification checklist).

## Critical-Finding vs Inline-Fixable Boundary (LOAD-BEARING)

Some review findings are inline-fixable by this step; others are not. Distinguishing them is load-bearing — applying an "inline fix" to a finding that requires generator regeneration produces a silent compromise (the deliverable looks remediated, but the audit trail shows the fix was applied at review-fix time rather than at generator time).

**Inline-fixable by this step** (apply directly):

- A1–A10 row final-status closures in `spec.md` per D3 (Confirmed / Invalidated / Refined / Carried-forward-to-successor-spec) — edit Current Status / Validated When / Validation Method / Outcome columns; preserve Initial Status (column 3) byte-identically
- A2 / A8 closure handling (most likely Refined-with-deferred-validation — synthetic-trace shape OR heuristic prose Confirmed; semantic-sufficiency-against-real-failure unverified-at-closure)
- A10 closure handling per D2's verdict — verdict (a) updates A10 to "Invalidated — pa-8.5-2 retired as regression candidate; architectural finding C5 confirmed"; verdict (c) updates A10 to "Invalidated — pa-8.5-2 unreachable; suite catches Layer-2 production bugs as substitute regression-net function"; verdict (b) keeps A10 at the current Invalidated-Phase-9-required state (review-fix is skipped or aborts in the BLOCK case)
- `reviews/follow-up.md` authoring per D9 with the proposed stub content from the review report (IF the human approved)
- Any closure-note subsection in spec.md the human directed (e.g., "Phase 9 Closure Note" naming the D2 verdict and the criterion-10 disposition)
- Light spec-fidelity edits per D7 (e.g., updating `spec.md` Implementation Phases table to reflect the 10-phase reality including Phases 7.5 and 7.6) IF the human approved
- Inline lesson detail file edits or new lesson authoring per Decision 2 verdicts
- Template catalogue file edits per Decision 3 verdicts; composition-diagram.md sync per the parent template's mandate
- Surface-level cleanup in lesson detail files (typos, vague Counter-examples, drifty index `summary:` fields)

**NOT inline-fixable by this step** (escalate; do NOT silently compromise):

- **D2 verdict (b) "redesign chain" remediation.** This requires authoring a successor spec — out of review-fix scope. The correct disposition is BLOCK at human-decision time; review-fix is skipped or aborts. If the human-decision verdict was BLOCK with successor-spec recommendation, document in this review-fix handoff that the only fix path is human invocation of create-spec, and do not perform any closure remediation that would imply the spec is closeable in its current state.
- **Mechanical verification gates red at HEAD.** The `test-failures-never-out-of-scope` lesson forbids closure with red gates. The correct disposition is BLOCK at human-decision time; review-fix cannot remediate by editing source code (out of scope). Document the gate failures in this review-fix handoff and reroute via BLOCK.
- **Fixture-isolation invariant broken at HEAD** (e.g., `git diff site/web/app/themes/` non-empty, indicating an uncommitted fixture leak). Review-fix could in principle revert the leak, but doing so is risky (the leak may be evidence of work-in-progress or a separate spec's deliverable). Document the leak in the review-fix handoff and reroute via BLOCK or human-decision-confirmed-revert path.
- **Carry-forward not addressed in an already-passed task's handoff.** The handoff is immutable per audit-trail preservation. Disposition: route to a `reviews/follow-up.md` note with rationale OR BLOCK escalation, NOT a silent in-handoff edit.
- **Generator scope decisions the review questions in retrospect** (e.g., the review surfaces that a deviation should have been amendment-captured but wasn't). Same audit-trail-immutability constraint. Disposition: spec.md follow-up note IF the human approved; BLOCK otherwise.

When in doubt, surface the finding in the review-fix handoff's Per-Finding Remediation section with the disposition you applied AND the alternative disposition (re-execution / BLOCK escalation / deferral) the human could mandate. Auditability is the discipline this section preserves.

## How to Work

For each approved finding from Decision 1:

- **A1–A10 row final-status closure**: edit `spec.md` to apply the closure. Modify only Current Status / Validated When / Validation Method / Outcome columns. Do NOT modify Initial Status (column 3) or Initial-Status-comma-Confidence-In-Brackets text. Cite which D3 closure proposal each row follows.
- **`reviews/follow-up.md` authoring**: write the file at `.context/praxis/specs/automated-e2e-tests/follow-up.md` with the stub content from the review report's appendix sub-section. Each entry: title, source (spec line / phase review / session number), priority, rough scope. The file is a placeholder for a future create-spec invocation, not a full plan.
- **Phase 9 Closure Note in spec.md**: if the human approved adding a closure note (e.g., naming D2's verdict and the criterion-10 disposition), edit spec.md to add the section. Place it after the Assumption Validation Log or after the Acceptance Criteria section, per the human's direction.
- **Spec-fidelity edits per D7**: if the human approved realigning spec.md / project-plan.md to the 10-phase implementation reality, apply the edits. Phase 7.5 and Phase 7.6 should appear in any phase tables that previously listed only 1–9.

For each approved Decision 2 (Lesson Recommendations):

- **Approve and author NOW**: write the new lesson detail file at `.context/praxis/lessons/{id}.md` following the six-section structure (h1 + What we learned + Origin story + When it applies + Counter-examples + Validation). Append the matching index entry. Increment `total_lessons` by 1.
- **Approve and defer to successor spec**: do not author now. Document the deferral in the review-fix handoff's Lesson Catalogue Changes section AND add to `reviews/follow-up.md` if the human approved follow-up.md authoring.
- **Reject**: document the rejection rationale.

For each approved Decision 3 (Template Catalogue Recommendations):

- **Approve and apply**: edit the named template file with the recommendation. If the change adds, removes, renames, or materially changes a template file under `templates/`, update `templates/composition-diagram.md` per the parent template's Verification checklist. Capture the diff in the review-fix handoff's Template Catalogue Changes section.
- **Approve and defer**: document the deferral.
- **Reject**: document the rejection rationale.

## Validation

After applying all approved remediation, run validation per `templates/review/review-fix.md` §"Validation":

```
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm run test --
```

Note: `make test`, `npm run build:free`, and `npm run build:premium` were already verified in the review's mechanical verification step; re-run only if review-fix touched any PHP file (unlikely — closure-fix scope is markdown/YAML). Do not skip the type-check/lint/test gates: review-fix may modify TypeScript or template files that lint and type-check pick up (rare but possible).

If validation fails, fix the errors. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes (per `fix-all-errors` lesson). The goal is a clean validation pass.

## What You Do NOT Do

- Do NOT modify any source code under `src/` or `tests/`.
- Do NOT modify any task's generator-result / evaluator-result / documentation-result handoff (audit trail preservation). The exception is your own handoff at `tasks/e2e-review-full/handoffs/review-fix-result-{N}.md`.
- Do NOT modify any `phase-*-review.md` report (audit trail preservation).
- Do NOT modify `.context/praxis/specs/active.yaml` or `.context/praxis/specs/completed.yaml` — those are e2e-final's exclusive scope.
- Do NOT scaffold a Phase 9.5 task or any other carve-out.
- Do NOT autonomously invoke create-spec for a successor spec.
- Do NOT run `git add` or `git commit`. The orchestrator owns commits.

## Output Format

Write the review-fix result to `tasks/e2e-review-full/handoffs/review-fix-result-{N}.md` per the existing review-fix-result handoff shape (see e2e-7.6-review's `review-fix-result-1.md` for the canonical shape — it documents per-finding remediation, lesson catalogue changes, template catalogue changes, sweep verification, and judgement-call decisions).

After writing the review-fix result, write a brief process reflection to `tasks/e2e-review-full/handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
