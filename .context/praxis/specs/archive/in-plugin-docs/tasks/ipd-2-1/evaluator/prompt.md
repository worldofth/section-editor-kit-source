# Evaluator: Free help-tab registrar + 4 admin Help tabs (ipd-2-1)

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

PHPUnit's dot-progress does NOT print class/test names. To confirm the new `DocsHelpTabsTest` discovered and ran, use `--testdox` or `--list-tests` against the test path inside the container rather than greping the dot stream:

```
docker exec <php_cli_container> bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox tests/DocsHelpTabsTest.php"
```

Resolve the container name with `make ps SITE=premium` (do not hardcode). Confirm each of the four screens has BOTH a positive (tab present on target) and a negative (tab absent on non-target) test — a positive-only suite does not exercise the screen-gate (`negative-enqueue-assertion-discipline`). Flag a missing negative case as a finding.

A red `make test` — even if diagnosed as pre-existing/baseline — is NOT a pass. Use the stash-test only to attribute the failure; the verdict is `iterate` (or `fail` on iteration 3) regardless (`test-failures-never-out-of-scope`).

### dist-unchanged gate (bespoke, first-class)

This feature is PHP-only. Confirm no compiled asset changed:

```
cd /data/projects/wp-component-editor/ && git diff --stat -- '**/dist'; echo "DIST_SWEEP_DONE exit=$?"
```

Any output naming a `dist/` file is a finding (verdict `iterate`). Empty is the pass condition.

### No-hardcoded-docs-URL sweep (bespoke, acceptance criterion)

Every docs link must route through `sek_docs_url()`; the domain literal may appear only at the `SEK_DOCS_BASE_URL` definition. Sweep the free plugin's PHP source (excluding tests) for the literal and confirm the only production hit is the constant definition:

```
cd /data/projects/wp-component-editor/ && rg -n 'localhost:4321|https?://' site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php; echo "URL_SWEEP_DONE exit=$?"
```

A docs URL literal anywhere in the new help copy or registrar (rather than a `sek_docs_url(DocsLinks::x())` call) is a finding.

### Voice-ban confirmatory grep (bespoke, first-class — content phase)

The help copy must obey the SEK `docs` register. Read the full ban list from `.context/brand/subjects/wp-component-editor/system/voice.yaml` (`terminology-bank.banned`) — do not trust an abbreviated list. Over the NEW help strings the generator added to `includes/Strings.php` (identify them from the diff), grep for each banned word and for the em dash. **Encode the em dash as its codepoint in your own pattern, never the literal glyph** (`detector-must-not-contain-its-own-token`), e.g.:

```
cd /data/projects/wp-component-editor/ && rg -n '\x{2014}' site/web/app/plugins/section-editor-kit/includes/Strings.php; echo "EMDASH_SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -ni '\b(solution|page builder|component|block|custom|content type|seamless|frictionless|effortless|easy|simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever)\b' site/web/app/plugins/section-editor-kit/includes/Strings.php; echo "BANWORD_SWEEP_DONE exit=$?"
```

The banword alternation above is the full `terminology-bank.banned` claim set as of the live `voice.yaml` — including the hype claims most likely to slip into orientation copy (`easy`, `simple`, `powerful`, `smart`, `clever`). It is NOT abbreviated; before running, re-read `voice.yaml` and add any stem introduced since. The em-dash pattern uses ripgrep's `\x{2014}` codepoint escape, never the literal glyph — the detector must not carry the token it detects (`detector-must-not-contain-its-own-token`).

Scope the judgement to strings the generator added (some pre-existing sibling strings or code identifiers may legitimately contain a banned stem — `custom` in an unrelated method, etc.). A banned word or em dash used as a claim in the NEW help copy is a finding. Also confirm every new help string uses the `section-editor-kit` (free) text domain via `self::DOMAIN`, not a bare `__()` or a wrong domain.

If any mechanical check fails, skip Phase 2 and Phase 3, and write the result with verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Browser testing (agent-browser)

Run this only after all mechanical checks pass. The site + login flow are in `commands.json` (`wordpress.free.*` for the free site; `browser-testing.wp-login-flow`). Bring Docker up and confirm reachability first (`docker-status` / `site-check`). Read `agent-browser --help` for current syntax. Save all screenshots to absolute paths under `<task-folder>/handoffs/screenshots/` (a repo-relative path fails silently). Scope wp-admin snapshots with `snapshot -s '#wpbody-content'` to reach the page body, and prefer direct `admin.php?page=<slug>` navigation over menu clicks.

For EACH of the four screens, open the Help dropdown (top-right "Help" tab on the admin screen) and verify:

1. Sections list (`admin.php?page=sek-config`) — the Help tab appears with its title, its orienting paragraph renders, and the `Full guide →` link is present with a resolving `sek_docs_url(...)` href (points at the `http://localhost:4321/...` base; the link need not load a live docs server, but the href must be the substrate-built URL, not a raw literal or empty).
2. Post Types list (`admin.php?page=sek-config-content-types`) — same three assertions; confirm the actual screen-id suffix is `config-editor_page_sek-config-content-types` (this is where an in-browser suffix mismatch would surface).
3. Config Edit (`admin.php?page=sek-config-edit&type=section&action=create`, screen id `admin_page_sek-config-edit`) — same three assertions.
4. Google Maps settings (`admin.php?page=sek-config-settings`) — same three assertions.

Negative in-browser check: open the Help dropdown on a non-SEK admin screen (e.g. the Dashboard or Posts list) and confirm none of the four SEK docs Help tabs appear there. This is the browser-layer mirror of the PHPUnit negative assertion.

Capture a screenshot of at least one open Help dropdown as evidence. `agent-browser close` before finishing. If any checkpoint fails, capture a screenshot of the actual state, set browser status `failed`, and write verdict `iterate` (or `fail` on iteration 3).

## Phase 3: Qualitative review

Review the diff (`git diff`; the new `DocsHelpTabs.php` and `DocsHelpTabsTest.php` are untracked — Read them directly). Assess:

- The `load-{suffix}` attach pattern is used (not broad `screen->id` string-matching, not return-value threading through `AdminPages`/`Settings`), and the four suffixes match the grounded literals.
- Help content is built with `esc_url()` on the href and `esc_html()` on the label/paragraph at the output site (not the whole markup wrapped in `esc_html()`).
- Every link href is `sek_docs_url(\SEK\DocsLinks::x())` — no hardcoded URL, and the `DocsLinks` method's slug fits the screen's subject.
- The copy is orient-and-point (one short paragraph + link), not reference material, and reads in the `docs` register.
- The `Strings` methods follow the `public static function ... { return __('literal', self::DOMAIN); }` convention.

## Verdict and output

`pass` requires: green `make test` (both suites), all four Help tabs verified in-browser with resolving substrate-built links, the paired negative assertions present in PHPUnit and confirmed in-browser, a clean voice-ban grep over new strings, empty `dist/` diff, and no hardcoded docs URL. Anything short of that is `iterate` (or `fail` on iteration 3).

Capture every failed check's output verbatim (never summarize). Write your result using `.context/praxis/templates/handoff/evaluator-result.md`, then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
