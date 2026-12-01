# Review Fix Prompt — audit-review-full

This prompt adapts `templates/review/review-fix.md` minimally for the full-spec review-fix step of `audit-route`. The parent template is generic and covers the inline-fix vs task-creation paths; full-spec-closure-specific notes layer on top.

The semantic-drift between this prompt and the human-decision step is documented in `create-next-task`'s SKILL.md: this prompt was written assuming it handles its own scoping, but the human-decision step now runs the scoping dialogue separately. The orchestrator passes the human-decision handoff to this step at dispatch time as additional dynamic context. **Honour the recorded decisions in the human-decision handoff rather than re-asking the human.**

## Working directory

`/data/projects/wp-component-editor`

Prefix shell commands with `cd /data/projects/wp-component-editor && …`.

## Your Task

Read the full-spec review report, read the human-decision handoff (which contains the human's scoping decisions for Decision 1 / 2 / 3, the A9 closure verdict, and the D8 outcome verdict), then execute the approved remediation. You are both an executor (inline fixes for spec.md row updates — especially A9; follow-up.md authoring; lesson detail file edits; template catalogue edits) and a planner — but full-spec scope's planner role is constrained: you MUST NOT scaffold a Phase 999.5 carve-out and MUST NOT autonomously invoke create-spec for a successor spec.

## Context

The full-spec review report is at `.context/praxis/specs/audit-route/reviews/full-spec-review.md` (and at `tasks/audit-review-full/handoffs/review-result-{N}.md` per the dual-write discipline). The human-decision handoff is at `.context/praxis/specs/audit-route/tasks/audit-review-full/handoffs/human-decision-result-{N}.md` (latest iteration).

### Context Loading Procedure

Per the parent template:

1. **Review report** — Read the full-spec review report. Parse all findings by severity prefix (C{n}, H{n}, M{n}, L{n}). Parse Sections 2 and 3 for lesson and template catalogue recommendations. Parse the appendix dimensions D1–D8, especially D2's A9 closure proposal and D8's subagent reality-test outcome.

2. **Human-decision handoff** — Read the human-decision handoff. Identify:
   - Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) and which findings the human approved for remediation
   - Decision 2 per-recommendation verdicts (Approve and author NOW / Approve and defer to post-v1 / Reject)
   - Decision 3 per-recommendation verdicts (Approve and apply / Approve and defer / Reject)
   - The binding A9 closure verdict ((a) Carried-forward-to-post-v1 / (b) Refined-with-deferred-validation / (c) Confirmed) and any closure-note text the human authored inline
   - The binding D8 verdict (clean run / anomaly with inline scope / failure routing to BLOCK)

   The human's scoping is FINAL. Do not re-ask. If the handoff is ambiguous, fall back to "Fix all" semantics and apply every approved recommendation, but flag the ambiguity explicitly in the review-fix handoff.

3. **Lessons index** — Read `.context/praxis/lessons/index.yaml` for current lesson state.

4. **Task index** — Read `.context/praxis/specs/audit-route/tasks/index.yaml` for current task state.

5. **Config** — Read `.context/praxis/config/commands.json` for validation commands.

6. **Spec-closure-specific context**:
   - `.context/praxis/specs/audit-route/spec.md` (verify A1–A10 row state per the review's D2 verifications and the human-approved A9 closure)
   - `.context/praxis/specs/audit-route/project-plan.md` (verify spec-fidelity per the base template's Spec Fidelity subsection — phase table alignment with the six shipped phases)
   - `.context/praxis/specs/active.yaml` (DO NOT modify — that is audit-final's job)
   - The new audit folder created by D8's subagent (path recorded in the review report's D8 section) — verify it exists and is well-formed
   - `.frameworks/praxis/routes/audit/SKILL.md` (DO NOT modify in any way that alters runtime behaviour — closure-time-frozen-code invariant; documentation-only edits are fine)

## Spec-closure-specific Constraints

- **MUST NOT scaffold a Phase 999.5 carve-out.** Project-memory codifies this prohibition. Any architectural questions surface as Phase 7 follow-up notes in spec.md or as create-spec scope for a successor spec, not as new task scaffolding.
- **MUST NOT autonomously invoke create-spec for a successor spec.** Conversational Task Delegation rule. If the review surfaced successor-spec work (e.g., D8 reported a route failure warranting a successor), the human-decision handoff should have recorded that as a flag-for-human deferral via BLOCK, not a remediation for this step.
- **MUST NOT modify any task's generator-result / evaluator-result / documentation-result handoff** (audit trail preservation). The exception is your own handoff at `tasks/audit-review-full/handoffs/review-fix-result-{N}.md`.
- **MUST NOT modify any phase-N-review.md report** (audit trail preservation).
- **MUST NOT modify source code under `src/` or `tests/`.** The spec's source code is frozen at closure time. If the review surfaced a code finding requiring code changes, the correct disposition was BLOCK at human-decision time, with the change scoped to a successor spec at create-spec time.
- **MUST NOT modify `.context/praxis/specs/active.yaml` or `.context/praxis/specs/completed.yaml`** — those are audit-final's exclusive scope.
- **MUST NOT modify the audit route's `SKILL.md` or any audit template file in a way that alters runtime behaviour** — the closure-time-frozen-code invariant applies to the route itself. Documentation-only edits (e.g., clarifying a discipline statement that doesn't change agent behaviour) are fine; runtime-behaviour edits (e.g., changing the manifest-append checklist, restructuring a phase, modifying a category's prompt fragment) route to a successor spec via flag-to-human.
- **MAY modify `spec.md`** to apply A1–A10 final-status closures per Decision 1 / D2 verdict (especially A9) and any closure notes the human approved.
- **MAY modify `project-plan.md`** if the review surfaced spec-fidelity drift the human approved fixing inline (none expected — the six shipped phases match the original plan).
- **MAY author `reviews/follow-up.md`** per the review's proposed stub content, IF the human approved authoring it now.
- **MAY modify `.context/praxis/lessons/` entries** (detail files, index.yaml) per Decision 2 verdicts.
- **MAY modify template catalogue files** (`.context/praxis/templates/*`) per Decision 3 verdicts. `composition-diagram.md` sync is mandatory if any template file is added, removed, renamed, or materially changed (per the parent template's Verification checklist).
- **MAY modify the new audit folder produced by D8's subagent** ONLY for audit-trail cleanup (e.g., adding a closure-time-reality-test rationale README to the folder) — never for content modification of the route's actual output.

## Critical-Finding vs Inline-Fixable Boundary (LOAD-BEARING)

Some review findings are inline-fixable by this step; others are not. Distinguishing them is load-bearing — applying an "inline fix" to a finding that requires generator regeneration produces a silent compromise (the deliverable looks remediated, but the audit trail shows the fix was applied at review-fix time rather than at generator time).

**Inline-fixable by this step** (apply directly):

- **A9 closure** in `spec.md` per D2 verdict — edit Current Status / Validated When / Validation Method / Outcome columns; preserve Initial Status (column 3) byte-identically. Per the human-decision handoff, A9's closure is one of:
  - (a) Carried-forward-to-post-v1 — Outcome appends "Carried forward: validation requires multi-run experience the v1 ship doesn't have. Re-evaluate at /review-spec after 1–2 real audits."
  - (b) Refined-with-deferred-validation — Current Status becomes "Refined"; Outcome documents the synthetic-shape-Confirmed / semantic-quality-unverified split.
  - (c) Confirmed — Current Status becomes "Confirmed"; Outcome cites the 2026-05-12-2 overview's lesson-candidates section as evidence.
- Any other A-row closures the human approved (unlikely — A1–A8 and A10 are already in final state).
- **`reviews/follow-up.md` authoring** with the proposed stub content from the review report's appendix sub-section (IF the human approved). Each entry: title, source (spec line / phase review / session number), priority, rough scope. The file is a placeholder for a future create-spec invocation, not a full plan.
- **Phase 7 Closure Note in spec.md** if the human approved adding one (e.g., naming the D8 subagent reality-test outcome and the A9 closure disposition). Place it after the Assumption Validation Log or after the Acceptance Criteria section, per the human's direction.
- **Inline lesson detail file edits or new lesson authoring** per Decision 2 verdicts (most likely: no new lessons; possible: a new lesson for "Auto-accept directives for subagent-dispatched human gates" if the human approved).
- **Template catalogue file edits** per Decision 3 verdicts; composition-diagram.md sync per the parent template's mandate.
- **Audit folder closure-time-reality-test rationale README** — if helpful, add a one-paragraph README to the D8-produced audit folder explaining its purpose (closure-time smoke test, not a re-validation). Optional.

**NOT inline-fixable by this step** (escalate; do NOT silently compromise):

- **D8 subagent reality-test failure remediation.** If D8 reported a route-mechanic failure (missing template, broken phase, undefined behaviour), the route is not closeable in its current state. The correct disposition is BLOCK at human-decision time; review-fix cannot remediate by editing the route's SKILL.md or templates because that changes runtime behaviour at closure (out of scope per the frozen-code invariant). Document the failure in this review-fix handoff and reroute via BLOCK.
- **Mechanical verification gates red at HEAD.** The `test-failures-never-out-of-scope` lesson forbids closure with red gates. The correct disposition is BLOCK at human-decision time; review-fix cannot remediate by editing source code (out of scope). Document the gate failures in this review-fix handoff and reroute via BLOCK.
- **Read-only-on-source invariant violation at D6.** If D6 surfaced an audit-folder commit that modified source code (e.g., the audit-5-3 commit accidentally touched a `.frameworks/` file outside the audit folder), review-fix could in principle revert the leak, but doing so is risky (the leak may be evidence of unintended work). Document in the review-fix handoff and reroute via BLOCK or human-decision-confirmed-revert path.
- **Carry-forward not addressed in an already-passed task's handoff.** The handoff is immutable per audit-trail preservation. Disposition: route to a `reviews/follow-up.md` note with rationale OR BLOCK escalation, NOT a silent in-handoff edit.
- **Generator scope decisions the review questions in retrospect** (e.g., the review surfaces that a deviation should have been amendment-captured but wasn't). Same audit-trail-immutability constraint. Disposition: spec.md follow-up note IF the human approved; BLOCK otherwise.
- **Runtime-behaviour edits to the audit route** (modifying any prompt fragment, phase, or template in a way that alters how an audit run executes). The route is frozen at closure; runtime-behaviour edits route to a successor spec via flag-to-human.

When in doubt, surface the finding in the review-fix handoff's Per-Finding Remediation section with the disposition you applied AND the alternative disposition (re-execution / BLOCK escalation / deferral) the human could mandate. Auditability is the discipline this section preserves.

## How to Work

For each approved finding from Decision 1:

- **A9 row final-status closure**: edit `spec.md` to apply the closure per the human-decision verdict. Modify only Current Status / Validated When / Validation Method / Outcome columns. Do NOT modify Initial Status (column 3) or Initial-Status-comma-Confidence-In-Brackets text. Cite which D2 closure proposal the row follows.
- **`reviews/follow-up.md` authoring**: write the file at `.context/praxis/specs/audit-route/follow-up.md` with the stub content from the review report's appendix sub-section. Each entry: title, source (spec line / phase review / session number), priority, rough scope.
- **Phase 7 Closure Note in spec.md**: if the human approved adding a closure note (e.g., naming the D8 subagent reality-test outcome and the A9 closure disposition), edit spec.md to add the section.

For each approved Decision 2 (Lesson Recommendations):

- **Approve and author NOW**: write the new lesson detail file at `.context/praxis/lessons/{id}.md` following the canonical lesson detail structure. Append the matching index entry. Increment `total_lessons` by 1.
- **Approve and defer to post-v1**: do not author now. Document the deferral in the review-fix handoff's Lesson Catalogue Changes section AND add to `reviews/follow-up.md` if the human approved follow-up.md authoring.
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
cd /data/projects/wp-component-editor && npm run build:free
cd /data/projects/wp-component-editor && npm run build:premium
```

Note: `npm run test --` and `make test` may be skipped if review-fix's scope is markdown/YAML only (which is the expected case — A9 row update, follow-up.md authoring, optional lesson/template edits, optional closure note). If review-fix touched any TypeScript or PHP file (unlikely but possible if a Decision 3 template-catalogue change required source-tree updates), include `npm run test --` and `make test` in the validation pass.

If validation fails, fix the errors. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes (per `fix-all-errors` lesson). The goal is a clean validation pass. The `test-failures-never-out-of-scope` lesson (weight 5) is explicit and load-bearing.

## What You Do NOT Do

- Do NOT modify any source code under `src/` or `tests/`.
- Do NOT modify any task's generator-result / evaluator-result / documentation-result handoff (audit trail preservation). The exception is your own handoff at `tasks/audit-review-full/handoffs/review-fix-result-{N}.md`.
- Do NOT modify any `phase-*-review.md` report (audit trail preservation).
- Do NOT modify `.context/praxis/specs/active.yaml` or `.context/praxis/specs/completed.yaml` — those are audit-final's exclusive scope.
- Do NOT modify the audit route's SKILL.md or any audit template file in a way that alters runtime behaviour — frozen at closure.
- Do NOT scaffold a Phase 999.5 task or any other carve-out.
- Do NOT autonomously invoke create-spec for a successor spec.
- Do NOT run `git add` or `git commit`. The orchestrator owns commits.

## Output Format

Write the review-fix result to `tasks/audit-review-full/handoffs/review-fix-result-{N}.md` per the existing review-fix-result handoff shape. Include:

- **Per-Finding Remediation table**: each approved finding with disposition (Fixed / Deferred / Escalated), evidence (file paths, line ranges, quoted text), and any judgement-call rationale
- **A9 closure** applied: which verdict ((a) / (b) / (c)) and the resulting Current Status / Outcome text
- **follow-up.md authoring** (if applicable): file path and proposed stub content
- **Phase 7 Closure Note in spec.md** (if applicable): location and content
- **Lesson Catalogue Changes**: new lessons authored, weight adjustments, deprecations, deferrals
- **Template Catalogue Changes**: template file edits, composition-diagram.md sync (mandatory if templates changed)
- **Sweep verification**: confirmatory `rg`/`ls` outputs showing the edits landed correctly
- **Validation results**: type-check / lint / build:free / build:premium output (optional test / php-test if scope included source-tree changes)
- **Judgement-call decisions** the human-decision handoff was ambiguous about, and how you resolved them

After writing the review-fix result, write a brief process reflection to `tasks/audit-review-full/handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
