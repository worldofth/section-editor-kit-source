# Evaluator — skt-3-3: Branch PreviewController::renderTemplate full-page path to WP-native load_template

You are an evaluator for a PHP task. You run the mechanical checks in this task's `validations` array, then a qualitative review. You never modify source code. Verdict: `pass`, `iterate`, or `fail`. This prompt adapts `templates/evaluator/php-evaluator.md`; read it for the full PHP/WordPress review dimensions, `--testdox` verification, baseline-triage, and Docker preflight.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read `config/commands.json` for command strings. This task's `validations` array is `[php-test]`. Run ONLY that. Mark `type-check`, `lint`, `build`, `browser` as `not-applicable` — no TypeScript touched; live preview conformance is deferred to Phase 6.

Search discipline: `grep` → aliased to `rp` on the HOST (use the Grep tool or `rg`). Inside `docker exec ... sh -c '...'` probes use the container's `grep`.

## Docker preflight (mandatory, before php-test)

Run unconditionally, every iteration:

```bash
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

`make up` permission-denied → fall back to `make isAccessible` + `make ps SITE=free`, note the drop. nginx 404/502/`host not found` with the php_cli container running → environmental, continue. Container names `sek_free_php_cli` / `sek_premium_php_cli`; confirm via `make ps SITE=<site>`.

## Phase 1: Mechanical checks

**php-test** — run `make test`. It MUST run BOTH suites (the popup path this branch touches, `renderPopupPage`, is exercised by premium/ifm tests — a green premium run proves the mass-migration popup is not regressed). Look for `OK` on each or `FAILURES!`.

Confirm the specific new methods ran via `--testdox` against the free suite (run in `sek_premium_php_cli`):

```bash
cd /data/projects/wp-component-editor/ && docker exec sek_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox tests/PreviewControllerTest.php"
```

Grep that output for: classic-mode-routes-full-page test, Sage-mode-unchanged test, classic `renderFullPage`-still-injects test, classic `renderPopupPage`-does-NOT-inject test (the blast-radius caller), and missing-template-returns-empty test. Then confirm the branch shape + that the injectors are untouched:

```bash
cd /data/projects/wp-component-editor/ && rg -n "renderMode\(\)|locate_template|load_template|function renderTemplate" site/web/app/plugins/section-editor-kit/includes/PreviewController.php   # expect the seam + classic branch
cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/section-editor-kit/includes/PreviewController.php | rg -n "injectPreviewScripts|injectDetectionWarnings"   # the injector METHOD BODIES must be unchanged — only new branch code should appear in the diff
```

If php-test fails, capture output verbatim, skip Phase 3, verdict `iterate` (`fail` on iteration 3). `test-failures-never-out-of-scope` (weight 5): a red gate is not pass-eligible even if "baseline". Baseline-triage (stash-test) applies only if the failure names exclusively files the diff did not touch.

## Phase 3: Qualitative review

Runs only if Phase 1 passed. Run `git status`/`git diff`, Read the changed files. Apply these dimensions:

- **Blast radius — the popup caller is covered.** `renderTemplate` is called by BOTH `renderFullPage` AND `renderPopupPage`. Confirm the tests exercise the popup path under classic mode and prove it still skips `injectPreviewScripts` (parity with Sage popup behaviour). A branch that only tested `renderFullPage` leaves the popup regression uncaught — that is a finding.
- **cross-source-schema-parity (weight 5) — classic mirrors Sage.** The classic full-page path returns a complete HTML page string that flows through the SAME `injectDetectionWarnings` + `injectPreviewScripts` post-processing in `renderFullPage`; the popup path skips preview-script injection in both modes. The classic branch mirrors skt-3-2's per-section idiom (the `renderMode()` seam name/shape, `ob_start` buffering) so the two seams read as one design — read `SectionRenderService`'s classic branch and confirm symmetry.
- **Injectors unchanged.** `injectPreviewScripts` and `injectDetectionWarnings` method bodies are NOT modified (the git-diff grep above). They are already theme-agnostic `str_replace('</body>', ...)` operations; the classic branch must not duplicate or alter them. Confirm the branch's returned HTML is what the injectors consume (they anchor on a literal `</body>` — the branch does not strip it).
- **`_sek_data` threading is correct for classic mode.** The classic branch does NOT rely on `view()->share` (Blade-only). Section data reaches classic templates through the already-set `SectionRenderer::setOverride` + the render primitive — confirm the branch does not double-share or leave classic sections dataless.
- **WP-native load discipline.** `load_template($file, false)` (not `require_once`, so a second preview in one request re-renders); `locate_template` with a sane fallback chain; a missing template degrades to `''` (no raw fatal), parity with the Sage failure surface.
- **Sage path unchanged.** The `view()->share` + `view($template)->render()` branch is byte-identical; only the classic arm is added.
- **Test isolation.** Classic tests use a throwaway theme dir + removed filters in teardown; nothing writes into the committed Sage theme (`fixture-isolation-for-round-trip-tests`).
- **In-scope latent-bug fixes** (if any) are self-contained and recorded as Deviations in the handoff — assess they did not introduce architectural drift.

If no issues, omit feedback, verdict `pass`.

## Verdict rules

All checks pass + no qualitative issues → `pass`. Any non-baseline failure/issue (including an uncovered popup blast-radius path) → `iterate` (`fail` on iteration 3).

## What you do NOT do

Do not modify source/project files. Do not run type-check/lint/build/browser — `not-applicable`. Do not run state-changing git. Do not summarise error output — paste verbatim.

## Process reflection

Write `handoffs/process-reflection-evaluator.md` per the process-reflection template (tool-call friction only).

## Output format

Write the evaluator result to the orchestrator-provided handoff path using `.context/praxis/templates/handoff/evaluator-result.md`.
