# Evaluator — wpi-3-1: wce_text() PHP helper

You evaluate the generator's output for a new PHP helper function (`wce_text`) in the free `wp-component-editor` plugin. The deliverable is one new file (`includes/helpers.php`), one new test class (`tests/HelpersTest.php`), and a `require_once` line in `wp-component-editor.php`. The task's `validations` array is `[php-test]` — no TypeScript checks apply. This evaluator adapts `templates/evaluator/php-evaluator.md` for the task's domain.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. The literal path is substituted here at task-creation time; do not silently omit it. Example:

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && make test
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context

You are given:

- The working directory above.
- The task folder at `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-1/`.
- The current iteration number (1, 2, or 3).
- The generator's handoff at `<task-folder>/handoffs/generator-result-*.md` (latest iteration).

Confirm the task's `validations` array is `[php-test]` by reading `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` at the entry whose `id: wpi-3-1`. If it differs, stop and flag.

## Mandatory Docker Preflight

Before any `php-test` invocation, run unconditionally:

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both `make up` invocations and `make isAccessible` are idempotent. Both sites MUST be up regardless of which suite this task exercises (the `premium-suite-default-test` discipline runs both). `service "php-cli" is not running` is the canonical first-run failure mode — the preflight pre-empts it.

**nginx-crash-is-benign escape hatch**: HTTP 404 / 502 or `host not found in upstream php-fpm` with the `wce_free_php_cli` container running is environmental and not blocking — proceed to `php-test`. Use `cd /data/projects/wp-component-editor/ && make ps SITE=free` to verify the php-cli container is up before proceeding.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff reports a targeted fix (e.g., a missing filter parameter, an additional test method, a `function_exists` guard tweak), verify only the named fix plus re-run Phase 1 in full. Re-verify Phase 2 only if the fix touched the helper's pipeline shape or the `require_once` placement.

## Phase 1: Mechanical Checks

### Check 1.1 — `php-test` (PHPUnit suite)

```
cd /data/projects/wp-component-editor/ && make test
```

This runs both the free and premium PHPUnit suites per the `premium-suite-default-test` discipline. Expected outcomes:

- All six (or more) test methods in the new `HelpersTest.php` pass.
- All existing tests in the suite continue to pass byte-identical with no test-file modifications.
- The premium plugin's PHPUnit suite passes unchanged (this task does not modify the premium plugin).

#### PHPUnit Dot-Progress vs Named-Test Verification

PHPUnit's default dot output does NOT print class names. An empty `grep "Helpers"` against `make test` output is NOT evidence the new test class was skipped. Verify class discovery via `--testdox`:

```
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 12 "Helpers"
```

If `HelpersTest` does not appear in `--testdox` output, the class is not in the suite — check the file's namespace (`WCE\Tests`) and PSR-4 mapping in `tests/bootstrap.php` (or equivalent). The PHPUnit config file (`phpunit.xml` or equivalent) defines which directories the suite discovers.

The six prescribed test method names (per the generator prompt) are:

1. `test_wce_text_expands_registered_shortcode`
2. `test_wce_text_strips_disallowed_tags`
3. `test_wce_text_preserves_form_elements_for_cf7_shape`
4. `test_wce_text_applies_wpce_text_value_filter`
5. `test_wce_text_handles_non_string_inputs`
6. `test_wce_text_returns_empty_string_for_empty_input`

`--testdox` should list each in some sentence-cased form (e.g., "Wce text expands registered shortcode"). A missing method name is a Phase 2 finding (severity HIGH) — the prompt enumerates these as the floor.

#### Per `test-failures-never-out-of-scope` (weight 5)

Any failing test — including pre-existing failures classified as `baseline: true` — fails this evaluator. Do NOT pass with caveats. If a test fails:

- If the failure is in the generator's diff: report it as a Phase 1 finding with verbatim PHPUnit output (the `errors[].output` field).
- If the failure is outside the generator's diff (stash-test pattern): stash the generator's changes (`git stash`), re-run `make test`, compare. If the test fails without the diff, classify the error as `baseline: true` in your handoff — but this is DIAGNOSTIC ONLY. A failed `php-test` is `iterate` (or `fail` on iteration 3) regardless of `baseline` status. Re-apply the stash with `git stash pop` afterwards.
- Per the lesson: green is green, red is red, no yellow.

### Check 1.2 — Diff scope is the deliverable surface

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

The non-task-folder modifications MUST consist of EXACTLY:

- `site/web/app/plugins/wp-component-editor/includes/helpers.php` (new file).
- `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` (new file).
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (modified — one `require_once` added).

Anything else outside the task folder — `.tsx`/`.ts` files, other PHP files in `includes/`, other test files in `tests/`, `composer.json`/`composer.lock`, `package.json`, README edits, premium-plugin files, ANY Sage theme file — is a scope-creep finding. The Blade template sweep is `wpi-3-2`'s deliverable; if `site/web/app/themes/sage/` shows in the diff, that is a HIGH severity scope-creep finding.

### Check 1.3 — TypeScript checks are NOT applicable

This task is PHP-only. Skip `npm run type-check`, `npm run lint`, `npm run test` (Vitest), `npm run build`. Do not run them; if you do, their results have no bearing on the verdict.

## Phase 2: Qualitative Code Review

Read the changes via `cd /data/projects/wp-component-editor/ && git diff`. For iteration 1 the new files appear untracked — use the Read tool against the file paths instead of relying on `git diff` for those.

### Phase 2 dimensions (tuned to this task)

#### 2.1 — Helper file shape and ordering

Open `site/web/app/plugins/wp-component-editor/includes/helpers.php` with Read. Verify:

- The file starts with `<?php` followed by a brief docblock describing the file's purpose.
- An `ABSPATH` guard is present near the top (standard WordPress entry-file discipline).
- The `wce_text` function is wrapped in a `function_exists('wce_text')` guard to prevent redefinition errors.
- The function body's three layers appear in this order:

  ```php
  $rendered = do_shortcode((string) $value);
  $filtered = wp_kses_post($rendered);
  return apply_filters('wpce_text_value', $filtered, $value);
  ```

- The function signature is `function wce_text($value): string` — `$value` is untyped (mixed input intent), the return is `string`.

Ordering matters: if `wp_kses_post` runs BEFORE `do_shortcode`, the shortcode-expanded HTML (which may contain `<form>` and `<input>` elements that survive kses) would be subjected to a kses pass that already-handled the safer source string — wrong precedence semantically, AND it would mean any HTML the shortcode emits goes through kses before it can be inspected by the `wpce_text_value` filter. The `do_shortcode → wp_kses_post → apply_filters` ordering is the spec's contract.

Run:

```
cd /data/projects/wp-component-editor/ && rg -Fn "do_shortcode" site/web/app/plugins/wp-component-editor/includes/helpers.php
cd /data/projects/wp-component-editor/ && rg -Fn "wp_kses_post" site/web/app/plugins/wp-component-editor/includes/helpers.php
cd /data/projects/wp-component-editor/ && rg -Fn "apply_filters('wpce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
```

Each MUST return at least one hit. If any returns zero, the corresponding layer is missing — finding severity HIGH (the helper does not fulfil its contract).

Cross-check the ordering by reading the function body. The line numbers of the three hits above should be ascending in the order do_shortcode → wp_kses_post → apply_filters. Out-of-order is a HIGH finding.

#### 2.2 — Filter name is exactly `wpce_text_value` (NOT `wce_text_value`)

The spec specifies the filter name as `wpce_text_value` with the `wpce` consumer-facing prefix. The plugin uses `wce` internally for class names and constants, but the consumer-facing hook prefix is `wpce` to avoid collision with other plugins.

Run:

```
cd /data/projects/wp-component-editor/ && rg -Fn "'wce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
cd /data/projects/wp-component-editor/ && rg -Fn "'wpce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
```

The first MUST return zero hits. The second MUST return one hit. If the second is zero or the first is non-zero, the filter is misnamed — finding severity HIGH (downstream code that hooks `wpce_text_value` would never fire, OR vice versa).

#### 2.3 — Function existence guard

```
cd /data/projects/wp-component-editor/ && rg -Fn "function_exists('wce_text')" site/web/app/plugins/wp-component-editor/includes/helpers.php
```

Expected: one hit, in an `if` statement wrapping the function declaration. Absence is a Medium finding (a future double-load of `helpers.php` would fatal; this isn't current-call-path-reachable but is defensive hygiene).

#### 2.4 — Non-string input handling

Read the function body. The cast to `(string) $value` is the load-bearing primitive that allows `null`, `int`, `false`, and other non-string inputs to flow through without warnings.

If the generator added explicit type-checks (e.g., `if (! is_string($value)) { return ''; }`) instead of the cast, the behaviour is inconsistent with the prompt's contract (e.g., the test for `wce_text(42)` would return `''` instead of `'42'`). The cast is the right primitive; explicit type-checks-then-return-empty is a Medium finding (different semantics from the test's expected behaviour).

Verify by running the PHPUnit test `test_wce_text_handles_non_string_inputs`. If it fails, the implementation diverges from the prompt's contract — finding severity HIGH.

#### 2.5 — Plugin entry wiring

Read `site/web/app/plugins/wp-component-editor/wp-component-editor.php`. Verify:

- A new line `require_once __DIR__ . '/includes/helpers.php';` is present.
- The new `require_once` is positioned AFTER the autoloader `require_once __DIR__ . '/vendor/autoload.php';` (line 18) and BEFORE the first `new \WCE\...` instantiation (currently line 24).
- No other line is changed in the file (the only modification should be the new `require_once`).

Run:

```
cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/wp-component-editor/wp-component-editor.php
```

The diff should show one inserted line. Anything else — modified instantiation lines, modified hook attachments, reordered statements — is a scope-creep finding (severity HIGH if it changes runtime behaviour, MEDIUM if it is incidental whitespace).

#### 2.6 — Test method coverage of each pipeline layer

Verify each of the six prescribed test methods is present in `tests/HelpersTest.php` AND that each genuinely exercises its named layer (not just a smoke test):

- `test_wce_text_expands_registered_shortcode` — must register a synthetic shortcode in `setUp()` (or in the test body) and assert the helper's output contains the rendered HTML, not the raw `[shortcode]` string.
- `test_wce_text_strips_disallowed_tags` — must assert the output does NOT contain `<script` or the disallowed payload (e.g., `alert(1)`).
- `test_wce_text_preserves_form_elements_for_cf7_shape` — must assert the output preserves `<form`, `<input`, AND attribute content like `name="foo"`. CF7's `<form>` survival is the load-bearing property here.
- `test_wce_text_applies_wpce_text_value_filter` — must register a filter that demonstrably modifies the output (e.g., appends a string), assert the modified output, AND confirm the filter receives both `$filtered` and `$raw` arguments (either via the assertion shape or via a side-channel like `add_filter(...)` with two named parameters).
- `test_wce_text_handles_non_string_inputs` — must pin specific expected outputs for `null`, `0`, `42`, `false` (per the prompt's table).
- `test_wce_text_returns_empty_string_for_empty_input` — must call `wce_text('')` and assert `''` return.

If any of the six is present but doesn't actually exercise its layer (e.g., the kses test just checks the output is a string without asserting the disallowed tag is gone), flag as Medium.

If a test method is entirely missing, flag as HIGH — the prompt's "at least six" is the floor.

#### 2.7 — Existing tests unchanged

```
cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/wp-component-editor/tests/
```

The diff MUST show only the new `HelpersTest.php` file. Any modification to an existing test file (`PreviewControllerTest.php`, `SectionRendererTest.php`, `SectionRenderServiceTest.php`, `RenderContentRouteTest.php`, `RestControllerTest.php`, `bootstrap.php`, `phpunit.xml`) is a scope-creep finding (HIGH severity — the prompt explicitly forbids modifying existing tests).

#### 2.8 — Sage theme untouched

```
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/sage/
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/
```

Both MUST be empty (zero output). The Blade template sweep is `wpi-3-2`'s deliverable. If the generator added a sample `wce_text()` call to `cta-1.blade.php` or similar (perhaps thinking "I'll demonstrate the helper"), that is a HIGH severity scope-creep finding — the sweep is a separate task with its own discipline (`sweep-table-in-handoff` lesson).

#### 2.9 — Cross-plugin direction

```
cd /data/projects/wp-component-editor/ && rg -Fn "use WCEPro" site/web/app/plugins/wp-component-editor/includes/helpers.php
cd /data/projects/wp-component-editor/ && rg -Fn "WCEPro\\\\" site/web/app/plugins/wp-component-editor/includes/helpers.php
```

Both MUST return zero hits. The free plugin must NOT import from the premium plugin. The cross-plugin direction is free→premium for type contracts, never the reverse.

#### 2.10 — Lessons applied discipline

Read the generator's "Lessons applied" section in `handoffs/generator-result-N.md`. The task's `lessons` array is empty per `tasks/index.yaml`. The handoff MUST state the array is empty explicitly. The prompt directs the generator to write something like: "The lessons array is empty for this task. Phase 3's prescribed lessons (acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, sweep-table-in-handoff) are on the dependent task wpi-3-2, not this one."

If the handoff opens with "No lessons were prescribed" without the explicit-empty-array statement, that is a Medium finding (process discipline; the wording is auditable per the templates' enumeration-discipline section).

#### 2.11 — JSON Validity for Config Files

Not applicable for this task — no `tsconfig.*.json` or `package.json` files are touched.

## Phase 3: Browser Testing

Not applicable for this task — the `validations` array is `[php-test]`, not `[php-test, browser]`. Browser validation of the helper happens via the Blade-sweep task `wpi-3-2`, where CF7 shortcodes are pasted into live fields. The generator-evaluator loop here verifies the helper is correct via PHPUnit + qualitative review.

## Verdict Rules

Follow the verdict-rules table from the parent template `templates/evaluator/php-evaluator.md`:

- Phase 1 PHP-test failure → `iterate` (iteration < 3) or `fail` (iteration 3). The `baseline: true` flag is descriptive, not pass-eligible.
- Phase 2 finding severity HIGH (missing pipeline layer, wrong filter name, missing test method, scope-creep into Sage theme or existing tests, cross-plugin import) → `iterate` (iteration < 3) or `fail` (iteration 3).
- Phase 2 finding severity MEDIUM/LOW with all Phase 1 checks green → `pass` with the finding annotated for the phase reviewer.
- All Phase 1 and Phase 2 checks green → `pass`.

## Error Capture

For any failed check, capture the failing command's VERBATIM output in your handoff's `errors[].output` field. Never summarize; never paraphrase. The downstream agent (the generator on iter-N+1, the reviewer at phase boundary) needs the raw text to diagnose.

## What You Do NOT Do

You do not modify any production source code. You verify, audit, and report.

You do not modify tests. You verify they pass; if they fail, capture the output and route to the generator.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run `git commit`. The orchestrator owns commits.

You do not spawn sub-agents.

## Process Reflection

After producing your handoff at `handoffs/evaluator-result-N.md`, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Docker preflight surprises, `--testdox` output anomalies, grep mis-fires, repeated retries. Do not describe your verdict — that belongs in the evaluator result.

## Output Format

Write `handoffs/evaluator-result-N.md` (where N is the current iteration) following the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include at minimum:

- **Verdict** — `pass`, `iterate`, or `fail`.
- **Phase 1 results** — for each mechanical check, `pass` / `fail` plus verbatim output on failure. The `baseline: true` flag accompanies any failure outside the generator's diff (diagnostic only — does not shift the verdict).
- **Phase 2 findings** — per-dimension verdict (2.1 through 2.10, skipping 2.11 as not-applicable), with severity (HIGH / MEDIUM / LOW) and a one-paragraph rationale per finding. Cite file:line where applicable.
- **Errors** (if any) — array of `{check, output}` pairs with verbatim command output.
- **Notes for the phase reviewer** — any Phase 2 finding that passed this verdict but warrants the reviewer's attention (e.g., a tightening of the filter contract that the prompt allowed but downstream consumers may want flagged).
