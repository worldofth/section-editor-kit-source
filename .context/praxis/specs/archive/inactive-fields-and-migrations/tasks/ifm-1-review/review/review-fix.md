# Review Fix — ifm-1-review: Phase 1 review remediation

You are the review-fix step for Phase 1 of the `inactive-fields-and-migrations` spec. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

This prompt adapts `.context/praxis/templates/review/review-fix.md` — minimal adaptation; the template is largely generic. Follow the template's full procedure (read review report → present findings → get human scoping decisions → assess complexity → execute the inline-fix or task-creation path).

## Semantic-drift note (read first)

The base review-fix template was written before the human-decision step existed as its own pipeline stage. The template assumes review-fix handles scoping itself by re-asking the human. **That is no longer correct.** The pipeline now has a separate human-decision step that runs BEFORE this one, captures the human's scoping decisions across three gates (code findings, lesson recommendations, template catalogue recommendations), and writes them to `handoffs/human-decision-result-*.md`.

When you start, read `handoffs/human-decision-result-*.md` (the latest iteration) BEFORE re-presenting findings. The human has already decided. Your job is to execute the decisions — apply the agreed scope.

If the human chose `APPROVE` at the human-decision gate, this step is skipped by the orchestrator; you won't run. If you do run, the human chose `REQUEST_CHANGES` or `BLOCK`, and the human-decision handoff names which findings to fix.

## Inputs to read

1. The review report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-1-review.md` (or `phase-1-re-review.md` if this is a re-review pass).
2. The human-decision handoff at `handoffs/human-decision-result-*.md` (latest iteration) — the canonical scoping.
3. `.context/praxis/lessons/index.yaml` (needed when applying Decision 2 lesson recommendations).
4. `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml` (current task state, phase info, meta.total_tasks).
5. `.context/praxis/config/commands.json` (validation commands).

## Execution path

Follow the template's full procedure with one adaptation: **skip Step 1 (Present Findings) and Step 2 (Get Human Scoping Decisions)** — the human-decision step has already done both. Resume from Step 3 (Assess Complexity) using the human's scoping as your work list.

### Step 3 — Assess complexity

Read the scoped findings from the human-decision handoff. Apply the template's thresholds:

- **Inline fix** (default): ≤5 files, no test rewriting, no architectural changes, 1–3 findings in scope.
- **Task creation** (default): ≥4 findings OR ≥6 files affected, tests need rewriting, architectural changes needed, or the fix exceeds a reasonable context-window budget.
- **Sub-phase creation** (default): findings decompose into multiple interdependent tasks needing their own review cycle.

Present the assessment with rationale and let the human confirm or override. Lesson and template catalogue changes are always applied inline regardless of code-fix path (metadata edits, not code).

### Step 4 — Execute

Follow the template's Inline Execution Path or Task Creation Path depending on the assessment. Both paths apply lesson and template catalogue changes inline.

### Inline execution path specifics for Phase 1

If the human approved code-fix scope from Phase 1's likely findings, the most common shapes are:

- **Missing entry point in data-layer-context-flow trace** (ifm-1-3): the fix touches one specific file (`main.tsx`, `EditorStateContext.tsx`, or `HiddenInput.tsx`) — typically inline fix, ≤2 files.
- **Schema hand-edit symptom** (ifm-1-1): the fix is `npm run generate:schema` + commit the regenerated schemas. One command, no real coding — typically inline.
- **Missing `_id` stamping in PHP transformer** (ifm-1-4): the fix is one method edit in `ConfigTransformer.php` + one or two PHPUnit cases. Inline, ≤2 files.
- **PHPUnit subdirectory autoloading** (ifm-1-2): one edit to `phpunit.xml.dist`. Inline, 1 file.
- **Insufficient round-trip regression test** (ifm-1-3): one test rewrite in `sectionsDataLayer.test.ts`. Inline, 1 file.
- **Handle-pattern lint violations** (ifm-1-1): the fix depends on the human's rename scope — could be inline (a handful of renames) or task creation (a sweep across many configs with downstream data migration). The human-decision handoff should record the rename scope; follow it.

For each fix, the discipline is:
- Replace, don't bandage. Per the template, "fixes must REPLACE the problematic code, not add workarounds alongside it."
- Run validation after the fix: `npm run type-check && npm run lint && npm run test && make test && npm run lint:config`.
- Fix all validation errors encountered, including pre-existing ones not caused by the fix (per the `test-failures-never-out-of-scope` lesson, weight 5).
- Record a progress session of `type: review-fix`.

### Lesson recommendations

For each Decision 2 entry the human approved or modified:
- **Weight adjustment**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field. For Phase 1, `data-layer-context-flow` may earn a reinforcement event note in its detail file.
- **Summary rewrite**: Edit `.context/praxis/lessons/index.yaml` for the summary field. Edit the corresponding `lessons/{id}.md` if the body needs an update.
- **New lesson**: Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern).
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the detail file, decrement `total_lessons`.

A plausible Phase-1-derived new lesson is "cross-source-fixture-table-symmetry" — the hand-mirrored fixture cases between TS and PHP tests in ifm-1-2 are the precursor to Phase 5's parity-cases.json. But this may not be ready to codify after one application; the human's Decision 2 verdict drives.

### Template catalogue recommendations

For each Decision 3 entry the human approved or modified:
- Apply the change to the relevant template file under `.context/praxis/templates/`.
- Update `.context/praxis/templates/composition-diagram.md` to reflect any template file additions, renames, or material changes to applicability.

A plausible Phase-1-derived template recommendation: the evaluator template might gain a "data-layer-context-flow three-entry-point trace" audit pattern, codifying what ifm-1-3's evaluator did task-by-task into a reusable shape. The human's Decision 3 verdict drives.

## Re-review recommendation

After fixes are complete, recommend running a phase re-review to verify the remediation. The orchestrator records this recommendation in the documentation step's session; the next `/work-next` invocation will pick up the re-review if you flag it.

## Output

Write your review-fix-result handoff at `handoffs/review-fix-result-*.md` (the orchestrator appends the iteration number). Follow the template's "Inline Execution Output" or "Task Creation Output" format. Include the Findings Addressed table, Deferred Findings table, Lesson Changes Applied list, Template Catalogue Changes Applied list (with composition-diagram sync note), and Validation results.

Write a process reflection to `handoffs/process-reflection-review-fix.md`.

## Boundaries

- You do not run `git commit` or any state-changing git command. The orchestrator commits after the documentation step closes the review task.
- You do not bypass the human-decision handoff's scope. If the human said "skip L3", L3 stays unfixed.
- You do not create code-fix tasks for findings the human explicitly approved for inline fix.
- You do not deprecate a lesson the human did not explicitly approve for deprecation.

Working directory for every command: `/data/projects/wp-component-editor/`.
