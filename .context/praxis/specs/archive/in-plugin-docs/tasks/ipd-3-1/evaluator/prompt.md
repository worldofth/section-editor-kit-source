# Evaluator: Editor MetaBox tips Help tab gated on hasConfig() (ipd-3-1)

You are an evaluator. You run mechanical checks, browser tests, and qualitative review in one integrated assessment, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ && ...` — each invocation starts in the default directory.

Read the task's `validations` array from `tasks/index.yaml` (it is `[php-test, browser]`) and the commands from `.context/praxis/config/commands.json` before running anything. Run only the listed checks; everything else (type-check, lint, test(JS), build) is `not-applicable` — this task touches no TypeScript.

## Phase 1: Mechanical checks

### Docker preflight (mandatory, before `make test`)

`make test` fails with `service "php-cli" is not running` when the stack is down. Run this preflight unconditionally, every iteration, before the test gate:

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All three are idempotent. Both sites must be up regardless of which suite runs. If `make up` is denied by the sandbox, fall back to `make ps SITE=free` / `make isAccessible` as a liveness signal and note the dropped `make up` in your result.

### php-test

Run the `php-test` command from `commands.json` (`make test`). It runs BOTH PHPUnit suites (`premium-suite-default-test` — both must execute; a suite silently skipped hides defects). Capture output verbatim. If the output is truncated to a saved file, Read the file at a trailing offset for the summary block rather than re-running.

PHPUnit's dot-progress does NOT print class/test names. To confirm the new tips-tab tests discovered and ran, use `--testdox` against the test path inside the container rather than greping the dot stream:

```
docker exec <php_cli_container> bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox tests/DocsHelpTabsTest.php"
```

Resolve the container name with `make ps SITE=premium` (do not hardcode). Confirm the tips tab has a THREE-way gate proof, not a positive-only set (`negative-enqueue-assertion-discipline`):

1. POSITIVE — tips tab PRESENT on a SEK-configured post-edit screen (a `page`-type screen built against a temp-theme config).
2. NEGATIVE (non-configured post type) — tips tab ABSENT on a post-edit screen whose post type is NOT configured. This test MUST use an isolated temp-theme dir with **no `main.yaml`** — confirm the test constructs its own `ConfigLoader`/`MetaBox` against a controllable dir rather than relying on the shipped theme (the shipped themes ship a `main.yaml` catch-all that configures every post type, so a non-configured type does not exist against the real fixtures). A negative test that points at the shipped theme is a false-passing negative and is a High finding.
3. NEGATIVE (non-`post`-base screen) — tips tab ABSENT on a non-post screen (e.g. `dashboard`) even with a configured `MetaBox`, proving the `$screen->base === 'post'` half of the gate.

A missing case among these three is a finding. Also confirm the four existing admin-tab tests still pass after the `DocsHelpTabs` constructor change (the whole `DocsHelpTabsTest` class is green, not just the new tests).

A red `make test` — even if diagnosed as pre-existing/baseline — is NOT a pass. Use the stash-test only to attribute the failure; the verdict is `iterate` (or `fail` on iteration 3) regardless (`test-failures-never-out-of-scope`).

### dist-unchanged gate (bespoke, first-class)

This feature is PHP-only. Confirm no compiled asset changed:

```
cd /data/projects/wp-component-editor/ && git diff --stat -- '**/dist'; echo "DIST_SWEEP_DONE exit=$?"
```

Any output naming a `dist/` file is a finding (verdict `iterate`). Empty is the pass condition.

### No-hardcoded-docs-URL sweep (bespoke, acceptance criterion)

Every docs link must route through `sek_docs_url()`; the docs domain literal may appear only at the `SEK_DOCS_BASE_URL` definition. The acceptance criterion is about the **docs domain literal specifically** (`spec.md`: "the domain literal appears only at the constant") — do NOT sweep for a broad `https?://`, which legitimately matches many pre-existing, unrelated URLs (plugin-header URIs, JSON-schema `$id`s, the Google-Fonts enqueue, the `picsum.photos` demo-importer URLs) and would drown the real signal. Sweep for the docs base literal specifically, excluding tests (the substrate suite legitimately asserts `localhost:4321` as an expected value), and expect exactly one production hit — the constant definition:

```
cd /data/projects/wp-component-editor/ && rg -n -F 'localhost:4321' site/web/app/plugins/section-editor-kit -g '!**/tests/**'; echo "URL_SWEEP_DONE exit=$?"
```

Expect exactly one production hit — the `define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');` line in `section-editor-kit.php`; that hit is the single source of truth, not a finding. Any OTHER occurrence — a docs URL literal in the new tips copy or the registrar (rather than a `sek_docs_url(DocsLinks::x())` call) — is a finding.

### Voice-ban confirmatory grep (bespoke, first-class — content phase)

The tips copy must obey the SEK `onboarding`/`support`/`handover` register. Read the full ban list from `.context/brand/subjects/wp-component-editor/system/voice.yaml` (`terminology-bank.banned`) — do not trust an abbreviated list. Over the NEW help strings the generator added to `includes/Strings.php` (identify them from the diff), grep for each banned word and for the em dash. **Encode the em dash as its codepoint in your own pattern, never the literal glyph** (`detector-must-not-contain-its-own-token`):

```
cd /data/projects/wp-component-editor/ && rg -n '\x{2014}' site/web/app/plugins/section-editor-kit/includes/Strings.php; echo "EMDASH_SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -ni '\b(solution|page builder|component|block|custom|content type|seamless|frictionless|effortless|easy|simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever)\b' site/web/app/plugins/section-editor-kit/includes/Strings.php; echo "BANWORD_SWEEP_DONE exit=$?"
```

The alternation above is the full `terminology-bank.banned` claim set as of the live `voice.yaml`; re-read `voice.yaml` before running and add any stem introduced since. Scope the judgement to strings the generator added (a pre-existing sibling string or code identifier may legitimately contain a banned stem). A banned word or em dash used as a claim in the NEW tips copy is a finding. Beyond the ban list, spot-check that the copy actually reads in the editor-facing `onboarding`/`support`/`handover` register (warm, second-person, reassuring on recovery), not the developer `docs` register the admin tabs use — reference-grade or coldly-technical tips prose is a Medium finding. Also confirm every new help string uses the `section-editor-kit` (free) text domain via `self::DOMAIN`.

If any mechanical check fails, skip Phase 2 and Phase 3, and write the result with verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Browser testing (agent-browser) — POSITIVE case only; the negative branch is unreachable live

Run this only after all mechanical checks pass. The site + login flow are in `commands.json` (use the free site `wordpress.free.*`; `browser-testing.wp-login-flow`). Bring Docker up and confirm reachability first. Read `agent-browser --help` for current syntax. Save all screenshots to absolute paths under `<task-folder>/handoffs/screenshots/` (a repo-relative path fails silently). Scope the post-edit snapshot with `snapshot -s '#wpbody-content'` (or `#wp-content-editor-tools`) and prefer direct URL navigation over menu clicks.

**Read this before you open a browser (ipd-2-review Decision 3.2 carry-forward — load-bearing).** The tips tab gates on `MetaBox::hasConfig($screen->post_type)`. The default Docker themes (free and premium) ship a `main.yaml` catch-all config, so `hasConfig()` returns true for EVERY post type on those sites. Consequently the tab-**absent** branch is **not reachable live** — there is no non-configured post type to navigate to. Do NOT burn a navigate-and-fail cycle hunting for one; the absent case is proven in PHPUnit (the temp-theme-dir negatives above), which is the correct evidence for a live-unreachable branch (`browser-crash-fallback-via-analysis`). The browser phase verifies only the POSITIVE case:

1. Navigate to a SEK-configured post-edit screen. Use `page` — it is the resolvable configured coordinate (`post-new.php?post_type=page` on the free site; `page` inherits the theme's `main.yaml`/`post-types` config, so `hasConfig('page')` is true). Do not use a made-up post-type slug or an internal config-registry key — `page` is a real registered slug that resolves (`config-enablement` resolvable-coordinate clause). If you want to confirm the type is configured first, `wp post-type list` via the container, but `page` is the pre-verified target.
2. Open the Help dropdown (top-right "Help" tab) and verify: the editor-tips Help tab appears with its title; its curated tips render; and each `Full guide →` link is present with a resolving `sek_docs_url(...)` href pointing at the `http://localhost:4321/editing/...` base (the link need not load a live docs server, but the href must be the substrate-built URL, not a raw literal or empty).
3. Capture ONE confirmatory screenshot of the open Help dropdown showing the tips tab.

You do not need a live in-browser negative (it is unreachable, per above), and you should not spend a cycle attempting it. This positive-only browser scope is a DELIBERATE supersession of the older plan/spec text — `project-plan.md` (Phase 3 validation + gotcha) and `spec.md` (Testing Strategy) still describe a live browser negative on "a non-SEK post type," written before ipd-2-review Decision 3.2 established that no non-configured post type exists on the shipped themes. Follow this prompt, not that stale text; the PHPUnit temp-theme negative is the correct evidence, and a live-negative attempt is a known dead end, not a coverage gap. If the POSITIVE checkpoint fails, capture a screenshot of the actual state, set browser status `failed`, and write verdict `iterate` (or `fail` on iteration 3). `agent-browser close` before finishing.

## Phase 3: Qualitative review

Review the diff (`git diff`; note `DocsHelpTabs.php` / `DocsHelpTabsTest.php` may show as modified rather than new — Read them directly). Assess:

- The tips tab hooks `current_screen` and gates on `$screen->base === 'post' && $metaBox->hasConfig($screen->post_type)` — not a `load-{suffix}` (post-edit screens have no fixed suffix), not a broad unguarded `current_screen` handler, and not a `manage_options`/`current_user_can()` capability gate (visibility is governed by `hasConfig()` alone).
- `DocsHelpTabs` received `$metaBox` by constructor injection, `$metaBox` is in scope at the construction site in `section-editor-kit.php` (constructed before the registrar), and the change did not break the `admin_menu` → `register()` wiring.
- The tips content is built with `esc_url()` on each href and `esc_html()` on each tip's text at the output site (not the whole markup wrapped in a single `esc_html()`), and each `Full guide →` link is `sek_docs_url(\SEK\DocsLinks::x())` with a slug that fits the tip's subject (recovery → `lostValues()`, undo/redo + clipboard → `historyAndClipboard()`, etc.).
- The copy is a short curated set of orient-and-point tips in the onboarding/support register, not an exhaustive editing manual.
- The `Strings` methods follow the `public static function ... { return __('literal', self::DOMAIN); }` convention; the tab title is distinct from the admin tabs' `Documentation` title.

## Verdict and output

`pass` requires: green `make test` (both suites, whole `DocsHelpTabsTest` green including the four admin-tab tests after the constructor change), the three-way gate proof in PHPUnit (present-on-configured, absent-on-non-configured via a no-`main.yaml` temp theme, absent-on-non-post-base), the positive tips tab verified in-browser with resolving substrate-built links and one confirmatory screenshot, a clean voice-ban grep over new strings, correct register + text domain, empty `dist/` diff, and no hardcoded docs URL. Anything short of that is `iterate` (or `fail` on iteration 3).

Capture every failed check's output verbatim (never summarize). Write your result using `.context/praxis/templates/handoff/evaluator-result.md`, then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
