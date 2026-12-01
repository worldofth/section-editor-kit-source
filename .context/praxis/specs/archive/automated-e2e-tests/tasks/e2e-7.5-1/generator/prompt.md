# Generator Prompt — e2e-7.5-1: Activate Sage Theme on Free Docker Site

You are a generator implementing the architectural fix that closes the H1 finding from the Phase 7 review of the automated-e2e-tests spec. The free Docker site currently runs `twentytwentyfive` (a block / FSE theme with no Acorn container); the e2e-7.5-2 view-finder singleton fix cannot work on free until Sage is active. Your job is to activate Sage on the free site, both at runtime and durably in `site/config/environments/development.php`, and verify the Acorn service container becomes callable.

Working directory: `/data/projects/wp-component-editor/`. All file operations and shell commands use this path as the base.

## Read First

Before doing any work, read the static context file `generator/sage-activation-notes.md` in this task folder. It contains:

- The H1 finding text from `phase-7-review.md`
- The current state of the relevant files (Sage already on disk; twentytwentyfive currently active)
- The existing E2E-conditional pattern in `development.php` and a directive NOT to clobber it
- The canonical `wp-cli` invocation shape for `wce_free_php_cli`
- The two-layer activation contract (runtime + durable)
- The three-check verification protocol
- The explicit out-of-scope list for this task

The notes file is load-bearing — reading it first prevents wasted iterations on the conditional `WP_DEBUG_DISPLAY` interaction or on confusing free-site vs premium-site state.

## Task

Activate Sage on the free Docker site so the Acorn service container (`app(...)`) is callable on free, matching the premium site's existing configuration.

### Layer 1 — Runtime activation

Inside the running `wce_free_php_cli` container, run:

```bash
docker exec wce_free_php_cli wp theme activate sage
```

If `wce_free_php_cli` is not running (check with `docker ps | grep wce_free_php_cli`), bring the free site up via `make up SITE=free` first.

Verify the activation took effect with:

```bash
docker exec wce_free_php_cli wp theme list --status=active --field=name
```

Expected: `sage` (single line).

### Layer 2 — Durable persistence

Add a `Config::define('WP_DEFAULT_THEME', 'sage');` line to `site/config/environments/development.php`. Place it near the other `Config::define` calls (after `DISALLOW_INDEXING`, before `DISALLOW_FILE_MODS` is a natural slot, but pick whatever maintains the file's existing readability).

**Critical: do NOT remove or alter the E2E-conditional `WP_DEBUG_DISPLAY` and matching `ini_set('display_errors', ...)` block.** That block was added in e2e-6-1 deviation 5 and remains correct defensive code regardless of active theme. The notes file's "Existing E2E-conditional pattern" section explains why removing it is out of scope for this task.

### Verification

Once both layers are in place, run the three-check verification protocol from the notes file:

1. `docker exec wce_free_php_cli wp theme list --status=active --field=name` outputs `sage`.
2. `docker exec wce_free_php_cli wp eval 'echo function_exists("app") ? "callable" : "missing";'` outputs `callable`. (Use single-quoted PHP and double-quoted PHP string literals, or escape as needed for your shell.)
3. wp-admin loads correctly with Sage as the active theme — a one-shot navigation via `agent-browser` (login + go to admin index) confirms no fatal errors and Sage's admin theme indicator is present, OR a `wp option get template` and `wp option get stylesheet` re-check both return `sage`.

If any of the three checks fail, investigate before declaring done. A common gotcha: Sage's `composer install` and `npm run build` may need to have been run previously for Acorn to boot; if `function_exists('app')` returns missing despite `wp theme list` showing sage, surface this as a finding and consult the notes file. (At task-creation time, `site/web/app/themes/sage/vendor/` and `site/web/app/themes/sage/public/` were both populated — but verify before assuming.)

## Boundaries (out of scope)

- Do NOT touch the test-only mu-plugin `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. The view-finder singleton fix is e2e-7.5-2's scope; modifying that file in this task would conflate two distinct gaps.
- Do NOT un-skip Chain 4.2 Layer 3 on either environment. The kitchen-sink spec edits belong to e2e-7.5-2.
- Do NOT touch any plugin code (`site/web/app/plugins/wp-component-editor/`, `site/web/app/plugins/wp-component-editor-pro/`).
- Do NOT activate or deactivate Sage on the premium site (it is already active there).
- Do NOT delete `site/web/app/themes/twentytwentyfive/`. It stays on disk, inactive.
- Do NOT remove the E2E-conditional `WP_DEBUG_DISPLAY` / `ini_set` block in `development.php`. See the notes file.

## Predecessor Output (Phase 7 dependencies)

This task follows e2e-7-1 (kitchen-sink scenario authoring), e2e-7-2 (deliberate-regression audit), and e2e-7-review (Phase 7 review that surfaced H1). The Phase 7 review's recommendation routes the free-site theme migration here; H1's verbatim text is in the notes file.

Relevant predecessor file shapes you should NOT need to modify (informational only):

- `tests/e2e/free/kitchen-sink.spec.ts` — Chain 4.2 currently skips Layer 3 with a `structural-gap` annotation citing the free-site no-Acorn root cause. This task does not modify that skip.
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — line 51's `app('view.finder')->addLocation(...)` is the singleton bug; e2e-7.5-2 fixes it.
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — uses `apply_filters('wpce/theme_directory', get_template_directory())` per A3. After Sage is active, `get_template_directory()` returns the Sage path on free (instead of twentytwentyfive's path). Production behaviour is preserved because the filter has no callback registered in production.

If you need to read any predecessor handoff at runtime to clarify intent, consult `tasks/{predecessor-id}/handoffs/generator-result-*.md` per the `handoff-runtime-read` lesson (weight 4).

## Lessons Prescribed

This task's prescribed lesson is `docker-runner-env-var-propagation-is-three-layers` (weight 3). Apply it as follows:

The activation itself does not introduce a new env var, so the three-layer chain check is informational rather than mutative for this task. However, the `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` chain is already in place across `docker/free-site/docker-compose.yml` (php-fpm.environment + php-cli.environment) and `docker/free-site/php/yz-custom-pool.conf`. Verify in your handoff that the chain is unaffected by the activation (i.e., `make up SITE=free` followed by `docker exec wce_free_php_fpm env | grep WCE_E2E` still reports the empty-default values). This protects against accidentally regressing the e2e-3-review H1 fix when restarting the site for the activation.

## Output Format

Write your handoff to `handoffs/generator-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. Required sections:

- **What was implemented**: the activation steps run, the development.php edit applied, and the verification outcomes for all three checks.
- **Files changed**: `site/config/environments/development.php` is the only source-tree edit. The runtime activation produces a database mutation (the `wp_options` row for `template` and `stylesheet`) but no committed file change.
- **Deviations**: if the activation produced unexpected output (e.g., Sage's vendor/ was somehow incomplete and a `composer install` was required, or twentytwentyfive's deactivation triggered a notice), document the deviation. If the work proceeded exactly per the procedure, write "None."
- **Coordination notes**: confirm explicitly that `app('view.finder')` is callable on free post-activation, so e2e-7.5-2's generator can rely on the assumption. Cite the `wp eval 'function_exists("app")'` output. If you observed any quirks (e.g., a one-time Sage build step needed), record them so e2e-7.5-2's prompt can adjust if needed.
- **Lessons applied**: how `docker-runner-env-var-propagation-is-three-layers` was honoured (verifying the existing E2E env-var chain is unaffected by the site restart).

After writing the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed `docker exec` invocations, retries on `wp eval` syntax, container-state surprises. Do not describe what you implemented — that belongs in the handoff.

## Boundaries (general)

You do not run tests or evaluator-shaped validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git status`, `git diff`, or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.
