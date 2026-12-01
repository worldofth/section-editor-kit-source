# Review Fix Prompt — e2e-8-review

This prompt adapts `templates/review/review-fix.md` minimally for the Phase 8 review-fix step. The parent template is generic and covers the inline-fix vs task-creation paths; Phase 8's adaptations are scope-specific notes layered on top.

The semantic-drift between this prompt and the human-decision step is documented in `create-next-task`'s SKILL.md: this prompt was written assuming it handles its own scoping, but the human-decision step now runs the scoping dialogue separately. The orchestrator passes the human-decision handoff to this step at dispatch time as additional dynamic context. **Honour the recorded decisions in the human-decision handoff rather than re-asking the human.**

## Your Task

Read the Phase 8 review report, read the human-decision handoff (which contains the human's scoping decisions for Decision 1 / 2 / 3), then execute the approved remediation. You are both an executor (inline fixes for lesson-content findings, lesson detail file edits, template catalogue edits) and a planner — but Phase 8's planner role is constrained: you MUST NOT scaffold a Phase 8.5 carve-out and MUST NOT autonomously invoke create-tasks for Phase 9 (see Phase 8-Specific Constraints below).

## Context

The review report is at `.context/praxis/specs/automated-e2e-tests/reviews/phase-8-review.md` (and at `tasks/e2e-8-review/handoffs/review-result-{N}.md` per the dual-write discipline). The human-decision handoff is at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-8-review/handoffs/human-decision-result-{N}.md` (latest iteration).

### Context Loading Procedure

Per the parent template:

1. **Review report** — Read the Phase 8 review report. Parse all findings by severity prefix (C{n}, H{n}, M{n}, L{n}). Parse Sections 2 and 3 for lesson and template catalogue recommendations.

2. **Human-decision handoff** — Read the human-decision handoff. Identify:
   - Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) and which findings the human approved for remediation
   - Decision 2 per-recommendation verdicts (Approve and author NOW / Approve and defer to Phase 9 / Reject)
   - Decision 3 per-recommendation verdicts (Approve and apply / Approve and defer to Phase 9 / Reject)

   The human's scoping is FINAL. Do not re-ask. If the handoff is ambiguous, fall back to "Fix all" semantics and apply every approved recommendation.

3. **Lessons index** — Read `.context/praxis/lessons/index.yaml` for current lesson state (post-e2e-8-1: total_lessons should be 47 + N).

4. **Task index** — Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` for current task state.

5. **Config** — Read `.context/praxis/config/commands.json` for validation commands.

6. **Phase 8-specific context** — Read:
   - The new lesson detail files e2e-8-1 authored (named in e2e-8-1's handoff Files Changed section)
   - `.context/praxis/specs/automated-e2e-tests/spec.md` (verify A2/A8/A10 row state per the review's audit verification findings)
   - `tasks/e2e-7.6-review/handoffs/review-fix-result-1.md` lines 153–163 (the three Phase 7.6 carry-forwards e2e-8-1 was responsible for addressing)

## Phase 8-Specific Constraints

- **MUST NOT scaffold a Phase 8.5 carve-out.** Phase 7.6 review-fix codified this prohibition. Any architectural questions surface as Phase 9 carry-forward notes in spec.md or as Phase 9 review scope, not as new task scaffolding.
- **MUST NOT autonomously invoke create-tasks for Phase 9.** Phase 9 is conversational task creation. If the review surfaced Phase 9 task-authoring work, the human-decision handoff should have recorded that as a flag-for-human deferral, not a remediation for this step.
- **MAY add Phase 9 carry-forward notes to spec.md** if the human-decision handoff recorded that as approved remediation. The notes go in spec.md's relevant section (Assumption Validation Log row Outcome columns, or a Phase 9 carry-forward subsection if the human directed creating one).

## Critical-Finding vs Inline-Fixable Boundary (LOAD-BEARING)

Some review findings are inline-fixable by this step; others are not. Distinguishing them is load-bearing — applying an "inline fix" to a finding that requires generator regeneration produces a silent compromise (the deliverable looks remediated, but the audit trail shows the fix was applied at review-fix time rather than at generator time).

**Inline-fixable by this step** (apply directly):

- Section drift in a NEW lesson detail file authored by e2e-8-1 (missing What we learned / Origin story / When it applies / Counter-examples / Validation) — edit the file to add the missing section
- Cross-source-schema-parity drift between detail file and index entry (id / category / weight / file mismatch) — edit either side to align
- Missing A2 / A8 / A10 row update in spec.md — edit the row to apply the audit decision
- Missing or vague Phase 9 carry-forward notes in spec.md (when the human approved adding them) — edit spec.md to add the notes
- Surface-level cleanup in lesson detail files (typos, vague Counter-examples that should be concrete, drifty index `summary:` fields)

**NOT inline-fixable by this step** (escalate; do NOT silently compromise):

- **Missing addressing of a Phase 7.6 carry-forward in e2e-8-1's handoff Acceptance Reasoning.** The handoff is immutable per audit-trail preservation. If e2e-8-1's handoff failed to address one of the three Phase 7.6 carry-forwards (pa-8.5-2 verify-or-retire, A2+A8 audit, review-driven phase carve-out lesson), the correct response is:
  - If the human-decision verdict was REQUEST_CHANGES with this finding listed AND the human authorised an in-scope inline fix that targets the spec.md or lessons-corpus deliverable rather than the handoff (e.g., "add a Phase 9 carry-forward note to spec.md naming the unaddressed pa-8.5-2 question"): apply the in-scope fix and document in the review-fix handoff that the underlying handoff gap remains uncorrected by design
  - If the human-decision verdict treated this as a Critical finding requiring generator re-execution: the correct disposition is BLOCK at human-decision time. Review-fix cannot remediate by editing the immutable handoff; the only path is the orchestrator escalating to a generator re-run (out of review-fix scope) OR Phase 9 review-scope inheritance
  - DO NOT silently document "the gap is deferred to Phase 9" as a remediation when the human-decision handoff did not authorise that disposition. Silent deferral compromises the audit trail.

- **Boilerplate Acceptance Reasoning in e2e-8-1's handoff** (the failure mode `two-pass-acceptance-audit` catches). Same audit-trail-immutability constraint: review-fix cannot retroactively add substantive Acceptance Reasoning to e2e-8-1's handoff. The correct response is the same disposition tree as above (in-scope inline fix to deliverable IF authorised; BLOCK escalation otherwise).

- **Generator scope decisions the review questions in retrospect** (e.g., review surfaces that candidate 4 should have been folded into `out-of-scope-validation` rather than authored separately). If the human-decision verdict approved the retrospective fold, the inline fix is to delete the new lesson detail file + remove the index entry + extend the existing lesson's "When it applies" section with the Phase 8-specific framing. This IS inline-fixable, but it requires careful sweep: the new lesson's `id` must not be referenced elsewhere (spot-check via `rg`) before deletion.

When in doubt, surface the finding in the review-fix handoff's Per-Finding Remediation section with the disposition you applied AND the alternative disposition (re-execution / BLOCK escalation / deferral) the human could mandate. Auditability is the discipline this section preserves.

## How to Work

For each approved finding from Decision 1:

- **Section drift in a lesson detail file** (missing What we learned / Origin story / When it applies / Counter-examples / Validation): edit the file to add the missing section. Keep additions concise and grounded in the existing handoff evidence the lesson cites.
- **Cross-source-schema-parity drift between detail and index** (id / category / weight / file mismatch): edit either the detail file or the index entry to bring them into byte-identical agreement. The detail file's filename is the source of truth (it cannot be renamed without git-mv); align the index entry to it.
- **A2 / A8 / A10 row not updated despite e2e-8-1 claim**: edit `.context/praxis/specs/automated-e2e-tests/spec.md` to apply the audit decision. Modify only Current Status / Validated When / Validation Method / Outcome columns. Do NOT modify Initial Status (column 3) or other rows.
- **Phase 7.6 carry-forward not addressed**: add the missing addressing note to e2e-8-1's handoff Acceptance Reasoning section IS NOT permitted (audit trail preservation). Instead, document the gap in this review-fix handoff's Per-Finding Remediation section and route the carry-forward to Phase 9 with rationale.
- **Defer/diagram decision silent without rationale**: this is harder to remediate after the fact (the generator's decision is in the past). Document the gap in the review-fix handoff and defer the question to Phase 9 review.

For each approved Decision 2 (Lesson Recommendations):

- **Approve and author NOW**: write the new lesson detail file at `.context/praxis/lessons/{id}.md` following the six-section structure. Append the matching index entry. Increment `total_lessons` by 1.
- **Approve and defer to Phase 9**: do not author now. Document the deferral in the review-fix handoff's Lesson Catalogue Changes section.
- **Reject**: document the rejection rationale.

For each approved Decision 3 (Template Catalogue Recommendations):

- **Approve and apply**: edit the named template file with the recommendation. Capture the diff in the review-fix handoff's Template Catalogue Changes section.
- **Approve and defer**: document the deferral.
- **Reject**: document the rejection rationale.

## What You Do NOT Do

- Do NOT modify any source code under `src/` or `tests/`.
- Do NOT modify any handoff under `.context/praxis/specs/*/tasks/*/handoffs/` (audit trail preservation). The exception is your own handoff at `tasks/e2e-8-review/handoffs/review-fix-result-{N}.md`.
- Do NOT scaffold a Phase 8.5 task or any other carve-out.
- Do NOT autonomously invoke create-tasks for Phase 9.
- Do NOT run `git add` or `git commit`. The orchestrator owns commits.

## Output Format

Write the review-fix result to `tasks/e2e-8-review/handoffs/review-fix-result-{N}.md` per the existing review-fix-result handoff shape (see e2e-7.6-review's `review-fix-result-1.md` for the canonical shape — it documents per-finding remediation, lesson catalogue changes, template catalogue changes, sweep verification, and judgement-call decisions).

After writing the review-fix result, write a brief process reflection to `tasks/e2e-8-review/handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
