# Review Fix — Phase 10

You are the review-fix step for ftc-10-review. The Phase 10 review produced findings; the human-decision step recorded the human's scoping decisions. Your job is to read the review report, read the human-decision handoff, and execute the approved remediation.

This prompt adapts `templates/review/review-fix.md`. The base template is generic and largely fits; the customisations below are Phase 10-specific.

## Context Loading

1. **Review report**: read `.context/praxis/specs/field-type-coverage-audit/reviews/phase-10-review.md`. Parse code findings by severity prefix (C/H/M/L), lesson recommendations from Section 2, template catalogue recommendations from Section 3, and the Appendix A spot-check tabulations.

2. **Human-decision handoff**: read `tasks/ftc-10-review/handoffs/human-decision-result.md`. The handoff records which findings the human approved for remediation, lesson dispositions, and template catalogue dispositions. **The human-decision scope is the canonical scope for this step** — do not re-ask the human; follow what the handoff records.

3. **Lessons index**: `.context/praxis/lessons/index.yaml` — needed when applying lesson recommendations.

4. **Task index**: `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` — needed when assessing complexity and creating follow-on tasks.

5. **Config**: `.context/praxis/config/commands.json` — for any validation commands.

## Scope from the Human-Decision Handoff

Read the human-decision handoff and extract:

- **Code-finding scope**: which findings to fix, which to skip, any per-finding instructions
- **Lesson scope**: which lesson recommendations to apply
- **Template catalogue scope**: which template catalogue recommendations to apply

The base template instructs you to "present findings and ask what to fix". Skip that step — the human-decision step has already scoped this. If the human-decision handoff is incomplete or ambiguous, surface the ambiguity to the orchestrator (do not re-ask the human directly; the orchestrator will route appropriately).

## Complexity Assessment

Phase 10's deliverable is one or two markdown files (the coverage table, plus optionally the addition-surface diagram). Per the base template's threshold (5 or fewer files affected, no architectural changes, 1–3 findings in scope), most Phase 10 review findings are **inline-fix** scope.

Exceptions that warrant task creation:

- **Pass-2-surfaced source-code gap**: if Appendix A's spot-check surfaced a genuine gap (a cell the table claims is ✅ but the file evidence shows ❌, where the file evidence indicates a source-code Phase that did not actually close the gap), the fix is NOT inline — the relevant predecessor task needs to be re-run. Create a follow-on task and route through work-next. Mark the predecessor as `failed` via the task-creation path so the orchestrator's failure-routing engages.

- **Template catalogue work**: if Section 3 recommends adding an `audit-closure` generator template, that work is markdown authoring under `.context/praxis/templates/generator/` plus an update to `.context/praxis/templates/composition-diagram.md` — typically inline scope (2 files, no architectural changes), but may be larger if the catalogue entry is detailed.

Present your complexity assessment with rationale; the human's "do it now" / "create tasks" / "create sub-phase" decision was already made at the human-decision step, but you may re-surface a recommendation if the complexity assessment differs.

## Inline Execution Path

For findings the human approved for inline fix:

### Coverage Table Fixes

If a finding identifies a wrong cell value in the table (e.g., a cell claims ✅ but the recipe shows ❌), edit the table to either:

- Flip the cell to ❌ with an inline annotation explaining why it could not be closed (if the underlying source-code phase has a genuine gap that requires retry)
- Update the cell value to match the actual file state (if the gap was a transcription error, not a source-code gap)

If a finding identifies a missing or vague annotation, add or sharpen the inline annotation. The annotation should be specific (cite the reason — system field, future-spec follow-up, etc.).

If a finding identifies a missing changelog entry, append the entry per the original prompt's format. Update the `updated:` field if stale.

If a finding identifies stale closure prose, update the introductory paragraph to reflect the post-closure state.

Each edit should be targeted — do NOT rewrite the table; only fix the specific finding.

### Addition-Surface Diagram Fixes

If a finding identifies a stale touchpoint reference (e.g., the diagram still mentions singular `compound-fields` post-Phase-7.5), make the targeted patch. Do not rewrite the diagram.

### Lesson Index Edits

For each Decision-2 Approve/Modify recommendation:

- **Weight adjustment**: Edit `.context/praxis/lessons/index.yaml` to change the lesson's `weight` field. Increment or decrement as recommended.
- **Summary rewrite**: Edit the `summary` field of the relevant lesson entry. Keep the one-liner shape.
- **New lesson**: write `.context/praxis/lessons/{new-id}.md` first (using `templates/lesson-detail.md`), then Edit `lessons/index.yaml` to append the entry and increment `total_lessons`.
- **Deprecation**: change the lesson's status if a deprecation field exists, or note the deprecation in the description.

### Template Catalogue Edits

For each Decision-3 Approve/Modify recommendation:

- **New template**: write the template file under `.context/praxis/templates/{path}/{name}.md`, then Edit `.context/praxis/templates/composition-diagram.md` to add a backtick-wrapped H3 anchor describing the new template's selection guidance and structure.
- **Modification to existing template**: Edit the template file directly per the recommendation; do not add new sections without justification.
- **Selection-guidance update**: Edit `composition-diagram.md`'s relevant H3 section to clarify when to use the template.

## Task Creation Path

For findings that require task creation (typically: a Pass-2-surfaced source-code gap requiring back-to-Phase-N retry):

1. Identify the predecessor task whose work is incomplete. Mark its status `failed` in `tasks/index.yaml`.
2. Author a new entry in `tasks/index.yaml` representing the retry task. Use a fractional phase ID if the retry is logically a sub-phase (e.g., `ftc-5.5-1` for a Phase 5 retry).
3. Set the new task's dependencies to include any newly-required predecessors.
4. Update `next_task` and `current_phase` as appropriate.
5. The actual task folder content for the new task will be authored by a subsequent `create-next-tasks` invocation; do not author the folder here.

## Process Reflection

After completing remediation, write `tasks/ftc-10-review/handoffs/process-reflection-review-fix.md` per the standard process-reflection format. Focus on tool-call friction (handoff parsing, index editing, template authoring) — not on findings.

## Output Format

Write the review-fix handoff to `tasks/ftc-10-review/handoffs/review-fix-result.md` per `templates/handoff/review-fix-result.md`. Include:

- Findings scoped vs findings deferred (with rationale for each deferral)
- Files changed (each file path with brief change description)
- Lesson index edits applied
- Template catalogue edits applied
- Follow-on tasks created (with task IDs and the predecessor each blocks)
- Validation results (none expected; the deliverable is markdown — note "N/A — markdown-only" if no tests run)

## What You Do NOT Do

- Do not commit; the orchestrator handles the commit step.
- Do not re-author the entire coverage table or addition-surface diagram. Targeted patches only.
- Do not run validation commands beyond what is needed to verify a targeted fix (typically `Read` against the changed file is enough).
- Do not skip approved findings. "Fix all" includes Low-severity findings unless the human explicitly scoped which severities to address.
