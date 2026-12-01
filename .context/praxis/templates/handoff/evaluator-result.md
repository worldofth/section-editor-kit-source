# Evaluator Result Handoff Format

This template defines the output format for the evaluator agent. The evaluator combines mechanical checks, optional browser testing, and qualitative code review into a single structured result.

## Structure

```yaml
# Evaluator Result: [task-id]

# Mechanical Results
status:
  typecheck: passed | failed | not-applicable
  lint: passed | failed | not-applicable
  test: passed | failed | not-applicable
  build: passed | failed | not-applicable
  browser: passed | failed | skipped | not-applicable
  overall: passed | failed

# Errors (only if any check failed — one entry per failed check, all failures included)
errors:
  - check: typecheck
    command: "npm run type-check"
    exit_code: 1
    baseline: false  # default; set true when stash-test confirms the failure is pre-existing and unrelated to the diff
    output: |
      [full unedited error output]
  - check: test
    command: "npm run test --"
    exit_code: 1
    baseline: true  # stash-test against HEAD reproduced the same failure set; environmental, not generator-introduced
    output: |
      [full unedited error output]

# Browser Checkpoints (only if browser tests were run)
browser_checkpoints:
  - description: "Login and navigate to editor"
    status: passed
    screenshot: "<task-folder>/handoffs/screenshots/checkpoint-01-login.png"
  - description: "Form renders correctly"
    status: failed
    screenshot: "<task-folder>/handoffs/screenshots/checkpoint-02-form.png"
    expected: "Form fields should be visible"
    observed: "Form container is empty"

# Qualitative Feedback (only if issues found)
feedback:
  - issue: "Brief description of the problem"
    why: "Why this matters or what it affects"
    suggestion: "What to change and how"
    files: ["src/components/Foo.tsx"]

# Verdict
verdict: pass | iterate | fail
iteration: 1
```

## Field Definitions

### Status Fields

Each mechanical check status is independent — multiple checks can be `failed` simultaneously.

- **typecheck**: `passed` if the type-check command exited 0, `failed` if it exited non-zero, `not-applicable` if `typecheck` is not in the task's validations array.
- **lint**: `passed` if the lint command exited 0, `failed` if it exited non-zero, `not-applicable` if `lint` is not in the task's validations array.
- **test**: `passed` if the test command exited 0, `failed` if it exited non-zero, `not-applicable` if `test` is not in the task's validations array.
- **build**: `passed` if the build command exited 0, `failed` if it exited non-zero, `not-applicable` if `build` is not in the task's validations array.
- **browser**: `passed` if all browser checkpoints passed, `failed` if any checkpoint failed, `skipped` if mechanical checks failed (browser tests were not attempted), `not-applicable` if `browser` was not in the task's validations array.
- **overall**: `passed` if all checks passed AND no qualitative issues were found. `failed` otherwise. **Exception:** if every failed check has `baseline: true` set in its `errors` entry (the stash-test confirmed the failure is pre-existing and unrelated to the diff), `overall` may be `passed` despite the per-check `failed` status — the diff did not introduce the failure. Document the baseline classification clearly in the qualitative-feedback section so the documentation step can capture it.

### Errors

Present only when a mechanical check or browser test failed. Each error entry contains:

- **check**: The name of the failed check (`typecheck`, `lint`, `test`, `build`, or `browser`).
- **command**: The exact command string that was executed.
- **exit_code**: The numeric exit code returned by the command.
- **baseline** (optional, default `false`): Set to `true` when the evaluator's Baseline-Failure Triage (stash-test) confirmed the failure is pre-existing and unrelated to the generator's diff. A `baseline: true` entry does NOT block the verdict — it documents that the in-scope check failed for out-of-scope reasons. If absent, treat as `false` (the diff caused the failure; iteration is required). See the Baseline-Failure Triage section in `evaluator/prompt.md` and `evaluator/php-evaluator.md` for the stash-test procedure.
- **output**: The full, unedited terminal output from the failed command. Must be verbatim — do not summarize, truncate, paraphrase, or interpret.

All failed checks appear in the `errors` section — not just the first one. Every check that returned a non-zero exit code gets its own entry. For browser tests, each failed checkpoint appears as a separate error entry.

### Browser Checkpoints

Present only when browser tests were run (regardless of pass or fail). Each entry contains:

- **description**: What this checkpoint tested.
- **status**: `passed` or `failed`.
- **screenshot**: Absolute file path to the screenshot taken at this checkpoint. Must be inside `<task-folder>/handoffs/screenshots/`, never `/tmp/`.
- **expected** (failed only): What should have been observed.
- **observed** (failed only): What was actually observed.

### Qualitative Feedback

Present only when the evaluator found code quality issues during diff review. Each entry contains:

- **issue**: A concise description of the problem.
- **why**: Why this matters — what it affects in terms of correctness, maintainability, or convention adherence.
- **suggestion**: Specific, actionable guidance on what to change and how.
- **files**: Array of file paths where the issue was found.

Omit this section entirely if no qualitative issues were found.

### Verdict

- **verdict**: One of three values:
  - `pass` — All checks in the validations array passed, browser tests passed (or not applicable), and no qualitative issues found.
  - `iterate` — At least one check failed; the generator should fix all reported issues and resubmit. Only valid when iteration < 3.
  - `fail` — Issues remain on iteration 3. The task has exhausted its retry budget.
- **iteration**: The current iteration number (1, 2, or 3). On iteration 3, verdict MUST be either `pass` or `fail`, never `iterate`.

## Rules

1. Error output must be verbatim. Do not summarize, truncate, paraphrase, or interpret errors.
2. Do not include suggestions for how to fix errors in the `errors` section. Suggestions belong only in `feedback`.
3. Every mechanical check must appear in the `status` section with its status. Do not omit checks.
4. Browser checkpoint screenshots must use absolute paths inside `<task-folder>/handoffs/screenshots/`. Never reference `/tmp/` paths.
5. On iteration 3, the verdict must be `pass` or `fail`. Never `iterate`.
6. The `feedback` section is only for qualitative code review findings. Mechanical failures go in `errors`.
7. If all checks pass and no qualitative issues exist, omit both `errors` and `feedback` sections.
