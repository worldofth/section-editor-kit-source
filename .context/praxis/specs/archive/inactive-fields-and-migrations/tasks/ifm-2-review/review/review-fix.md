# Review Fix — ifm-2-review: Phase 2 review remediation

You are the review-fix step for Phase 2 of the `inactive-fields-and-migrations` spec. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

This prompt adapts `.context/praxis/templates/review/review-fix.md` — minimal adaptation; the template is largely generic. Follow the template's full procedure (read review report → present findings → get human scoping decisions → assess complexity → execute the inline-fix or task-creation path).

## Semantic-drift note (read first)

The base review-fix template was written before the human-decision step existed as its own pipeline stage. The template assumes review-fix handles scoping itself by re-asking the human. **That is no longer correct.** The pipeline now has a separate human-decision step that runs BEFORE this one, captures the human's scoping decisions across three gates (code findings, lesson recommendations, template catalogue recommendations), and writes them to `handoffs/human-decision-result-*.md`.

When you start, read `handoffs/human-decision-result-*.md` (the latest iteration) BEFORE re-presenting findings. The human has already decided. Your job is to execute the decisions — apply the agreed scope.

If the human chose `APPROVE` at the human-decision gate, this step is skipped by the orchestrator; you won't run. If you do run, the human chose `REQUEST_CHANGES` or `BLOCK`, and the human-decision handoff names which findings to fix.

## Inputs to read

1. The review report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-2-review.md` (or `phase-2-re-review.md` if this is a re-review pass).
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

### Inline execution path specifics for Phase 2

If the human approved code-fix scope from Phase 2's likely findings, the most common shapes are:

- **Wrong integration site (Appendix A finding)**: the panel was mounted in `ComponentCard.tsx` or `App.tsx` instead of `ComponentBody.tsx` and `TopLevelFields.tsx`. The fix is to move the mount points to the correct sites. Inline fix, 2–4 files (the wrong source, the right destination, and any prop-chain unwinding). Verify by re-checking Appendix A's six Y/N items after the fix.
- **Per-section delete bypasses history (Appendix B finding)**: the new context method short-circuits the patch flow (e.g., calls `setValues` or `setLostValues` directly without `setValuesInternal` + WithPatches recipe + `onMutationRef.current` notification). The fix is to rewrite the method to mirror `updateField`'s structure exactly. Inline, 1–2 files (`EditorStateContext.tsx`, plus `sectionsDataLayer.ts` if the recipe was also wrong). Re-run Appendix B's five trace steps after the fix.
- **Missing Layer 2 in Playwright spec (Appendix C finding)**: the spec asserts UI-only without reading the hidden input. The fix is to add the post-save-and-reload readback step that parses the hidden input value and asserts the deleted key is absent. Inline, 1 file (`tests/e2e/specs/inactive-fields.spec.ts`). Verify by re-running the spec after the fix and re-checking Appendix C's Layer 2 items.
- **Hidden-input shape not discriminated**: the Layer 2 readback assumes one shape (e.g., always wrapper, or always flat). The fix is to add the wrapper-vs-flat discrimination on parse. Inline, 1 file.
- **Stale bundle dispatched**: the evaluator's Phase 1 did not include `npm run build:free && npm run build:premium` before the Playwright dispatch. The fix is procedural — re-run the evaluator iteration with the bundle rebuilt, NOT a code change. If the human approves this fix, the action is to instruct the orchestrator to re-dispatch the evaluator with the corrected validation order. This is a process-level fix, not an inline code fix; record as a Decision 1 finding addressed via re-dispatch rather than diff.
- **Inline mocks in component tests**: navigator.clipboard mock is inline within each test rather than module-level. The fix is to hoist the mock to module level. Inline, 1 file (`InactiveFieldsPanel.test.tsx`).
- **Missing PortalContainerProvider in component test harness**: the test harness omits the provider; the AlertDialog's styling leaks. The fix is to wrap the test harness in `PortalContainerProvider` (or extend the existing provider-wrapping helper if one exists). Inline, 1 file.

For each fix, the discipline is:
- Replace, don't bandage. Per the template, "fixes must REPLACE the problematic code, not add workarounds alongside it."
- Run validation after the fix: `npm run type-check && npm run lint && npm run test -- && npm run build:free && npm run build:premium`. Re-run the Playwright spec if it was touched: `npx playwright test tests/e2e/specs/inactive-fields.spec.ts --output test-results/inactive-fields-review-fix`.
- Fix all validation errors encountered, including pre-existing ones not caused by the fix (per the `test-failures-never-out-of-scope` lesson, weight 5).
- Record a progress session of `type: review-fix`.

### Lesson recommendations

For each Decision 2 entry the human approved or modified:
- **Weight adjustment**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field. For Phase 2, `data-layer-context-flow` may earn a reinforcement event note in its detail file (the per-section delete decision is a clean canonical application).
- **Summary rewrite**: Edit `.context/praxis/lessons/index.yaml` for the summary field. Edit the corresponding `lessons/{id}.md` if the body needs an update.
- **New lesson**: Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern).
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the detail file, decrement `total_lessons`.

A plausible Phase-2-derived new lesson is "two-flavours-of-lostValues-mutation" or "recovery-surface-vs-in-flow-mutation-discipline" — codifying when to exempt a mutation surface from the patch / history pipeline (recovery surfaces like top-level lostValues delete) vs. when to require flow-through (in-flow surfaces like per-section lostValues delete). One application data point; may or may not be ready to codify after Phase 2 alone. The human's Decision 2 verdict drives.

### Template catalogue recommendations

For each Decision 3 entry the human approved or modified:
- Apply the change to the relevant template file under `.context/praxis/templates/`.
- Update `.context/praxis/templates/composition-diagram.md` to reflect any template file additions, renames, or material changes to applicability.

A plausible Phase-2-derived template recommendation: the `architectural-decision-context.md` template's "Suited for" section could gain a "plan-correction" sub-bullet naming "the project plan referenced the wrong file" as a first-class use case. Phase 2 is the second application of this pattern in the inactive-fields-and-migrations spec (ifm-1-3 had the App.tsx 4th-file pattern; ifm-2-1 has the ComponentCard / App correction). Two data points in one spec may be enough to codify; the human's Decision 3 verdict drives.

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
