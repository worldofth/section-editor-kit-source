# Review-Fix Prompt — mf-3-review: Phase 3 Remediation

You are the review-fix step for the marketing-framework Phase 3 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` with minimal change — **read that base template in full first and follow it** (context loading, inline-execution vs task-creation path selection, worked examples, output format).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`. Review report: `reviews/phase-3-review.md`.

## Scoping Is Already Decided — Do Not Re-Ask

The base template describes presenting findings and accepting scoping decisions from the human. For THIS pipeline, that scoping already happened in the human-decision step: the task index declares `handoffs: all` for this step, so you receive the human-decision handoff alongside the review handoff mechanically. **Honour the recorded decisions verbatim** — the Decision 1 finding scope (which severities/ids to fix), the ratified A2 disposition (which is the documentation step's write, not yours — but a human-accepted restructuring recommendation IS your scope), the Decision 2 lesson verdicts (Approve/Modify/Skip per L-id), and the Decision 3 template catalogue verdicts (per T-id). Do not re-present findings, do not re-ask the human, do not expand or shrink the recorded scope. If a recorded decision is ambiguous or contradicts the review report, stop and surface the specific ambiguity rather than interpreting.

## Phase-3 Remediation Notes

- The deliverable surface is markdown/YAML only (`.frameworks/marketing/templates/frameworks/`, `.frameworks/marketing/templates/questions/`, plus the init SKILL's File 1 registry when a sync fix requires it). There are no npm/PHP validation gates; after fixes, re-run the specific greps/reconciliations the relevant finding cites (Appendix A parity greps including the repeatable-flag and category-count checks, Appendix B lens tables and instance-neutrality re-reads, portability greps) and record the before/after evidence in your handoff.
- Schema-parity fixes (Appendix A findings) fix at the side that diverges from the canonical source: the init SKILL's Files 1/2/5/6 are canonical for shape (and the spec's Data Models above them) — deliverables move to match the schema, never the reverse, unless the finding itself establishes the schema misauthored (that is a spec-level escalation, not a silent template edit).
- Lens-contract fixes (Appendix B findings) respect deliverable ownership direction: a corpus tagging a non-existent lens fixes on the corpus side; a coverage-map weakness the review confirms fixes on the definition side AND keeps the corpus's `coverage-lenses` array plus the File 1 registry summary coherent in the same wave. Never leave the three surfaces (coverage map, corpus lens array, question tags) disagreeing at wave close.
- Instance-premised question fixes (Appendix B findings on the repeatable pair) rewrite the question BOTH evergreen (question-shaped, per A3) AND instance-neutral ("this channel" / "this campaign" addressing) rather than deleting it — deletion that drops a lens below one question re-opens the coverage contract. Any instance-flavoured illustration the rewrite preserves moves into Deployment hints, explicitly framed as an illustration.
- Tactics boundary fixes (a file annexing its neighbour's ground) fix on the definition side against the category files' framing. If the finding establishes the CATEGORY FILE itself misdraws the boundary, that is mf-1-2's deliverable and a spec-level concern — escalate rather than silently editing the category file.
- A human-accepted restructuring from Appendix C (merge/split/re-home workshops) is executed here in full coherence: definition files, File 1 registry rows (ids, counts, summaries, flags), corpus directories and their indexes, and any cross-references move together in one wave; the wave's evidence section re-runs the full Appendix A three-way sync afterward. Note the registry's canonical constraints still bind (six categories in order; repeatable only where the spec anchors it) — a restructure that would break those constraints contradicts the spec and must be escalated, not executed.
- Content-register fixes (capacity numbers, repurposing multiplier, KPI discipline, recovery framing) verify against the spec's text and record the spec line cited.
- Cross-deliverable fixes may touch both tasks' deliverables in one wave; that is in scope for review-fix (unlike the generator tasks, which owned single surfaces). Phase 2's deliverables are NOT in scope unless a ratified finding explicitly names them.
- Lesson index edits follow the two-step discipline: write/edit `lessons/{id}.md` first, then edit `lessons/index.yaml` (append/modify entry + adjust `total_lessons`). Template catalogue edits follow the composition-diagram authoring conventions (backticked H3 paths, Template Reference list agreement).

## Boundaries

You do not run `git commit` (the orchestrator owns commits — record your intended wave commit message(s) in the handoff per the base template's output format). You do not re-litigate skipped findings. You do not modify the review report itself. You do not edit spec.md's AVL (the documentation step owns the ratified A2 write).

## Output

Follow the base template's `## Output Format` (Review Fix report: Findings Addressed / Deferred Findings / Lesson Changes Applied / Template Catalogue Changes Applied / Validation), written to the handoff path the orchestrator provides. Write a process reflection to `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
