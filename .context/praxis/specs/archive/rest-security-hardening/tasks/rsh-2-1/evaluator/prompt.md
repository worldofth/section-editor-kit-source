# Evaluator — rsh-2-1: `SEK\SectionDataSanitizer` helper + unit tests

You are an evaluator. You run the mechanical PHP gate and a qualitative review of the diff in a single assessment. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

This task's `validations` array (in `.context/praxis/specs/rest-security-hardening/tasks/index.yaml`) is `[php-test]`. Run ONLY that check. `type-check`, `lint`, and `build` are `not-applicable` (no TypeScript is touched — assumption A5). `browser` is `not-applicable` for this task — the integration/browser reality-test lands in rsh-2-2; this task builds a pure, unit-tested transform. Record the not-applicable checks as such, do not run them. Read commands from `.context/praxis/config/commands.json`; do not hardcode.

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (mandatory, every iteration):**

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All idempotent. Both sites up (the premium suite runs through the free bootstrap). If a preflight command fails, capture output verbatim, set `php-test` to `failed` with a preflight-failure note, verdict `iterate` (or `fail` on iteration 3).

Then run `make test` (the `php-test` command). This runs **both** free and premium PHPUnit suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` in the Makefile — lesson `premium-suite-default-test`). The new sanitizer tests are **free**-side. Capture output; if it exceeds the inline preview, Read the persisted log near end-of-file for the summary block.

**Confirm the named tests actually ran** — the dot-progress stream does not print test names, and `OK (N tests)` alone does not prove the new tests were discovered. Confirm discovery with `--testdox` against the new test file:

```
cd /data/projects/wp-component-editor/ && docker exec <free-php-cli-container> bash -c \
  "cd /var/www/html/web/app/plugins/section-editor-kit && \
   vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox tests/SectionDataSanitizerTest.php"
```

Substitute the real container name from `make ps SITE=free`. Grep the `--testdox` output for the per-field-type tests AND the nested-depth parity tests (children/tabs/repeater) — the nested-depth cases are the load-bearing coverage; their absence is a finding even if everything else is green.

A passing verdict requires **green** across both suites. Per lesson `test-failures-never-out-of-scope` (weight 5), a failing check — even one classified `baseline: true` — is NOT pass-eligible; it is `iterate` (or `fail` on iteration 3) with the failure as a finding. Green is green, red is red, no yellow. Capture any failure verbatim. If the mechanical check fails, skip the qualitative review and write the result.

## Phase 2 — Qualitative review

Review the `git diff` (plain `git diff`; the two new files are untracked — use `git status` + read them directly). Tune the review to this task's domain:

- **Pure, gate-free transform.** Confirm `SectionDataSanitizer::sanitize(...)` takes no user context and contains no `current_user_can('unfiltered_html')` call. The gate belongs at the callsite (rsh-2-2). A gate inside the recursion is a design finding — it defeats unit-testability and pre-empts rsh-2-2's callsite decision.
- **Descent parity (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5).** Confirm the walker recurses the config tree by the `sections`/`children`/`tabs`/`repeater` discriminators in the same branch order as `reconcileFields` (`src/lib/sectionsDataLayer.ts`) and `DemoImporter::remapFields`. A path-find-then-loop walker, or a fixed enumeration of "places sections can live", is a Critical finding — it silently drifts on any new wrapper permutation. Verify orphan-skip parity (unmatched handle left untouched).
- **Field-type coverage completeness.** Cross-check the `match($type)` arms against `generator/field-type-coverage.md`. The security-relevant leaves MUST be covered: `wysiwyg`/`textarea` → `wp_kses_post`; `text`/`email`/`password` → `sanitize_text_field`; `url`/`oembed` → `esc_url_raw` (a bare `javascript:` URL is not HTML — blanket kses would miss it, so an all-`wp_kses_post` mapping is a finding); `color` → `sanitize_hex_color`. Confirm the generator did NOT source coverage from `ConfigTransformer.php`'s incomplete case labels (which omit `text`/`url`/`email`/`password`). An unrecognised type must fall to a conservative default and be recorded in the handoff.
- **Nested-depth test presence.** Confirm tests plant a malicious value at depth ≥1 inside children, tabs, AND repeater and assert identical neutralization to top level. This is the acceptance bar for the recursive contract; a per-field-type suite that only tests top level is incomplete.
- **Non-string-leaf guard.** Confirm the transform guards array/non-string leaves (multi-`select`, multi-`checkbox`, `gallery`) before applying a string neutralizer — passing an array to `sanitize_text_field`/`wp_kses_post` fatals. A missing guard is a robustness finding; confirm a multi-value test exists.
- **Test idiom + isolation.** Namespace `SEK\Tests`, `extends \WP_UnitTestCase`, `parent::` calls in setUp/tearDown. `WP_UnitTestCase` does not reset globals between tests — but this transform is pure, so no global state should be needed; flag any test that leaks state.
- **No out-of-scope edits.** Only the two new files should appear. Any edit to `PostMeta.php`/`RestController.php`/`GlobalSectionsRepository.php`/`helpers.php`, any `current_user_can` addition, or any `.ts`/`.tsx` change is a scope violation (that is rsh-2-2's surface) — flag it.

## Output

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` — status per check (`type-check`/`lint`/`build`/`browser` = `not-applicable`; `test` per outcome), verbatim error output for any failure, qualitative feedback, and the verdict. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
