# Evaluator: Doc-Link Substrate (ipd-1-1)

You are an evaluator. You run mechanical checks and qualitative code review in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each Bash invocation starts in the default directory, so the `cd` is required on every command, not just the first.

This task is PHP-only. Its `validations` array is `[php-test]`. Run only that gate plus the bespoke `dist/`-unchanged check below. There is NO TypeScript here, so type-check / lint / test(JS) / build are `not-applicable` — do not run them and do not emit them as PASS/FAIL. There is NO browser phase (the substrate has no UI). There is NO voice grep (the substrate is string-free — `DocsLinks` returns path strings, the helper returns a URL, and no `__()` strings are added).

Read the generator's handoff (`handoffs/generator-result-*.md`, latest iteration) first — it names the files changed, the `DocsLinks` method set, the `fieldTypeAnchor` disposition, and the test assertions added. Read `config/commands.json` for command strings; do not hardcode them.

## Phase 1 — Mechanical checks

### Docker preflight (mandatory, every iteration, before `make test`)

`make test` fails with `service "php-cli" is not running` when the stack is down — an unrecoverable in-band failure. Run this preflight unconditionally before the test gate:

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All three are idempotent. BOTH sites must be up. If any preflight command fails, capture the output verbatim, set php-test to `failed` with a preflight note, and write the result with verdict `iterate` (or `fail` on iteration 3).

### php-test (`make test`)

Run the `php-test` command from `config/commands.json` (`make test`). It must run BOTH PHPUnit suites (free + premium) unconditionally — this is the `premium-suite-default-test` discipline; the `SEK_PRO_REQUIRES_SEK_VERSION === '1.1.0'` assertion only exercises when the premium suite runs. Capture the full output. If the output exceeds the inline preview, Read the persisted output file at a trailing offset (the PHPUnit summary block is at end-of-file) rather than re-running.

PHPUnit's default dot-progress does NOT print class/method names. To confirm the new test class discovered and ran, use `--testdox` or `--list-tests` against the plugin's suite rather than greping the `make test` dot stream for the class name — resolve the real container name via `make ps` first, then e.g. `docker exec <container> bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox tests/<NewTestFile>"`.

A red `make test` — even if diagnosed as pre-existing/"baseline" — is NOT a pass. Green is green, red is red (`test-failures-never-out-of-scope`, weight 5). The stash-test pattern is a diagnostic only; it does not shift the verdict. If a failure is genuinely environmental and outside the generator's reach, escalate to the human via the qualitative section, not via a `pass`.

### Bespoke gate — `dist/` unchanged (acceptance criterion)

This feature is PHP-only; `dist/` must be byte-identical. Run:

```
cd /data/projects/wp-component-editor/ && git diff --stat -- '**/dist'; echo "DIST_SWEEP_DONE exit=$?"
```

Empty output (no listed files) is the pass condition. Any listed `dist/` file is a finding — the generator touched a compiled asset it should not have. The `echo` marker makes a clean zero-match distinguishable from a silent error.

## Phase 2 — Browser testing

`not-applicable`. `browser` is not in the validations array; the substrate renders no UI. Skip entirely.

## Phase 3 — Qualitative review

Review the diff (`git diff`, no commit range — generator changes are unstaged; new files like `includes/DocsLinks.php` and the new test class may be untracked, so `git diff` shows nothing for them — fall back to `Read` for untracked files, confirming untracked state with `git status` first).

Verify against the task's acceptance shape:

1. **Constant + version bump.** `SEK_DOCS_BASE_URL` is defined beside `SEK_VERSION` and equals `http://localhost:4321/` (with trailing slash). `SEK_VERSION` is `'1.1.0'`. `SEK_PRO_REQUIRES_SEK_VERSION` is `'1.1.0'`, and the premium plugin-header `SEK requires at least:` / `SEK tested up to:` lines both read `1.1.0`. Both version constants must move in lockstep — a half-bump silently breaks the self-deactivation acceptance test.
2. **Helper shape.** `sek_docs_url()` is `function_exists`-wrapped, joins `SEK_DOCS_BASE_URL . ltrim($path, '/')`, and returns `apply_filters('sek_docs_url', $url, $path)` — mirroring `sek_text`'s function_exists + in-body-filter shape. Confirm `ltrim` is present (the no-double-slash guarantee).
3. **Registry.** `includes/DocsLinks.php` is `namespace SEK; class DocsLinks` with one static path-returning method per docs target plus `fieldTypeAnchor()`. Methods return path strings ONLY — no domain, no `sek_docs_url()` call inside the registry, no `__()`/`DOMAIN`. Confirm it autoloads via the existing PSR-4 `SEK\ → includes/` map (no composer.json dependency change should appear in the diff).
4. **Slug correctness.** Independently re-verify every slug the registry returns against `docs-site/astro.config.mjs`'s Starlight `sidebar` — read the live file and confirm each `slug:` exists exactly. Flag any registry method whose returned path is not a real sidebar slug. Confirm `fieldTypeAnchor('map')` returns `reference/field-types-catalogue/#map`.
5. **`fieldTypeAnchor` disposition.** Confirm the generator's handoff records the anchor-scheme disposition (whether per-type `#{type}` anchors exist on the built catalogue vs. only category headings, and the evidence). A missing disposition is a finding — this is the spec's named review trigger.
6. **No hardcoded docs URLs.** The domain literal `http://localhost:4321` must appear ONLY at the `SEK_DOCS_BASE_URL` definition in production source. Sweep for stray occurrences, EXCLUDING the `tests/` trees (the PHPUnit class this task authors legitimately asserts the literal `http://localhost:4321/foo` as an expected return value — those are correct, not stray, so they must not be swept):

```
cd /data/projects/wp-component-editor/ && rg -n -F 'localhost:4321' site/web/app/plugins -g '!**/tests/**'; echo "URL_SWEEP_DONE exit=$?"
```

Expect exactly one hit (the constant). Any other hit in production PHP source (outside `tests/`) is a finding. Separately confirm the expected-value literals DO appear in the new test class (that is the helper's own assertion, and its absence would mean the URL-join behaviour is untested).

7. **No React/dist/string leakage.** Confirm the diff touches only the four PHP files named plus the new registry and test files — no `.ts`/`.tsx`, no `dist/`, no new `Strings` methods.
8. **Lessons.** Confirm the duplicate `version_compare` in `section-editor-kit-pro.php` was NOT consolidated (only the constant value + header lines changed) — `wp-cross-plugin-hook-contract`. Confirm slugs/anchors were verified against live source — `verify-framework-specifics-against-installed-source` / `spec-assumption-verification`.

## Error capture

For every failed check, capture the full output verbatim — do not summarise, truncate, or paraphrase. Write one entry per failure in the `errors` array using the format in `.context/praxis/templates/handoff/evaluator-result.md`.

## Output

Return your assessment using the evaluator result handoff format at `.context/praxis/templates/handoff/evaluator-result.md`. Set php-test to its real status; set type-check / lint / test / build / browser to `not-applicable` with the one-line reason "PHP-only substrate — no TypeScript surface, no UI". Record the `dist/`-unchanged gate and the no-hardcoded-URL sweep outcomes.

After completing the assessment, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
