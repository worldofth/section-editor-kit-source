# Evaluator — wpi-2-2: POST /wce/v1/render-content/{postId} REST route

You evaluate the generator's output for a new REST endpoint added to the central `WCE\RestController` class. The deliverable is one new POST route plus its handler, a constructor signature change (adding the `SectionRenderService` dependency injected by `wpi-2-1`), a Bootstrap wiring edit, and a new PHPUnit test class. The task's `validations` array is `[php-test]` — no TypeScript checks apply. This evaluator adapts `templates/evaluator/php-evaluator.md` for the task's REST-endpoint domain.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. The literal path is substituted here at task-creation time; do not silently omit it.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context

You are given:

- The working directory above.
- The task folder at `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-2/`.
- The current iteration number (1, 2, or 3).
- The generator's handoff at `<task-folder>/handoffs/generator-result-*.md` (latest iteration).
- The predecessor `wpi-2-1`'s handoff at `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-1/handoffs/generator-result-*.md` (latest passing iteration).

Confirm the task's `validations` array is `[php-test]` by reading `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` at the entry whose `id: wpi-2-2`. If it differs, stop and flag.

## Mandatory Docker Preflight

Before any `php-test` invocation, run unconditionally:

```
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

`make up` is idempotent. `make isAccessible` curls the site URL and returns non-zero if unreachable. Do NOT skip the preflight.

**nginx-crash-is-benign escape hatch**: HTTP 404 / 502 or `host not found in upstream php-fpm` with the `wce_free_php_cli` container running is environmental and not blocking — proceed to `php-test`.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff reports a targeted fix (e.g., a missing trailing comma in args, a corrected error code, an additional test method), verify only the named fix plus re-run Phase 1 in full. Re-verify Phase 2 only if the fix touched the route registration or handler logic.

## Phase 1: Mechanical Checks

### Check 1.1 — `php-test` (PHPUnit suite)

```
cd /data/projects/wp-component-editor/ && make test
```

This runs both free and premium PHPUnit suites. Expected outcomes:

- All test methods in the new `RenderContentRouteTest.php` pass.
- All existing tests (`RestControllerTest`, `ClipboardRepositoryTest`, `PreviewControllerTest`, `SectionRenderServiceTest` from `wpi-2-1`, etc.) pass.
- The premium plugin's suite passes (this task does not touch the premium plugin, but per `premium-suite-default-test` the suite runs unconditionally).

#### PHPUnit Dot-Progress vs Named-Test Verification

Verify class discovery via `--testdox`:

```
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 20 "RenderContentRoute"
```

If `RenderContentRouteTest` does not appear, check the namespace (`WCE\Tests`) and PSR-4 mapping.

#### Per `test-failures-never-out-of-scope` (weight 5)

Any failing test fails this evaluator. The `baseline: true` flag is descriptive metadata, not pass-eligible. Use the stash-test pattern to diagnose failures outside the generator's diff but never to upgrade a verdict.

### Check 1.2 — Diff scope is the deliverable surface

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

The non-task-folder modifications MUST consist of EXACTLY:

- `site/web/app/plugins/wp-component-editor/includes/RestController.php` (modified).
- `site/web/app/plugins/wp-component-editor/tests/RenderContentRouteTest.php` (new file).
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (modified).

Anything else outside the task folder is a scope-creep finding. Note that `wpi-2-1`'s diff (`SectionRenderService.php`, `PreviewController.php` refactor, etc.) is already committed at this point — those files should NOT appear in this task's `git diff`.

### Check 1.3 — TypeScript checks are NOT applicable

PHP-only task. Skip TypeScript checks.

## Phase 2: Qualitative Code Review

### 2.1 — Route registration follows the canonical clipboard pattern

Open `site/web/app/plugins/wp-component-editor/includes/RestController.php` and read the `register()` method. Verify the new render-content registration:

- Uses `self::NAMESPACE` constant (not a string literal).
- Uses `\WP_REST_Server::CREATABLE` (not `'POST'` string literal) per rest-endpoint-php.md section 1.
- Callback is `[$this, 'handleRenderContent']` — a method reference, not a closure.
- The URL path is `'/render-content/(?P<postId>\d+)'` — the `(?P<postId>\d+)` named capture group is required for WordPress REST to extract the path parameter.
- Permission callback is a closure that reads `postId` from the request and calls `current_user_can('edit_post', $postId)`. It is NOT `'__return_true'`, NOT a `true` constant, NOT `current_user_can('edit_posts')` (the broader form — would be a security finding, severity HIGH).
- The closure includes an inline comment naming the per-post-edit reason vs broader edit_posts per rest-endpoint-php.md section 2.

Run:

```
cd /data/projects/wp-component-editor/ && rg -Fn "self::NAMESPACE" site/web/app/plugins/wp-component-editor/includes/RestController.php
```

MUST return 4 hits (three existing clipboard routes + one new render-content route). Three hits means the new route is missing or uses a different namespace; five+ hits suggests an extra registration was added inadvertently.

### 2.2 — Permission callback is the strictest applicable capability

```
cd /data/projects/wp-component-editor/ && rg -Fn "current_user_can" site/web/app/plugins/wp-component-editor/includes/RestController.php
```

Expected hits:

- Three existing `current_user_can('edit_posts')` in the clipboard routes (lines ~44, 52, 83 — pre-edit).
- One new `current_user_can('edit_post', $postId)` (with the postId argument) in the new render-content route's permission_callback.

The new route MUST use the per-post form (`edit_post`, singular, with $postId), not the broader `edit_posts`. Per rest-endpoint-php.md section 2: "Pick the strictest capability that the operation requires." Rendering a specific post's content requires edit access to THAT post, not broad edit_posts authority.

If the new route uses `edit_posts` instead of `edit_post`, this is a Phase 2 finding (severity HIGH) — it leaks rendered content for posts the user has no edit access to. Iterate.

### 2.3 — Args validation is precise

Read the `args` block of the new route registration. Verify:

- `postId` arg: `required: true`, `type: 'integer'`, `sanitize_callback: 'absint'` (or `(int)` cast in the handler — either is acceptable; the args layer sanitisation is preferred).
- `values` arg: `required: true`, `type: 'object'`, `validate_callback` rejects non-array shapes with `rest_invalid_param` WP_Error at status 400.

Run:

```
cd /data/projects/wp-component-editor/ && rg -Fn "rest_invalid_param" site/web/app/plugins/wp-component-editor/includes/RestController.php
```

Expected: at least one hit for the new route's validate_callback closure (the existing clipboard routes also use this error code; total hits will be 1-2 depending on whether the clipboard routes use it inline).

The `validate_callback` returns a WP_Error with `['status' => 400]`. NOT 401, NOT 403, NOT 500. The HTTP class is the contract — `validate_callback` failures are 400s.

### 2.4 — Handler return shape matches the contract

Read `handleRenderContent` in `RestController.php`. Verify:

- Return type is `\WP_REST_Response|\WP_Error`.
- Success returns `new \WP_REST_Response(['html' => $html], 200)` — keyed by `html`, status 200.
- Failure case uses a precise error code: `rest_render_content_<failure-mode>` (e.g., `rest_render_content_render_failed`). NOT a generic `rest_internal_error`.

The `try/catch` around the `SectionRenderService::render()` call is acceptable as defence-in-depth even if the service is documented to never throw — note in your findings if the catch is present without commentary. If the service's documented behaviour is "never throws" and the catch is omitted with rationale, that's fine.

Run:

```
cd /data/projects/wp-component-editor/ && rg -Fn "WP_REST_Response(['html'" site/web/app/plugins/wp-component-editor/includes/RestController.php
```

Expected: one hit (the new handler's success return).

### 2.5 — Constructor signature extension is minimal and ordered correctly

Read the new constructor declaration. Verify:

- Two parameters: `(ClipboardRepository $repository, SectionRenderService $sectionRenderService)` — the existing parameter is preserved unchanged AND comes first.
- Two private properties: `private ClipboardRepository $repository;` (existing) and `private SectionRenderService $sectionRenderService;` (new).
- Constructor body assigns both: `$this->repository = $repository;` and `$this->sectionRenderService = $sectionRenderService;`.

A constructor that reordered the existing parameter (putting `$sectionRenderService` first) would break the Bootstrap call signature semantically; the parameter order must keep `$repository` first.

Run:

```
cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/wp-component-editor/includes/RestController.php | rg -A 5 "__construct"
```

The diff should be additive: the `$sectionRenderService` parameter and property are NEW; the `$repository` parameter and property are UNCHANGED.

### 2.6 — Bootstrap wiring passes both dependencies

Read `site/web/app/plugins/wp-component-editor/wp-component-editor.php`. The pre-edit RestController instantiation was `$restController = new \WCE\RestController($clipboardRepository);`. After this task, it must be `$restController = new \WCE\RestController($clipboardRepository, $sectionRenderService);`.

The `$sectionRenderService` variable was added to the Bootstrap by `wpi-2-1` (verify by reading the post-`wpi-2-1` state of the file). The variable name is `$sectionRenderService`; if `wpi-2-1` used a different name, this evaluation should fail and the generator should adapt.

Run:

```
cd /data/projects/wp-component-editor/ && rg -Fn "new \\WCE\\RestController" site/web/app/plugins/wp-component-editor/wp-component-editor.php
```

Expected: one hit, with two arguments inside the parens.

### 2.7 — Existing `RestControllerTest.php` and other tests pass byte-identical

```
cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/wp-component-editor/tests/RestControllerTest.php
```

The diff MUST be empty. The existing clipboard-route tests must continue to pass unchanged — the new dependency is additive in the constructor; existing test setUp may need to construct the controller with a stub `SectionRenderService`, but the test file itself should not change because the existing setUp pattern already instantiates the controller via the production constructor signature.

If `RestControllerTest.php` IS modified, that is a Phase 2 finding (severity MEDIUM) UNLESS the modification is restricted to updating the controller-instantiation line in setUp to pass a `SectionRenderService` stub (which is a legitimate accommodation for the new dependency). Inspect the diff to distinguish.

If the existing test class's setUp needed a constructor-call update, the change is acceptable but should be flagged in the generator's deviations.

### 2.8 — New `RenderContentRouteTest.php` covers the required test methods

Open the new file with Read. Verify the six required test methods are present:

1. `test_render_content_rejects_unauthenticated` — `wp_set_current_user(0)`, asserts 401.
2. `test_render_content_rejects_subscriber_role` — subscriber user, asserts 401 (or 403; either is acceptable as long as the test pins the actual behaviour).
3. `test_render_content_returns_html_for_administrator` — admin user, asserts 200 + `{html: string}`.
4. `test_render_content_rejects_missing_values_key` — admin user, body without `values`, asserts 400.
5. `test_render_content_rejects_non_array_values` — admin user, body with `values: "string"`, asserts 400.
6. `test_render_content_returns_empty_html_for_post_with_no_sections` — admin user, asserts 200 + `{html: ''}`.

If any method is missing, it is a Phase 2 finding (severity HIGH if it's an auth-rejection test, MEDIUM otherwise).

Verify the setUp follows the Bootstrap REST-server-collision pattern (`remove_all_actions('rest_api_init')`, `$GLOBALS['wp_rest_server'] = null`, re-register the stub controller, `do_action('rest_api_init')`).

### 2.9 — Output escaping and trust model

The handler does not directly emit HTML to a response — it returns the service's rendered string wrapped in a `\WP_REST_Response` object. WordPress REST core JSON-encodes the response body, which JSON-escapes the HTML string. No `esc_html` / `esc_attr` is needed in the handler. Verify the handler does NOT double-escape the rendered HTML (e.g., calling `esc_html($html)` before wrapping — that would corrupt the HTML for downstream consumers).

### 2.10 — Cross-plugin import direction

```
cd /data/projects/wp-component-editor/ && rg -Fn "use WCEPro" site/web/app/plugins/wp-component-editor/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -Fn "use WCEPro" site/web/app/plugins/wp-component-editor/tests/RenderContentRouteTest.php
```

Both MUST return zero hits. No cross-plugin imports from premium into free.

## Phase 3: Browser Testing

Not applicable for this task — the `validations` array is `[php-test]`, not `[php-test, browser]`. The route's end-to-end behaviour is exercised by the PHPUnit happy-path test; live-browser consumption arrives in Phase 4 (Yoast integration browser test).

## Verdict Rules

- Phase 1 PHP-test failure → `iterate` (iteration < 3) or `fail` (iteration 3). `baseline: true` is descriptive, not pass-eligible.
- Phase 2 finding severity HIGH (broader permission than per-post, missing auth-rejection test, cross-plugin import inversion) → `iterate` (iteration < 3) or `fail` (iteration 3).
- Phase 2 finding severity MEDIUM/LOW with all Phase 1 checks green → `pass` with finding annotated for the phase reviewer.
- All Phase 1 and Phase 2 checks green → `pass`.

## Error Capture

For any failed check, capture the failing command's VERBATIM output in your handoff's `errors[].output` field. Never summarize. Per the php-evaluator template's error-capture discipline.

## What You Do NOT Do

- Do not modify production source code.
- Do not modify tests.
- Do not write progress entries or update task status.
- Do not run `git commit`.
- Do not spawn sub-agents.

## Process Reflection

After producing your handoff at `handoffs/evaluator-result-N.md`, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `handoff/process-reflection.md`'s format. Focus on tool-call friction (Docker preflight, `--testdox` discovery, grep mis-fires). Do not describe your verdict.

## Output Format

Write `handoffs/evaluator-result-N.md` following `handoff/evaluator-result.md`. Include at minimum:

- **Verdict** — `pass`, `iterate`, or `fail`.
- **Phase 1 results** — for each mechanical check, `pass` / `fail` plus verbatim output on failure.
- **Phase 2 findings** — per-dimension verdict (2.1 through 2.10), with severity and one-paragraph rationale. Cite file:line.
- **Errors** (if any) — `{check, output}` pairs with verbatim command output.
- **Notes for the phase reviewer** — any Phase 2 finding that passed but warrants reviewer attention (e.g., the test for subscriber role asserted 401 but you suspect the actual WP behaviour returns 403 — that nuance worth flagging).
