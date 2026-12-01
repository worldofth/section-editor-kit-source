# Evaluator: srf-6-1 — pot freshness check (check-pot) + confirm both-suite gate

You are an evaluator. You run the mechanical PHP gate, a behavioural verification of the `check-pot` freshness guard the generator built, and a qualitative review of the wiring — in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator's handoff (`handoffs/generator-result.md`) first. Read the task's `validations` array from `.context/praxis/specs/string-registry-and-php-floor/tasks/index.yaml` — it is `[php-test]`. Read canonical commands from `.context/praxis/config/commands.json`; `php-test` maps to `make test`.

> **Search-tool discipline**: `grep` is aliased to `rp` — never invoke `grep`/`grep -E` on the host; use the Grep tool or `rg`. Inside a `docker exec ... sh -c '...'` probe, `rg` is NOT installed — use the container's own `grep`.

## Phase 1: Mechanical Check (php-test only)

`php-test` is the only mechanical gate. Type-check, lint, build (TypeScript) are **not applicable** (no `.ts`/`.tsx` in this task) — mark each `not-applicable`. No browser phase — mark `not-applicable`.

### Docker preflight (mandatory before make test / make check-pot)

```bash
cd /data/projects/wp-component-editor/ && make ps
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

`SITE=premium` is the container with BOTH plugins bind-mounted, which `check-pot` needs to verify both `.pot` files. Idempotent. If `make up` is sandbox-denied, fall back to `make ps` / `make isAccessible` and note it. If a preflight fails outright, capture verbatim, set php-test `failed`, verdict `iterate` (or `fail` on iteration 3).

### Run make test

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/srf-6-1-make-test.log 2>&1; echo "exit=$?"
```

Read the log near end-of-file for the PHPUnit summary. This task adds tooling + config wiring and changes NO PHP source, so it must not move any test outcome — confirm the aggregate `OK (N tests, M assertions)` line is green and BOTH suites ran (you will see the free-suite run followed by the premium-suite run — the `[make test] Running free-plugin suite...` / `[make test] Running premium-plugin suite...` markers). A failed gate is `iterate`/`fail` regardless of apparent pre-existence (per `test-failures-never-out-of-scope`); capture output verbatim, skip later phases on failure.

## Phase 2: check-pot Behavioural Verification

This is a first-class phase for this task — the deliverable IS the freshness guard. Verify it actually guards.

1. **Passing path** — run `make check-pot` against the clean committed tree:
   ```bash
   cd /data/projects/wp-component-editor/ && make check-pot > /tmp/srf-6-1-check-pot-clean.log 2>&1; echo "exit=$?"
   ```
   It MUST exit zero and report both `.pot` files up to date. A non-zero exit on a clean tree means the `check-pot` invocation does not match `make-pot`'s (different flags / missing `POT-Creation-Date` normalisation) — a **High** finding (the guard false-fails forever and will be ignored or disabled). If the stack is down and you cannot run it, verify from the generator's documented passing-path evidence and inspect the target statically; do not fake a run — note the method.

2. **No in-place write** — confirm `check-pot` regenerates to a temp path and never mutates the committed baselines:
   ```bash
   cd /data/projects/wp-component-editor/ && git diff --stat -- '*.pot'; git status --porcelain -- '*.pot'
   ```
   After any `check-pot` run this MUST be empty. A modified committed `.pot` means the target writes in place (it would corrupt the very baseline it guards) — a **High** finding.

3. **Failing path** — the guard must catch drift. Prefer to verify from the generator's documented probe (a throwaway `__()` call or a `#:`-shifting edit that made `check-pot` exit non-zero, then reverted). If you reproduce it yourself, do so WITHOUT touching a committed `.pot`: introduce a throwaway `__('...', 'section-editor-kit')` in a scratch PHP file under the free plugin, run `make check-pot`, confirm non-zero exit naming the stale `.pot`, then delete the scratch file and confirm `make check-pot` is green again and `git diff -- '*.pot'` is empty. A guard that stays green in the face of a new/changed literal is a **High** finding (it does not actually guard). Capture the exit codes verbatim.

4. **Shared recipe with make-pot (anti-drift)** — inspect the `check-pot` and `make-pot` targets. Confirm the extraction invocation and `POT-Creation-Date` normalisation are genuinely shared (a factored recipe / shared shell function / parameterised out-path) OR, at minimum, that both sites carry a lockstep comment and use byte-identical flag strings (`--ignore-domain --exclude=dist --skip-audit` + the same `sed` rewrite to `1970-01-01T00:00:00+00:00`). Two independently-authored invocations that can silently diverge on a future flag change are a **Medium** finding (schema-generation-invariant: the freshness check must run the same generator). Quote both invocations in your findings.

## Phase 3: Qualitative Review

1. **commands.json wiring** — `.context/praxis/config/commands.json` carries a valid `check-pot` entry under the `validation` block (alongside `check-schema`/`check-tokens`/`check-design-contract`) mapping to `make check-pot`, and the JSON still parses (`node -e 'require("./.context/praxis/config/commands.json")'` or a `jq .` parse).
2. **Optional npm wrapper** — if a root `package.json` `check:pot` script was added, confirm it is a pure delegation to `make check-pot` and the JSON parses. Its absence is fine (the generator may have judged it noise — confirm they said so). A Node reimplementation of `.pot` generation (rather than a delegation) is a **Medium** finding (drift risk).
3. **Both-suite gate confirmation** — independently read the `Makefile` `test` target and confirm it runs the free suite then the premium suite (`WP_TESTS_LOAD_SEK_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests`) unconditionally under the default `SITE ?= premium`, with only a graceful "directory not found" skip — NOT a user-opt-in gate. Confirm the generator documented this accurately (quoted recipe lines) and did NOT add a pro `phpunit.xml` or alter the target. If the target actually gates the premium suite behind an opt-in, the generator was required to fix it per `premium-suite-default-test` — a false "already correct" claim over a real gate is a **High** finding.
4. **Scope containment** — the diff touches ONLY the `Makefile` (`check-pot` target), `.context/praxis/config/commands.json`, and optionally root `package.json`. Any edit to `Strings.php`/`DocsLinks.php`/`ArrayRegistry`/registry call sites/tests, or any regenerated/hand-edited committed `.pot`, is out of scope — a **High** finding. Confirm `git diff -- '*.pot'` is empty.
5. **No out-of-scope i18n polish** — confirm the open `versionGuardNotice` missing-translators-comment coordination note was re-carried, not resolved (a `/* translators: */` addition or placeholder reorder would change `.pot` bytes and is deferred to a later i18n-polish task).

## Boundaries

You do NOT modify files, run state-changing git, or fix issues. Assess and report; capture failed-check output verbatim. If you introduce a drift probe to verify the failing path, you MUST revert it and confirm the tree (including all `.pot` files) is byte-clean before you finish.

## Output

Write your result using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md` — per-check entries (php-test with command/exit/output; type-check/lint/build/browser `not-applicable`), the behavioural-verification findings (passing path, no-in-place-write, failing path, shared-recipe), the qualitative findings, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
