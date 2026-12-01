# Evaluator — rsh-1-1: Raise global-section writes to `manage_options`

You are an evaluator. You run the mechanical PHP gate, the browser role-matrix check, and a qualitative review of the diff in a single assessment. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

This task's `validations` array (in `.context/praxis/specs/rest-security-hardening/tasks/index.yaml`) is `[php-test, browser]`. Run ONLY those checks. `type-check`, `lint`, and `build` are `not-applicable` (no TypeScript is touched — assumption A5) — record them as such, do not run them. Read commands from `.context/praxis/config/commands.json`; do not hardcode.

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (mandatory, every iteration).** Before the test command:

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All three are idempotent. Both sites must be up (browser Phase 2 needs the premium site). If a preflight command fails, capture output verbatim, set `php-test` to `failed` with a preflight-failure note, and write the result with verdict `iterate` (or `fail` on iteration 3).

Then run `make test` (the `php-test` command). This runs **both** the free and premium PHPUnit suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` in the Makefile — lesson `premium-suite-default-test`). The new capability tests live in the **premium** suite. Capture output; if it exceeds the inline preview, Read the persisted log at `offset` near end-of-file for the summary block.

**Confirm the named tests actually ran** — the dot-progress stream does not print test names, and `OK (N tests)` alone does not prove the new tests were discovered. Confirm discovery with `--testdox` against the premium test file. The premium suite runs from the **free** plugin dir (Composer/PHPUnit/bootstrap live only there); substitute the real container name from `make ps SITE=premium`:

```
cd /data/projects/wp-component-editor/ && docker exec -e WP_TESTS_LOAD_SEK_PRO=1 <premium-php-cli-container> bash -c \
  "cd /var/www/html/web/app/plugins/section-editor-kit && \
   vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox ../section-editor-kit-pro/tests/RestControllerTest.php"
```

Grep the `--testdox` output for the new divergence tests (editor→403 / admin→200 on each of the three writes) and the positive reads-still-accept-`edit_posts` test.

A passing verdict requires **green** across both suites. Per lesson `test-failures-never-out-of-scope` (weight 5), a failing check — even one classified `baseline: true` via the stash-test — is NOT pass-eligible; it is `iterate` (or `fail` on iteration 3) with the failure as a finding. Green is green, red is red, no yellow. Capture any failure's output verbatim. If the mechanical check fails, skip Phase 2 and write the result.

## Phase 2 — Browser role matrix (`browser`)

Runs only if Phase 1 passed. PHP-FPM reads source at request time, so no bundle rebuild is needed (this is a PHP-only diff). Read `agent-browser --help` first, and `browser-testing.wp-login-flow` + `wordpress.premium.*` credentials/URLs from `config/commands.json`. Create the screenshots dir: `mkdir -p .context/praxis/specs/rest-security-hardening/tasks/rsh-1-1/handoffs/screenshots/` and save every screenshot to an **absolute** path inside it (a relative path is misparsed as a CSS selector and silently writes nothing). Set viewport `1280 900`.

The Global Sections admin screens are config-gated (they exist only when the active theme ships a valid `global.yaml`). Resolve the gate state BEFORE navigating: `docker exec <premium-php-cli> wp theme list --status=active --url=<premium-site>` then confirm the active theme ships `global.yaml`. If the gate is closed, record the negative branch as PHPUnit-proven rather than attempting a live negative.

Checkpoints (screenshot each; use `snapshot -i` then `@ref`, never label text; scope wp-admin page-body snapshots with `snapshot -s '#wpbody-content'`):

1. As **admin**, the React global-sections **create/edit** flow (from the `sek-global-sections-edit` screen, `manage_options`) still works — a global section can be created/edited.
2. As **admin**, the global-sections **delete** flow (from the `sek-global-sections` list screen) still works.
3. A **lower-role caller** (editor) is rejected from the write path — either the admin screen is unreachable at that role, or a direct write attempt returns 403. (If the lower-role live negative cannot be staged cleanly, corroborate via the PHPUnit divergence tests and say so — lesson `browser-crash-fallback-via-analysis`.)

If any checkpoint fails, capture screenshots of the actual state, set `browser` to `failed`, verdict `iterate` (or `fail` on iteration 3).

## Phase 3 — Qualitative review

Review the `git diff` (plain `git diff`, no commit range; new test methods may be in an untracked-vs-tracked file — the test file is tracked, so `git diff` shows it). Tune the review to this task's domain:

- **Exactly three writes raised.** Confirm the create/PATCH/delete callbacks in the pro `RestController.php` now point at `manageOptionsPermission` and that the four reads (list, resolve, single-GET, usage) are byte-unchanged (still `editPostsPermission`). A raised read is a Critical finding (breaks the legitimate app — the spec's hard constraint). The clipboard routes and `render-content` live in the free plugin and should not appear in this diff at all — flag any edit to the free `RestController.php` as an out-of-scope change.
- **Seam quality.** `manageOptionsPermission()` mirrors `editPostsPermission()` in shape and carries the `MUST be manage_options` guard comment idiom. Flag three inline closures where one shared method was expected.
- **Test completeness (acceptance-criteria).** Both halves are pinned for all three writes (editor→403 AND admin→200) AND the positive reads-still-accept-`edit_posts` test exists. A 403-only test set is an incomplete acceptance gate — flag it.
- **Migrations/apply decision.** The handoff records an explicit decision (added the object check, or the redundancy rationale). A silent skip is a finding.
- **No React/TypeScript touched** (A5). Any `.ts`/`.tsx` change is a scope violation — flag it.

## Output

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` — status per check (`type-check`/`lint`/`build` = `not-applicable`; `test` + `browser` per outcome), verbatim error output for any failure, browser checkpoints with absolute screenshot paths, qualitative feedback, and the verdict. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
