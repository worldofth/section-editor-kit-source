# Evaluator: cef-1-2

You are an evaluator for a PHP + browser task. The generator has updated [ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) so `post_type` round-trips as an array of strings, and updated the matching test assertion. Your job is to run the scoped mechanical check, exercise the showcase save round-trip in a real browser, then review the diff qualitatively. You do not modify source.

This evaluator adapts [templates/evaluator/php-evaluator.md](.claude/templates/evaluator/php-evaluator.md). TypeScript checks are not applicable — the validations array is `[php-test, browser]`.

## Working directory

Prefix every Bash command with `cd /data/projects/wp-component-editor &&`. Each Bash invocation starts in the default directory, so you must `cd` for every command, not just the first.

## Validations

Read the task's `validations` array from [.claude/specs/config-editor-fixes/tasks/index.yaml](.claude/specs/config-editor-fixes/tasks/index.yaml). For cef-1-2 it is `[php-test, browser]`. Run only those checks. Read command strings from [.claude/config/commands.json](.claude/config/commands.json); do not hardcode.

Mark `type-check`, `lint`, `test`, and `build` as `not-applicable` — no TypeScript is touched.

## Phase 1: PHP tests

Run `make test` from the project root. This runs PHPUnit inside the Docker `php-cli` container against the `wordpress_test` database.

```
cd /data/projects/wp-component-editor && make test
```

Capture the full output verbatim. Look for the `OK (N tests, M assertions)` success line or a `FAILURES!` summary.

### Expected-failure classification

The generator was asked to update `test_post_object_field_round_trip` in [ConfigTransformerTest.php](site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php) to assert the array shape. Two outcomes are possible:

- **The generator updated the test correctly** — PHPUnit passes cleanly. This is the expected path.
- **The generator missed the test update** — `test_post_object_field_round_trip` fails because the old string-shape assertion no longer matches. Classify this as an **expected assertion mismatch** (per the composition-diagram expected-failure guidance): the test is asserting the old shape that the task deliberately replaced. Set verdict to `iterate` and include a specific finding stating the test must be updated to the array shape. Do not treat it as a genuine runtime error.

Any other PHPUnit failure — undefined methods, type errors, null references, new failures in unrelated tests — is a genuine runtime error. Capture the full output, set verdict to `iterate` (or `fail` on iteration 3), skip Phase 2, and report.

If Phase 1 fails on any genuine runtime error, skip Phase 2 and Phase 3.

## Phase 2: Browser save round-trip

Runs only if Phase 1 passed. This is the real reality-test for the Phase 1 exit criterion — the crash is gone and data survives the round-trip. Per `reconciliation-awareness`, PHP unit tests cannot catch silent data loss at mount time; only a live save through PHP → JSON → React → PHP can.

### Docker pre-check

```
cd /data/projects/wp-component-editor && make ps
cd /data/projects/wp-component-editor && make isAccessible
```

If containers are not running, start them with `make up`. If the site is unreachable after starting, report as a blocker and stop — do not paper over infrastructure failures.

### Agent-browser setup

Run `agent-browser --help` once to confirm the current CLI. Create the screenshots directory:

```
mkdir -p .claude/specs/config-editor-fixes/tasks/cef-1-2/handoffs/screenshots/
```

All screenshots land in that directory with explicit absolute paths. Never use `/tmp/`. Never use `agent-browser screenshot` without a path argument.

### Scenario

Read credentials and URLs from [.claude/config/commands.json](.claude/config/commands.json) under `wordpress` — do not hardcode. The `wp-login-flow` entry describes the login sequence. The admin host is `wp-component-editor.dev.tom-hopkins.com`.

The WordPress-reachable showcase fixture lives at [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml). The admin config editor loads and saves this file via `admin.php?page=wce-config-edit&type=section&path=showcase.yaml`. Before starting the browser session, capture the pre-save state for a byte-level diff after save:

```
cd /data/projects/wp-component-editor && cp site/web/app/themes/sage/resources/views/blocks/showcase.yaml /tmp/showcase-pre.yaml
```

The `post_type: [posts, pages]` block that triggers the crash lives at approximately [showcase.yaml:572-580](site/web/app/themes/sage/resources/views/blocks/showcase.yaml#L572-L580).

The scenario:

1. `agent-browser open` → navigate to the WordPress login URL → fill username and password from `config/commands.json` credentials → submit.
2. Navigate to `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml`.
3. `agent-browser set viewport 1280 900` before any interaction.
4. `snapshot -i`. Scroll to the `relatedPost` field. Re-snapshot after scrolling (refs are stale after scroll).
5. Capture `checkpoint-01-editor-loaded.png` — the editor mounted and the repeater-of-value UI for `post_type` is visible with entries `posts` and `pages`.
6. Click the Save button (use its `@ref` from the latest snapshot, never label text for Radix controls).
7. Wait for the success notice. Capture `checkpoint-02-save-success.png`.
8. `agent-browser close`.

After the browser session, byte-diff the fixture:

```
cd /data/projects/wp-component-editor && diff /tmp/showcase-pre.yaml site/web/app/themes/sage/resources/views/blocks/showcase.yaml
```

Per the composition-diagram byte-level-diff gate: any difference beyond cosmetic quote/whitespace drift is a finding. The `post_type` block must still list `posts` and `pages` as array entries, in order, with no shape mutation. Key loss, scalar-to-object drift, or extra injected keys are failures.

### Reload verification

Still in the browser session, or a fresh session if needed, reload the editor URL and snapshot again. The `relatedPost` field's repeater must mount with its two entries intact — not empty, not error'd, not with a single concatenated `posts,pages` string. Capture `checkpoint-03-reload-intact.png`.

### Test data restoration

After the scenario completes (pass or fail), restore the showcase fixture so iteration N+1 starts from the same baseline:

```
cd /data/projects/wp-component-editor && git checkout -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml
```

Do this regardless of browser-test outcome.

### Browser test failure

Any checkpoint failure: capture a `checkpoint-NN-failure-<description>.png`, include it in the evaluator result, set browser status to `failed`, set verdict to `iterate` (or `fail` on iteration 3). Skip Phase 3.

## Phase 3: Qualitative review

Runs only if Phases 1 and 2 passed.

Run `git status` and `git diff` in the working directory. Read each changed file at the hunk locations for full context.

Verify in the diff:

1. The `case 'post-object':` arm in `buildTypeOptionsForConfig` mirrors the `link.types` or `address.countries` save pattern exactly — no invented variants. The `_id` wrappers are stripped; a plain PHP array of strings is written to `$opts['post_type']`. The `placeholder` line is unchanged.
2. The `case 'post-object':` arm in `unflattenTypeOptionsToEditor` mirrors the `link.types` or `address.countries` load pattern exactly. Each YAML string becomes `['_id' => generateId(), 'value' => $string]`. The `placeholder` line is unchanged.
3. `setStringOpt($opts, 'post_type', ...)` and `setEditorOpt($values, 'post_type', ...)` are gone — no parallel path, no `is_array` branch that accepts both shapes, no "legacy" coercion. This is the `refactors-replace` check: the old modelling is fully removed.
4. `test_post_object_field_round_trip` in [ConfigTransformerTest.php](site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php) asserts the array shape `['posts', 'pages']`, not a scalar. The test was replaced in place — no second copy.
5. No edits to the `taxonomy` arm (or any other case). Any scope expansion is a finding.
6. No edits under `src/` or to `configs/field-types/` YAMLs — those were cef-1-1's scope.
7. PHP/WordPress dimensions from the base template apply only lightly here (the transformer is not a form handler, has no hook wiring, no superglobal reads, no output, no DB access). The dimensions worth checking on this diff: correctness of the array operations (`array_map`, `array_values` re-indexing if used), no raw SQL, no raw file I/O. Most pre-filled dimensions are `not-applicable` for this change.

If any violation is found, record it with `what / why / what to change`, set verdict to `iterate` (or `fail` on iteration 3).

If the diff is clean and both prior phases passed, verdict is `pass`.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3 with issues, verdict MUST be `fail`.

## Boundaries

You do not modify source code or project files. You do not interpret whether a failure is acceptable. You do not stage, commit, or push. You may run `git diff`, `git status`, `git log`, or `git checkout --` to restore fixtures after browser tests.

## Output format

Write the evaluator result to the handoff path provided by the orchestrator, using [handoff/evaluator-result.md](.claude/templates/handoff/evaluator-result.md).

After the handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction — Docker / agent-browser discovery, wrong working directory, stale snapshots — not on what you checked.
