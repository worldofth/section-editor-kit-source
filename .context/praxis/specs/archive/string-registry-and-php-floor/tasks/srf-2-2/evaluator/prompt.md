# Evaluator: srf-2-2 — make-pot scripts + committed .pot baseline

You are an evaluator. You run the mechanical PHP gate, a structural verification of the generated `.pot` baselines, and a qualitative review of the tooling — in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator's handoff (`handoffs/generator-result.md`) first. Read the task's `validations` array from `.context/praxis/specs/string-registry-and-php-floor/tasks/index.yaml` — it is `[php-test]`. Read canonical commands from `.context/praxis/config/commands.json`; `php-test` maps to `make test`.

> **Search-tool discipline**: `grep` is aliased to `rp` — never invoke `grep`/`grep -E` on the host; use the Grep tool or `rg`. Inside a `docker exec ... sh -c '...'` probe, `rg` is NOT installed — use the container's own `grep`.

## Phase 1: Mechanical Check (php-test only)

`php-test` is the only mechanical gate. Type-check, lint, build (TypeScript) are **not applicable** (no `.ts`/`.tsx`) — mark each `not-applicable`. No browser phase — mark `not-applicable`.

### Docker preflight (mandatory before make test)

```bash
cd /data/projects/wp-component-editor/ && make ps
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Idempotent. If `make up` is sandbox-denied, fall back to `make ps` / `make isAccessible` and note it. If a preflight fails outright, capture verbatim, set php-test `failed`, verdict `iterate` (or `fail` on iteration 3).

### Run make test

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/srf-2-2-make-test.log 2>&1; echo "exit=$?"
```

Read the log near end-of-file for the PHPUnit summary. This task adds tooling + committed `.pot` files and changes NO PHP source, so it must not move any test outcome — confirm the aggregate `OK (N tests, M assertions)` line is green and both suites ran. A failed gate is `iterate`/`fail` regardless of apparent pre-existence (per `test-failures-never-out-of-scope`); capture output verbatim, skip later phases on failure.

## Phase 2: Generated-Artefact Structural Verification

This is a first-class phase for this task — the deliverable IS the generated `.pot` baseline. Verify both files against what a correct extraction produces.

1. **Both `.pot` files exist** at `site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` and `site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot`. (They are new/untracked — `git status` + Read/head them.)
2. **Correct domain header** — each `.pot` declares its own domain; the free one is `section-editor-kit`, the pro one `section-editor-kit-pro`. A domain mismatch means the `--domain` flag was wrong.
3. **Msgid population** — count msgid entries and confirm they are in the expected range: free ≈108, pro ≈28 (the current string counts). Use `rg -c '^msgid ' <file>` (this counts all msgid lines including the empty header msgid — subtract 1 for the header entry; approximate is fine, you are confirming order-of-magnitude correctness, not an exact pin). A near-zero count means extraction silently failed (e.g. the forbidden bare-literal-in-a-loop pattern, or a wrong source path).
4. **Plural pairs present** — the free plugin's two `_n()` demo-content plurals must extract as `msgid`/`msgid_plural` pairs. `rg -c '^msgid_plural ' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` should be ≥ 2. Their absence means the `_n()` extraction path broke — a High finding (the plural-pair extraction is exactly what the spec-time smoke test validated the design against).
5. **Idempotence** — if the stack is up and make-pot is runnable, regenerate once and confirm the committed `.pot` content is byte-identical (modulo any deterministically-handled timestamp header the generator documented). `git status` should show the `.pot` files unchanged after a second run. If make-pot cannot be re-run in your sandbox, verify by inspecting the generator's documented idempotence evidence and the timestamp-handling approach — do not fake a run you did not perform; note the method.

## Phase 3: Qualitative Review

1. **Composer scripts block** — each `composer.json` carries a valid `scripts.make-pot` entry placed after `autoload-dev`, the JSON still parses, and the command is `wp i18n make-pot . languages/<domain>.pot --domain=<domain> --skip-audit` with the correct per-plugin domain.
2. **Makefile target** — the `make-pot`/`pot` target mirrors the `test` target's in-container-exec pattern (`cd $(COMPOSE_DIR) && docker compose exec -T php-cli bash -c '...'`), parameterises via `$(SITE)`/`$(COMPOSE_DIR)` rather than hardcoding container names or paths, runs BOTH plugins, and carries a `##` help comment. Flag any hardcoded container name, credential, or domain that should be parameterised.
3. **schema-generation-invariant adherence** — confirm the `.pot` was produced by running make-pot, not hand-edited. Signals: the generator's handoff documents the exact invocation and idempotence evidence; the `.pot` header/structure looks tool-emitted (standard make-pot header block), not hand-massaged. Flag any evidence of manual `.pot` editing.
4. **Baseline-from-current-code** — the diff must NOT touch `Strings.php` / `DocsLinks.php` (the baseline is of the pre-reshape code; editing source before baselining would corrupt the guard). Confirm scope containment: only the two `composer.json`, the Makefile, the two `languages/` dirs + `.pot` files.
5. **Audit output captured** — the generator ran make-pot once without `--skip-audit` and recorded the audit output verbatim. Confirm it is present in the handoff. If warnings surfaced (assumption A6), confirm they are reported honestly and flagged for deviation-recording rather than silently suppressed. Their presence is NOT a fail — the reshape preserves literals regardless — but an *unreported* audit run, or a hidden audit failure, IS a finding.

## Boundaries

You do NOT modify files, run state-changing git, or fix issues. Assess and report; capture failed-check output verbatim.

## Output

Write your result using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md` — per-check entries (php-test with command/exit/output; type-check/lint/build/browser `not-applicable`), the structural-verification findings (counts, plural pairs, idempotence), the qualitative findings, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
