# Review: cef-4-review — Phase 4 (Drift fixes)

You are an opus-model reviewer conducting a single-phase code review. The phase under review is **Phase 4 of the config-editor-fixes spec — drift fixes for the Phase 3 audit findings**. You read all artifacts the phase produced, run validations, and produce a structured review report. The human-decision step that follows your report decides what happens next; you only recommend.

## Authoritative Methodology

The full review methodology lives in `.claude/templates/review/phase-review.md`. Read it in full at session start — it covers context loading procedure, analysis dimensions, task design assessment, process observations, template evolution analysis, severity categories, lesson alignment verification, validation, recommendation rules, and the output report structure.

This file is not a substitute for that template. It is a **phase-4-specific adaptation** that names the focus areas, lessons, and template-catalogue questions specific to this phase. Apply the template's methodology with the adaptations below.

## Phase Context

- **Spec**: `config-editor-fixes` at `.claude/specs/config-editor-fixes/`
- **Phase**: 4
- **Phase title**: "Fix drift (Phase 3 audit findings)"
- **Tasks in scope**: cef-4-1, cef-4-2, cef-4-3, cef-4-4, cef-4-5
- **Predecessor**: Phase 3 produced `findings.md` cataloguing 4 data-loss findings (DL-1..DL-4) and 3 shape-drift findings (SD-1, SD-2a, SD-2b)
- **Phase shape**: implementation-heavy. Five sequential tasks, each fixing a specific finding (or coordinated finding pair in cef-4-1's case).

## Phase-4-Specific Focus Areas

When applying the template's analysis dimensions, give extra weight to these phase-specific concerns:

### 1. Cross-task regression risk (high priority)

All five Phase 4 implementation tasks touched `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`. Sequential execution means each task built on the previous one's state. The risk: a later task could regress an earlier task's fix.

For each commit in the phase, verify:

- cef-4-2 did not regress DL-1 or DL-4 (cef-4-1's fixes)
- cef-4-3 did not regress DL-1, DL-2, or DL-4
- cef-4-4 did not regress any DL fix or DL-3
- cef-4-5 did not regress any DL fix or SD-1

The evaluator for each task was instructed to check this via showcase round-trip, but a meta-review at phase boundary catches what individual evaluators may have missed (e.g., subtle shape-drift in OTHER fields of showcase that no single task evaluator was looking for). Run the round-trip yourself if needed.

### 2. ConfigTransformer.php code quality after 4-5 modifications

`ConfigTransformer.php` was edited by potentially four different generators (cef-4-1 children, cef-4-2 rename, cef-4-3 possible `case 'hidden'`, cef-4-4 select reorder, cef-4-5 possible serialiser change). The code's overall coherence may have suffered:

- Are the `case` branches in `buildTypeOptionsForConfig` and `buildNestedFieldsForConfig` still consistent in style?
- Has dead code or commented-out blocks accumulated?
- Are helper functions (`stripIds`, `setIfPresent`, `setStringOpt`, etc.) used consistently across the new edits?
- Did any generator inadvertently reformat or restructure code outside its scope?

Read the post-Phase-4 file holistically, not just task-by-task diffs.

### 3. Design-decision validation (cef-4-3 and cef-4-5)

Two tasks in this phase made design decisions worth surfacing in the review:

**cef-4-3 hidden field invisibility**: the HiddenField React component should return `null` from render but still bind form state. Verify:

- The component genuinely renders nothing visible in content-edit mode (the evaluator's Scenario B should have confirmed this — assess whether their evidence is convincing)
- The component is registered in `FIELD_COMPONENTS` correctly (one import, one map entry, no barrel files)
- The `hidden.yaml` form-control shape is `[label, handle, description, value]` with `value` as `type: text` per the human's design decision

**cef-4-5 SD-2b chosen shape**: the agent picked one of three remediation shapes (emit `[]`, omit empty key, guard at call site). Read the cef-4-5 generator handoff's "Decision" and "Pre-decision exploration" sections. Assess:

- Was the chosen shape applied consistently to all empty-array sites identified in the exploration?
- Does the load path tolerate the chosen shape symmetrically?
- Is the reasoning in the handoff sound, or does it hand-wave the alternatives?
- The task is flagged `requires_human_review: true` — surface this decision prominently in your report so the human-decision step has clear context.

### 4. Coordinated multi-finding fix (cef-4-1)

cef-4-1 bundled two findings (DL-1 + DL-4) because they shared a root cause. Assess:

- Did the generator genuinely treat them as one fix, or did it implement two parallel changes?
- Did the `fix-all-errors` lesson influence the sweep discipline?
- Is the React reconciliation change generic enough to not regress other field-types using the children mechanism (tabs, sections themselves)?

This task's shape — "coordinated multi-finding fix" — may suggest a new template variant. See Template Catalogue Recommendations below.

## Phase-4-Specific Lessons to Verify

Per the tasks' `lessons` arrays in `tasks/index.yaml`:

- `fix-all-errors` (cef-4-1) — the sweep across DL-1 and DL-4 sites
- `reconciliation-awareness` (cef-4-1, cef-4-2, cef-4-3) — applied three times in this phase; assess each application's evidence
- `out-of-scope-validation` (every task implicitly, none prescribed) — verify no task fixed findings outside its scope (e.g., cef-4-2 should not have touched DL-3)
- `refactors-replace` (none prescribed) — cef-4-2 was effectively a clean rename; assess whether the pattern was followed (no parallel old/new code paths preserved)
- `spec-category-assumption-verification` (none prescribed) — cef-4-3 had to pick a category for `hidden.yaml` from the canonical list; assess whether the choice fits or whether a new category should be proposed

For each lesson, perform the three-step verification per the template (prescribed → self-reported → code evidence).

## Phase-4-Specific Template Catalogue Questions

When generating Template Catalogue Recommendations, consider these specific questions:

1. **Coordinated multi-finding template?** cef-4-1 bundled DL-1 + DL-4 because of shared root cause. The task author needed to embed `fix-all-errors` discipline manually. Should there be a `templates/generator/coordinated-fix.md` variant for tasks that intentionally bundle multiple findings, with the sweep-discipline language built in?

2. **Predecessor-handoff-runtime-read pattern.** Every Phase 4 task instructs the generator to read prior cef-4 task handoffs at runtime because line numbers shift. This is a recurring pattern across phases (see also Phase 1 → Phase 4 file references). Should this become a standard pattern in `templates/generator/general.md` for any task with completed predecessors?

3. **Synthetic-test-required pattern.** cef-4-5 requires the generator to construct a synthetic test case because the natural fixture no longer triggers the bug after a prior fix. This pattern (predecessor fixes the proximate symptom, the audit's surfaced edge case becomes synthetic-only) may recur. Worth noting if Phase 4 is the first instance.

4. **php-evaluator vs default evaluator selection.** Phase 4 used `evaluator/php-evaluator.md` for cef-4-2, cef-4-4, cef-4-5 and `evaluator/prompt.md` for cef-4-1, cef-4-3. Was the selection correct in each case? The task design rule from `composition-diagram.md` is: pick `php-evaluator.md` when validations exclude type-check/lint/build, otherwise default. Verify each task's selection matches its actual technology footprint.

5. **Audit template (post-Phase-3 addition) reuse.** Phase 3 produced `templates/generator/audit.md` and `templates/generator/audit-procedure-template.md`. Phase 4 is implementation, not audit, so these templates do not apply directly. Note in the report that Phase 5's planned cef-5-1 (spike) is the first opportunity to test the audit template's reach beyond Phase 3.

## Output

Save the report to `.claude/specs/config-editor-fixes/reviews/phase-4-review.md` (or `phase-4-re-review.md` on re-review).

Use the three-section structure from the template (Code Findings / Lesson Recommendations / Template Catalogue Recommendations). Make a final recommendation: APPROVE, REQUEST_CHANGES, or BLOCK.

Also write the handoff artifact to the path the orchestrator provides at `handoffs/review-result-{N}.md` (or whatever iteration suffix applies). The handoff should summarise the report, point to the full file, and clearly state the recommendation.

After writing the report and handoff, write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-4-review/handoffs/process-reflection-review.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

## Boundaries

You do not modify source code. You do not run git commit/push. You do not write progress entries. You may run validation commands (type-check, lint, test, build, php-test) and `git diff`/`git log`/`git status` for analysis.
