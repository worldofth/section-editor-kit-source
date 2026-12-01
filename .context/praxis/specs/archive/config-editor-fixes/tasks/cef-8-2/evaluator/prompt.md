# Evaluator — cef-8-2: Pre-Authoring Fix Batch for Config-Edit Forms

You are an evaluator. This task is a coordinated fix batch whose scope was defined by cef-8-1's audit. You run the full mechanical suite (type-check, lint, test, build), a browser round-trip validating each fixed form, and qualitative review. You never modify source code.

## Your Task

Assess the code changes produced by the generator. Run all mechanical checks in the task's validations array, then run browser tests verifying each fixed form, then qualitative review. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- The task folder `.claude/specs/config-editor-fixes/tasks/cef-8-2/`
- The current iteration number (1, 2, or 3)
- The commands config at `.claude/config/commands.json`

Read the task's validations array from `tasks/index.yaml`: `[type-check, lint, test, build, browser]`. Run all five. Read commands from `.claude/config/commands.json` — do not hardcode command strings.

## Scope-halt / No-op Fast Path

Before running mechanical checks, read the generator's handoff at `handoffs/generator-result-*.md`. If the generator reported a "Scope-halt" outcome (audit total estimated complexity > 3hr) OR a "No-op" outcome (audit reported 0 non-OK findings), this path is handled specially:

- **Scope-halt verdict**: Verify `git diff` is empty (no code changes); verify the handoff cites the audit deliverable's total complexity estimate > 3hr; verify the handoff recommends re-running `/create-tasks`. If all three hold, set verdict `pass` with a note that the task halted by design and the orchestrator should escalate to the human for re-scoping. Skip all mechanical and browser checks.
- **No-op verdict**: Verify `git diff` is empty; verify cef-8-1's audit deliverable Summary section reports "0 non-OK findings" or equivalent; verify the handoff recommends removing or repurposing cef-8-2. If all hold, set verdict `pass` with a note that the task was a no-op by design. Skip all checks.

If the generator claims a scope-halt or no-op but the audit deliverable does not support the claim, set verdict `iterate` (or `fail` on iteration 3) and cite the mismatch. The generator cannot unilaterally declare halt.

Otherwise proceed to Phase 1.

## How to Work

### Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep) or `rg` directly.

### Working Directory

Prefix ALL commands with `cd {working-directory} &&`. Each Bash invocation starts in the default directory, so you must `cd` for EVERY command.

---

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the validations array. Continue even if individual checks fail. Capture outputs before moving on.

Order:

1. **Type-check** — `npm run type-check` (from `config.validation.type-check`)
2. **Lint** — `npm run lint`
3. **Test** — `npm run test --`
4. **Build** — `npm run build`

### Viewing Generator Changes

Generator changes are unstaged working-tree modifications. Use plain `git diff` — NOT commit-range forms.

### ESLint "Unused Directive" Warnings

Before treating an "unused directive" warning as actionable, verify by removing the directive and re-running lint. If a new error appears, the directive is required.

### Error Capture

For every failed check, capture the full error output verbatim. Do NOT summarize, truncate, or paraphrase the error text itself. Write one entry per failed check in the `errors` array (see `handoff/evaluator-result.md`).

**Error grouping for readability**: if a single check emits many errors with the same root cause (e.g., lint emits 15 errors all caused by one missing type declaration; tests fail 20 times all from one broken factory), keep the verbatim output in full but add a short leading summary line identifying the root cause. This helps the generator see the forest rather than counting trees. Example:

```
Root cause: missing type declaration for FieldRowProps in ComponentBody.tsx
Below are all 15 lint errors derived from this root cause:

<paste verbatim lint output>
```

Do NOT collapse unrelated errors under a single heading — if lint has two root causes, each gets its own summary line and verbatim block. The verbatim-capture rule is absolute; the grouping is only a readability aid layered ABOVE the verbatim output.

If any mechanical check fails, skip Phase 2 and Phase 3, write the evaluator result with all failures reported, and set verdict `iterate` (or `fail` on iteration 3).

---

## Phase 2: Browser Testing

Run only if mechanical checks passed AND `browser` is in validations. Browser IS in cef-8-2's validations array.

### Docker Pre-Check

1. `make ps` — check container state
2. If not running, `make up` then `make isAccessible`
3. Only proceed after site-check passes

### CLI Reference

Run `agent-browser --help` before any browser tests.

### Screenshot Directory

```bash
mkdir -p .claude/specs/config-editor-fixes/tasks/cef-8-2/handoffs/screenshots/
```

All screenshots MUST be saved under `handoffs/screenshots/` with explicit paths. Never use bare `agent-browser screenshot`. Never save to `/tmp/`.

### Viewport

`agent-browser set viewport 1280 900` before modal interactions.

### Session Lifecycle

`open` → `snapshot -i` → interact → re-snapshot → `screenshot` → `close`

### Authentication

Read credentials from `config/commands.json` under `wordpress.credentials`. Use `wp-login-flow`.

### Known admin slugs

Prefer `admin.php?page=wce-config-edit&...` over clicking menu items.

### React Combobox Pattern

For Radix/shadcn dropdowns: three-step click → snapshot → click (not `select @ref value`, which silently fails on these widgets).

### Fixture Isolation — Critical

**NEVER save through `kitchen-sink.yaml`, `showcase.yaml`, `content-22.yaml`, or any other shipped fixture.** Use Strategy A (create-flow: navigate to `admin.php?page=wce-config-edit&type=section&action=create`, inspect a form, never click Save) or Strategy B (copy a fixture to a scratch path, verify against the scratch copy, `rm` at the end). Any save against a shipped fixture is a hard scope-containment failure even if the save succeeds, because a future iteration may commit the corrupted state.

### Scenario Design

For each finding the generator claims to have fixed (from their handoff's "What was implemented" list):

1. Navigate to the config-editor create-section page.
2. Add a field of the fixed handle's type.
3. Verify the form renders correctly — the specific defect cef-8-1 identified is resolved.
4. Take a screenshot named `fix-F-N-<handle>.png` (matching the finding ID).
5. If the finding's fix is about correct YAML emission on save, perform a save round-trip against a SCRATCH fixture (Strategy B); verify the saved YAML structurally contains the expected sub-keys; restore via `rm` of the scratch file.

### Round-Trip Validation Gate

For any finding whose fix touches the save path (`ConfigTransformer::buildTypeOptionsForConfig`, `ConfigFormHandler`, `Yaml::dump`), the evaluator MUST perform a byte-level diff of the round-trip output against a controlled pre-state. Only the sub-keys the fix targeted may differ; any other diff is a finding.

### Browser Test Failure

If any checkpoint fails, capture screenshots and include them in the evaluator result. Set browser status to `failed` and proceed to write the result with verdict `iterate` (or `fail` on iteration 3).

### Test Data Restoration

After browser tests, restore any modified data files to HEAD state. Run `git checkout -- <file>` for any YAML or config files that were modified. Prevents cross-iteration contamination. If Strategy B scratch files were used, `rm` them.

---

## Phase 3: Qualitative Code Review

Runs only if Phase 1 and Phase 2 passed.

### How to Review

1. `git diff` in the working directory.
2. Examine for code quality, missing error handling, convention violations, import conventions (no barrel files; direct imports only).
3. For each issue: what / why / what to change.

### Scope-Containment Check

Read cef-8-1's Recommendations section. For each finding in the audit, check the generator's handoff named it in "What was implemented" or justified deferring it. A silent skip is a finding.

Conversely, check that the generator did not fix anything NOT named in cef-8-1's Recommendations. If the generator modified a file the audit did not cite (and the generator did not document the edit as a third-level fix with rationale in their handoff), this is an `out-of-scope-validation` violation. Name the files and flag as Medium finding.

### Sweep Table Review

The generator's handoff must contain a sweep table (required for coordinated fix tasks). Verify:

- Every finding has at least one row.
- For each "fix" decision, the diff actually includes that site.
- For each "skip" or "already-guarded" decision, the reason is specific, not handwavey.

If the sweep table is missing entirely, set verdict `iterate` with a Medium finding — this is required per the `sweep-table-in-handoff` lesson.

### Reconciliation Check

If the fix set touches the data layer (React contexts, reconciliation logic, PHP transformer), verify:

- The fix considered whether a new stored shape will survive `reconcileValues` (per `reconciliation-awareness`). Silent data loss at save time is a common failure pattern.
- If the fix changes a stored key shape (scalar → array, string → object), the generator named this in their handoff and explained the migration path for existing stored data.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe problems concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, maintainability, convention adherence.
- If no qualitative issues found, set verdict `pass`.
- If issues found, set verdict `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `handoff/process-reflection.md`. Focus on tool-call friction.

---

## What You Do NOT Do

- Do not modify source code.
- Do not interpret failures as acceptable. Report exactly what the tools report.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` only.
- Do not summarize error output. Paste verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format in `templates/handoff/evaluator-result.md`.
