# Documentation: audit-5-3 (deviation variant — five-row spec.md Edit chain)

You are the documentation agent for `audit-5-3` (Phase 5 of the `audit-route` spec — full-codebase reality-test). Generator and evaluator have completed. This task uses the **deviation template** because:

1. `requires_human_review: true`
2. **FIVE assumption-validation log row updates (A3, A4, A6, A7, A8)** are load-bearing — the largest spec-row Edit chain in the spec, extending audit-4-2's three-row pattern
3. The reality-test outcome is recorded as a Deviation note regardless of in-scope fixes

This prompt **adapts** `.context/praxis/templates/documentation/deviation.md`. Read the base template first; everything below is task-specific identity injection.

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-5-3
- `spec`: audit-route
- `phase_number`: 5
- `diagrams`: []
- `prescribed_lessons`: [test-failures-never-out-of-scope, discovery-first-scope-expansion-vs-phase-boundary-deferral]
- `next_task_on_passed`: audit-5-review
- `current_phase_after_completion`: 5 (do NOT advance — audit-5-review is the next task)
- `commit_type`: feat
- `requires_human_review`: true

## Step 3a — Assumption Validation Log Update (LOAD-BEARING — FIVE ROWS)

Unlike audit-3-3 which updated one row (A5) and audit-4-2 which updated three rows (A1, A2, A10), **audit-5-3 must update FIVE rows: A3, A4, A6, A7, and A8** in `.context/praxis/specs/audit-route/spec.md`.

1. Read the generator handoff's `## Reality-Test Execution Notes` section. Extract each verdict (Confirmed / Refined / Invalidated) and the rationale.

2. Edit `.context/praxis/specs/audit-route/spec.md`'s § Assumption Validation Log table. Find each row verbatim:

   ```
   | A3 | 14 starter categories is the right initial size | Assumed (medium confidence) | Pending | After Phase 5 reality-test | Inspect overview for under-covered or duplicative categories; propose merges/additions | - |
   | A4 | Default-on synthesis-review gate is worth its overhead | Assumed (medium confidence) | Pending | After Phase 5 reality-test and 1–2 real audits | Track whether the gate produces revisions or rubber-stamps; demote to optional if it consistently approves without changes | - |
   | A6 | Strict sequential waves are fast enough at v1 scale | Assumed (medium confidence) | Pending | After Phase 5 reality-test | Measure wall-clock time for one full audit; assess whether pipelining is worth v2 work | - |
   | A7 | On-disk manifest re-reads scale to dozens-to-hundreds of agent dispatches | Assumed (medium confidence) | Pending | After Phase 5 reality-test | Inspect orchestrator context-window pressure across the run; confirm no bloat | - |
   | A8 | `lessons-compliance` and `diagram-drift` produce findings worth their dispatch cost | Assumed (medium confidence) | Pending | After Phase 5 reality-test | Inspect their output against generic-category output; assess unique-finding contribution | - |
   ```

3. For each row, update the `Current Status` column (Pending → Confirmed / Refined / Invalidated per the handoff verdict) AND the `Outcome` column (one-to-two-sentence summary cited from the handoff).

   **Outcome guidance per row**:

   - **A3 Outcome**: cite starter-set coverage observation. Example Confirmed: "14 categories produced findings across the audit; lessons-compliance and diagram-drift covered project-aware concerns; no obvious gaps surfaced." Example Refined: "12 of 14 categories produced findings; category-X produced 0 findings across all areas (under-covered); category-Y dominated 60% of findings (over-covered); refinement proposed: split category-Y, archive category-X."
   - **A4 Outcome**: cite synthesis-review gate behaviour. Example Confirmed: "Phase 7 gate produced REQUEST_REVISION for synthesis-X, which materially improved overview signal; gate's default-on framing validated." Example Refined: "Phase 7 gate received PROCEED with no revision; human noted minor value-add in reviewing syntheses but no critical correction; gate value uncertain at single-audit scale, demotion to optional may be warranted after 2-3 more real runs." Example Invalidated: "Phase 7 gate received PROCEED with no revision and no notable observation; rubber-stamped at this scale; recommend demoting to optional in spec.md at audit-6-1 documentation pass."
   - **A6 Outcome**: cite wall-clock measurement. Example Confirmed: "Total wall-clock: 35 minutes (Phase 0: 2min; Phase 1: 1min; Phase 3+4: 18min; Phase 5+6: 8min; Phase 8: 4min); sense-check usability validated." Example Refined: "Total wall-clock: 90 minutes; longer than ideal for periodic sense-check but acceptable; v2 pipelining (overlap waves 3+4) worth prioritising." Example Invalidated: "Total wall-clock: 4.5 hours; not usable as periodic sense-check; spec amendment required to either drastically reduce scope or commit to pipelining for v2."
   - **A7 Outcome**: cite manifest size and orchestrator context observation. Example Confirmed: "Manifest grew to N lines / K KB across ~M agent_dispatched entries; orchestrator re-read pattern stayed manageable across all phases."
   - **A8 Outcome**: cite project-aware category unique-finding contribution. Example Confirmed: "lessons-compliance surfaced N findings tying directly to lesson-X violations; diagram-drift surfaced M findings tying directly to diagram-Y drift; both produce signal no generic category caught. Project-aware first-class entries validated." Example Refined: "lessons-compliance produced N substantive findings; diagram-drift produced fewer (M, lower-signal); refinement: tighten diagram-drift checkable-subset scoping."

4. Use the Edit tool with each row's verbatim text as `old_string`. **Five separate Edits** (one per row) are clearer than one combined Edit. Preserve all other columns and rows.

This is the canonical exception to the "documentation does not modify spec" pattern — the deviation template's Step 3a is the load-bearing reason this task uses deviation.md.

5. **Optional A1/A2 refinement** (carry-forward from Phase 4 review caveats): if the generator handoff's Reality-Test Execution Notes proposes A1/A2 Outcome refinements with substantively stronger evidence than Phase 4's, ALSO Edit the A1 and/or A2 Outcome columns. This is a 2-row optional extension — only apply if the new evidence is genuinely stronger. If the generator handoff explicitly says "Not applicable — Phase 4's A1/A2 evidence remains the authoritative observation", skip this step.

## Progress Session

Write progress session at `.context/praxis/specs/audit-route/progress/{NNN}-audit-5-3.md` where NNN is the next sequence number.

Use the deviation template's session format. Include:
- Reality-test outcome (audit folder path; phases executed; total wall-clock; in-scope fixes applied)
- Five A-verdicts with rationale citation
- Optional A1/A2 refinements (if any)
- Lessons applied: test-failures-never-out-of-scope (in-scope fixes); discovery-first-scope-expansion-vs-phase-boundary-deferral (scope expansion absorbed in-scope or flagged for human review)
- Disposition shifts (deviation template's `### Disposition Shifts` section)

Edit `progress/index.yaml` to register the new session.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Find audit-5-3's entry. Set `status`:

- `verdict: pass` → `status: passed`
- `verdict: iterate` → keep `status: pending` and append `last_failure_reason`
- `verdict: fail` → `status: failed` and append `last_failure_reason`

If `status: passed`, set `next_task: audit-5-review` at the top of the file. Do NOT change `current_phase`; remains 5.

If the generator handoff names `deviations` array entries (audit-folder choice, A-verdicts, in-scope fixes), update the audit-5-3 task entry's `deviations: []` array with brief deviation summaries.

## Commit

The orchestrator runs the commit. Format:

```
[audit-5-3]: feat - Full-codebase reality-test + assumption-log close-out

Executes the full audit pipeline (Phases 0–8) against this codebase
producing .context/praxis/audit/<date>-<n>/ with baseline, recon plan,
gate decisions, finder + verifier handoffs across <N> areas × <M>
categories, vertical and horizontal syntheses, and final overview.md
with the three-section spine. Records assumption-validation outcomes:
A3 (14 starter categories adequate) → <verdict>; A4 (synthesis-review
gate value) → <verdict>; A6 (wall-clock budget) → <verdict>; A7
(manifest re-read scaling) → <verdict>; A8 (lessons-compliance +
diagram-drift project-aware contribution) → <verdict>. Total
wall-clock: <duration>. <In-scope fix line if applicable>.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Five `<verdict>` placeholders get the actual verdicts from the generator handoff. The "In-scope fix line" is added only if any fix was applied.

## Boundaries

- You do not modify SKILL.md or any other generator-produced files.
- You DO modify spec.md (the A3, A4, A6, A7, A8 rows; optionally A1, A2) — deviation template's documented exception.
- You DO modify tasks/index.yaml (status, next_task, deviations array for audit-5-3 entry).
- You DO write progress/index.yaml and the per-session .md file.
- You do not run validations. The evaluator handled that.
- You do not modify the audit folder.

## Human Review Notice

This task has `requires_human_review: true`. After your documentation step completes, the work-next orchestrator should pause and present the audit-5-3 outcome to the human BEFORE advancing to audit-5-review. The pause is the orchestrator's responsibility, not yours.

## Output Format

Write `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. Use the deviation template's section structure (include the five A-row updates, optional A1/A2 refinements, and any deviation summary).
