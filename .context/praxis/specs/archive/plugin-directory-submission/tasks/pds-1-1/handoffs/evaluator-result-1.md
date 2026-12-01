# Evaluator Result: pds-1-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: failed   # qualitative issues found (see feedback); mechanical gate itself is green

## php-test
- Preflight: `make up SITE=free`, `make up SITE=premium`, `make isAccessible` -> all containers running, HTTP 200.
- Command: `cd /data/projects/wp-component-editor/ && make test > /tmp/pds-1-1-make-test.log 2>&1; echo "exit=$?"`
- Exit: 0
- Free suite: `OK, but incomplete, skipped, or risky tests! Tests: 665, Assertions: 3296, Skipped: 1.`
- Premium suite: `OK (314 tests, 1651 assertions)`
- The one skipped free test is unrelated to this diff (the diff touches only composer files and docs); no failure, so no stash-test needed.

# Bespoke checks

## 1. Pin and scope: PASS
- `rg -n 'plugin-check' site/composer.json` -> line 50: `"wpackagist-plugin/plugin-check": "2.1.0"` under `require-dev` (bare exact, no `^`/`~`).
- `composer.lock`: `wpackagist-plugin/plugin-check` version `2.1.0` (only that entry plus the content-hash changed; diff is 20 lines).
- `git status --porcelain`: `site/composer.json`, `site/composer.lock`, new `pcp-baseline.md`, task handoffs (`index.yaml`, generator-result-1.md, process-reflection-generator.md). `git ls-files site/web/app/plugins/plugin-check` is empty (gitignored payload). No out-of-scope files.

## 2. Activation: PASS
`make wp-cli SITE=free CMD='plugin list --status=active --field=name'` -> `contact-form-7`, `plugin-check`, `section-editor-kit`.

## 3. Reproduction: PASS (counts), see feedback for message text
Ran Pass S, Pass R, the five `--categories` runs, and Pass C exactly as written in `pcp-baseline.md` section 2 (output saved under /tmp/ev). Comparison, report vs reproduced:

| Item | Report | Reproduced |
|---|---|---|
| Pass S | 188 E / 78 W / 266 | 188 E / 78 W / 266 |
| Pass R | 188 E / 78 W / 266 | 188 E / 78 W / 266 (byte-identical to Pass S, 85821 bytes) |
| general | 131 E / 0 W / 131 | 131 E / 0 W / 131 |
| plugin_repo | 188 E / 69 W / 257 | 188 E / 69 W / 257 |
| security | 43 E / 24 W / 67 | 43 E / 24 W / 67 |
| performance | 1 E / 9 W / 10 | 1 E / 9 W / 10 |
| accessibility | 0 | 0 ("Success: Checks complete. No errors found.") |
| `plugin_repo` ERRORs | 188 | 188 |
| Pass C (src/ files) | 1 E / 1 W | `ArrayRegistry.php:49` ERROR ExceptionNotEscaped, `:52` WARNING error_log (plus the 3 documented stub-only items) |

Header facts also verified: Plugin Check `Version: 2.1.0`, WordPress `6.9.1`, `dist/assets/main-Bv2AQ_Va.js` present, help excerpt (`--categories`, `--format` incl. strict-json, `--exclude-directories`) matches `wp help plugin check`, and the command-line flags match it.

## 4. Completeness: PASS on structure, two verbatim-message mismatches
Script-compared the reproduced Pass R JSON (266 items, 43 file+code groups) against the 53-row table: every group appears; per-group finding counts, line sets and ERROR/WARNING types all match; table total 268 = 266 + 2. Zero missing, zero extra. Then checked every row's message against the JSON at the row's first line (all 53, not only five): 51 match verbatim (HTML entities such as `&#039;` decoded, acceptable). Two do not (see feedback F1, F2).

# Qualitative review
- Dispositions: all 53 rows carry exactly one prescribed disposition plus a reason. No `plugin_repo` ERROR is `out-of-scope`; no `escalate:human` rows, and the prefixing note (section 5) justifies that with actual severity (nothing reported; check hard-codes WARNING; scanner infers empty prefix list). Annotate reasons are specific and justify safety (constant `$wpdb->prefix` table, atomic `rename()`, non-executing JSON data islands, `sanitize_text_field` would corrupt JSON bodies, deliberate null version for Vite ESM). Annotate rows that are ERRORs are flagged as conditional on Plugin Check honouring `phpcs:ignore`.
- Routing: CDN enqueue -> pds-1-3 (B051), PHP source -> pds-1-4, non-shipping files -> pds-3-1, readme -> pds-4-2. Upsell strings and placeholder URIs have no rows because the tool does not detect them; the report says so explicitly and keeps them with pds-1-2 / pds-6-1. Acceptable.
- Prefixing note, coverage gaps (sek-core exclusion named, Pass C added), and header facts are present and correct.
- Durable-artefact hygiene: mostly clean. Minor process phrasing remains ("reproduced byte-for-byte on a second run", "confirmed by invoking `Prefix_Scanner::load_files()`" in sections 2 and 5); tolerable as evidence statements, optional to trim.

# Feedback
feedback:
  - issue: "F1. Row B047 message column is wrong. It shows `Detected usage of a non-sanitized input variable: $_POST['sek_config_data']`, but the Plugin Check item at `includes/ConfigFormHandler.php:117` reads `...: $_GET['message']`."
    why: "The table is declared frozen and verbatim, and pds-1-4 sweeps it row by row. The row's message contradicts its own reason text (which discusses `$_GET['message']`/`urldecode`) and duplicates B046's message, so a reader can mistake B047 for the `$_POST` read at line 44."
    suggestion: "Replace the B047 message with the verbatim `Detected usage of a non-sanitized input variable: $_GET['message']`."
    files: ["/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/pcp-baseline.md"]
  - issue: "F2. Row B051 message says `wp_enqueue_script()`/`script`, but the reported item at `includes/AssetLoader.php:85` says `Resource version not set in call to wp_enqueue_style(). This means new versions of the style may not always be loaded...`."
    why: "The row is the `sek-fonts` stylesheet enqueue that pds-1-3 removes; quoting the script variant (copied from B050) misdescribes the finding and weakens the verbatim guarantee."
    suggestion: "Use the verbatim wp_enqueue_style message for B051."
    files: ["/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/pcp-baseline.md"]
  - issue: "F3. Reasons for B052 and B053 are generic/copy-pasted. B053 (sek-core `error_log` at ArrayRegistry.php:52) carries the B021 text about `AdminPages::emitCollisionWarning`, and B052 carries the ConfigFileManagerTest example text."
    why: "These two are the only sek-core (packages/) rows, the part Pass S/R cannot see; their reasons should be specific to `ArrayRegistry::get()` so pds-1-4 does not have to disentangle them."
    suggestion: "Rewrite B052/B053 reasons to name only `ArrayRegistry::get()` (escape the exception message with `esc_html()`; remove the non-debug `error_log`, keep the `isDebug()` throw and `return $key` sentinel)."
    files: ["/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/pcp-baseline.md"]

# Verdict
verdict: iterate
next_step: generator
iteration: 1

The mechanical gate, pin/scope, activation, count reproduction and completeness are all clean. The iteration is only for F1 and F2 (wrong verbatim messages in a table pds-1-4 consumes) and F3 (specific reasons for the two sek-core rows). No other file needs to change; do not re-run composer.
