# Generator: pds-1.5-1 — Prefix the free plugin's bootstrap globals

You are a generator replacing the free plugin's 17 unprefixed file-scope service variables with a single prefixed bootstrap function. The same change repairs `sek()`, which is broken under wp-cli. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/refactor.md` for working discipline. The rules that matter most here: introduce the new approach, update every reader, delete the old approach, verify removal (including comments), and do not leave aliases or compatibility shims. Abbreviations: `FREE/` = `site/web/app/plugins/section-editor-kit/`, `PRO/` = `site/web/app/plugins/section-editor-kit-pro/`. They are prose only; run commands with full paths.

## Why this task exists

The pds-1-review Phase 1 review (`reviews/phase-1-review.md`, Sign-off points → Prefixing) found that Plugin Check's prefixing check is vacuous for this plugin (`pcp-baseline.md` §5). Three surfaces are therefore unreported: the short `sek` prefix, the theme-facing `sek()` / `sek_text()` / `sek_docs_url()`, and the **unprefixed bootstrap globals** in `FREE/section-editor-kit.php`. The human accepted the reviewer's recommendation at the human-decision gate (`tasks/pds-1-review/handoffs/human-decision-result-1.md`, Decision 1 → Prefixing):

> accept for now AND plan a small rename task for the unprefixed bootstrap globals in `section-editor-kit.php` (`$configLoader`, `$postMeta`, siblings) before submission — review-fix Task Creation Path item (update `commands.json` `wp-eval-bootstrap-globals` recipe as part of it). Theme-facing `sek()` / `sek_text()` / `sek_docs_url()` are NOT renamed; left to the wp.org review with a prepared rationale (public theme API).

Unprefixed globals are a routine wp.org review-email item. This task removes them before submission.

**Defect folded in (found at review-fix).** `sek()` reads `global $sectionRenderer;`. That only works when the plugin file is included at global scope, as `wp-settings.php` does on a web request. wp-cli loads WordPress inside a method, and the PHPUnit bootstrap `require`s the plugin inside `_manually_load_plugin()`. In both cases every bootstrap variable is a function local, so `sek()` reads `null` and fails its return type. Reproduced 2026-10-02 on the premium site:

```
cd docker/premium-site && docker compose exec -T -w /var/www/html php-cli wp eval 'try { echo get_class(sek()), PHP_EOL; } catch (\Throwable $e) { echo get_class($e), ": ", $e->getMessage(), PHP_EOL; }' --allow-root
→ TypeError: sek(): Return value must be of type SEK\SectionRenderer, null returned
```

This is the same root cause (implicit file-scope globals), so it is fixed here.

## Step 0 — Read live state

Read these first. Line numbers are hypotheses; locate code by identifier (lesson `handoff-runtime-read`).

- `FREE/section-editor-kit.php`, in full. At task creation it declared these 17 file-scope variables: `$configLoader`, `$postMeta`, `$metaBox`, `$assetLoader`, `$sectionRenderer`, `$sectionRenderService`, `$previewController`, `$configFileManager`, `$demoImporter`, `$adminPages`, `$demoContentHandler`, `$demoShortcodes`, `$settings`, `$configFormHandler`, `$clipboardRepository`, `$restController`, `$docsHelpTabs`. They are consumed by the `add_action`/`add_filter` calls and by the closures that capture `use ($metaBox)` / `use ($metaBox, $assetLoader)`. `sek()` reads `$sectionRenderer` via `global`. `sek_extension_registry()` already uses the explicit `$GLOBALS['sek_extension_registry']` slot. That is the precedent to follow.
- `.context/praxis/config/commands.json`: the `wp-eval-bootstrap-globals` section and its `notes.wp-eval-bootstrap-globals` one-liner.
- `FREE/tests/bootstrap.php`, to see how the plugin is loaded under PHPUnit.

## Step 1 — Reader sweep (before editing)

Enumerate every reader of the 17 names outside the bootstrap file and record the result in your handoff. Search for both `global $<name>` and `$GLOBALS['<name>']`, and also for bare prose mentions in comments and docs:

```
cd /data/projects/wp-component-editor && for v in configLoader postMeta metaBox assetLoader sectionRenderer sectionRenderService previewController configFileManager demoImporter adminPages demoContentHandler demoShortcodes settings configFormHandler clipboardRepository restController docsHelpTabs; do echo "== $v"; rg -n "global[^;]*\\\$$v\b|GLOBALS\[.$v.\]" site/web/app/plugins site/web/app/themes site/web/app/mu-plugins packages docs-site/src .context/praxis/config -g '!vendor/**' -g '!node_modules/**' -g '!dist/**'; done; echo "reader-sweep-done"
```

Use a positive control: `global $sectionRenderer` in `FREE/section-editor-kit.php` must be listed. At task creation the only code reader was `sek()`. One comment, `FREE/tests/AdminChromeEnqueueTest.php` ("global $metaBox is constructed once…"), and the `commands.json` recipe also named these variables. Most local variables in other classes legitimately reuse names like `$configLoader`; those are not readers. Only `global`/`$GLOBALS` access, or prose about *the bootstrap's* globals, counts.

## Step 2 — The new shape (prescribed; do not re-decide it)

1. Move every service instantiation and every hook registration that consumes those services into one function, `sek_bootstrap(): void`, defined in `FREE/section-editor-kit.php` and called once at file scope immediately after its definition. Inside the function the services are ordinary locals, and the existing closures keep their `use (...)` captures unchanged. The function name uses the plugin's established `sek_` prefix family (`sek_text`, `sek_docs_url`, `sek_extension_registry`, `SEK_*` constants). The prefix-length question for that family is routed to the wp.org review by the human decision, so do not invent a new prefix.
2. `sek()` must stop using `global`. Inside `sek_bootstrap()`, store the renderer instance in an explicit `$GLOBALS['sek_section_renderer']` slot, mirroring `$GLOBALS['sek_extension_registry']`. Make `sek()` return that slot. Keep `sek()`'s signature (`function sek(): \SEK\SectionRenderer`) and name unchanged; it is public theme API. Update the "A global is acceptable here — this is the same pattern the free plugin already uses for the section renderer (see sek() function)" comment inside the `plugins_loaded` priority-5 callback so it describes the new slot accurately.
3. Keep at file scope only what must stay there: the plugin header, the ABSPATH guard, the `require_once` lines, the `define(...)` constants, the theme-facing function definitions (`sek()`, `sek_extension_registry()`), and `register_activation_hook(__FILE__, …)` (which takes no service instance; leave it where it is). Behaviour is unchanged: the same hooks fire, at the same priorities, with the same callbacks, in the same order.
4. Delete the old approach: no file-scope `$configLoader = …` lines remain, no `global $sectionRenderer`, no alias variables, and no `$GLOBALS['configLoader']`-style compatibility slots.
5. Do not touch `sek_text()`, `sek_docs_url()`, `sek_extension_registry()`'s name or contract, or anything in `PRO/` other than a reader the Step 1 sweep finds. The premium plugin wires its own services separately; read `PRO/section-editor-kit-pro.php` only to confirm it reads none of the free globals.

## Step 3 — Readers, docs and recipe

- Update every reader found in Step 1, including the `AdminChromeEnqueueTest.php` docblock (the MetaBox is now a local of `sek_bootstrap()`, constructed once at plugin load). Comments are part of the sweep (refactor.md § "Container-swap refactors … non-executable references").
- Rewrite `.context/praxis/config/commands.json` → `wp-eval-bootstrap-globals` (`problem` and `fix`) and `notes.wp-eval-bootstrap-globals` to describe the new reality:
  - the bootstrap has no file-scope service globals (services are locals of `sek_bootstrap()`);
  - `sek()` and `sek_extension_registry()` work inside `wp eval` / `wp eval-file`;
  - any other service is re-instantiated inside the eval script with the same constructor inputs `sek_bootstrap()` uses.

  Keep the `prefer-eval-file` and `no-argv` keys unchanged. The JSON must stay valid (`python3 -m json.tool .context/praxis/config/commands.json > /dev/null`).

## Step 4 — Regression test (negative case first)

Add a PHPUnit test in `FREE/tests/` (a new `BootstrapTest.php`, or the closest existing bootstrap-level test file) asserting that `sek()` returns a `\SEK\SectionRenderer` under the PHPUnit bootstrap. That bootstrap includes the plugin from function scope, which is exactly the condition that broke it. Also assert that `sek()` returns the same instance on repeated calls. Confirm that the test **fails against the HEAD bootstrap**: temporarily restore the old file with `git show HEAD:site/web/app/plugins/section-editor-kit/section-editor-kit.php`, write it to the path, run the single test, restore your version, and record both outputs. Do not use `git stash` or `git checkout`. Also check that the existing hook-registration tests (for example `AdminChromeEnqueueTest`, `DocsHelpTabsTest`, `AdminPagesTest`) still pass. They exercise hooks the bootstrap registers.

## Verification before you hand off

After the Docker preflight (`make up SITE=free && make up SITE=premium && make isAccessible`):

- `make test`: both suites green (lesson `test-failures-never-out-of-scope`). Then run `rg -n 'Deprecated|Notice|Warning' <your make-test log>` and confirm no line is attributable to plugin code. The `wp_is_block_theme … called incorrectly` notices printed during the test-lib install subprocess are core and pre-existing; list them as such.
- `make check-pot`: green. No translatable string changes. If the `.pot` `#:` line references for `section-editor-kit.php` moved, run `make make-pot` and show that the diff touches `#:` lines only (`git diff -U0 -- site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg -P '^[+-](?![+-]{2} )(?!#: )'; echo "pot-sweep-done"` prints only `pot-sweep-done`).
- Old-form sweep, with a self-signalling terminator and a positive control:
  `rg -n -e '^\$[a-zA-Z]+ = new \\SEK\\' -e 'global \$sectionRenderer' site/web/app/plugins/section-editor-kit/section-editor-kit.php; echo "sweep-done"` prints only `sweep-done`. Then `rg -n 'function sek_bootstrap' site/web/app/plugins/section-editor-kit/section-editor-kit.php` prints exactly one line.
- The wp-cli probe above prints `SEK\SectionRenderer` on **both** sites (`docker/free-site` and `docker/premium-site`).

## Boundaries

Edit `FREE/section-editor-kit.php`, the readers Step 1 finds, one new or extended test file, `.context/praxis/config/commands.json`, and the `.pot` only if line references moved. Do not rename theme-facing functions. Do not touch `PRO/` except for a found reader, and do not touch `pcp-baseline.md`, readme/header metadata, `SEK_DOCS_BASE_URL`, or `dist/`. Do not run state-changing git commands. Do not commit.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. It must include the Step 1 reader inventory (name → readers found → action), the before/after shape of the bootstrap, the regression test's HEAD-fails / fix-passes outputs, and the verification outputs verbatim. Record any departure from this prompt in Deviations. In "Lessons applied", enumerate `handoff-runtime-read` and `test-failures-never-out-of-scope` by id.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
