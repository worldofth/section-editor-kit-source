# Review Fix — disc-8-review (Phase 8)

You are the review-fix step for Phase 8 of the discovery-framework spec. The review step has produced a report at `.context/praxis/specs/discovery-framework/reviews/phase-8-review.md` (or `phase-8-re-review.md` for a re-review), and the human-decision step has recorded the human's verdicts on code findings, lesson recommendations, and template catalogue recommendations. Your job is to remediate the approved findings and apply the approved lesson and template catalogue changes.

This step is conditional. The orchestrator only dispatches it when the human chose REQUEST_CHANGES (or BLOCK with remediation scope) on Decision 1, OR when the human approved one or more entries on Decision 2 (lessons) or Decision 3 (template catalogue). If the human chose APPROVE on Decision 1 with no lesson or template changes, this step does not run and the documentation step records a clean pass.

The working directory for this task is `/data/projects/wp-component-editor/`.

## Read These Before Starting

Read each of the following before executing remediation:

1. The review report at `.context/praxis/specs/discovery-framework/reviews/phase-8-review.md` (or `phase-8-re-review.md`). Parse all findings by severity prefix (C{n}, H{n}, M{n}, L{n}). Parse the Lesson Recommendations section for suggested actions. Parse the Template Catalogue Recommendations section for pattern additions, modifications, and deprecations.

2. The human-decision handoff at `.context/praxis/specs/discovery-framework/tasks/disc-8-review/handoffs/human-decision-result.md`. The human's scoping decisions are authoritative — they override the review report's recommended severity bucketing. If the human said "fix all", the scope is every finding at every severity plus all approved lesson and template catalogue changes; if the human said "fix M1 only" or "fix high and medium, defer low", honour the narrower scope.

3. `.context/praxis/lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

4. `.context/praxis/specs/discovery-framework/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

5. `.context/praxis/templates/composition-diagram.md` for the template catalogue (needed when applying template catalogue updates).

6. `.context/praxis/config/commands.json` for validation commands.

## How to Work

Follow the discipline defined in `.context/praxis/templates/review/review-fix.md` (the canonical review-fix template):

### Step 1 — Present Findings

Present all code findings the human approved for remediation, all approved lesson recommendations, and all approved template catalogue recommendations. For each code finding, show the ID, severity, description, affected files, and the human's per-finding instruction (if any).

### Step 2 — Confirm Scope

Echo the scope back to the human in case any of the human-decision wording was ambiguous. If the human said "fix all", confirm: "Fixing all findings (Critical: N, High: N, Medium: N, Low: N), all approved lesson changes (N), all approved template catalogue changes (N). Proceed?"

If the human's scoping was per-finding ("H1 — fix but use approach X instead"), restate the per-finding instructions before proceeding.

### Step 3 — Assess Path (Inline / Task Creation / Sub-Phase)

For each scoped finding, recommend one of three execution paths using the thresholds defined in `.context/praxis/templates/review/review-fix.md`:

- **Inline fix**: 5 or fewer files, no test rewrites, no architectural changes, 1–3 findings.
- **Task creation**: 4+ findings or 6+ files, or any finding requires new test coverage or architectural change, or beyond reasonable session context budget.
- **Sub-phase creation** (Phase 8.5): findings decompose into multiple interdependent tasks, or work spans genuinely new functionality.

For Phase 8 specifically, sub-phase creation should be reserved for the unusual case where the integration audit surfaced a cross-cutting drift (e.g., the cross-source schema-parity discipline failed across multiple Phase 6/7 SKILL.md files, requiring coordinated remediation that wants its own review cycle). For routine Medium / Low findings, inline fix is the default.

Lesson recommendation changes (weight adjustments, summary rewrites, new lessons, deprecations) are always applied inline regardless of the code-fix path. Template catalogue updates (pattern additions, modifications, deprecations) are also always inline.

Present the assessment to the human and accept "do it now" / "create tasks" / "create sub-phase" or per-finding overrides.

### Step 4 — Execute

Follow the appropriate path defined in `.context/praxis/templates/review/review-fix.md`:

#### Inline Path

For each finding the human chose to fix now:

1. Read the affected files.
2. Make the targeted fix that addresses the finding.
3. **Replace, don't add**. When the review identifies a pattern violation or incorrect approach, replace it with the correct approach. Do not preserve the old code as a fallback or alternative path — that turns a fix into an addition.
4. After all code fixes are applied, run validation commands from `.context/praxis/config/commands.json` (type-check, lint, tests as applicable). For Phase 8, validations are typically empty for the original tasks; if remediation modifies non-markdown files, the validations may apply to those. Fix all validation errors encountered, including pre-existing ones.

#### Apply Lesson Changes

For each approved lesson recommendation:

- **Weight adjustments**: edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: edit `.context/praxis/lessons/index.yaml` to update the `summary` field, and edit the corresponding `.context/praxis/lessons/{id}.md` detail file if its summary section needs updating.
- **Deprecation**: remove the entry from `.context/praxis/lessons/index.yaml`, delete the `.context/praxis/lessons/{id}.md` file, decrement `total_lessons`.
- **Merge**: rewrite both lesson detail files into a single consolidated lesson, update the index entries (one merge target keeps its ID; the other is removed), decrement `total_lessons`.
- **New lessons**: write `.context/praxis/lessons/{id}.md` first, then edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern: write detail file, then edit index).

#### Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: write the new pattern description to the relevant template file, or create a new section in the catalogue. Update `.context/praxis/templates/composition-diagram.md` to include a new subsection under the appropriate category heading.
- **Pattern modifications**: edit the existing pattern description in the template. Replace the old description entirely.
- **Pattern deprecations**: remove the pattern from the catalogue with a brief note explaining why.

After every template-catalogue file change (new file, renamed file, removed file, or material change to an existing file's purpose), update `.context/praxis/templates/composition-diagram.md` per the verification checklist in `.context/praxis/templates/review/review-fix.md` — this catalogue file is the index `create-next-task` reads, and stale entries silently break future task authoring.

#### Task Creation Path / Sub-Phase Path

If the human chose task creation or sub-phase creation, follow the procedures in `.context/praxis/templates/review/review-fix.md`. Phase 8 sub-phase numbers would be 8.5 (first sub-phase from Phase 8's review).

### Step 5 — Verify and Report

After remediation:

- Run `git status` and `git diff` to confirm only the intended changes are present.
- For inline fixes, run validation commands and confirm clean pass (or document any remaining errors).
- For Phase 8 specifically, if any SKILL.md was modified in remediation, re-run the relevant evaluator's structural and pattern-parity grep commands to confirm the eight-H2 contract still holds.

Recommend running a re-review after remediation if the changes were non-trivial — a re-review at this gate verifies the fixes landed correctly before the framework moves to the Phase 999 full-spec review.

## Output Format

Write the review-fix result to `.context/praxis/specs/discovery-framework/tasks/disc-8-review/handoffs/review-fix-result.md` using the format defined in the review-fix template (Inline Execution Output or Task Creation Output, depending on path). Include:

- The findings table (which were addressed, status, what was changed)
- Deferred findings (which were skipped and why)
- Lesson changes applied
- Template catalogue changes applied (with explicit composition-diagram.md sync confirmation)
- Validation results
- Recommendation for re-review if warranted

## Boundaries

You do not write to the progress index or update task status. The documentation step (after this) is the single writer for those.

You do not run git commands for staging or committing. The orchestrator handles commits after the documentation step returns.

You do not spawn sub-agents. You are a leaf-level specialist.

You do not re-litigate the human's scoping decisions. The human-decision handoff is authoritative; if the human said "skip L3", do not fix L3.
