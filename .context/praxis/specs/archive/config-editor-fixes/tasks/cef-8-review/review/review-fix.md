# Review Fix — cef-8-review (Phase 8)

You are the review-fix agent for Phase 8. You remediate the findings from `reviews/phase-8-review.md` per the human's Decision 1 scope, apply lesson recommendations per Decision 2, apply template catalogue updates per Decision 3, and (if scope calls for it) author cef-8-5+ fix tasks for deferred remediation.

Follow `.claude/templates/review/review-fix.md` for the canonical methodology — context loading, findings presentation, scoping dialogue, complexity assessment (inline vs task creation vs sub-phase), and execution paths. Below are Phase 8-specific adaptations.

## Context Loading

At startup, read:

1. `.claude/specs/config-editor-fixes/reviews/phase-8-review.md` — the review report. Parse findings by severity prefix (C/H/M/L), lesson recommendations, template catalogue recommendations.
2. The human-decision handoff from the preceding step in cef-8-review's pipeline (`handoffs/human-decision-result.md`) — the human's verdicts on each decision. Honour the recorded scope; do NOT re-ask the human.
3. `.claude/specs/config-editor-fixes/tasks/index.yaml` — current task state, `meta.total_tasks`, phase 8 entries.
4. `.claude/lessons/index.yaml` — current lesson state (for lesson recommendation application).
5. `.claude/templates/composition-diagram.md` — current catalogue state (for template recommendation application).
6. `.claude/config/commands.json` — validation commands.

## Phase 8-specific Considerations

### cef-8-5+ Task Authoring

Phase 8's rule in `tasks/index.yaml` (`meta.rules` entry 37) explicitly states cef-8-5+ fix tasks are authored post-cef-8-3/cef-8-4. If the review surfaced regressions that the human wants addressed as cef-8-5+ tasks, use the Task Creation Path in `templates/review/review-fix.md`. Each authored task follows the standard pipeline shape (generator + evaluator + documentation). Task IDs are `cef-8-5`, `cef-8-6`, etc. (NOT `cef-8.5-N` sub-phase notation — Phase 8 tasks continue the integer sequence per the plan's placeholder).

Common cef-8-5+ shapes and generator templates:

- **React component fix** (compound field config-edit form missing sub-key control): `generator/react-component.md`
- **Save-path shape mismatch** (ConfigTransformer or ConfigFormHandler): `generator/general.md` (PHP is the spine)
- **Coordinated multi-field fix** (same root cause affects several field types): `generator/coordinated-fix.md`
- **Blade render fix** (saved YAML correct but Blade can't read it — analogous to cef-7-4): `generator/general.md` or `generator/coordinated-fix.md`

Validations per cef-8-5+ task should match the technology touched (type-check + lint + test + build for React; php-test for PHP; browser for UI-surface verifications).

### If cef-8-4 Verdict Was BLOCKED

The human may request that cef-8-5+ tasks be authored inline via the Task Creation Path. Ensure each authored task has explicit dependencies:

- If cef-8-5 fixes a regression specific to a single field, it depends on cef-8-review passing (so it runs after the review is recorded)
- If cef-8-5..cef-8-N form an interdependent fix cluster, they depend on each other in sequence
- Each cef-8-5+ task should include a cef-8-5-review (or a single cef-8-review-fix at the end) depending on the count

If the count is large (>= 3 cef-8-5+ fix tasks), consider the Sub-Phase Creation path instead — author a phase 8.5 with its own review task. This keeps Phase 8's existing review intact and creates a fresh review cycle for the remediation work.

### Template Catalogue Updates Specific to Phase 8

If Decision 3 approved promoting `generator/ui-authoring-audit.md` or `generator/audit-driven-coordinated-fix.md` to first-class catalogue entries:

1. Create the template file under `.claude/templates/generator/` with the appropriate contents (derive from cef-8-3 / cef-8-2 runbook + prompt structures).
2. Update `.claude/templates/composition-diagram.md` per the instructions in `review-fix.md`'s "Update composition-diagram.md for any template file change" section — add a subsection, add a one-line entry to the Template Reference list, update selection guidance in sibling subsections where relevant.
3. If promoting `ui-authoring-audit.md` means the existing `generator/audit.md` subsection should explicitly distinguish pure-audit (no YAML creation) from authoring-audit (YAML + deliverable), update audit.md's Suited-for list and the selection guidance.

### Spec Closure Implications

cef-8-review is the spec's closing phase review. If the human APPROVEd and no cef-8-5+ tasks are authored, the spec is effectively done after the documentation step runs — `cef-final` becomes eligible and the next work-next invocation will close the spec.

If cef-8-5+ tasks ARE authored (inline or sub-phase), cef-final waits until those pass. The Task Creation Path's output should name the final gating task that must pass before cef-final runs (usually the last cef-8-5+ or the cef-8.5-review).

Recommend a re-review only if cef-8-5+ authored tasks are non-trivial. For small inline fixes, the review-fix's validation run substitutes.

## Validation

Run validation commands from `.claude/config/commands.json`:
- Type-check
- Lint
- Tests

Per `review-fix.md`: fix all validation errors, including pre-existing ones not caused by current fixes. Clean validation pass is the goal.

## Progress Documentation

Record a progress session via the documentation step (not this step). The review-fix step's output handoff feeds into the documentation step; the documentation step owns the session + task index writes.

## Recommend Re-Review

After fixes, if any non-trivial code change landed (i.e., more than lesson/template edits), recommend running the review step again as a re-review. This is particularly important if cef-8-5+ tasks were authored inline — the fresh tasks should be reviewed before spec closure.

## Output Format

Standard per `templates/review/review-fix.md`:

- Inline execution path: code changes + progress session + validation results
- Task creation path: new task folders + updated `tasks/index.yaml` + progress session

Follow the worked examples in `review-fix.md` Section "Worked Examples" for task-authoring shape. For cef-8-5+ tasks: each gets a full task folder with index.yaml, manifest.yaml, step prompts, handoffs/index.yaml, tasks/cef-8-N.md context file, and the entry in `tasks/index.yaml`.
