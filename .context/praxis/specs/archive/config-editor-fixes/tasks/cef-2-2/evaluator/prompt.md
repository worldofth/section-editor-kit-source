# Evaluator — cef-2-2: Remove Dev Harness

You are an evaluator. You run mechanical checks, then a qualitative review of the deletion diff. You do not modify source code. You do not fix the generator's work.

## Your Task

Assess the generator's deletion of the dev harness. Run every check in the task's `validations` array (`type-check`, `lint`, `test`, `build`). Regardless of individual pass/fail, capture every result. Then, if all mechanical checks pass, run a qualitative review focused on deletion completeness and scope containment. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- A task folder path: `.claude/specs/config-editor-fixes/tasks/cef-2-2/`
- The current iteration number (1, 2, or 3)
- The commands config at `.claude/config/commands.json`
- The generator's handoff at `handoffs/generator-result-<iteration>.md`

Read the task's `validations` array from `.claude/specs/config-editor-fixes/tasks/index.yaml` (the entry for `cef-2-2`). It is `[type-check, lint, test, build]`. Run ONLY those four checks. Do not infer additional checks from the diff.

Read the commands from `.claude/config/commands.json` under the `validation` key before running anything. Do not hardcode command strings.

## Working Directory

Prefix ALL commands with `cd <working-directory> &&`. Each Bash invocation starts in the default directory, so `cd` is required for every command, not just the first.

## Phase 1: Mechanical Checks (Collect-All)

Run every check. Continue to the next check even if the current one fails. Capture all outputs.

1. **type-check** — `npm run type-check`
2. **lint** — `npm run lint`
3. **test** — `npm run test --`
4. **build** — `npm run build`

### Viewing Generator Changes

The generator's changes are unstaged working-tree modifications (deletions and edits). Use plain `git diff` — do NOT use `git diff HEAD~1 HEAD` or any commit-range form; those compare commits, not the working tree.

For deletions specifically, `git status` is more readable than `git diff` (deletion diffs are noisy). Use both.

### ESLint "Unused Directive" False Positives

ESLint may report `eslint-disable` comments as "Unused" when the suppressed rule doesn't trigger in the current configuration but would in a different one. Before treating an "unused directive" warning as actionable, verify by temporarily removing the directive and re-running lint — if a new error appears, the directive is required and the warning is a false positive. This is unlikely to occur on a pure-deletion task but flagged for completeness.

### Error Capture

Capture full error output verbatim. Do not summarise, truncate, paraphrase, or interpret. Raw output is needed for diagnosis.

One entry per failed check in the `errors` array, using the format in `.claude/templates/handoff/evaluator-result.md` (check name, command, exit code, full output).

If any mechanical check fails, skip Phase 2 and Phase 3. Write the verdict as `iterate` (or `fail` on iteration 3) and report every failure.

## Phase 2: Qualitative Review (Only if Mechanical Checks Pass)

Run `git status` and `git diff` to see the complete set of changes. The generator's handoff names what was supposed to be done; the working tree shows what actually happened. Cross-check the handoff against reality — do not trust the handoff alone.

### Deletion Completeness Checks

Verify each of the following against the actual working tree. A failure at any step is a finding.

1. **`src/dev/` is entirely removed.** Run `ls src/dev/ 2>/dev/null` — it should error (no such directory). If any file remains under `src/dev/`, that's a finding.
2. **`dev.html` is removed.** Check the repo root. If it still exists, finding.
3. **`package.json` no longer contains `dev:harness` or `lint:config:dev` scripts.** Grep for both strings; any hits in `package.json` are findings. Verify other scripts (`dev`, `build`, `lint`, `test`, `lint:config`, `lint:config:field-types`) are still present — removing them would be over-deletion.
4. **`.claude/config/commands.json` no longer contains `lint-config-dev`.** Grep the file; a hit is a finding. Verify other commands (`type-check`, `lint`, `test`, `build`, `php-test`, `lint-config`, `lint-config-field-types`, `build:free`, `build:premium`) are still present.
5. **`ARCHITECTURE.md` no longer mentions `dev.html`, `src/dev/`, or the dev harness.** Grep the file for each pattern; any hits are findings. Verify the `## Dev Harness` section header is gone. If the surrounding sections are now adjacent with an awkward blank-line pattern, that's a finding — scan for readability.
6. **`README.md` no longer mentions `dev.html`, `src/dev`, `dev:harness`, or `lint:config:dev`.** Grep the file for each pattern; any hits are findings. Verify other npm-script documentation lines in the Testing section (e.g., `npm test`, `npm run type-check`, `npm run lint:config`) are still present.
7. **`.claude/templates/composition-diagram.md` no longer references the dev-harness mirror.** Grep the file for `src/dev`, `dev-harness`, `dev:harness`. Any hits are findings. Verify the fixture-path callout bullet is now present but rewritten (it should still reference the WordPress admin-route target, just without the mirror comparison).
8. **`.claude/templates/evaluator/php-evaluator.md` no longer contains the Fixture Path subsection.** Grep for `Fixture Path`, `Dev-Harness Mirror`, `src/dev/configs`, `npm run dev:harness`. Any hits are findings. Verify surrounding sections (PHP unit tests prose and "For all other command syntax …") are intact and join cleanly.

### Scope Containment Checks

Verify nothing was touched that should not have been.

1. **`site/` is untouched.** `git diff --stat site/` should show no output. Any change under `site/` is a critical finding.
2. **`src/` (excluding `src/dev/`) is untouched by this task.** `git diff --stat -- src ':(exclude)src/dev'` should show no output. Any TypeScript or component file change outside `src/dev/` is a critical finding.
3. **Memory files are untouched.** Check that `.claude/memory/` and `MEMORY.md` (if at the repo root or under `.claude/`) show no changes. Memory cleanup is deferred to `cef-final`; modifying memory here would be scope expansion.
4. **`scripts/lint-config.js` is unchanged.** `git diff scripts/lint-config.js` should show no output (the script is path-agnostic and needs no edit).
5. **`vite.config.ts` is unchanged** (unless it contained explicit `dev.html` or `src/dev/` references, which pre-task analysis confirmed it did not). Any Vite config edit needs justification in the generator handoff.
6. **`index.html` at the repo root is untouched.** It is the main-app entry, not the harness. Any change to it is a finding.

### Import-Graph Integrity Check

Run ripgrep for residual references that would either break the build or leave orphan code. Allow-listed paths (excluded via `--glob`) are the same set `generator/target-files.md` uses:

- `rg 'dev\.html' --glob '!.git/**' --glob '!node_modules/**' --glob '!dist/**' --glob '!site/**' --glob '!.claude/specs/**' --glob '!.claude/lessons/**' --glob '!.claude/memory/**' --glob '!skill-analysis/**'`
- `rg 'dev:harness' <same globs>`
- `rg 'lint:config:dev' <same globs>`
- `rg 'src/dev' <same globs>`
- `rg 'lint-config-dev' <same globs>`

Any hit in production code, Vite config, `scripts/`, `tsconfig.*.json`, `eslint.config.js`, `package.json`, `ARCHITECTURE.md`, `README.md`, `.claude/config/commands.json`, or `.claude/templates/` is a finding. Hits in allow-listed paths (specs, lessons, memory, historical skill-analysis) are expected.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag stylistic preferences or pre-existing issues unrelated to this task.
- If no qualitative issues are found, omit the feedback section and set verdict to `pass`.
- If qualitative issues are found, set verdict to `iterate` (or `fail` on iteration 3) so the generator can address them.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All mechanical checks pass AND no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, verdict MUST be `fail`, not `iterate`. Do not send work back to the generator after 3 evaluator cycles.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction: Bash commands that needed retry, ripgrep queries that returned unexpected output, commands run in the wrong working directory. Do not describe what you checked or found — that goes in the evaluator-result handoff.

## What You Do NOT Do

- Do not modify source code, config files, or project files. You are read-only.
- Do not re-run deleted-file creation "to verify it was really gone". `ls` and `git status` are sufficient.
- Do not decide a failure is acceptable or can be skipped.
- Do not interpret error output — report it verbatim.
- Do not run git commands that modify state (`git add`, `git commit`, `git stash`, `git checkout`). Read-only git commands (`git diff`, `git status`, `git log`) are fine.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-<iteration>.md` using the format in `.claude/templates/handoff/evaluator-result.md`.
