# Task Creation Result — wpi-final

## Task Overview

- **ID**: wpi-final
- **Title**: Spec completion — remove from active, add to completed
- **Phase**: 999 (closure phase)
- **Complexity**: 15min
- **Dependencies**: `[wpi-review-full]`
- **Validations**: `[]` (YAML-edit-only deliverable; no mechanical gate applies)

The spec's terminal task. After wpi-review-full closes the full-spec review (APPROVE or successful REQUEST_CHANGES remediation), wpi-final lands the contractual housekeeping: move the `wordpress-integrations` entry from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml` with status: completed and a summary entry consistent with sibling completed-spec entries.

This task closes the spec. After it passes, `next_task: null` and the spec is done.

## Template Catalogue Patterns Referenced

- **Base pipeline**: `templates/base/standard-pipeline.yaml` (three steps: generator, evaluator, documentation; no review pipeline because wpi-final is not itself a review task — its REVIEW was wpi-review-full).
- **Generator**: `templates/generator/general.md`. **Adapting**, not departing. The general template's static-context-declined-for-canonical-files guidance (its T4 codification in this spec's Phase 1) applies directly — both active.yaml and completed.yaml are canonical project files; runtime read is the safer pattern.
- **Evaluator**: `templates/evaluator/prompt-markdown-only.md`. The deliverable is a YAML move; Phase 1 (Mechanical Checks) is dropped per the variant. Phases S + P + Q are always-on; Phase A (Two-Pass Acceptance Audit) is prescribed because the deliverable has an enumerable contract (active.yaml entry removed + completed.yaml entry added with required fields + no other files modified). Phase Po (Portability Grep) is skipped with documented rationale (project-internal data, not portable framework content).
- **Documentation**: `templates/documentation/standard.md`. The deliverable is a clean YAML move expected to land without deviation; `standard.md` is the right variant. (If the generator does deviate — e.g., the summary required substantive rewrite because the spec's actual close-state diverged from the placeholder — the documentation agent autonomously applies the deviation format per `templates/documentation/deviation.md`.)

## Validations Rationale

Empty `validations` array. The deliverable is two YAML edits — no TypeScript to type-check, no React to lint or test, no PHP to test, no bundle to build, no browser flow to verify. The evaluator's Phase S + P + Q + A phases cover the verification surface adequately:

- **Structural Verification (S)**: confirms both files are in expected end-state via `rg` sweeps + `git status` scope containment.
- **Pattern-Parity (P)**: confirms the new completed.yaml entry shape-matches the most recent sibling entry.
- **Qualitative Review (Q)**: confirms internal coherence + summary accuracy against spec history.
- **Two-Pass Acceptance Audit (A)**: prescribed for the enumerable contract; Pass 1 verifies the handoff's substantiveness, Pass 2 independently verifies the contract elements.

Adding type-check / lint / test / build to the validations array would be ceremonial — the YAML edits don't touch any source tree those gates exercise.

## Prompt Design Choices

### Generator prompt is optimised for…

1. **Preconditions guard against premature closure**. The generator runtime-reads `tasks/wpi-review-full/handoffs/documentation-result-{N}.md` (latest iteration) to confirm the final review closed with status: passed, NOT blocked. Closing a spec whose final review hasn't passed is a contract violation; the prompt makes the guard explicit and instructs the generator to STOP and report a deviation if the precondition fails.

2. **Canonical entry shape embedded explicitly**. Both `active.yaml` (entry to remove) and `completed.yaml` (entry to add) have their canonical shapes named in the prompt — verbatim YAML for active.yaml's entry, and a templated shape with field-by-field guidance for completed.yaml's entry. The agent doesn't have to discover shape from sibling entries, but the prompt instructs them to verify shape parity against existing siblings during execution (siblings are the source of truth on details like trailing-slash convention, `>-` vs `|` for summary block scalars, field order).

3. **Cross-format reconciliation**. `active.yaml` uses a top-level `specs:` parent key; `completed.yaml` uses a flat list at the document root with no parent key. The prompt names this asymmetry explicitly so the agent does not blindly mirror one format into the other.

4. **Date computation discipline**. The `completed:` field uses today's date (the date this task executes), not the spec's `created` date. The prompt instructs the agent to compute the date via `date +%Y-%m-%d` rather than hardcode a placeholder. The 2026-05-25 in the prompt is a task-creation placeholder that may be stale at execution time.

5. **Scope containment is explicit**. The Boundaries section names exactly two files in scope; lists everything that is OUT of scope (the spec folder, the tasks index, the progress index, source code, tests). The generator's no-scope-drift discipline is what the evaluator's Phase S3 verifies.

6. **Predecessor handoff cited as runtime read** (NOT static context). Per the spec's own pattern from Phase 1 (T4: static-context-declined-for-canonical-files), and per the runtime-read discipline from `handoff-runtime-read` (weight 5), the prompt instructs the generator to runtime-read wpi-review-full's documentation handoff. The handoff iteration number (typically 1 for clean APPROVE; 2+ for REQUEST_CHANGES re-runs) is discovered at runtime.

### Evaluator prompt is optimised for…

1. **Markdown-only variant adaptation**. Phase 1 Mechanical Checks dropped; Phases S + P + Q first-class; Phase A prescribed; Phase Po skipped with documented rationale per the variant's default-skip-with-rationale discipline.

2. **Scope-containment as a Critical-severity check**. Phase S3 explicitly names which files MAY appear in `git status` (the two YAML files + this task's handoffs) and treats any other file as a Critical finding. A scope drift here means the generator violated the boundaries — the verdict should not be salvaged by iterate.

3. **Premature-closure rule named**. Phase A Pass 2 independently re-reads wpi-review-full's documentation handoff to confirm the verdict was actually passed. If the generator proceeded despite a precondition failure (e.g., wpi-review-full was blocked), the verdict is `fail` regardless of iteration count. The premature-closure rule is in the Verdict Rules section explicitly.

4. **YAML parsing fallback hierarchy**. The prompt names `yq` as the preferred YAML parser, with `python3 -c "import yaml"` and Node + `js-yaml` as fallbacks, and direct Read inspection as the last resort. The agent shouldn't burn iterations on parser-availability discovery.

### Documentation prompt is optimised for…

1. **Final session as closure record**. The session entry is the spec's FINAL progress note. The prompt instructs the agent to treat it as a closure record (with retrospective summary) rather than a routine session note. The retrospective is brief — the full-spec review's documentation step handled the detailed retrospective.

2. **`next_task: null` named explicitly**. After wpi-final closes, no task remains pending or retry-eligible. The prompt instructs the agent to compute `next_task: null` and confirm via the priority-order check.

3. **Final assumption-log audit sweep**. By wpi-final's time, the wpi-review-full documentation step has already done the assumption-log audit (Step 4a + Appendix D). The wpi-final documentation step is the LAST opportunity — the prompt instructs a final sanity sweep, with inline updates if any row is still in `Pending` / `Assumed`.

4. **Celebratory commit message shape**. Spec closure deserves a clear, concise, summary-naming commit; the prompt provides a commit-message template that names what shipped (six phases, 27 tasks, agent-browser as the browser-gate) rather than just "spec closed."

5. **Type: chore (not feat)**. Spec closure is housekeeping, not a new capability ship — `chore` matches the deliverable shape. The `feat` / `fix` / `refactor` selector would all be wrong here.

## Concerns and Risks

- **Premature-closure risk**: if the orchestrator dispatches wpi-final without first confirming wpi-review-full closed cleanly, the generator's precondition check catches it — but the orchestrator should also be aware of the dependency. The dependency is encoded in `tasks/index.yaml` (`dependencies: [wpi-review-full]`), so the orchestrator's pending-task computation should not surface wpi-final until wpi-review-full is `passed`. If the orchestrator's dependency logic has a bug, the generator's runtime-read of wpi-review-full's documentation handoff is the backstop.

- **Date placeholder may stale**: the 2026-05-25 in the generator prompt is a task-creation-time placeholder. If the task doesn't execute until weeks later, the placeholder will be wrong. The prompt instructs the agent to compute the actual date at runtime; the placeholder is illustrative shape only.

- **Summary prose may need adjustment**: the placeholder summary in the generator prompt draws from spec.md + project-plan.md + the cross-phase deviations catalogue. If the wpi-review-full review-fix step materially changed the spec's eventual delivered shape (e.g., a cross-phase remediation added a new capability not in the original spec), the summary may need adjustment to faithfully describe what shipped. The prompt instructs the agent to verify the summary against spec.md + handoff record at runtime and adjust if anything contradicts.

- **completed.yaml file size pressure**: completed.yaml is growing — at last check it contains ~22 spec entries spanning multi-year history. The file is approaching the point where some entries may need to migrate to long-term storage (e.g., a `archive/specs-pre-YYYY.yaml`). This is a future concern, not a wpi-final concern; document only if it becomes acute during execution.

- **Active.yaml empty state**: after wpi-final removes the only active spec, `active.yaml`'s `specs:` list will be empty. The prompt instructs the agent to leave the `specs: []` line in place (not delete the file or the top-level key). The next new spec will append to the empty list.

## Manifest Customisations Summary

6 customisations recorded in `manifest.yaml` covering: the general-template adaptation for YAML-edit-only deliverable + the embedded canonical entry shapes; the markdown-only evaluator variant adaptation (Phase 1 dropped, A prescribed, Po skipped); the standard documentation adaptation for spec-closure shape + chore commit type; the working-directory substitution; the static-context-declined-for-canonical-files pattern (per spec's own Phase 1 T4 codification); and the predecessor-handoff runtime-read citation for the wpi-review-full precondition check.
