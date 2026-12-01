# Evaluator: Inline Learn-more links (ipd-2-2)

You are an evaluator. You run mechanical checks, browser tests, and qualitative review in one integrated assessment, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ && ...`.

Read the task's `validations` array from `tasks/index.yaml` (`[php-test, browser]`) and the commands from `.context/praxis/config/commands.json` first. Run only those; type-check, lint, test(JS), and build are `not-applicable` (no TypeScript touched).

## Phase 1: Mechanical checks

### Docker preflight (mandatory, before `make test`)

Run unconditionally, every iteration:

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All idempotent; both sites up. If `make up` is sandbox-denied, fall back to `make ps SITE=free` / `make isAccessible` and note it.

### php-test

Run `make test` (both suites — `premium-suite-default-test`). Capture output verbatim (Read a saved trailing offset if truncated). If the generator added a new test class, confirm discovery via `--testdox` inside the container (resolve the container name via `make ps`, do not hardcode). A red `make test` — even baseline — is not a pass (`test-failures-never-out-of-scope`); use the stash-test only to attribute, the verdict stays `iterate`/`fail`.

### dist-unchanged gate (bespoke)

```
cd /data/projects/wp-component-editor/ && git diff --stat -- '**/dist'; echo "DIST_SWEEP_DONE exit=$?"
```

Any `dist/` file in the output is a finding.

### No-hardcoded-docs-URL sweep (bespoke, acceptance criterion)

Both anchors must route through `sek_docs_url()`; the domain literal lives only at `SEK_DOCS_BASE_URL`.

```
cd /data/projects/wp-component-editor/ && rg -n 'localhost:4321|https?://' site/web/app/plugins/section-editor-kit/includes/AdminPages.php site/web/app/plugins/section-editor-kit/includes/Settings.php; echo "URL_SWEEP_DONE exit=$?"
```

A docs URL literal in either echo site (rather than a `sek_docs_url(DocsLinks::x())` call) is a finding.

### Voice-ban grep over the two new label strings (bespoke)

Read the full ban list from `.context/brand/subjects/wp-component-editor/system/voice.yaml` (`terminology-bank.banned`). Over the NEW label strings the generator added to `includes/Strings.php` (identify from the diff), grep for each banned word and for the em dash, encoding the em dash by codepoint, never the literal glyph (`detector-must-not-contain-its-own-token`):

```
cd /data/projects/wp-component-editor/ && rg -n '\x{2014}' site/web/app/plugins/section-editor-kit/includes/Strings.php; echo "EMDASH_SWEEP_DONE exit=$?"
```

Scope the judgement to the strings the generator added. Confirm they use the `section-editor-kit` (free) domain.

Escaping check (static): confirm each new anchor uses `esc_url()` on the href and `esc_html()` on the label at the output site, and that the whole markup is NOT wrapped in a single `esc_html()` (which would render the tags as visible text). Read the two edited lines directly.

If any mechanical check fails, skip Phases 2 and 3 and write verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Browser testing (agent-browser)

Run only after mechanical checks pass. Read `agent-browser --help`; use `wordpress.free.*` credentials + `browser-testing.wp-login-flow`; save screenshots to absolute paths under `<task-folder>/handoffs/screenshots/`; scope wp-admin snapshots with `snapshot -s '#wpbody-content'`.

Two surfaces:

1. **Empty-state panel (needs an UNCONFIGURED theme — `config-enablement`).** The empty-state renders only when the active theme has no `.sek.yml` (`AdminPages::renderEmptyState()` is reached only when `isConfigured()` is false). Before navigating, confirm the target site's active theme is unconfigured: check whether the Sections list (`admin.php?page=sek-config`) shows the setup/empty-state form rather than a sections table. If the default site is already configured, the empty-state branch will not render — in that case, either use a site whose theme is unconfigured, or fall back to a code-analysis + PHPUnit-render verdict per `browser-crash-fallback-via-analysis` (the PHPUnit test already asserts the rendered anchor), and state explicitly in the result that the live empty-state render was reached by the PHPUnit render path because no unconfigured theme was available. Do NOT report a false pass by asserting against a configured screen that never hits the empty-state branch. When the empty-state does render, verify the intro paragraph carries the `Learn more` anchor with a resolving `sek_docs_url(...)` href.

2. **Google Maps settings (`admin.php?page=sek-config-settings`).** The section description paragraph carries the `Learn more` anchor with the map-docs `sek_docs_url(...)` href. This screen always renders (no config gate), so it is the reliable browser signal.

Capture a screenshot of each rendered link as evidence. `agent-browser close` before finishing. A failed checkpoint → screenshot the state, browser status `failed`, verdict `iterate`/`fail`.

## Phase 3: Qualitative review

Read the diff (`git diff`). Confirm: the two anchors are built by parts (`esc_url`/`esc_html`, not whole-markup escaping); each href is `sek_docs_url(\SEK\DocsLinks::x())` with a slug that fits the surface (getting-started/`.sek.yml` for empty-state, the map field type for Google Maps); the `Strings` methods follow the `__('literal', self::DOMAIN)` convention; no reference material was added (the links point onward, they do not inline docs).

## Verdict and output

`pass` requires: green `make test` (both suites), both inline links verified (browser or the stated PHPUnit-render fallback for the empty-state) with resolving substrate-built hrefs, clean voice-ban grep, correct escaping, empty `dist/` diff, and no hardcoded docs URL. Anything short is `iterate` (or `fail` on iteration 3).

Capture failed-check output verbatim. Write the result per `.context/praxis/templates/handoff/evaluator-result.md`, then a process reflection to `handoffs/process-reflection-evaluator.md`.
