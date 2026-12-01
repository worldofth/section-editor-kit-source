# Review Fix — mf-8-review: Phase 8 (Behavioural Validation)

You remediate the approved findings from the Phase 8 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` — **read that template at runtime and follow it** (present findings, assess complexity, inline-fix or task-creation path, apply lesson and template-catalogue changes, validate, document). This prompt adds only the semantic-drift compensation and the Phase 8 fix surface.

## Scoping Is Already Decided — Honour The Human-Decision Record Verbatim

**Read the human-decision handoff first and treat its scoping as settled. Do NOT re-ask the human what to fix.** The review-fix template was written as a standalone "read the review, scope with the human, execute" step, before the human-decision step existed as its own pipeline stage; that historical assumption is the known semantic drift. In this pipeline the human-decision step already walked the three gates and recorded the scope. You receive its handoff via `dynamic: handoffs: all`. Parse the recorded Decision 1 (which code-finding IDs to fix, at which severities), Decision 2 (lesson recommendations approved/modified/skipped), and Decision 3 (template-catalogue recommendations approved/modified/skipped), and execute exactly that — no more, no less. If the human said "fix all", that means every finding at every severity (Critical through Low) plus all approved lesson and template changes.

## Phase 8 Fix Surface

Findings from this phase land in one of three places:

- **`generator/validation-evidence.md`** (mf-8-1's deliverable) — recording defects: a paraphrase where the discipline requires verbatim, a missing observation, an under-specified fixture description that blocked Appendix A's re-run, a per-scenario verdict not supported by its checklist. Fix the recording against the SKILL source (re-read the source and correct the quote to verbatim; do not paper over with a reworded approximation).
- **`spec.md` AVL rows (A1–A7)** — an Appendix B finding: a boilerplate Validation Method, a missing counterexample on a Refined/Invalidated outcome, an ungrounded or contradicted verdict. Edit the row in place to carry the specific scenario+observation citation and, for Refined/Invalidated, the counterexample. (This review-fix is the writer for AVL corrections; mf-8-1's documentation step was the original writer.)
- **The eleven `.frameworks/marketing/routes/*/SKILL.md` files (or `capacity-envelope.md`)** — a genuine behavioural defect surfaced by a scenario and approved for remediation. Keep the fix the narrow, self-contained shape the review scoped; replace the defective prose, do not add a workaround alongside it. If a SKILL fix lands, note whether the failed scenario needs re-recording in `validation-evidence.md` so the evidence stays true — flag it for the re-review rather than re-running the whole validation yourself.

Escalation surfaces if a finding proves larger than scoped: the landed Phase 1–7 SKILLs and init template blocks, the spec Data Models, and `routes.md`. If a fix would touch those or require an architectural change, stop and surface to the human rather than expanding scope silently.

## Validation, Lessons, Templates, Documentation

There is no mechanical gate (`validations: []`); the "validation" for recording/AVL/SKILL-prose fixes is a re-grep of the corrected surface against its source (confirm the corrected quote now appears verbatim; confirm the AVL row now cites a specific scenario+observation). Apply approved lesson-index edits and template-catalogue edits inline per the template (including the `composition-diagram.md` sync if any template file changes). Record a `type: review-fix` progress note of what was fixed. Recommend a re-review to verify remediation. Do not run git commit — the orchestrator commits after the documentation step. Write `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only.
