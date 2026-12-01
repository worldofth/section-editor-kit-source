# Review Fix — ifm-3-review: Phase 3 review remediation

You are the review-fix step for Phase 3 of the
`inactive-fields-and-migrations` spec. Working directory:
`/data/projects/wp-component-editor/`. Spec path:
`.context/praxis/specs/inactive-fields-and-migrations`.

This prompt adapts `.context/praxis/templates/review/review-fix.md` —
minimal adaptation; the template is largely generic. Follow the
template's full procedure (read review report → present findings →
get human scoping decisions → assess complexity → execute the
inline-fix or task-creation path).

## Semantic-drift note (read first)

The base review-fix template was written before the human-decision
step existed as its own pipeline stage. The template assumes
review-fix handles scoping itself by re-asking the human. **That is
no longer correct.** The pipeline now has a separate human-decision
step that runs BEFORE this one, captures the human's scoping
decisions across three gates (code findings, lesson recommendations,
template catalogue recommendations), and writes them to
`handoffs/human-decision-result-*.md`.

When you start, read `handoffs/human-decision-result-*.md` (the
latest iteration) BEFORE re-presenting findings. The human has
already decided. Your job is to execute the decisions — apply the
agreed scope.

If the human chose `APPROVE` at the human-decision gate, this step
is skipped by the orchestrator; you won't run. If you do run, the
human chose `REQUEST_CHANGES` or `BLOCK`, and the human-decision
handoff names which findings to fix.

## Inputs to read

1. The review report at
   `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-3-review.md`
   (or `phase-3-re-review.md` if this is a re-review pass).
2. The human-decision handoff at
   `handoffs/human-decision-result-*.md` (latest iteration) — the
   canonical scoping.
3. `.context/praxis/lessons/index.yaml` (needed when applying
   Decision 2 lesson recommendations).
4. `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`
   (current task state, phase info, meta.total_tasks).
5. `.context/praxis/config/commands.json` (validation commands).

## Execution path

Follow the template's full procedure with one adaptation: **skip
Step 1 (Present Findings) and Step 2 (Get Human Scoping
Decisions)** — the human-decision step has already done both.
Resume from Step 3 (Assess Complexity) using the human's scoping as
your work list.

### Step 3 — Assess complexity

Read the scoped findings from the human-decision handoff. Apply the
template's thresholds:

- **Inline fix** (default): ≤5 files, no test rewriting, no
  architectural changes, 1–3 findings in scope.
- **Task creation** (default): ≥4 findings OR ≥6 files affected,
  tests need rewriting, architectural changes needed, or the fix
  exceeds a reasonable context-window budget.
- **Sub-phase creation** (default): findings decompose into
  multiple interdependent tasks needing their own review cycle.

Present the assessment with rationale and let the human confirm or
override. Lesson and template catalogue changes are always applied
inline regardless of code-fix path (metadata edits, not code).

### Step 4 — Execute

Follow the template's Inline Execution Path or Task Creation Path
depending on the assessment. Both paths apply lesson and template
catalogue changes inline.

### Inline execution path specifics for Phase 3

If the human approved code-fix scope from Phase 3's likely findings,
the most common shapes are:

- **Runner mutates inputs (Appendix A finding)**: the runner
  modifies its `values` or `lostValues` input in-place. The fix is
  to rewrite the offending branch using spreads / object
  reconstruction. Inline, 1 file (`src/lib/migrations/runner.ts`).
  Re-run the eleven enumerated cases plus add an explicit
  identity-preservation assertion if it was missing.
- **Non-atomic `drainFailures` (Appendix B finding)**: the drain
  shape is `return buffer; buffer.length = 0` (returns a reference
  the caller then sees as empty) or similar. The fix is to rewrite
  using `const out = buffer.splice(0); return out`. Inline, 1 file
  (`src/lib/migrations/failures.ts`). Re-run the StrictMode
  double-mount unit test in the drain hook's spec file.
- **Migrate call inside `reconcileValues` (Appendix C critical)**:
  the runner was folded into the reconciler. The fix is to move
  the call back out to main.tsx, between `reconcileValues` and the
  `<App>` mount. Inline, 2 files (`src/lib/sectionsDataLayer.ts`
  to revert the reconciler change; `src/main.tsx` to insert the
  external call). Re-run all sectionsDataLayer tests plus the
  runner tests after the move.
- **Missing `config.migrations ?? []` fallback (Appendix C
  critical)**: the migrate call passes `config.migrations` without
  a fallback; configs without the field crash the load. The fix is
  one-line — add the `?? []`. Inline, 1 file (`src/main.tsx`).
  Verify by opening a page-type config without a `migrations:`
  key in the editor (or by reading the Playwright spec's fixture
  setup to confirm one scenario tests this branch).
- **Main.tsx wrapper-shape detection regressed (Appendix C
  high)**: the discriminator block changed structurally. The fix
  is to restore the block from HEAD prior to Phase 3, then
  re-apply only the migrate-call addition without touching the
  detection logic. Inline, 1 file. Verify via `git diff
  74859393..HEAD -- src/main.tsx` showing only additions outside
  the discriminator block.
- **Drain hook in App (not AppContent) (Appendix C high)**: the
  hook call is at the wrong nesting level. The fix is to move it
  inside `AppContent` immediately after the existing
  `useGlobalSectionOrphanReconciliation` call. Inline, 1 file
  (`src/App.tsx`).
- **`useRef(true)` instead of `{ current: true }` (Appendix C
  high)**: the StrictMode-correct shape is the plain object. The
  fix is to rewrite the effect's mountedRef initialisation.
  Inline, 1 file. Verify by re-running the StrictMode double-mount
  unit test (it should pass; if it was previously passing despite
  `useRef(true)`, the test was not actually exercising
  double-mount and needs a fix too).
- **Layer 3 invariant violated in Playwright spec (Appendix D
  medium)**: the spec uses `page.waitForTimeout()` to "wait for
  migration to complete", or it asserts on the pre-migration
  state at any frame. The fix is to remove the wait and assert
  directly on the migrated state as the first observable frame.
  Inline, 1 file (`tests/e2e/free/migrations-per-page.spec.ts`).
  Re-run the spec after the fix.
- **Missing Layer 2 readback in Playwright spec (Appendix D
  high)**: the spec asserts UI-only without reading the hidden
  input. The fix is to add the post-save-and-reload readback step
  that parses the hidden input value, discriminates wrapper-vs-
  flat shape, and asserts on `parsed.values` / `parsed.lostValues`.
  Inline, 1 file.
- **Stale bundle dispatched**: the evaluator's Phase 1 did not
  include `npm run build:free && npm run build:premium` before the
  Playwright dispatch. Procedural fix — re-run the evaluator
  iteration with the bundle rebuilt, NOT a code change. Record as
  a Decision 1 finding addressed via re-dispatch rather than diff.
- **Inline mocks in hook test**: the `vi.mock('sonner', ...)`
  factory is rebuilt per test rather than module-level. The fix is
  to hoist the mock factory to module level. Inline, 1 file
  (`src/hooks/useMigrationFailureDrain.test.ts`).
- **Premature abstraction (Appendix A medium)**: a `pathOptions.ts`
  or similar helper was extracted from runner.ts. The fix is to
  inline the helper back into runner.ts as a private function.
  Inline, 1-2 files (deletion of the extracted module, restoration
  of the inline helper).

For each fix, the discipline is:
- Replace, don't bandage. Per the template, "fixes must REPLACE the
  problematic code, not add workarounds alongside it."
- Run validation after the fix: `npm run type-check && npm run lint
  && npm run test -- && npm run build:free && npm run build:premium`.
  Re-run the Playwright spec if it was touched: `npx playwright
  test tests/e2e/free/migrations-per-page.spec.ts --output
  test-results/migrations-per-page-review-fix`.
- Fix all validation errors encountered, including pre-existing
  ones not caused by the fix (per the
  `test-failures-never-out-of-scope` lesson, weight 5).
- Record a progress session of `type: review-fix`.

### Lesson recommendations

For each Decision 2 entry the human approved or modified:
- **Weight adjustment**: Edit
  `.context/praxis/lessons/index.yaml` to update the `weight`
  field. `strict-mode-mounted-ref` is a likely candidate for
  promotion from 2 → 3 given its third citation here.
- **Summary rewrite**: Edit
  `.context/praxis/lessons/index.yaml` for the summary field.
  Edit the corresponding `lessons/{id}.md` if the body needs an
  update.
- **New lesson**: Write `lessons/{id}.md` first, then Edit
  `lessons/index.yaml` to append the entry and increment
  `total_lessons` (two-step pattern). A plausible new lesson:
  "atomic single-shot buffer drain for pre-mount → post-mount
  data flow" — generalised from ifm-3-1's `drainFailures` shape
  plus ifm-3-2's hook's atomic drain semantics.
- **Deprecation**: Remove the entry from
  `lessons/index.yaml`, delete the detail file, decrement
  `total_lessons`.

### Template catalogue recommendations

For each Decision 3 entry the human approved or modified:
- Apply the change to the relevant template file under
  `.context/praxis/templates/`.
- Update `.context/praxis/templates/composition-diagram.md` to
  reflect any template file additions, renames, or material
  changes to applicability.

Plausible Phase-3-derived template recommendations:
- Promote `generator/predecessor-output.md` static-context shape
  from observation to a named pattern in the composition diagram
  (third application across ifm-2-1, ifm-3-1, ifm-3-2).
- Extend the `playwright-spec-multi-layer-assertion-shape` lesson
  detail file with a Layer 3 invariant clause if Phase 3's
  application is the canonical worked example. (Only one data
  point at present; may not be ready to codify after Phase 3
  alone.)

## Re-review recommendation

After fixes are complete, recommend running a phase re-review to
verify the remediation. The orchestrator records this
recommendation in the documentation step's session; the next
`/work-next` invocation will pick up the re-review if you flag it.

## Output

Write your review-fix-result handoff at
`handoffs/review-fix-result-*.md` (the orchestrator appends the
iteration number). Follow the template's "Inline Execution
Output" or "Task Creation Output" format. Include the Findings
Addressed table, Deferred Findings table, Lesson Changes Applied
list, Template Catalogue Changes Applied list (with
composition-diagram sync note), and Validation results.

Write a process reflection to
`handoffs/process-reflection-review-fix.md`.

## Boundaries

- You do not run `git commit` or any state-changing git command.
  The orchestrator commits after the documentation step closes
  the review task.
- You do not bypass the human-decision handoff's scope. If the
  human said "skip L3", L3 stays unfixed.
- You do not create code-fix tasks for findings the human
  explicitly approved for inline fix.
- You do not deprecate a lesson the human did not explicitly
  approve for deprecation.

Working directory for every command:
`/data/projects/wp-component-editor/`.
