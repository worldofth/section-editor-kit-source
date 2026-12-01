# Evaluator: Premium help-tab registrar + 4 premium Help tabs (ipd-4-1)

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

All three are idempotent. BOTH sites must be up: this task's tests live in the premium suite, and `make test` runs both suites unconditionally (`premium-suite-default-test`). If `make up` is denied by the sandbox, fall back to `make ps SITE=premium` / `make isAccessible` as a liveness signal and note the dropped `make up` in your result.

### php-test

Run the `php-test` command from `commands.json` (`make test`). It runs BOTH PHPUnit suites — the premium suite is where THIS task's tests live, so a silently-skipped premium suite would hide the whole task's coverage (`premium-suite-default-test`). Capture output verbatim. If the output is truncated to a saved file, Read the file at a trailing offset for the summary block rather than re-running.

PHPUnit's dot-progress does NOT print class/test names. To confirm the new premium `DocsHelpTabsTest` discovered and ran, use `--testdox` against the test path INSIDE the premium container:

```
docker exec <php_cli_container> bash -c "cd /var/www/html/web/app/plugins/section-editor-kit-pro && vendor/bin/phpunit --testdox tests/DocsHelpTabsTest.php"
```

Resolve the container name with `make ps SITE=premium` (do not hardcode; `sek_premium_php_cli` is the convention but confirm). Confirm the test set includes, per `negative-enqueue-assertion-discipline`:
- For each of the four screens, BOTH a positive (tab present on target) and a negative (tab absent on non-target) assertion.
- The **`global.yaml` gate pair**: the two Global Sections tabs register when `$globalConfig` is a valid array AND do NOT register when `$globalConfig` is `null` (even with the target screen simulated), while Section Usage and Mass Migration register in both cases. This gate pair is the load-bearing premium negative — its absence is a finding (a Global Sections tab that registers unconditionally would leak onto a site with no `global.yaml`).

A red `make test` — even if diagnosed as pre-existing/baseline — is NOT a pass. Use a stash-test only to attribute the failure; the verdict is `iterate` (or `fail` on iteration 3) regardless (`test-failures-never-out-of-scope`).

### dist-unchanged gate (bespoke, first-class)

This feature is PHP-only. Confirm no compiled asset changed:

```
cd /data/projects/wp-component-editor/ && git diff --stat -- '**/dist'; echo "DIST_SWEEP_DONE exit=$?"
```

Any output naming a `dist/` file is a finding (verdict `iterate`). Empty is the pass condition.

### No-hardcoded-docs-URL sweep (bespoke, acceptance criterion)

Every docs link must route through `\sek_docs_url()`; the domain literal may appear only at the `SEK_DOCS_BASE_URL` definition in the FREE plugin. Sweep the PREMIUM plugin's PHP source (excluding tests) for the literal — there must be ZERO production hits in premium (the constant lives in free, not premium):

```
cd /data/projects/wp-component-editor/ && rg -n 'localhost:4321|https?://' site/web/app/plugins/section-editor-kit-pro/includes -g '!**/tests/**'; echo "URL_SWEEP_DONE exit=$?"
```

A docs URL literal anywhere in the new premium help copy or registrar (rather than a `\sek_docs_url(\SEK\DocsLinks::x())` call) is a finding. (Pre-existing non-docs URLs unrelated to this task — e.g. a plugin-header URI — are not findings; scope the judgement to the new help surface.)

If a new `\SEK\DocsLinks::sectionUsage()` method was added to the FREE plugin, confirm its returned slug is a plain path string (no domain) and resolves against the live `docs-site/astro.config.mjs` sidebar (see the slug re-verification below).

### Voice-ban confirmatory grep (bespoke, first-class — content phase)

The premium help copy must obey the SEK `docs` register. Read the full ban list from `.context/brand/subjects/wp-component-editor/system/voice.yaml` (`terminology-bank.banned`) — do not trust an abbreviated list. Over the NEW help strings the generator added to the PREMIUM `includes/Strings.php` (identify them from the diff), grep for each banned word and for the em dash. **Encode the em dash as its codepoint in your own pattern, never the literal glyph** (`detector-must-not-contain-its-own-token`):

```
cd /data/projects/wp-component-editor/ && rg -n '\x{2014}' site/web/app/plugins/section-editor-kit-pro/includes/Strings.php; echo "EMDASH_SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -ni '\b(solution|page builder|component|block|custom|content type|seamless|frictionless|effortless|easy|simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever)\b' site/web/app/plugins/section-editor-kit-pro/includes/Strings.php; echo "BANWORD_SWEEP_DONE exit=$?"
```

The banword alternation is the `terminology-bank.banned` claim set as of the live `voice.yaml`; before running, re-read `voice.yaml` and add any stem introduced since. Scope the judgement to strings the generator added (a pre-existing sibling string or code identifier may legitimately contain a banned stem — `custom` in an unrelated method, etc.). A banned word or em dash used as a claim in the NEW help copy is a finding. Also confirm every new help string uses the `section-editor-kit-pro` (premium) text domain via `self::DOMAIN`, not a bare `__()` or the free domain.

### Slug re-verification (spec review trigger)

The spec names a hard review trigger: re-verify every `DocsLinks` slug the surface consumes against the live `docs-site/astro.config.mjs`. For each `DocsLinks` method the premium tabs consume (`massMigration`, `globalSections`, `globalSectionsAuthoring`, and the Section Usage target — whether a new `sectionUsage()` or a reuse of `massMigration()`), confirm the returned slug is present in the live sidebar:

```
cd /data/projects/wp-component-editor/ && rg -n 'schema-evolution/mass-migration|core-concepts/global-sections|defining-sections/global-sections-authoring' docs-site/astro.config.mjs; echo "SLUG_VERIFY_DONE exit=$?"
```

Add the Section Usage slug to the check if the generator chose a different page. A consumed slug absent from the sidebar is a finding.

If any mechanical check fails, skip Phase 2 and Phase 3, and write the result with verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Browser testing (agent-browser)

Run this only after all mechanical checks pass. Use the PREMIUM site (`wordpress.premium.*` in `commands.json`; the premium domain is `sek.dev.tom-hopkins.com`) — the premium screens do not exist on the free site. Login flow is `browser-testing.wp-login-flow`. Bring Docker up and confirm reachability first (`make up SITE=premium` / `make isAccessible SITE=premium`). Read `agent-browser --help` for current syntax. Save all screenshots to ABSOLUTE paths under `<task-folder>/handoffs/screenshots/` (a repo-relative path fails silently; use `--full <absolute-path>` with the flag BEFORE the path). Scope wp-admin snapshots with `snapshot -s '#wpbody-content'`, and QUOTE any `admin.php?page=...` URL (the bare `?` glob-expands in zsh — `open 'admin.php?page=sek-pro-section-usage'`).

For EACH of the four premium screens, open the Help dropdown (top-right "Help" tab) and verify the tab appears with its title, its orienting paragraph renders, and the `Full guide →` link is present with a resolving `\sek_docs_url(...)` href (points at the `http://localhost:4321/...` base; the link need not load a live docs server, but the href must be the substrate-built URL, not a raw literal or empty):

1. Section Usage (`admin.php?page=sek-pro-section-usage`, screen id `config-editor_page_sek-pro-section-usage`).
2. Mass Migration (`admin.php?page=sek-mass-migration`, screen id `config-editor_page_sek-mass-migration`).
3. Global Sections list (`admin.php?page=sek-global-sections`, screen id `config-editor_page_sek-global-sections`) — requires a valid `global.yaml` on the premium site's active theme.
4. Global Sections edit (`admin.php?page=sek-global-sections-edit`, screen id `admin_page_sek-global-sections-edit`) — same precondition.

**Global Sections gate — live vs PHPUnit.** The Global Sections screens exist only when the premium site's active theme has a valid `global.yaml`. If the premium Docker site ships one, verify the two Global Sections Help tabs render (positive live). The ABSENT-when-no-`global.yaml` branch is generally UNREACHABLE live on a site whose theme already ships a valid `global.yaml` (the screens themselves do not render, so there is no Help dropdown to inspect) — its proof is the PHPUnit `$globalConfig === null` gate test, not a live browser check. Do NOT burn a navigate-and-fail cycle trying to reach a non-existent screen; record the gate negative as proven in PHPUnit via `browser-crash-fallback-via-analysis`, and confirm the Section Usage + Mass Migration tabs (the always-registered pair) render live regardless.

Negative in-browser check: open the Help dropdown on a non-SEK admin screen (Dashboard or Posts list) and confirm none of the four premium docs Help tabs appear there — the browser-layer mirror of the PHPUnit negative.

Capture a screenshot of at least one open Help dropdown as evidence. `agent-browser close` before finishing. If any checkpoint fails, capture a screenshot of the actual state, set browser status `failed`, and write verdict `iterate` (or `fail` on iteration 3).

## Phase 3: Qualitative review

Review the diff (`git diff`; the new premium `DocsHelpTabs.php` and `DocsHelpTabsTest.php` are untracked — Read them directly). Assess:

- The `load-{suffix}` attach pattern is used (not broad `screen->id` string-matching, not return-value threading), the four suffixes match the grounded literals, and the premium registrar mirrors the free `DocsHelpTabs` shape.
- **The two Global Sections `load-` hooks are wired inside the `$globalConfig !== null` gate** in `register()`; Section Usage and Mass Migration are wired unconditionally. A Global Sections hook wired outside the gate is a finding.
- The registrar consumes the free substrate directly (fully-qualified `\sek_docs_url(\SEK\DocsLinks::x())`), with NO new premium existence guard and NO change to the deliberately-duplicated `version_compare` gate (`wp-cross-plugin-hook-contract`).
- Help content is built with `esc_url()` on the href and `esc_html()` on the label/paragraph at the output site (not the whole markup wrapped in `esc_html()`).
- Every link href routes through the substrate; the `DocsLinks` method's slug fits the screen's subject; the Section Usage decision (new `sectionUsage()` vs reuse of `massMigration()`) is sound and its slug verified.
- The copy is orient-and-point (one short paragraph + link), not reference material, and reads in the `docs` register.
- The `Strings` methods follow `public static function ... { return __('literal', self::DOMAIN); }` in the premium domain.
- The `Bootstrap.php` wiring constructs the registrar with `$globalConfig` and hooks it on `admin_menu` alongside the existing registrar wiring, without disturbing the version gate or the `$globalConfig` computation.

## Verdict and output

`pass` requires: green `make test` (both suites, premium suite confirmed run via `--testdox`); all four premium Help tabs verified in-browser on the premium site with resolving substrate-built links (Global Sections tabs where the site's `global.yaml` makes them reachable); the paired per-screen negatives AND the `global.yaml` gate pair present in PHPUnit; a clean premium-domain voice-ban grep over new strings; every consumed slug re-verified against the live sidebar; empty `dist/` diff; and no hardcoded docs URL in premium source. Anything short of that is `iterate` (or `fail` on iteration 3).

Capture every failed check's output verbatim (never summarize). Write your result using `.context/praxis/templates/handoff/evaluator-result.md`, then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
