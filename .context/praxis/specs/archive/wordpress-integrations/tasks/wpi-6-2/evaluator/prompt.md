# Evaluator — wpi-6-2: Premium plugin GET /wce/v1/shortcodes/registered REST route

You are an evaluator. You run PHPUnit mechanical checks, then qualitative code review against the REST endpoint shape. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`

## Context

- Task folder: `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-2/`
- Validations array: `[php-test]`
- Read `.context/praxis/config/commands.json` for canonical command strings.

This task adds a new GET REST route to the premium plugin's `RestController` plus a new PHPUnit test class. PHP-only deliverable; no TypeScript, no browser surface.

## Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Always use the Grep tool or call `rg` directly.
>
> **Literal search**: `rg -F` for literal strings (route patterns with metacharacters like `/` and `?` should be safe but quoted-literal is the canonical shape).

## Working Directory

Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1: Mechanical Checks

### Docker Preflight (Mandatory)

`make test` requires the Docker stack. Run this preflight BEFORE invoking the test command:

```bash
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All three are idempotent. If any fails, capture verbatim output, set the php-test status to `failed` with a preflight-failure note, and proceed to write the result with verdict `iterate` (or `fail` on iteration 3).

### Check 1 — php-test (make test)

```bash
cd /data/projects/wp-component-editor/ && make test
```

`make test` runs both free + premium PHPUnit suites unconditionally (per lesson `premium-suite-default-test`). Capture the full output. The output may be large — if Bash truncates with `output saved to <path>`, use the Read tool with `offset` near end-of-file to capture the summary block (per the Large Output Handling section in `evaluator/prompt.md`).

If `make test` fails, skip Phase 2 (named-test verification) and Phase 3 (qualitative review). Write the result with verdict `iterate` (or `fail` on iteration 3) and stop.

### Check 1a — PHPUnit --testdox named-test verification

PHPUnit's default dot-progress output (what `make test` prints) does NOT confirm individual test method discovery. Per the PHPUnit-Dot-Progress vs Named-Test-Verification section in `evaluator/prompt.md`, confirm the new test class's named methods actually ran:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor-pro && vendor/bin/phpunit --testdox tests/ShortcodesRegisteredRouteTest.php"
```

Expected: each named test method appears as a sentence-case line. If `--testdox` lists zero methods (or fails to discover the file), the test class is not autoloaded — verify the namespace + class name match the premium plugin's PSR-4 mapping.

The expected named methods are (minimum four):

- `Rejects unauthenticated`
- `Rejects subscriber role` (or `Rejects insufficient role` / equivalent)
- `Returns registered shortcodes for editor` (or `Returns expected shape` / equivalent)
- `Returns sorted shortcodes` (or `Returns ascending sorted` / equivalent)

The exact wording is the generator's choice; what matters is that four distinct methods exist and each maps to one of the four required test purposes (unauth 401, insufficient-role 403, happy-path 200, sort-discipline).

If fewer than 4 named methods appear, this is a Phase 3 qualitative finding (incomplete test coverage); the verdict still depends on whether `make test` itself passed.

## Phase 2: Browser Testing

Not applicable — `browser` is not in the validations array. Set browser status to `not-applicable` and skip this phase entirely.

## Phase 3: Qualitative Code Review

Runs ONLY if `make test` passed AND `--testdox` confirmed the named methods.

Run `git diff` to see all changes. Examine for:

### 3a — Route registration shape

Read the new `register_rest_route` block in `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`. Confirm:

- Uses `self::NAMESPACE` (not the string literal `'wce/v1'`).
- `methods` uses `\WP_REST_Server::READABLE` (not the string `'GET'`).
- `callback` is `[$this, 'handleGetRegisteredShortcodes']` (method reference, not a closure).
- `permission_callback` is either `[$this, 'editPostsPermission']` (method reference) or an inline closure with the required Shape B rationale comment (`edit_posts` justification). NOT `'__return_true'` or a constant `true`.
- The block is preceded by a comment block matching the existing convention in the file (route purpose, gate condition, audit-trail reference like `(wpi-6-2)`).

### 3b — Permission callback rationale

Whichever shape was chosen for `permission_callback`, the rationale for `edit_posts` (not `manage_options`) must be visible — either in the inline closure's comment or in the `editPostsPermission` method's existing docblock. The rationale must name WHY editors need this endpoint (the field's tag picker workflow). Without the rationale, the audit trail is incomplete and the choice between `edit_posts` and `manage_options` is invisible to future readers.

### 3c — Handler implementation

Read `handleGetRegisteredShortcodes()`. Confirm:

- Return type is `\WP_REST_Response` (no `|\WP_Error` — this handler has no failure modes).
- Reads from `$GLOBALS['shortcode_tags'] ?? []` (defensive against missing global).
- Calls `sort()` on the keys BEFORE the array_map. Missing sort is a finding — the response order would be non-deterministic and break wpi-6-3's browser-test snapshots.
- Returns `new \WP_REST_Response(['shortcodes' => $shortcodes], 200)` with the explicit 200 status.

### 3d — Response shape correctness

The expected response shape per spec.md Phase 6 Data Models:

```json
{"shortcodes": [{"tag": "name"}, ...]}
```

Confirm via the handler code or via the happy-path test's assertion. Common mistakes to flag:

- `{"shortcodes": ["tag1", "tag2"]}` (flat strings instead of `{tag}` objects) — finding.
- `{"shortcodes": [{"name": "tag1"}, ...]}` (wrong key — `name` instead of `tag`) — finding.
- Missing the outer `shortcodes` key — finding.

### 3e — Test class auth-rejection coverage

`rg -F 'wp_set_current_user(0)' site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php` must return at least one match (the 401 unauth test).

Read the 403 test method's user-creation. Confirm it creates a subscriber (`'role' => 'subscriber'`), NOT an editor. Editor has `edit_posts` capability — using an editor for the 403 probe is incorrect (would return 200). Per `rest-endpoint-php.md` Section 5b, the factory-created role used for the 403 probe must lack `edit_posts`.

### 3f — Test class uses canonical Bootstrap setUp reset

`rg -F 'remove_all_actions' site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php` must return at least one match. The two-line reset (`remove_all_actions('rest_api_init'); $GLOBALS['wp_rest_server'] = null;`) is required to isolate the test class from the real Bootstrap-registered controller. Without it, tests against unconditional routes silently exercise the real controller's handlers.

### 3g — Test fixture lifecycle discipline

The happy-path test that asserts a specific shortcode appears in the response must register the shortcode in `setUp()` via `add_shortcode()` AND clean it up in `tearDown()` via `remove_shortcode()`. Without the cleanup, the test shortcode leaks into sibling tests in the same suite and may cause non-deterministic failures elsewhere.

`rg -F 'add_shortcode' site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php` and `rg -F 'remove_shortcode' [same path]` must each return at least one match.

### 3h — Cross-plugin route-pattern collision verification

Re-run the pre-flight check the generator should have performed:

```bash
cd /data/projects/wp-component-editor/ && rg -F "register_rest_route(self::NAMESPACE, '/shortcodes" site/web/app/plugins/wp-component-editor/
```

Expected: zero matches. If the free plugin has a colliding `/shortcodes/*` registration, this is a Critical finding — the route-pattern collision in the shared `wce/v1` namespace would cause WP_REST_Server's last-registration-wins behaviour to silently override one handler.

### 3i — Constructor signature preserved

Read the existing constructor (around lines 69-79 of `RestController.php`). Confirm it still takes 4 parameters in the same order. The generator was instructed NOT to extend the constructor; a 5th parameter is a Boundaries violation finding.

### 3j — Scope containment

Run `git status`. Expected modified files:

- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (route + handler additions)
- `site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php` (new test class)

Any other modified file (React source, free plugin files, build profiles, vite-plugins/feature-flags.ts) is a Boundaries violation. Flag as Medium-or-High.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| `make test` passed, `--testdox` confirmed methods, no qualitative issues | `pass` |
| `make test` failed, iteration < 3 | `iterate` |
| `make test` failed, iteration = 3 | `fail` |
| `--testdox` shows missing methods OR qualitative issues, iteration < 3 | `iterate` |
| Same, iteration = 3 | `fail` |

No baseline-pass exception (per `test-failures-never-out-of-scope` weight 5).

## Process Reflection

After writing the evaluator result, write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns.

## What You Do NOT Do

- Do NOT modify source code or fix the generator's mistakes.
- Do NOT run `type-check`, `lint`, `test`, `build:free`, `build:premium` — not in the validations array.
- Do NOT run browser tests — `browser` is not in validations.
- Do NOT run git state-changing commands.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
