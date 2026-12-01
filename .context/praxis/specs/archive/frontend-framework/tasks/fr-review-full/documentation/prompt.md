# Documentation Prompt — fr-review-full (Full-spec review documentation)

You are the documentation step for the frontend-framework full-spec review. The review step produced
the report at `.context/praxis/specs/frontend-framework/reviews/full-spec-review.md`, the
human-decision step recorded the human's decisions across the three gates, and (if `REQUEST_CHANGES`
was chosen) the review-fix step applied closure-time remediation under the four Boundaries. This
prompt adapts `.context/praxis/templates/documentation/review.md` — **read that template at runtime
and follow it** (read prior handoffs, write the review progress session, update the review task
status, update top-level index fields, evaluate diagrams, craft the commit message, write the process
reflection). This prompt adds only the closure-phase bindings.

Spec: `.context/praxis/specs/frontend-framework`. Working directory:
`/data/projects/wp-component-editor/`. `review_type`: `full-spec-review`.

## Prior Handoffs

Read the review handoff (`handoffs/review-result-*.md` → the report at `reviews/full-spec-review.md`),
the human-decision handoff, and the review-fix handoff if that step ran. Capture the overall verdict
and finding counts by severity, the human's decisions across the three gates, and — recorded
explicitly — the five Phase 999-Specific Appendix outcomes: Appendix A (Dual-Write Sweep, per-phase
OK/MISSING), Appendix B (Framework Schema Self-Consistency: B.1 four-way pin-schema parity, B.2
route-archetype/gate-polarity, B.3 playground-infra self-consistency, B.4 design-only boundary),
Appendix C (AC1–AC8 MET/DRIFTED table), Appendix D (portability residue result), and Appendix E (the
A1–A7 closure disposition, including A3/A5 Confirmed and A1/A2/A4/A6/A7 deferred-by-design). Also
capture the Validation Results code-gate table (type-check / lint / build / test at HEAD) and the
review's diagram-accuracy verdict.

## Session Shape

Record the session in flowing prose. Beyond the review-template requirements, the session MUST
capture: the review verdict; the human's three-gate decisions; the Validation Results code-gate
results at HEAD; what review-fix applied under which Boundary (or "APPROVE — no remediation"); the
five appendix outcomes; and the diagram-flip outcome. Reproduce the Appendix C AC-closure table and
the Appendix E A-row disposition as tables (genuinely clearer than prose). This is the terminal review
session of the spec — `fr-final` reads it next, and the Appendix E disposition is the source for the
`## Closure Disposition` `fr-final` writes into `spec.md`.

## Status And Index Fields

Set `fr-review-full` `status` from the orchestrator's `task_status_intent` (`passed` for APPROVE or
successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings). Append any lesson
IDs review-fix cited to the task's `lessons` field. Top-level fields in `tasks/index.yaml`:

- **current_phase**: **advance to `999`** on APPROVE or successful REQUEST_CHANGES. `fr-review-full`
  is the FIRST phase-999 task, and the index currently sits at `current_phase: 7` (Phase 7 had no
  higher-phase task than its own review). Per the review-template rule, a phase boundary is crossed
  when the review passes — so this documentation step is the one that advances `7 → 999`. Do NOT leave
  it at `7`, and do NOT assume it is "already 999" (it is not until this step sets it). On BLOCK or
  unresolved REQUEST_CHANGES, leave `current_phase` at `7`.
- **next_task**: on APPROVE or successful REQUEST_CHANGES, recompute to **`fr-final`** (the
  spec-completion admin task; it depends on `fr-review-full` and is the only remaining pending task).
  On BLOCK or unresolved REQUEST_CHANGES, `fr-review-full` becomes a retry candidate if its
  `failure_count` is now < 3 (`next_task` → `fr-review-full`); if no tasks remain, `next_task` →
  `null`.

## Step 4a — Assumption Validation Log Disposition

Read `spec.md` and confirm the `## Assumption Validation Log` section is present (rows A1–A7). This
documentation step does not itself move AVL rows — the per-phase documentation steps wrote the phase
verdicts and any review-fix correction already edited them. Your job is to record the closure
disposition in the documentation-result "Assumption Log audit" block: which rows the full-spec review
re-affirmed as grounded (**A3 and A5 Confirmed**), and — stated explicitly — that **A1, A2, A4, A6,
and A7 remain Partial/Pending by design**, deferred to the framework's first real non-fixture dogfood
descent per the spec's Review Triggers (A6's Blade-port half to the downstream theme-build praxis
spec), with the real-dogfood-descent (A1/A2/A4), the Blade-port hypothesis (A6), and the positive
interactivity-flag case (A7) carried as named first-cycle watch-items. Do NOT silently skip the AVL
and do NOT flip A1/A2/A4/A6/A7 — the whole point of the closure disposition is that the un-closed rows
are recorded as deliberate, not lost. If the review-fix step edited any AVL row, run the mandatory
`git diff -- .context/praxis/specs/frontend-framework/spec.md` verification to confirm the edit
landed.

## Step 5 — Diagram: Flip to `implemented` (Closure Action)

This documentation step OWNS the diagram closure flip that the project-plan's Diagram Impact section
assigns to the full-spec review. `fr-review-full`'s `diagrams` array names
`architecture/frontend-framework-flow.md`, currently `status: prescriptive`.

- If the review confirmed the diagram accurately depicts the shipped framework flow (and the
  human-decision step authorised the flip under Decision 1), invoke:
  `/mermaid-diagram update-status .context/praxis/diagrams/architecture/frontend-framework-flow.md
  implemented "frontend-framework spec closed at full-spec review (fr-review-full); the prescriptive
  flow is now the shipped framework"`. Confirm the frontmatter `status:` field changed to
  `implemented` and a changelog entry was appended.
- If the review found the diagram inaccurate, the review-fix step will have corrected it first; flip
  to `implemented` only after confirming the corrected diagram matches the shipped flow. If the
  diagram inaccuracy was NOT resolved (BLOCK / unresolved REQUEST_CHANGES), do NOT flip — leave it
  `prescriptive` and note why in the documentation-result "Diagram evaluation" block.

Record the flip (or the withheld flip and its reason) in the documentation-result "Diagram
evaluation" notes block.

## Commit, Reflection

Craft the commit with a first line UNDER 72 characters — use `[fr-review-full]: chore - Full-spec
review passed, session-NNN` (or `… review passed (clean), session-NNN` for a no-review-fix APPROVE;
`… review blocked, session-NNN` for BLOCK). Most review-fix changes are already committed, so your
commit covers the review report, the session, the index updates, and the diagram frontmatter flip.
**Co-Authored-By line — deliberate override of the adapted `documentation/review.md`**: that template
says "use your actual model name", but leave the line as the literal placeholder `{orchestrator will
substitute}` instead (the safer `documentation/standard.md` convention — the orchestrator substitutes
the committing model at commit time, so a hand-filled name would be overwritten and the recorded
co-author would no longer match the committed trail). Write `handoffs/process-reflection-documentation.md`
per `.context/praxis/templates/handoff/process-reflection.md` — friction only. Do not run git
commands; the orchestrator commits after you return.
