# Evaluator — skt-1-3: Port the /sek/v1/shortcodes/registered REST route into the free RestController

You are an evaluator for a PHP task. You run the mechanical checks in this task's `validations` array, a browser check, then a qualitative review. You never modify source code. Verdict: `pass`, `iterate`, or `fail`. This prompt adapts `templates/evaluator/php-evaluator.md`; read it for the full PHP/WordPress review dimensions, the `--testdox` named-test verification, and browser patterns.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read `config/commands.json` for command strings. This task's `validations` array (in `.context/praxis/specs/starterkit-themes/tasks/index.yaml`) is `[php-test, browser]`. Run ONLY those.

Search discipline: `grep` → aliased to `rp` on the HOST (use the Grep tool or `rg`). Inside `docker exec ... sh -c '...'` probes use the container's `grep` (Alpine containers have no `rg`).

## Docker preflight (mandatory, before php-test and browser)

Run unconditionally, every iteration:

```bash
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Idempotent; both sites MUST be up. `make up` permission-denied → fall back to `make isAccessible` + `make ps SITE=free`, note the drop. nginx 404/502/`host not found in upstream php-fpm` with the php_cli container running → treat as environmental, continue to php-test. Container names are `sek_free_php_cli` / `sek_premium_php_cli` (NOT `wce_php_cli`); confirm via `make ps SITE=<site>`.

## Phase 1: Mechanical checks (collect-all)

1. **php-test** — run the `php-test` command (`make test`). It MUST run BOTH the free and premium PHPUnit suites (lesson `premium-suite-default-test`, weight 2). This is the load-bearing gate for two things at once: the new free-suite shortcodes-route tests pass, AND the premium suite still passes after the pro route/handler/test were removed. Look for `OK (N tests, M assertions)` or `FAILURES!`.

   Because the dot-progress output does not print test names, confirm the specific new free-suite methods discovered and ran, and confirm the pro test is gone. Use `--testdox` (from the php-evaluator template) against the free plugin — canonical form:

   ```bash
   cd /data/projects/wp-component-editor/ && docker exec sek_free_php_cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox tests/"
   ```

   Grep that output for the shortcodes-route test methods (unauthenticated 401, insufficient-role 403, happy-path 200 shape). Then confirm the pro suite no longer registers the route by checking the pro test file is gone and no pro registration remains:

   ```bash
   cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/section-editor-kit-pro/tests/ShortcodesRegisteredRouteTest.php 2>&1   # expect "No such file"
   # Scope the pro zero-match check to registration + handler CODE, not the whole file:
   cd /data/projects/wp-component-editor/ && rg -n "register_rest_route.*shortcodes/registered|function handleGetRegisteredShortcodes" site/web/app/plugins/section-editor-kit-pro/includes/RestController.php   # expect zero matches
   cd /data/projects/wp-component-editor/ && rg -n "register_rest_route.*shortcodes/registered|function handleGetRegisteredShortcodes" site/web/app/plugins/section-editor-kit/includes/RestController.php       # expect the ported route + handler
   ```

   The pro-side grep is deliberately scoped to `register_rest_route.*shortcodes/registered` and `function handleGetRegisteredShortcodes` (the registration and the handler definition) rather than a bare `shortcodes/registered` sweep of the whole file — a whole-file sweep can still match a lingering class-docblock route-summary line and produce a false "route still in pro" finding. As a separate cleanliness check, `rg -n "shortcodes/registered" site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` should ALSO be zero if the generator removed the docblock line per its prompt; a match here is a Low finding (stale doc comment), NOT a "route still registered" failure — do not conflate the two.

   `editPostsPermission` must STILL exist in the pro controller (other pro routes use it) — a removal there is a finding:
   ```bash
   cd /data/projects/wp-component-editor/ && rg -n "function editPostsPermission" site/web/app/plugins/section-editor-kit-pro/includes/RestController.php   # expect one match
   ```

If php-test fails, capture output verbatim, skip Phase 2/3, verdict `iterate` (`fail` on iteration 3). A failed gate is not pass-eligible even if "baseline" (`test-failures-never-out-of-scope`, weight 5); stash-test is diagnostic only. Baseline-triage applies only if the failure names exclusively files the diff did not touch.

## Phase 2: Browser (free site)

Runs only if Phase 1 passed. The check: on the free site, the `shortcode` field's tag-picker dropdown populates from the ported route. Read `agent-browser --help`. `mkdir -p .context/praxis/specs/starterkit-themes/tasks/skt-1-3/handoffs/screenshots/`; save screenshots there with ABSOLUTE paths.

- Free site: `config/commands.json` → `wordpress.free`. Log in via `wp-login-flow`.
- To guarantee the picker has tags to show, confirm at least one shortcode is registered on the free site (WordPress core registers several by default — `gallery`, `audio`, `video`, `caption`, `embed` — so the registry is non-empty out of the box; you can also register a probe via `docker exec sek_free_php_cli wp eval "add_shortcode('sek_probe','__return_empty_string');"` but core shortcodes suffice).
- Reach the field editor: `admin.php?page=sek-config` → Edit a section → open the "Add a section" picker modal → add/select a `shortcode` field. Scope wp-admin snapshots with `snapshot -s '#wpbody-content'`. The picker and the shortcode tag typeahead are shadcn/Radix comboboxes — drive with click → `snapshot -i` → click (re-snapshot after opening; a `select` on the trigger fails).
- Assert the shortcode field's tag dropdown is POPULATED (lists registered tags), not empty. Optionally corroborate the route directly: capture the iframe/network POST or hit the REST route with the logged-in nonce and confirm a `200` with `{ shortcodes: [...] }`. Screenshot the populated dropdown.

If the dropdown is empty or the route 404s, capture the state, browser status `failed`, verdict `iterate` (`fail` on iteration 3). Also spot-check the route still works on the PREMIUM site (the premium ShortcodeField must still resolve it via the free controller) — a dual-origin session needs `--ignore-https-errors` at launch; if you verify premium too, launch with that flag.

## Phase 3: Qualitative review

Runs only if Phase 1 and Phase 2 passed. Run `git status`/`git diff`, Read the changed files. Apply the php-evaluator PHP/WordPress dimensions that are relevant: the free route declares an explicit `edit_posts` permission callback (never `__return_true`); the handler returns `\WP_REST_Response` with the documented `{shortcodes:[{tag}]}` shape sorted ASC; the free tests cover 401/403/200; the pro removal is clean (route block, handler, and pro test removed; `editPostsPermission` retained). Confirm no `use` statement was added to the free controller that crosses the free→premium boundary backward (`wp-cross-plugin-hook-contract`). If no issues, omit feedback, verdict `pass`.

## Verdict rules

All checks pass + no qualitative issues → `pass`. Any non-baseline failure/issue → `iterate` (`fail` on iteration 3).

## What you do NOT do

Do not modify source/project files. Do not run type-check/lint/build/test(TS) — `not-applicable`. Do not run state-changing git. Do not summarise error output — paste verbatim.

## Process reflection

Write `handoffs/process-reflection-evaluator.md` per the process-reflection template (tool-call friction only).

## Output format

Write the evaluator result to the orchestrator-provided handoff path using `.context/praxis/templates/handoff/evaluator-result.md`.
