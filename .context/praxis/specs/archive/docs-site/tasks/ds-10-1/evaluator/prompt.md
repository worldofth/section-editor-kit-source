# Evaluator — ds-10-1: Gate the edit-screen takeover on hasConfig()

You are an evaluator for a PHP-only plugin change with a live browser gate. This prompt
**adapts `.context/praxis/templates/evaluator/php-evaluator.md`** — read that template and
follow its Docker preflight, mechanical-check discipline, baseline-triage stash-test, error
capture (verbatim, never summarised), PHP/WordPress qualitative dimensions, verdict rules,
and process-reflection instructions **verbatim**. This prompt only binds the phases to this
task. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&`. The task's `validations` is `[php-test, browser]`.

## Phase 1 — Mechanical (php-test)

Run the Docker preflight from the template (`make up SITE=free`, `make up SITE=premium`,
`make isAccessible`; honour the permission-denied and nginx-benign escape hatches), then run
`php-test` (`make test` from `commands.json`, run from the project root). `make test` runs
BOTH the free and premium suites — confirm both ran (`premium-suite-default-test`); do not
accept a run that silently skipped the premium suite. Look for `OK (N tests, M assertions)`
vs `FAILURES!`. Mark `type-check` / `lint` / `build` **not-applicable** (PHP-only).

Use `--testdox` to confirm the paired regression tests exist AND ran by name — the aggregate
`OK (N)` count cannot prove a specific named test is present:

```bash
cd /data/projects/wp-component-editor/ && docker exec sek_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox tests/MetaBoxTest.php tests/PluginActivationTest.php"
```

Confirm the testdox output lists BOTH a positive case (configured post type → takeover) and
a NEGATIVE case (unconfigured type, no `main.yaml` → native editor retained). A test file
that added only a positive assertion is an `iterate` finding — the negative case is the
load-bearing half of `negative-enqueue-assertion-discipline`. Also confirm the
`PluginActivationTest.php` assertions were updated (no surviving assertion that the filter is
`__return_false`, no surviving unconditional `apply_filters(...) === false`).

Per `test-failures-never-out-of-scope`, a red suite is never a pass. Run the baseline
stash-test only if every failing test names files the diff did NOT touch; a failure naming
`MetaBox.php` / `section-editor-kit.php` / the two test files is diff-caused and must be
fixed, not baselined.

## Phase 2 — Browser road-test (VERIFY the recorded reproduction; do NOT re-run)

The `[browser]` gate here is the generator's recorded agent-browser reproduction on the free
showcase (`live-user-reproductions-belong-to-agent-browser-not-playwright`). Docker /
agent-browser are not assumed available to a dispatched evaluator and re-running conflates
roles — so VERIFY the generator's recorded evidence rather than re-execute. (This does not
contradict Phase 1's Docker preflight: Phase 1 runs PHPUnit through `docker exec` into the
php-cli container — covered by the php-evaluator permission-denied / nginx-benign escape
hatches — whereas the agent-browser browser automation this phase would otherwise need is the
surface a dispatched evaluator may auto-deny. Different mechanisms; only the agent-browser one
is assumed-unavailable here.) Confirm the
handoff records BOTH:
- **Positive** — a configured post type (Page on `starterkit-classic`, backed by
  `main.yaml`) where the SEK editor took over (no native/Gutenberg editor), with evidence
  (screenshot / DOM observation).
- **Negative** — a post type with no config and `main.yaml` absent where the NATIVE editor
  was retained (Gutenberg/classic present, not an SEK-only stripped screen), with evidence.

And confirm **fixture isolation**: the recorded `git status --porcelain -- site/` is empty at
task end (any temporary `main.yaml` removal / throwaway post-type config was hand-reverted).
A missing negative reproduction, or a non-empty final `git status -- site/`, is an `iterate`
finding. If agent-browser IS available to you, you MAY spot-check the positive state, but the
primary job is evidence-verification + fixture-clean confirmation.

## Phase 3 — Qualitative review (PHP/WordPress dimensions + gate correctness)

Run `git status` and `git diff`, read each changed file. Apply the template's PHP/WordPress
dimensions (hook wiring & registration order, capability/escaping where relevant). Then
verify the gate specifically:
- The block-editor callback returns the incoming `$use_block_editor` value UNCHANGED for an
  unconfigured post type — not a hardcoded `true`, and not still `__return_false`. It
  consults the SAME `hasConfig()` on the SAME `$metaBox` instance (no second
  config-resolution path).
- `register()`'s `remove_post_type_support` is gated on `hasConfig($post_type)`.
- **`main.yaml` apply-to-all is preserved**: confirm the change did not touch
  `ConfigLoader::getConfigForPostType`'s `main` fallback and did not introduce a per-type
  allowlist that would defeat the catch-all. The gate must still take over EVERY post type
  when a `main.yaml` is present (that is the deliberate apply-to-all), and skip only when
  there is neither a per-type file nor `main.yaml`. A change that breaks the catch-all is an
  `iterate` finding.
- `render()`'s empty-state branch is intact.

## Verdict

`pass` only when: both PHPUnit suites are green (or failures are stash-test-confirmed
baseline and unrelated to the diff), the paired positive+negative tests exist and ran by
name, `PluginActivationTest.php`'s stale assertions were updated, the recorded browser
reproduction demonstrates both the positive takeover and the negative native-editor
retention with fixture isolation clean, and the gate preserves `main.yaml` apply-to-all.
Otherwise `iterate` (`fail` on iteration 3). Capture all failing output verbatim in the
`errors` array per `.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. Write a brief
process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
