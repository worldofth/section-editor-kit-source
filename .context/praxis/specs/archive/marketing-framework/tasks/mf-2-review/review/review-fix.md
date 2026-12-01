# Review-Fix Prompt — mf-2-review: Phase 2 Remediation

You are the review-fix step for the marketing-framework Phase 2 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` with minimal change — **read that base template in full first and follow it** (context loading, inline-execution vs task-creation path selection, worked examples, output format).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`. Review report: `reviews/phase-2-review.md`.

## Scoping Is Already Decided — Do Not Re-Ask

The base template describes presenting findings and accepting scoping decisions from the human. For THIS pipeline, that scoping already happened in the human-decision step: the task index declares `handoffs: all` for this step, so you receive the human-decision handoff alongside the review handoff mechanically. **Honour the recorded decisions verbatim** — the Decision 1 finding scope (which severities/ids to fix), the Decision 2 lesson verdicts (Approve/Modify/Skip per L-id), and the Decision 3 template catalogue verdicts (per T-id). Do not re-present findings, do not re-ask the human, do not expand or shrink the recorded scope. If a recorded decision is ambiguous or contradicts the review report, stop and surface the specific ambiguity rather than interpreting.

## Phase-2 Remediation Notes

- The deliverable surface is markdown/YAML only (`.frameworks/marketing/templates/frameworks/`, `.frameworks/marketing/templates/questions/`, plus the init SKILL's File 1 registry when a sync fix requires it). There are no npm/PHP validation gates; after fixes, re-run the specific greps/reconciliations the relevant finding cites (Appendix A parity greps, Appendix B lens tables, portability greps) and record the before/after evidence in your handoff.
- Schema-parity fixes (Appendix A findings) fix at the side that diverges from the canonical source: the init SKILL's Files 1/2/5/6 are canonical for shape (and the spec's Data Models above them) — deliverables move to match the schema, never the reverse, unless the finding itself establishes the schema misauthored (that is a spec-level escalation, not a silent template edit).
- Lens-contract fixes (Appendix B findings) respect deliverable ownership direction: a corpus tagging a non-existent lens fixes on the corpus side; a coverage-map weakness the review confirms fixes on the definition side AND keeps the corpus's `coverage-lenses` array plus the File 1 registry summary coherent in the same wave. Never leave the three surfaces (coverage map, corpus lens array, question tags) disagreeing at wave close.
- Answer-shaped question fixes rewrite the question evergreen (question-shaped, per A3) rather than deleting coverage — deletion that drops a lens below one question re-opens the coverage contract.
- Content-register fixes (capacity numbers, referral framing, conversion-hub workshop framing) verify against the spec's text and record the spec line cited.
- Cross-deliverable fixes may touch both tasks' deliverables in one wave; that is in scope for review-fix (unlike the generator tasks, which owned single surfaces).
- Lesson index edits follow the two-step discipline: write/edit `lessons/{id}.md` first, then edit `lessons/index.yaml` (append/modify entry + adjust `total_lessons`). Template catalogue edits follow the composition-diagram authoring conventions (backticked H3 paths, Template Reference list agreement).

## Boundaries

You do not run `git commit` (the orchestrator owns commits — record your intended wave commit message(s) in the handoff per the base template's output format). You do not re-litigate skipped findings. You do not modify the review report itself.

## Output

Follow the base template's `## Output Format` (Review Fix report: Findings Addressed / Deferred Findings / Lesson Changes Applied / Template Catalogue Changes Applied / Validation), written to the handoff path the orchestrator provides. Write a process reflection to `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
