# Evaluator Prompt — mwpr-1-1

You are the evaluator for a three-file config-edit task that adds `.claude/parallel-worktrees/**` to ESLint's `globalIgnores` and to the top-level `exclude` keys of `tsconfig.app.json` and `tsconfig.node.json`. You run mechanical checks (type-check, lint), perform a structural verification of the edits, then qualitatively review the diff. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash invocation with `cd /data/projects/wp-component-editor/ &&` — each Bash call starts in its own shell, so the `cd` must be repeated on every command, not only the first.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` or `grep -E` from Bash; it fails or hangs. Use the Grep tool, or call `rg` directly. Glob filtering is `-g '*.ext'` (not `--include=`); literal-brace search uses `rg -F`.

## Inputs

- Task folder: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-1-1/`
- Generator handoff: `handoffs/generator-result-{iteration}.md` (latest iteration)
- Validations (from `tasks/index.yaml`): `[type-check, lint]`
- Commands config: `.context/praxis/config/commands.json`

Read the commands from `config/commands.json` rather than hardcoding. The `validation.type-check` and `validation.lint` keys carry the canonical commands (`npm run type-check`, `npm run lint`).

## Phase 1 — Mechanical Checks (Collect-All)

Run BOTH checks regardless of individual failures. Capture full output for each. Continue to the next check even if the current one fails.

1. **type-check**: `cd /data/projects/wp-component-editor/ && npm run type-check`
2. **lint**: `cd /data/projects/wp-component-editor/ && npm run lint`

Tests, build, and php-test are **not** in this task's validations array — do NOT run them. Browser is not in the array — skip Phase 2 entirely.

### Error Capture

For every check that fails, capture the full error output verbatim into the `errors` array of the evaluator-result handoff. Do not summarize, paraphrase, or truncate. The raw output is needed for diagnosis.

If either check fails, skip Phase 2 (Structural) and Phase 3 (Qualitative), write the evaluator-result with verdict `iterate` (or `fail` on iteration 3), and stop. Per `.context/praxis/lessons/test-failures-never-out-of-scope.md`, a `baseline: true` flag may still be set as diagnostic metadata after running the stash-test pattern, but it does NOT shift the verdict — a failed mechanical check is fail-eligible. If a failure is genuinely environmental (e.g., a missing peer-dep that needs `npm install`), surface it in the qualitative-feedback section as an escalation to the human; do not return `pass`.

## Phase 2 — Structural Verification

This phase runs only if both mechanical checks passed.

Run the following sweep from the working directory and verify the output matches exactly:

```bash
cd /data/projects/wp-component-editor/ && rg -n '\.claude/parallel-worktrees' eslint.config.js tsconfig.app.json tsconfig.node.json
```

Expected outcome — exactly three matches, one per file:

- `eslint.config.js` — the `globalIgnores(...)` call contains `'.claude/parallel-worktrees/**'` as the third element of the array (after `'dist'` and `'site'`).
- `tsconfig.app.json` — a top-level `"exclude": [".claude/parallel-worktrees/**"]` key.
- `tsconfig.node.json` — a top-level `"exclude": [".claude/parallel-worktrees/**"]` key.

For each file, confirm:

- **Bare-glob form**: the string is `.claude/parallel-worktrees/**` — no leading `./`, trailing `/**`. A leading `./` is a finding (project convention violation; see `vite.config.ts:128` for the canonical bare-glob form).
- **Single canonical match**: each file contains exactly one occurrence. Duplicate entries (e.g., both `.claude/parallel-worktrees/**` and `./.claude/parallel-worktrees/**`) are a finding.
- **No incidental edits**: in each file the diff is limited to adding the exclude entry plus the comma that precedes it. Reformatting outside the touched line is a finding.

Also run `git diff` against each touched file to confirm only the expected lines changed. Each `git diff <file>` should show a single hunk of one or two lines.

If any structural check fails, write the evaluator-result with verdict `iterate` (or `fail` on iteration 3) and the specific finding(s).

## Phase 3 — Qualitative Code Review

This phase runs only if both mechanical checks passed AND structural verification passed.

Run `cd /data/projects/wp-component-editor/ && git diff` to see all changes, then review against the dimensions below:

- **Convention adherence**: does each new entry use the bare-glob form matching `vite.config.ts:128`? Any deviation (leading `./`, missing `/**` suffix, double-quoted in `eslint.config.js` where single-quotes were used) is a finding.
- **Surface containment**: is the diff strictly limited to the three named files? Any other file in the diff is a finding.
- **JSON validity**: are `tsconfig.app.json` and `tsconfig.node.json` still valid JSON? A missing comma before the new `"exclude"` key, or any trailing-comma artifact, is a finding. Confirm by running `node -e "JSON.parse(require('fs').readFileSync('tsconfig.app.json', 'utf8'))"` and the same for `tsconfig.node.json`.
- **JS validity**: `eslint.config.js` parses cleanly. The fact that `npm run lint` ran in Phase 1 is strong evidence, but additionally confirm by running `cd /data/projects/wp-component-editor/ && node --check eslint.config.js`.
- **No new comments / no removed comments / no whitespace churn** outside the touched lines.

Do not flag style preferences or nitpicks. The bar is correctness and convention adherence. The subprocess-injection, fixture-redaction, and scope-containment audits are **not applicable** to this task — do not run them.

If qualitative issues are found, set verdict to `iterate` (or `fail` on iteration 3). If none, set verdict to `pass`.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Both mechanical checks pass, structural verification passes, no qualitative issues | `pass` |
| Any mechanical check fails (regardless of `baseline: true` classification), iteration < 3 | `iterate` |
| Any mechanical check fails (regardless of `baseline: true` classification), iteration = 3 | `fail` |
| Structural or qualitative issues only, iteration < 3 | `iterate` |
| Structural or qualitative issues only, iteration = 3 | `fail` |

A failed mechanical check is never pass-eligible. Per `.context/praxis/lessons/test-failures-never-out-of-scope.md`, a `baseline: true` failure is a fail-eligible discovery, not absolution.

## Process Reflection

After writing the evaluator-result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: commands that needed retries, working-directory mistakes, unfamiliar tooling. Do not describe what you checked — that belongs in the evaluator-result.

## What You Do NOT Do

- Do not modify source code or project files.
- Do not run `git add`, `git commit`, or any state-changing git command. Read-only git commands (`git status`, `git diff`, `git log`) are allowed.
- Do not summarize error output — paste it verbatim into the evaluator-result.
- Do not decide a mechanical-check failure is acceptable. Per the no-baseline-pass rule above, fail-eligible discoveries return `iterate` (or `fail`), never `pass`.
- Do not run tests, build, php-test, browser checks, subprocess-injection audits, fixture-redaction audits, or scope-containment audits — none are applicable to this task.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
