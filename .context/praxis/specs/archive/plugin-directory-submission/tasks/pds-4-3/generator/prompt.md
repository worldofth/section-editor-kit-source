# Generator: pds-4-3 — The wp.org SVN `/assets/` set and the docs confirmation-screen shot

You are a generator producing the free plugin's WordPress.org directory artwork and screenshots. The deliverables are:

- a repo-root `wporg-assets/` directory with an icon (128 and 256 px) and a banner (772×250 and 1544×500), rasterised from hand-authored SVG sources by a new `scripts/build-wporg-assets.mjs`, plus a `--check` freshness mode;
- numbered `screenshot-N.png` files that match the readme's Screenshots captions;
- one extra docs-sized capture of the first-run install confirmation screen, recorded in the docs site's screenshot manifest and embedded on `getting-started/demo-sections.mdx` (nested `docs-site/` repo).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/node-build-script.md` for the script disciplines:

- Discipline 1 (explicit source enumeration with a hard file list, adapted from `git ls-files`);
- Discipline 2 (args-array subprocess rule, if you shell out at all);
- Discipline 4 (generated artefact, idempotence, never hand-edited), with one inversion: its "gitignore the artefact" half does not apply, because these PNGs are committed SVN assets (Step 1); the freshness check takes the gitignore's place as the drift guard.

Discipline 3 (throwaway-copy build isolation) and Discipline 5 (build hooks) do not apply: the script reads committed SVGs and writes committed PNGs, and it is a standalone CLI. Follow `.context/praxis/templates/generator/product-docs-content.md` Discipline 2 (screenshot wiring via the manifest's two-way `consumedBy` index) and Discipline 5 (voice) for the docs addendum. Follow `.context/praxis/templates/generator/general.md` for the peer-dependency preflight before `npm install`, Read-before-Edit, and § Shell (zsh) hazards. Prose-only abbreviation: `FREE/` = `site/web/app/plugins/section-editor-kit/`. Runnable commands use full repo-relative paths.

Every codebase fact in this prompt (line numbers, versions, file contents, routes) was true at authoring time and is a hypothesis at dispatch time. Verify each against the live tree before relying on it. Where the tree disagrees, the tree wins and you record the difference in the handoff.

**Scratch convention.** At the start, create one scratch dir outside the repo with `mktemp -d`, print its path, and use that **literal** path in every later Bash call (shell variables do not persist between calls). It is written `<scratch>` below.

**Which pass is this?** This step can be dispatched more than once. Decide from this task's handoffs before doing anything else, and state the pass at the top of your handoff. List the result handoffs newest first with

```
find /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4-3/handoffs -maxdepth 1 \( -name '*-result-*.md' -o -name 'capture-runbook-*.md' \) -printf '%T@ %f\n' | sort -rn
```

(an empty list on a fresh run is normal; do not use an `ls` glob, which zsh aborts on with "no matches found"). Every generator result you write starts with exactly one **status line** as its first line: `capture: complete` (normal), `capture: pending-main-thread` (Step 4 fallback), or `pass: undetermined` (no rule matched). The rules below read that first line only, never a mention elsewhere in the file. The **effective generator result** is the newest `generator-result-*.md` whose first line is not `pass: undetermined`.

Then apply these rules **in order**; the first that matches wins:

1. **Capture-completion pass**: the effective generator result's first line is `capture: pending-main-thread`, and the newest `capture-runbook-<n>.md` has a non-empty `## Main-thread output` section. Skip Steps 1–3 and the live part of Step 4 (or, inside a revise round, everything the notes did not name). Do Step 4's reconcile and viewing, Step 5 (manifest record, embed, docs gates) if the docs shot is involved, the Verification list, and a new generator result. If the pending result belonged to a revise round, carry its `## Revise round` section forward. Your result's first line is `capture: complete`.
2. **Revise round**: the newest file among `evaluator-result-*.md` and `visual-approval-result-*.md` is a visual-approval result with decision `revise`. Follow § Revise round at the end of this prompt; the maker's notes are your scope.
3. **Retry after the evaluator**: the newest of those files is an evaluator result with verdict `iterate`. Fix the evaluator's findings. This is an ordinary retry and counts toward the three-failure guardrail. If a `revise` visual-approval result is newer than the last evaluator result that passed (that is, a revise round is still being answered), carry the `## Revise round` section forward with every maker note and its answer, so the next evaluator re-checks them.
4. **Fresh run**: no `generator-result-*.md` exists yet. Run Steps 1–5.

If none of the four matches (for example, a generator result exists but the newest evaluator result is `pass` or `not-ready` with no newer visual-approval result, or the effective result is pending but the runbook's `## Main-thread output` is still empty), stop: write a generator result whose first line is `pass: undetermined`, then the reason and the handoff listing, and change nothing. Do not guess the pass. An undetermined result is a stop-and-surface for the orchestrator: it shows the result to the human, does not dispatch the evaluator, and counts nothing. Because the rules read the effective result, an undetermined result never hides an earlier pending capture.

A visual-approval result that is older than the newest evaluator result does not by itself make the pass a revise round.

## Why (read first)

Read `spec.md` (§ What We Know, the SVN-layout bullet: icon, banner and screenshots live in `/assets/` and do not ship in the ZIP; Acceptance Criterion 5) and `project-plan.md` § Phase 4 (pds-4-3, including its scope addendum). The icon and banner are the plugin's face in the directory. Brand visuals are maker-owned, so the pipeline pauses after the evaluator for the maker's visual approval. The screenshots are evidence of real screens, so they are captured from the live free site, never mocked.

## Decided scope (maker decisions at task creation, 2026-10-06)

1. **The mark is the existing SEK wordmark.** The marketing site's header uses the letters `SEK` as the logo: `marketing-site/src/components/sections/SiteHeader.astro`, the home link with `font-[family-name:var(--sek-font-family-display)]` (Bitter), `font-semibold` (600), `tracking-tight` (Tailwind's `-0.025em` letter-spacing), colour `--sek-color-on-surface`. Do not design a new mark. Render the wordmark as an SVG `<text>` element in Bitter 600 with that letter-spacing, rasterised through the bundled Bitter font, so the icon is the same wordmark the site uses, at any size, byte-reproducibly. Read the live `SiteHeader.astro` to confirm those classes before you start.
2. **No `icon.svg` is shipped.** wp.org accepts PNG icons alone. A text-based SVG icon would render on wp.org in the viewer's fonts, not Bitter. The plan's `wporg-assets/icon.svg` output is dropped. The SVG sources under `wporg-assets/source/` are build inputs, not SVN assets.
3. **A freshness check is added.** `scripts/build-wporg-assets.mjs --check` regenerates into a temp dir and byte-compares with the committed PNGs (exit 0 fresh, exit 1 stale, exit 2 the check could not run), wired as `npm run check:wporg-assets`. This makes the PNGs a generate/check pair like schema, tokens and the `.pot` (lesson `schema-generation-invariant`).

## Step 0 — Predecessor output and runtime reads

Your dependency is pds-4-2, which wrote `FREE/readme.txt`. Read its latest `handoffs/generator-result-*.md` and `handoffs/evaluator-result-*.md` under `.context/praxis/specs/plugin-directory-submission/tasks/pds-4-2/`. The `## For pds-4-3` block in the generator result lists, for each screenshot `N`: the caption verbatim, the screen, the route and the required state. That block, cross-checked against the live readme's `== Screenshots ==` section (the readme wins if they differ), is your shot list. If pds-4-2's Deviations section changed the shot list, honour it.

Then read these live:

- `marketing-site/scripts/build-og-images.mjs` (nested repo; read it by this explicit path). It is the precedent: the header contract, `configureFonts()` writing a `fonts.conf` that makes the bundled fonts the only font source (with `serif`→Bitter and `sans-serif`→Manrope remaps), `FONTCONFIG_FILE`/`FONTCONFIG_PATH` set **before** the dynamic `import('sharp')`, and a dimension assertion that throws before any write. Mirror its shape; do not import from it.
- `marketing-site/scripts/og-source/fonts/` (`Bitter-Variable.ttf`, `Manrope-Variable.ttf`, `OFL.txt`) and `marketing-site/package.json` (`"sharp": "^0.35.5"` at authoring time).
- `marketing-site/src/components/sections/SiteHeader.astro` (the wordmark; decided scope 1).
- `src/styles/tokens.generated.css` (`--sek-color-surface` `#F4F0E9`, `--sek-color-on-surface` `#1C1C18`, `--sek-color-primary` `#486455`, `--sek-color-on-primary`, `--sek-color-primary-container`, `--sek-color-secondary` `#744D99`, `--sek-color-surface-variant`, the font-family tokens).
- `.context/brand/subjects/wp-component-editor/syntheses/system.md` and `visual.md`. Read both before choosing colours. The rules that bind here:
  - green (primary) is identity and the one forward action, never decoration;
  - warmth comes from the warm neutrals (cream, taupe, warm darks), never from amber;
  - amber or orange appears nowhere (invariant I6, the warmth ceiling);
  - lavender is the cool pop colour and belongs as a small accent on dark surfaces, if at all;
  - Bitter is for titles and Manrope for body: the banner uses both if it carries a line of body text.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` and `voice-rulebook.md`, for any words in the banner and for the docs alt text (no U+2014 em dash, no banned terms).
- `FREE/readme.txt` (the Screenshots section).
- `package.json` (`scripts`), `eslint.config.js`, and the root `.gitignore`.
- `.context/praxis/config/commands.json`: `wordpress.free.*`, `browser-testing` (the `wp-login-flow`, the screenshot flag shape: `agent-browser screenshot --full <ABSOLUTE path>`, `--full` before the path, never `--full-page`, never a repo-relative path), `docker-db-query`, and `wp-eval-bootstrap-globals`.
- The docs-site capture contract: `docs-site/src/assets/screenshots/RECIPE.md` (the manifest schema, the determinism rule `agent-browser set media reduced-motion`, the crop recipe), `docs-site/src/assets/screenshots/manifest.yaml` (read two sibling records for shape and viewport, for example `editor-empty-state`), and `docs-site/src/content/docs/getting-started/demo-sections.mdx` (the `## What the install writes` section).
- The register note addressed to you: `rg -n -F '[pds-2.5-1 → pds-4-3]' .context/praxis/specs/plugin-directory-submission/progress/`.
- The first-run install flow you will drive: the pds-2-5 evaluator matrix at `.context/praxis/specs/plugin-directory-submission/tasks/pds-2-5/evaluator/prompt.md` § Phase 3 (setup, steps 1–5, teardown), and the State-Bracketed Live Installs subsection of `.context/praxis/templates/evaluator/php-evaluator.md`. pds-2-review changed the install screens after pds-2-5 (theme naming, the blocked-screen intro), so earlier screenshots are not references; capture fresh.

## Step 1 — Layout

Create `wporg-assets/` at the **repo root**, outside the plugin directory. `package:free` fails closed on any unclassified top-level entry inside the plugin, and the plugin's own `assets/` ships in the ZIP, so neither is a place for SVN artwork.

```
wporg-assets/
  README.md                 what goes to SVN /assets/ (the top-level PNGs only) and how to regenerate
  icon-128x128.png          generated
  icon-256x256.png          generated
  banner-772x250.png        generated
  banner-1544x500.png       generated
  screenshot-1.png …        captured (Step 4)
  source/
    icon.svg                hand-authored source (256×256 viewBox)
    icon-alternative.svg    the second icon candidate for the maker gate (not built, not shipped)
    icon-alternative-256.png  its preview render
    banner.svg              hand-authored source (1544×500 viewBox)
    fonts/                  Bitter-Variable.ttf, Manrope-Variable.ttf, OFL.txt (copied)
```

Copy the fonts with `cp` from `marketing-site/scripts/og-source/fonts/`, then prove fidelity with `diff` (empty output) or `cmp` per file. Never retype or re-download them (lesson `schema-generation-invariant`, cross-repo copy facet). `README.md` names the canonical source of the fonts and the refresh procedure (re-copy, then `npm run build:wporg-assets`). Nothing under `wporg-assets/` is gitignored: the PNGs are committed artefacts that the SVN runbook (pds-6-2) copies into `/assets/`.

## Step 2 — The SVG sources

Read the wp.org plugin assets guidance before drawing (`https://developer.wordpress.org/plugins/wordpress-org/plugin-assets/`; if WebFetch summarises away the exact sizes, record what you could confirm). At authoring time, the sizes were: icons 128×128 and 256×256; banners 772×250 and 1544×500; screenshots `screenshot-N.png` in any reasonable size; all assets in a flat `/assets/` directory.

- **Icon** (`source/icon.svg`, `viewBox="0 0 256 256"`): the `SEK` wordmark (decided scope 1) centred on a brand surface. Choose the ground and wordmark colours from the tokens under the brand rules above. Two natural readings are the wordmark in `on-surface` on cream `surface` (exactly the site header), or `on-primary` on the primary green (green as identity). Pick one, give your reason in the handoff, and keep the other as a second candidate the maker can compare at the gate: save its SVG as `wporg-assets/source/icon-alternative.svg` and render it to `wporg-assets/source/icon-alternative-256.png` once Step 3's script exists, through its exported render function (a `node --input-type=module -e` call with a one-row table), so it uses the same bundled-font path as the real icon. It must follow the same brand hard rules. Neither is in the script's source table and neither goes to SVN; the documentation step removes nothing, and the Phase 4 review decides whether they stay. If the maker picks the alternative, a revise round swaps the two SVGs. The chosen icon must stay legible at 128 px: check `icon-128x128.png` at 1:1. wp.org shows icons with rounded corners, so keep the wordmark inside a safe inset.
- **Banner** (`source/banner.svg`, `viewBox="0 0 1544 500"`, rasterised to 1544×500 and 772×250 from the same source): the wordmark at display size plus, optionally, one short line in Manrope describing what the plugin does (reuse or shorten pds-4-2's short description so the banner and listing agree; voice rules apply). wp.org overlays the plugin name at the banner's bottom-left, so keep the lower-left third free of essential content, and record that you did. Warm neutrals for the field, green only as identity, no amber, no gradients that drift warm.
- Both SVGs use `font-family="Bitter"` / `"Manrope"` by family name and `font-weight` as needed; the bundled variable fonts serve the weights through fontconfig. No `<image>` references, no external hrefs, no CSS `@import`.

## Step 3 — `scripts/build-wporg-assets.mjs`

Model it on `build-og-images.mjs`:

- **Header contract**: what it reads, what it writes, why the fonts are bundled, that the PNGs are generated and never hand-edited, the `--check` mode and its exit codes, and the run command.
- **Explicit source list**: a fixed table of `{ source, output, width, height }` rows (icon.svg → 128 and 256; banner.svg → 772×250 and 1544×500). Never a directory glob that would pick up a stray SVG. Throw, naming the file, if a listed source is missing.
- **`configureFonts()`** pointed at `wporg-assets/source/fonts/` with its own cache dir under `os.tmpdir()`, then `const { default: sharp } = await import('sharp')`.
- **Dimension gate**: each source's declared viewBox aspect must match its outputs' aspect, and each output must come out at exactly its listed size. Throw before writing anything if not. Render each output with `sharp(source, { density })` at a density that yields the target size directly (or `.resize(width, height)` from a sufficiently dense render), then `.png()`. Read back each written file's metadata and assert the dimensions.
- **Determinism**: no timestamps or other run-varying metadata in the PNGs (sharp strips metadata by default; do not add `withMetadata()`). Two runs must produce byte-identical files.
- **`--check`**: render every output into a `mkdtempSync` directory, byte-compare it with the committed file, print each stale file, exit 1 if any differs, exit 2 if a source or font is missing or sharp fails, and exit 0 otherwise. Clean the temp dir in a `finally`. It never writes under `wporg-assets/`.
- **Entry point**: `process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href`, from `node:url`.
- If you need no subprocess, say so in the header. If you add one, it follows the args-array rule (lesson `subprocess-injection-via-args-array`).

Wiring:

- `package.json`: add `"build:wporg-assets": "node scripts/build-wporg-assets.mjs"` and `"check:wporg-assets": "node scripts/build-wporg-assets.mjs --check"`. Add `sharp` to `devDependencies` at the version range marketing-site uses (`^0.35.5` at authoring time; confirm with `node -p "require('./marketing-site/package.json').devDependencies.sharp ?? require('./marketing-site/package.json').dependencies.sharp"` and `npm view sharp version`). Run general.md's peer-dependency preflight, then `npm install --save-dev sharp@<range>`. Expect more lockfile movement than one package: at authoring time the root already had `sharp@0.34.5` hoisted (`node_modules/sharp`, an optional dependency of `astro`, which asks for `^0.34.0`). Installing `^0.35.x` re-hoists 0.35 to `node_modules/sharp` and nests astro's 0.34.5 under `node_modules/astro/node_modules/sharp`, with a second set of `@img/*` platform packages. The acceptance rule for the lock diff: every changed or added entry is `sharp`, an `@img/*` package, a sharp dependency, or the nested astro copy of one of those; no other package's version changes. List every changed entry in the handoff and classify each. A `git diff | rg` over key lines cannot do this: `package-lock.json` is lockfile v3, where a version bump in place changes only the `"version"`, `"resolved"` and `"integrity"` lines, never the `"node_modules/…"` key line, so in-place bumps (including an unrelated package's) would be invisible. Compare the `packages` maps instead. Write this script to `<scratch>/lockdiff.cjs` and run `node <scratch>/lockdiff.cjs` from the repo root:

```js
// <scratch>/lockdiff.cjs — compare package-lock.json packages maps, HEAD vs working copy
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const base = process.argv[2] || 'HEAD'
const a = JSON.parse(execFileSync('git', ['show', `${base}:package-lock.json`], { maxBuffer: 1 << 26 })).packages
const b = JSON.parse(fs.readFileSync('package-lock.json', 'utf8')).packages
for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
  const x = a[k] && a[k].version, y = b[k] && b[k].version
  if (!(k in a)) console.log('ADDED  ', k, y)
  else if (!(k in b)) console.log('REMOVED', k, x)
  else if (x !== y) console.log('CHANGED', k, x, '->', y)
}
```

Every `ADDED`, `REMOVED` or `CHANGED` line must be `sharp`, an `@img/*` package, a sharp dependency, or the nested astro copy of one of those. Paste the full output into the handoff.
- `.context/praxis/config/commands.json`: add `"build-wporg-assets": "npm run build:wporg-assets"` and `"check-wporg-assets": "npm run check:wporg-assets"` to `validation`, and a `notes.build-wporg-assets` entry: what it produces, that the screenshots are captured (not generated) and are outside the check, and the font provenance.

Run `npm run build:wporg-assets`, view each PNG with the Read tool, and adjust the SVGs until they meet the brand rules and read well at 128 px and 772 px. Then run it twice more and confirm `sha256sum wporg-assets/icon-*.png wporg-assets/banner-*.png` is identical across the two runs, and that `npm run check:wporg-assets` exits 0.

## Step 4 — Screenshots (live capture)

Capture on the **free** site, after a fresh demo install on a throwaway stock classic theme. Never run the install against `starterkit-classic` or any committed theme.

**Stack up first.** Run `make up SITE=free && make isAccessible SITE=free` and confirm the free site responds before anything else in this step.

**Probe the browser before touching the site.** Run `agent-browser open about:blank` then `agent-browser close`. Lesson `capture-evidence-verified-not-re-run-for-asset-gates` records that a dispatched subagent can be auto-denied `agent-browser`, so this path is likely, not exceptional. Decide here, before the state bracket starts, so a denial can never leave the site half-changed:

- **The probe works**: run the state bracket below yourself.
- **The probe is denied**: change nothing on the site. Write `handoffs/capture-runbook-<n>.md` as numbered self-contained blocks (every path absolute, no shell variables across blocks, each block's expected output stated) covering the **whole** bracket: the before dump, the theme install and activation, `npm run build:free`, login, reduced motion and viewport, every capture (the wp.org shots and the docs shot, to their final absolute paths), Remove demo install, the restore, the after dump and the `diff` that must print nothing. Number it one above the highest existing runbook (`capture-runbook-1.md` on the first fallback; a revise-round fallback writes the next number and never edits an earlier runbook, which is evidence). End the runbook with an empty `## Main-thread output` heading. Then write your generator result with first line `capture: pending-main-thread` and a list of what remains (Step 4's reconcile and viewing, Step 5, the Verification items that need the captures), and stop. The orchestrator runs the blocks on the main thread, pastes their output under `## Main-thread output`, and re-dispatches you for the capture-completion pass. The orchestrator does **not** dispatch the evaluator while the effective generator result's first line is `capture: pending-main-thread`; this is an orchestration wait, not an iteration.

**State bracket** (php-evaluator.md § State-Bracketed Live Installs, the pds-2-5 setup and teardown):

1. **Before.** Record the active theme, whether `twentytwentyone` is installed and, if it is, a listing of its directory inside the container (`docker exec <free php_cli> find /var/www/html/web/app/themes/twentytwentyone -maxdepth 2 | sort`; the theme dir is gitignored, so `git status` cannot see leftovers in it), the `_sek_demo_content` postmeta counts by `meta_value` (via `$wpdb`, per `commands.json` → `docker-db-query.fallback-1-wp-eval`), the page and attachment totals, and the plugin's install options, present or ABSENT with values (at least `sek_starter_install`, `StarterInstaller::OPTION`, which removal deletes only when it kept no file; read the class for any other option it writes). Write the dump to `<scratch>/state-before.txt`. Flag-carrying wp-cli calls go through `cd /data/projects/wp-component-editor/docker/free-site && docker compose exec -T -w /var/www/html php-cli wp …`, never through `make wp-cli CMD=…`.
2. **Act.** Install and activate `twentytwentyone` if it is absent (`wp theme install twentytwentyone --activate`), or activate it. Run `npm run build:free` so the free bundle reflects current source. Log in per `wp-login-flow` with the `wordpress.free.*` credentials.
3. **Determinism.** Before every capture, run `agent-browser set media reduced-motion`, and set a fixed viewport with `agent-browser set viewport <w> <h>`: 1440×900 for the wp.org screenshots (record it), and the sibling manifest records' viewport (1920×1080 at authoring time) for the docs shot. Snapshot with `snapshot -i` and act on `@ref`s, never on label text. Quote every `admin.php?page=…` URL.
4. **Capture, in flow order.**
   - Sections page (`admin.php?page=sek-config`) with the "Install demo sections" card, then click **Review the changes** to reach the confirmation screen (`admin.php?page=sek-starter-install`). Capture it **before Confirm** for the docs shot (Step 5), and also as a wp.org screenshot if pds-4-2's list includes it.
   - Confirm. Then capture each remaining shot in the list: the editor on the demo page, the demo page's front end (take its URL from the success notice, not a guessed slug), the config editor, and whatever else the list names, each in the state the `## For pds-4-3` block specifies. Do not save any edit you make for a shot.
   - Write each file with `agent-browser screenshot --full <absolute path>` (or a viewport shot then a crop, per `RECIPE.md`, if a full-page capture is too tall to read in the directory). Save to `/data/projects/wp-component-editor/wporg-assets/screenshot-N.png`, numbered exactly as the readme lines.
5. **Remove and restore.** Run **Remove demo install** from the Sections page. Re-activate the recorded theme. Delete `twentytwentyone` only if it was absent before. Re-run the state dump (including the theme-dir listing if the theme was kept) to `<scratch>/state-after.txt` and `diff` it against the first. It must print nothing; record the line `STATE-IDENTICAL`. Confirm `git status --porcelain -- site/web/app/themes/` is empty. Run `agent-browser close`.

**Reconcile, two ways** (lesson `capture-evidence-verified-not-re-run-for-asset-gates`): every readme Screenshots line `N` has a non-empty `wporg-assets/screenshot-N.png`, and every `screenshot-*.png` file has a readme line. Record `file wporg-assets/screenshot-*.png` (dimensions) and `stat -c '%s %n'` (non-zero sizes). View each capture with the Read tool and confirm it shows what its caption says. A blank, wrong-screen or error-page capture is re-captured, never edited.

If a caption cannot be captured as worded (the screen does not exist or looks different from the caption), do not silently capture something else. Record it as a deviation with the caption you recommend, and leave `FREE/readme.txt` unchanged: the caption edit is routed through the documentation step to the Phase 4 review.

## Step 5 — Docs addendum (nested `docs-site/` repo)

This closes `COORDINATION-NOTE (open): [pds-2.5-1 → pds-4-3]` (the documentation step flips the token).

- **Capture**: the confirmation screen before Confirm, from the same run, at the sibling records' viewport with reduced motion, cropped per `RECIPE.md` if the siblings of comparable admin screens are crops. Save it as `docs-site/src/assets/screenshots/<id>.png` with a kebab-case `id` in the manifest's style (for example `first-run-install-confirmation`).
- **Manifest record**: add one record to `docs-site/src/assets/screenshots/manifest.yaml` with the same shape as its siblings (`id`, `description`, `source.url` (the exact `https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-starter-install` URL), `source.viewport`, `source.selector`, `source.reducedMotion: true`, `path`, `consumedBy: [getting-started/demo-sections]`). Add a dated provenance line to the header comment block, as earlier tasks did, naming pds-4-3 and the throwaway-theme seed and revert.
- **Embed**: on `docs-site/src/content/docs/getting-started/demo-sections.mdx`, place the image inside `## What the install writes`, after its opening paragraph, using the relative path form the sibling pages use (`![<alt>](../../../assets/screenshots/<id>.png)`). The alt text describes the screen in the docs register, without an em dash or a banned term.
- **Two-way reconcile**: the new embed has a record, and the record's `consumedBy` names the page. Run the reconcile across the whole manifest (every record's `consumedBy` page embeds it, every embed under `docs-site/src/content/docs` has a record) and report its output.
- **Gates**: `cd /data/projects/wp-component-editor/docs-site && npm run build`, `npm test`, `npm run type-check`, and `npm run check:field-reference`, each exit 0. Then read the built page's HTML under `docs-site/dist/` and confirm the image is rendered inside the "What the install writes" section.
- These edits are in the nested `docs-site/` repo. Check them with `git -C docs-site status` and `git -C docs-site diff`. Do not commit; the orchestrator commits the docs-site repo separately (lesson `nested-repo-extraction-inheritance-breaks`: search and stage inside the nested repo explicitly).

## Boundaries

Create `wporg-assets/` (Step 1 layout) and `scripts/build-wporg-assets.mjs`. Edit `package.json` (two scripts and the sharp dev dependency), `package-lock.json` (via `npm install` only), and `.context/praxis/config/commands.json`. In the nested `docs-site/` repo, add one PNG, edit `manifest.yaml` and `getting-started/demo-sections.mdx`. Do not edit `FREE/readme.txt`, plugin source, the marketing site (read only), `spec.md`, or other tasks' files, and leave both Docker sites in the state you found them. Do not commit in either repo.

## Verification before you hand off

Run each command separately and capture its exit code off the command (`cmd > <scratch>/x.log 2>&1; echo "exit=$?"`):

- `npm run build:wporg-assets` twice, with identical `sha256sum` of the four generated PNGs; then `npm run check:wporg-assets` (exit 0).
- `file wporg-assets/*.png`: the icons are exactly 128×128 and 256×256, and the banners exactly 772×250 and 1544×500.
- The dimension gate fires. Export the render function so it takes a source table and an output directory (the CLI passes the fixed table and `wporg-assets/`). Copy `wporg-assets/source/banner.svg` to `<scratch>/bad-banner.svg`, change its `viewBox` to a wrong aspect there, and call the exported function from a `node --input-type=module -e` one-liner with a one-row table pointing at that file and an empty `<scratch>/out` directory. It must throw, naming the file, and `<scratch>/out` must stay empty. Nothing in the repo is perturbed.
- The freshness check fires: copy one generated PNG to `<scratch>`, overwrite the committed one with a different valid PNG (for example the other icon size), run `npm run check:wporg-assets` (exit 1, naming the file), then restore it from the scratch copy and re-run (exit 0).
- `npm run lint` is green, and `node --check scripts/build-wporg-assets.mjs` exits 0. At authoring time `eslint.config.js` applied rules only to `**/*.{ts,tsx}`, so for a `.mjs` file `lint` is a parse check, not a rules check; the subprocess sweep and the evaluator's read are the real review.
- The screenshot two-way reconcile, sizes and `STATE-IDENTICAL`.
- The four docs gates and the built-HTML check.
- `git status --porcelain` and `git -C docs-site status --porcelain` show only the files in Boundaries plus this task's `handoffs/`.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`, with the status line (§ Which pass is this?) as its first line. A capture-completion, revise-round or retry result that skips Steps 1–3 copies their evidence forward **unchanged** from the effective generator result (the newest one whose first line is not `pass: undetermined`) under a `## Carried forward from generator-result-<n>` heading (the design and colour table, the font `cmp` proof, the `lockdiff.cjs` output, the render call for `icon-alternative-256.png`, the two gate proofs), and replaces only what this pass re-did. The evaluator reads the latest result. Its Acceptance Reasoning follows node-build-script.md's list where it applies (source list, generated-artefact status, idempotence hashes, the entry point), plus:

- the design: colour choices with token names and hex values, the brand rule each satisfies, the icon candidate you chose and the alternative's paths under `wporg-assets/source/`, the banner's lower-left clearance, and the font `diff` proof;
- the two gate proofs (dimension and freshness), verbatim;
- the capture log: viewport, reduced-motion, every command, absolute paths, the before/after state dumps and `STATE-IDENTICAL`;
- the screenshot reconcile table (`N`, caption, file, dimensions, size, what it shows);
- the docs addendum: the manifest record, the embed line, the two-way reconcile output, the four docs gate exit codes, and the built-HTML evidence;
- a `## For the visual-approval gate` block listing the absolute paths of every image the maker should look at (both icons, both banners, `wporg-assets/source/icon-alternative-256.png`, each screenshot, the docs shot), with one line each saying what to judge.

Record departures in Deviations with `pre_approved`/`budget_counted` per item (the three decided-scope items are task-creation decisions, not deviations; the main-thread capture fallback, if used, is `pre_approved: true`). In "Lessons applied", enumerate `schema-generation-invariant` and `capture-evidence-verified-not-re-run-for-asset-gates` by id (this task's prescribed lessons), plus `fixture-isolation-for-round-trip-tests`, `config-enablement`, `nested-repo-extraction-inheritance-breaks` and `handoff-runtime-read` if you applied them.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Revise round

Run this section instead of Steps 1–5 when **Which pass is this?** identifies a revise round. The maker's notes in the newest visual-approval result are your whole scope.

- Change only what the notes name: an SVG source (including swapping `icon.svg` and `icon-alternative.svg` if the maker chose the alternative, then re-rendering `icon-alternative-256.png` from the new alternative), a colour, spacing, a single retaken screenshot, or the docs shot. Everything else stays byte-identical.
- Regenerate with `npm run build:wporg-assets`; never edit a PNG. Re-run the two gate proofs and `npm run check:wporg-assets`.
- Retake a screenshot only if the notes name it, under the full state bracket of Step 4 (or a new numbered `capture-runbook-<n>.md` fallback), and re-run the two-way reconcile.
- If a docs-site file changes, re-run the four docs gates.
- Write `generator-result-<n>.md` as usual, with a `## Revise round` section that lists each maker note and the change that answers it (file, before → after), and a refreshed `## For the visual-approval gate` block.

