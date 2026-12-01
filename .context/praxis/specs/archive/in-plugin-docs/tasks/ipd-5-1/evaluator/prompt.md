# Evaluator: Help & Resources hub submenu (ipd-5-1)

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

All three are idempotent. BOTH sites must be up: `make test` runs both PHPUnit suites unconditionally (`premium-suite-default-test`). This task's tests live in the FREE suite, but the premium suite must still run and stay green — a premium regression from the shared-tips factoring (unlikely, but the free `DocsHelpTabs` is consumed cross-plugin nowhere here — confirm) would otherwise hide. If `make up` is denied by the sandbox, fall back to `make ps` / `make isAccessible` as a liveness signal and note the dropped `make up` in your result.

### php-test

Run the `php-test` command from `commands.json` (`make test`). It runs BOTH PHPUnit suites. Capture output verbatim. If the output is truncated to a saved file, Read the file at a trailing offset for the summary block rather than re-running.

PHPUnit's dot-progress does NOT print class/test names. To confirm the new FREE `AdminPagesTest` hub tests discovered and ran, and that the `DocsHelpTabsTest` regression tests still pass after the shared-tips factoring, use `--testdox` against the test paths INSIDE the free container:

```
docker exec <php_cli_container> bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox tests/AdminPagesTest.php tests/DocsHelpTabsTest.php"
```

Resolve the container name with `make ps SITE=free` (do not hardcode; `sek_free_php_cli` is the convention but confirm). Confirm the test set includes: the `sek-help-resources` submenu registers under `sek-config` with `manage_options`; `renderHelpResourcesPage()` emits a `sek_docs_url(...)`-built link-out href AND at least one editor-tips string; and the existing `DocsHelpTabsTest` editor-tips assertions still pass (the shared-tips factoring must not have changed the MetaBox tab's rendered output).

A red `make test` — even if diagnosed as pre-existing/baseline — is NOT a pass. Use a stash-test only to attribute the failure; the verdict is `iterate` (or `fail` on iteration 3) regardless (`test-failures-never-out-of-scope`).

### dist-unchanged gate (bespoke, first-class)

This feature is PHP-only. Confirm no compiled asset changed:

```
cd /data/projects/wp-component-editor/ && git diff --stat -- '**/dist'; echo "DIST_SWEEP_DONE exit=$?"
```

Any output naming a `dist/` file is a finding (verdict `iterate`). Empty is the pass condition.

### No-hardcoded-docs-URL sweep (bespoke, acceptance criterion)

Every docs link must route through `sek_docs_url()`; the domain literal may appear only at the `SEK_DOCS_BASE_URL` definition in the FREE plugin entry. Unlike ipd-4-1's premium sweep (which expected ZERO hits), the FREE plugin legitimately defines the constant once — so the sweep must confirm EXACTLY ONE production hit, the `SEK_DOCS_BASE_URL` definition in `section-editor-kit.php`, and none in the new hub copy or render method:

```
cd /data/projects/wp-component-editor/ && rg -n 'localhost:4321' site/web/app/plugins/section-editor-kit --glob '!**/tests/**' --glob '!**/dist/**'; echo "URL_SWEEP_DONE exit=$?"
```

The only expected line is the `define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');` in `section-editor-kit.php`. A `localhost:4321` (or any `http(s)://…docs…`) literal in the new `renderHelpResourcesPage()` or in a hub `Strings` method — rather than a `sek_docs_url(DocsLinks::x())` call — is a finding. (Pre-existing non-docs URLs unrelated to this task — e.g. a plugin-header URI, or the `https://schemas.sek/...` JSON-Schema `$id` literals in `AdminPages.php` — are not findings; scope the judgement to the new hub surface.)

### Voice-ban confirmatory grep (bespoke, first-class — content phase)

The new hub help copy must obey the SEK voice registers. Read the full ban list from `.context/brand/subjects/wp-component-editor/system/voice.yaml` (`terminology-bank.banned`) — do not trust an abbreviated list. Over the NEW hub strings the generator added to the FREE `includes/Strings.php` (identify them from the diff), grep for each banned word and for the em dash. **Encode the em dash as its codepoint in your own pattern, never the literal glyph** (`detector-must-not-contain-its-own-token`):

```
cd /data/projects/wp-component-editor/ && rg -n '\x{2014}' site/web/app/plugins/section-editor-kit/includes/Strings.php; echo "EMDASH_SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -ni '\b(solution|page builder|component|block|custom|content type|seamless|frictionless|effortless|easy|simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever)\b' site/web/app/plugins/section-editor-kit/includes/Strings.php; echo "BANWORD_SWEEP_DONE exit=$?"
```

The banword alternation is the `terminology-bank.banned` claim set as of the live `voice.yaml`; before running, re-read `voice.yaml` and add any stem introduced since. Scope the judgement to strings the generator ADDED (the pre-existing `docsEditorTip*()` strings and any unrelated sibling method may legitimately contain a stem; the five shipped tips are ipd-3-1's, unchanged, and out of scope for this finding). A banned word or em dash used as a claim in the NEW hub copy is a finding. Also confirm every new hub string uses the FREE `section-editor-kit` domain via `self::DOMAIN`, not a bare `__()` or the premium domain.

### Slug re-verification (spec review trigger)

The spec names a hard review trigger: re-verify every `DocsLinks` slug the surface consumes against the live `docs-site/astro.config.mjs`. Identify from the diff which `DocsLinks` methods the hub link-outs consume, then confirm each returned slug is present in the live sidebar. For the free-surface set:

```
cd /data/projects/wp-component-editor/ && rg -n 'defining-sections/sek-yml|defining-sections/config-editor|defining-sections/config-and-yaml|defining-sections/field-types|reference/field-types-catalogue|reference/configuration|editing/editing-values|editing/history-and-clipboard|editing/live-preview|editing/lost-values|editing/composing-pages' docs-site/astro.config.mjs; echo "SLUG_VERIFY_DONE exit=$?"
```

Adjust the alternation to exactly the set the generator actually consumed (drop any it did not use; add any it did). A consumed slug absent from the sidebar is a finding.

If any mechanical check fails, skip Phase 2 and Phase 3, and write the result with verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Browser testing (agent-browser)

Run this only after all mechanical checks pass. Use the FREE site (`wordpress.free.*` in `commands.json`; the free domain is `free.sek.dev.tom-hopkins.com`) — the hub ships in the free plugin (it is present on both sites; the free site is its natural home). Login flow is `browser-testing.wp-login-flow`. Bring Docker up and confirm reachability first (`make up SITE=free` / `make isAccessible SITE=free`). Read `agent-browser --help` for current syntax. Save all screenshots to ABSOLUTE paths under `<task-folder>/handoffs/screenshots/` (a repo-relative path fails silently; use `--full <absolute-path>` with the flag BEFORE the path). Scope wp-admin snapshots with `snapshot -s '#wpbody-content'`, and QUOTE any `admin.php?page=...` URL (the bare `?` glob-expands in zsh — `open 'admin.php?page=sek-help-resources'`).

Verify:

1. **The hub submenu exists.** Under the "Config Editor" top-level menu, confirm a "Help & Resources" (or the generator's title) submenu item appears, and open it (`admin.php?page=sek-help-resources`). Unlike the ipd-2-2 empty-state (which needs an unconfigured theme and is unreachable live on the shipped themes), the hub page does NOT gate on `isConfigured()`, so it renders regardless of theme config — no reachability caveat.
2. **Link-outs render and resolve.** Confirm the grouped `Full guide →` link-outs render, and that each href is a substrate-built `sek_docs_url(...)` URL pointing at the `http://localhost:4321/...` base (the link need not load a live docs server, but the href must be the built URL, not a raw literal or empty). Spot-check at least one href per group resolves to the expected DocsLinks path.
3. **Editor-tips list renders.** Confirm the five editor tips render on the hub, each with its own `Full guide →` link — the same list as the MetaBox tab.
4. **MetaBox editor-tips tab not regressed (spot check).** Both shipped Docker themes ship a config, so a configured post-edit screen is reachable live (per ipd-3-1). Open a configured post-edit screen (`post-new.php?post_type=page`), open the Help dropdown, and confirm the "Editing tips" tab still renders its five tips unchanged after the shared-tips factoring. If the configured post-edit screen is not reachable in this environment, record the regression proof as the passing `DocsHelpTabsTest` per `browser-crash-fallback-via-analysis` and note it.

Capture a screenshot of the open hub page as evidence. `agent-browser close` before finishing. If any checkpoint fails, capture a screenshot of the actual state, set browser status `failed`, and write verdict `iterate` (or `fail` on iteration 3).

## Phase 3: Qualitative review

Review the diff (`git diff`; the modified `AdminPages.php`, `DocsHelpTabs.php`, `Strings.php`, `tests/AdminPagesTest.php`). Assess:

- The `sek-help-resources` submenu is registered under `sek-config` with `manage_options`, placed among the visible submenus, and its render method follows the `renderContentTypesPage()` shell (`current_user_can` guard, `<div class="wrap">`, escaped output) but is a pure link-out page (no `handleAction()`, no `isConfigured()` gate, no list-table).
- **No Help tab is added to the hub itself** — no `load-config-editor_page_sek-help-resources` hook, no `add_help_tab()` for the hub. The hub IS the help surface (plan gotcha).
- **The shared-tips factoring is sound** (`shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`): the five tips live in exactly ONE place (a shared static method), both `buildEditorTipsContent()` and the hub consume it, the tip→link pairing is intact, `buildEditorTipsContent()`'s rendered output is byte-identical to before (the `DocsHelpTabsTest` proves it), and a rationale comment names the two callsites. A copy-pasted second tips list is a finding (it will drift — the exact `handoff-runtime-read` failure mode).
- The hub reuses ipd-3-1's five tips unchanged (`handoff-runtime-read`) — the `docsEditorTip*()` strings are not altered.
- Every link href routes through `sek_docs_url(DocsLinks::x())`; no hardcoded docs URL; premium-only registry methods (`massMigration`/`globalSections`/`globalSectionsAuthoring`) are NOT linked from the free hub; each consumed slug fits its group and is verified against the sidebar.
- Content is built with `esc_url()` on hrefs and `esc_html()` on labels/text/headings at the output site (not a whole markup string wrapped in one `esc_html()`).
- The copy is orient-and-point (short headings + intro + links), not reference material; the link-outs read in the `docs` register and the tips section carries ipd-3-1's onboarding/support register.
- The new hub `Strings` methods follow `public static function ... { return __('literal', self::DOMAIN); }` in the FREE domain; `docsFullGuideLabel()` is reused rather than duplicated.

## Verdict and output

`pass` requires: green `make test` (both suites; the FREE `AdminPagesTest` hub tests and the `DocsHelpTabsTest` regression confirmed run via `--testdox`); the hub page verified in-browser on the free site with grouped link-outs whose hrefs are resolving substrate-built URLs and the five editor tips rendering, plus the MetaBox editor-tips tab confirmed unregressed (live or via the passing `DocsHelpTabsTest`); the submenu-registration and render-output tests present; a clean free-domain voice-ban grep over new strings; every consumed slug re-verified against the live sidebar; the no-hardcoded-URL sweep showing exactly the one `SEK_DOCS_BASE_URL` definition and no hub-copy hit; and an empty `dist/` diff. Anything short of that is `iterate` (or `fail` on iteration 3).

Capture every failed check's output verbatim (never summarize). Write your result using `.context/praxis/templates/handoff/evaluator-result.md`, then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
