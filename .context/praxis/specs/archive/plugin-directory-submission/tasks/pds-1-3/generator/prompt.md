# Generator: pds-1-3 — Bundle the brand fonts locally and drop the Google Fonts CDN

You are a generator replacing the remote Google Fonts stylesheet both plugins enqueue with self-hosted font files shipped inside the free plugin. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline (Read-before-Edit, shell hazards, Docker preflight before `make test`, verifying framework specifics). This prompt adds the task specifics.

## Why this task exists

Both plugins enqueue `https://fonts.googleapis.com/css2?...` on their admin screens. A directory plugin should not call a third-party CDN that sends visitor IPs to Google without disclosure. Self-hosting removes that call and the disclosure burden. The handle, the screen gating and the rendered look all stay the same; only the font source changes.

## Step 0 — Read the baseline rows assigned to you

Read `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` (written by pds-1-1) and list every row dispositioned `fix:pds-1-3`; the Google Fonts enqueue is the expected one. Each must be resolved by this task. Your handoff carries a short table (`Baseline ID | Finding | Resolved by | Evidence`) covering every one. If the baseline assigns you nothing, say so explicitly. If a row assigned to you is outside what this prompt describes, resolve it if it is the same font surface. Otherwise record it as a deviation.

## What to build

### 1. Font files and licences

Source the variable woff2 files from the Fontsource npm tarballs. Do not add them as runtime or dev dependencies:

```bash
cd <your-session-scratchpad-dir> && npm view @fontsource-variable/manrope version && npm pack @fontsource-variable/manrope@<exact>
```

Do the same for `@fontsource-variable/bitter` and `@fontsource-variable/roboto-mono`. Resolve each version with `npm view` at task time (lesson `verify-framework-specifics-against-installed-source`; do not trust memory), and unpack in your session scratchpad, not the repo. Copy the **latin-subset, normal-style, weight-axis** woff2 of each family into `site/web/app/plugins/section-editor-kit/assets/fonts/`, byte-for-byte; never hand-edit a font file. Read each package's own CSS (for example `index.css` / `wght.css`) to get the exact file name, `unicode-range` and supported weight range rather than guessing them.

Ship each family's licence as the package itself declares it. Read the `LICENSE` file in each tarball and the `license` field from `npm view <pkg> license`. Do not assume all three are OFL: Roboto Mono in particular must be checked, not presumed. Place the licence text(s) beside the fonts (for example `OFL.txt`, plus a separate file if a family carries a different licence) and name each family's licence in the stylesheet header.

### 2. `assets/fonts/fonts.css`

Write one `@font-face` rule per family. Two details are load-bearing:

- **Family names must be exactly `Manrope`, `Bitter` and `Roboto Mono`.** The admin CSS resolves fonts through `src/styles/tokens.generated.css` (`--sek-font-family-display: Bitter, serif;`, `--sek-font-family-body: Manrope, sans-serif;`, `--sek-font-family-mono: 'Roboto Mono', monospace;`), and `assets/admin-chrome.css` names `Bitter` directly. Fontsource's own CSS names these families `Bitter Variable` and so on. Copying that name would make every rule miss silently, and the fallback font would render with no error anywhere.
- Use a weight **range** (`font-weight: <min> <max>;`) covering at least the weights in use: Manrope 400/600/700, Bitter 500/600, Roboto Mono 400. Add `font-style: normal`, `font-display: swap`, the package's latin `unicode-range`, and a relative `src: url('./<file>.woff2') format('woff2')`.

Start the file with a comment recording each package name and exact version, the licence of each, and that the woff2 files are unmodified copies.

### 3. Enqueue changes, in both plugins

- `site/web/app/plugins/section-editor-kit/includes/AssetLoader.php`, `enqueueFonts()`: keep the `sek-fonts` handle; point `src` at `SEK_PLUGIN_URL . 'assets/fonts/fonts.css'` and pass `SEK_VERSION` as the version (a local file does need cache-busting, unlike the old static CDN URL). Rewrite the docblock so it no longer describes Google Fonts or the no-version rationale.
- `site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php`, `enqueueFonts()`: enqueue the same handle with the same free-plugin URL and version. Pro declares `Requires Plugins: section-editor-kit`, so `SEK_PLUGIN_URL` and `SEK_VERSION` are defined whenever pro runs. Rewrite its docblock likewise. The handle dedupes, so whichever plugin enqueues first wins and both now resolve to the same file.

Do not change any screen-gating logic (`enqueueAdminChrome*`, the hook-suffix lists, `enqueue()`). The gate is not the subject of this task.

### 4. Tests

Keep every existing paired positive/negative screen-gate test in `site/web/app/plugins/section-editor-kit/tests/AdminChromeEnqueueTest.php` and `site/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php` unchanged, including the `setUp()` `wp_dequeue_style('sek-fonts')` guard that lesson `negative-enqueue-assertion-discipline` explains. Add, in **each** suite, a test asserting the registered source: after a positive enqueue, `wp_styles()->registered['sek-fonts']->src` contains `assets/fonts/fonts.css` and does not contain `fonts.googleapis.com`. **Call `wp_deregister_style('sek-fonts')` at the start of that test, before triggering the plugin's own enqueue.** `setUp()` only dequeues, and the style *registration* persists across the whole run. In the premium suite, the free plugin's registration from an earlier test would otherwise survive, `wp_enqueue_style` would keep that first `src`, and the pro assertion would pass even if pro still pointed at googleapis (the implementation note in lesson `negative-enqueue-assertion-discipline`). Deregistering makes each test measure its own plugin's enqueue. Add a file-existence assertion that `SEK_PLUGIN_DIR . 'assets/fonts/fonts.css'` exists, so a missing file fails in PHPUnit rather than only in the browser. Name the tests in the existing `test_*` snake_case style.

## Runtime-read list

Read at session start and locate by identifier:

- `site/web/app/plugins/section-editor-kit/includes/AssetLoader.php`: `enqueueFonts()`, its two callers (`enqueue()` and the admin-chrome method).
- `site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php`: `enqueueFonts()` and its two callers.
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php`: the `SEK_PLUGIN_URL`, `SEK_PLUGIN_DIR` and `SEK_VERSION` defines.
- `site/web/app/plugins/section-editor-kit/tests/AdminChromeEnqueueTest.php` and `site/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php`: the `setUp()` dequeue and the positive/negative tests (`chromeHookProvider` in pro).
- `src/styles/tokens.generated.css` (`--sek-font-family-*`) and `site/web/app/plugins/section-editor-kit/assets/admin-chrome.css`: the family names the faces must match.
- `marketing-site/astro.config.mjs` (nested repo; read by explicit path): the Fontsource precedent for these same faces, read only as orientation.
- `.context/praxis/lessons/negative-enqueue-assertion-discipline.md`.

## Boundaries

Do not add the Fontsource packages to any `package.json`. Do not touch the editor bundle's CSS, the tokens, or `admin-chrome.css`. Do not change screen gating. Do not commit.

## Verification before you hand off

```bash
cd /data/projects/wp-component-editor && rg -F 'fonts.googleapis' site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro -g '!vendor' -g '!tests'; rg -F 'fonts.gstatic' site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro -g '!vendor' -g '!tests'; echo "sweep-done"
```

This must print only `sweep-done`. Then run `make test` (after the Docker preflight); both suites must be green. Then do a quick self-check in the browser with agent-browser on `'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config'` (quote the URL; log in per `commands.json` `browser-testing.wp-login-flow` with the `wordpress.free` credentials). Confirm the `fonts.css` request and the woff2 requests resolve with status 200 under `/app/plugins/section-editor-kit/assets/fonts/`. The evaluator runs the full browser matrix.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include the baseline-rows table from Step 0, the exact package versions and licences, the copied file names with their sizes, the verbatim sweep output, the `make test` summary lines, and the browser self-check result. In "Lessons applied", enumerate `negative-enqueue-assertion-discipline`, `verify-framework-specifics-against-installed-source` and `test-failures-never-out-of-scope` by id. For the last one, both PHPUnit suites must be green before handoff; a red test is yours to fix even if it looks unrelated.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
