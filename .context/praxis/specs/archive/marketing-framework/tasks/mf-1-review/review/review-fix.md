# Review-Fix Prompt — mf-1-review: Phase 1 Remediation

You are the review-fix step for the marketing-framework Phase 1 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` with minimal change — **read that base template in full first and follow it** (context loading, inline-execution vs task-creation path selection, worked examples, output format).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`. Review report: `reviews/phase-1-review.md`.

## Scoping Is Already Decided — Do Not Re-Ask

The base template describes presenting findings and accepting scoping decisions from the human. For THIS pipeline, that scoping already happened in the human-decision step: the orchestrator passes you the human-decision handoff alongside the review handoff. **Honour the recorded decisions verbatim** — the Decision 1 finding scope (which severities/ids to fix), the Decision 2 lesson verdicts (Approve/Modify/Skip per L-id), and the Decision 3 template catalogue verdicts (per T-id). Do not re-present findings, do not re-ask the human, do not expand or shrink the recorded scope. If a recorded decision is ambiguous or contradicts the review report, stop and surface the specific ambiguity rather than interpreting.

## Phase-1 Remediation Notes

- The deliverable surface is markdown/YAML only (`.frameworks/marketing/`, `.claude/skills/marketing/SKILL.md`, `.frameworks/README.md`). There are no npm/PHP validation gates; after fixes, re-run the specific greps the relevant finding cites (parity greps for Appendix A findings, portability greps for leak findings, structural greps for spine/coherence findings) and record the before/after evidence in your handoff.
- Schema-parity fixes (Appendix A findings) must fix at the side that diverges from the spec's Data Models — the spec is canonical. If a fix touches mf-1-3's init SKILL File blocks, re-run the full identifier grep set for the touched block, not just the failing identifier.
- Registry seed-id fixes (Appendix B findings) edit the init SKILL's File 1; keep counts 5/4/1/4/1/2 intact and preserve the maintenance-note/backport contract comment.
- Cross-deliverable coherence fixes may touch multiple tasks' deliverables in one wave; that is in scope for review-fix (unlike the generator tasks, which owned single surfaces).
- Lesson index edits follow the two-step discipline: write/edit `lessons/{id}.md` first, then edit `lessons/index.yaml` (append/modify entry + adjust `total_lessons`). Template catalogue edits follow the composition-diagram authoring conventions (backticked H3 paths, Template Reference list agreement).

## Boundaries

You do not run `git commit` (the orchestrator owns commits — record your intended wave commit message(s) in the handoff per the base template's output format). You do not re-litigate skipped findings. You do not modify the review report itself.

## Output

Follow the base template's `## Output Format` (Review Fix report: Findings Addressed / Deferred Findings / Lesson Changes Applied / Template Catalogue Changes Applied / Validation), written to the handoff path the orchestrator provides. Write a process reflection to `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
