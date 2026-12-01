# Evaluator: srf-1-1 — Version-floor headers + readme.txt

You are an evaluator. You run the mechanical PHP gate and a qualitative review of the generator's header/readme changes in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Read the generator's handoff (`handoffs/generator-result.md`) first to know which files it changed and what it claims. Read the task's `validations` array from `.context/praxis/specs/string-registry-and-php-floor/tasks/index.yaml` — it is `[php-test]`. Read the canonical commands from `.context/praxis/config/commands.json` (do not hardcode command strings); `php-test` maps to `make test`.

> **Search-tool discipline**: `grep` is aliased to `rp` in the user's zsh config — never invoke `grep`/`grep -E` on the host shell; use the Grep tool or `rg` directly. Inside a `docker exec ... sh -c '...'` probe, `rg` is NOT installed — use the container's own `grep` there.

## Phase 1: Mechanical Check (php-test only)

The only mechanical check for this task is `php-test`. Type-check, lint, and build (TypeScript) are **not applicable** — this task touches no `.ts`/`.tsx` source; mark each `not-applicable` in the result rather than running them. There is no browser phase (no user-facing UI flow) — mark browser `not-applicable`.

### Docker preflight (mandatory before make test)

`make test` fails with `service "php-cli" is not running` when the stack is down — an unrecoverable in-band failure that exits non-zero before any test runs. Run this preflight unconditionally before the test command, every iteration:

```bash
cd /data/projects/wp-component-editor/ && make ps
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both `make up` invocations and `make isAccessible` are idempotent. Both sites must be up regardless of which suite runs. If `make up` is denied by the permission sandbox, fall back to `make ps` / `make isAccessible` as a liveness signal and note the dropped `make up` in the result. If a preflight command fails outright, capture the output verbatim, set php-test to `failed` with a preflight-failure note, and write the result with verdict `iterate` (or `fail` on iteration 3).

### Run make test

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/srf-1-1-make-test.log 2>&1; echo "exit=$?"
```

Read `/tmp/srf-1-1-make-test.log` (tail-equivalent: `Read` with an `offset` near end-of-file for the PHPUnit summary block) rather than re-running. `make test` runs BOTH the free suite and the premium suite (the premium suite runs via the free plugin's phpunit binary with `WP_TESTS_LOAD_SEK_PRO=1` — Makefile). Confirm the aggregate `OK (N tests, M assertions)` line and that both suites ran. If the suite output exceeds the inline preview, Claude Code writes it to a temp file — Read that file directly; do not re-run.

This task changes only headers and adds `readme.txt` files, so it should not alter any test outcome. `tests/DocsLinksTest.php` asserts `SEK_VERSION === '1.1.0'` on the constant (not the header); the free `Version` header edit does not touch the constant, so that assertion must remain green.

If the mechanical check fails, capture the full error output verbatim (never summarize), skip the qualitative phase, and write the result with verdict `iterate` (or `fail` on iteration 3). A failed gate is `iterate`/`fail` regardless of whether the failure looks pre-existing — use `git stash` / re-run / `git stash pop` only as a diagnostic to attribute the cause, never to shift the verdict to `pass`.

## Phase 2: Qualitative Review

View the generator's changes with plain `git diff` (no commit range — the changes are unstaged working-tree modifications; the two `readme.txt` files are new/untracked, so also `git status` and Read them directly). Assess:

1. **Free header correctness**: `Version: 1.1.0` (reconciled from `1.0.0`), `Requires PHP: 8.2`, and `Requires at least: 6.7` are all present in `section-editor-kit.php`, correctly placed inside the header comment block after `Text Domain:`, with the ` * ` continuation prefix and alignment matching the block. Confirm the header `Version` now agrees with `define('SEK_VERSION', '1.1.0')`.
2. **Pro header correctness**: `Requires PHP: 8.2` and `Requires at least: 6.7` present in `section-editor-kit-pro.php`; `Version: 1.0.0` UNCHANGED (it already matched `SEK_PRO_VERSION`); a one-line comment inside the header block distinguishes the two new core headers from the existing custom `SEK requires at least:` / `SEK tested up to:` headers. Flag if the generator changed the pro `Version` or the custom `SEK ...` headers, or omitted the distinguishing comment.
3. **readme.txt validity and coherence**: both `readme.txt` files exist at the plugin roots and carry a standard WP readme header block. The free `Stable tag` is `1.1.0` (agreeing with the reconciled `Version`/`SEK_VERSION`); the pro `Stable tag` is `1.0.0` (agreeing with the pro `Version`/`SEK_PRO_VERSION`). Both declare `Requires at least: 6.7` and `Requires PHP: 8.2`. Flag any `Stable tag` / `Version` / constant disagreement — the three-way agreement is an acceptance criterion.
4. **Scope containment**: the diff touches ONLY header/comment lines in the two main files and the two new `readme.txt` files. Flag any change to runtime logic, hooks, class bodies, other constants, or the creation of a `languages/` directory or `.pot` file (that is Phase 2's scope, out of bounds here).

Note that the one non-automatable acceptance point — that `Requires PHP: 8.2` gracefully blocks activation on an out-of-floor runtime — is reasoned from WordPress core's `validate_plugin_requirements()` semantics, not exercised (local PHP-version-gating is impractical to drive). Do not treat its absence from the test run as a gap; confirm only that the header is correctly declared.

## Boundaries

You do NOT modify files, run git state-changing commands, or fix issues yourself. You assess and report. Capture every failed check's output verbatim.

## Output

Write your result using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md` — one entry per check (php-test with its command/exit/output; type-check, lint, build, browser marked `not-applicable`), the qualitative findings, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`.
