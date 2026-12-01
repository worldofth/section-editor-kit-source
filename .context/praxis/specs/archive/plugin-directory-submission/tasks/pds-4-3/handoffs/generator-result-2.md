capture: complete

# pds-4-3 generator result (iteration 2, revise round)

**Pass:** revise round (rule 2). The handoff listing (`find …/pds-4-3/handoffs -maxdepth 1 \( -name '*-result-*.md' -o -name 'capture-runbook-*.md' \) -printf '%T@ %f\n' | sort -rn`) printed, newest first:

```
1791286708.7249750040 visual-approval-result-1.md
1791283197.1186928150 evaluator-result-1.md
1791283030.5964528290 generator-result-1.md
```

The newest of the evaluator/visual-approval results is `visual-approval-result-1.md`, decision `revise`. Rule 1 does not apply: the effective generator result (`generator-result-1.md`) starts `capture: complete`, and there is no runbook. Scope is the maker's one note: retake screenshot-1.

Scratch dir: `/tmp/tmp.WDT4gyWM55` (from `mktemp -d`, outside the repo; holds every log named below).

## Revise round

| # | Maker note (visual-approval-result-1) | Change that answers it |
|---|---|---|
| 1 | "Retake screenshot-1 (editor on the demo page) after the image-field fix has landed, so the Backdrop Image field shows the selected image. Change nothing else: every other image is approved as-is." | `wporg-assets/screenshot-1.png` was retaken from a **fresh** starter install made on the current code (HEAD `6346cd85`, the pds-4-3a importer fix; `npm run build:free` run first). Before → after: sha256 `9ef1c39194e380b4bc27fb545ffe8540a023910573dd48d79a2f6617bcb8ecd7` (1062x1578, 480444 B, Backdrop Image shows only "Select Image") → `0a6a263dd6227573951b5673a71ddf3f08e3aa62a40ef3d8543f7db4cc28d1cb` (1062x1740, 530041 B, Backdrop Image shows the fjord thumbnail with Change / Remove). Same caption, viewport (1440x900), reduced motion, preview scroll (290 px) and crop method (`#titlediv` top to `.sek-editor` bottom). |

Nothing else changed. Proof, `find wporg-assets -type f | sort | xargs sha256sum` before and after this pass, `diff` output (the only line pair is screenshot-1):

```
6c6
< 9ef1c39194e380b4bc27fb545ffe8540a023910573dd48d79a2f6617bcb8ecd7  wporg-assets/screenshot-1.png
---
> 0a6a263dd6227573951b5673a71ddf3f08e3aa62a40ef3d8543f7db4cc28d1cb  wporg-assets/screenshot-1.png
```

- The other 15 files under `wporg-assets/` hash identically. That covers the four generated PNGs, screenshots 2-4, README, both SVG sources, the alternative icon and its preview, and the fonts. The before list equals evaluator-result-1's Phase 0 hash list.
- Docs site: the `git -C docs-site diff | sha256sum` and the docs-shot sha256 (`8f491c34…3f01`) were the same before and after (`DOCS-SITE-UNCHANGED`). The manifest, the embed and the docs shot were not touched, so the four docs gates were not re-run (the prompt re-runs them only "if a docs-site file changes").
- `package.json`, `package-lock.json`, `.context/praxis/config/commands.json` and `scripts/build-wporg-assets.mjs` have the same sha256 before and after (`MISC-UNCHANGED`).
- `FREE/readme.txt`: `git diff --quiet HEAD -- site/web/app/plugins/section-editor-kit/readme.txt` exit 0.
- `npm run build:wporg-assets` was **not** run. No SVG changed, so the four generated PNGs keep their committed bytes. `check:wporg-assets` proves they still equal a fresh render (below).

## What was implemented

- Retook screenshot-1 under the full Step 4 state bracket on the free site, on a throwaway `twentytwentyone`, with a fresh starter install made on the current importer code. Proved STATE-IDENTICAL restore.
- Re-ran `check:wporg-assets` and both gate proofs, plus the two-way readme ↔ file reconcile.

## Files changed

- `/data/projects/wp-component-editor/wporg-assets/screenshot-1.png`: retaken (1062x1740).

That is the only file changed by this pass, apart from this handoff and `handoffs/process-reflection-generator.md`, which gets a revise-round block appended. `git status --porcelain` is the same set as after iteration 1: ` M .context/praxis/config/commands.json`, ` M package-lock.json`, ` M package.json`, `?? scripts/build-wporg-assets.mjs`, `?? wporg-assets/`, plus this task's `handoffs/` (` M handoffs/index.yaml` is the orchestrator's). `git -C docs-site status --porcelain` is the same three entries as iteration 1. HEAD: `6346cd85` (monorepo) and `b2f1d58` (docs-site). Nothing was committed in either repo.

## Acceptance Reasoning

### Live-tree check for this pass

- HEAD is `6346cd85` (`[pds-4-3a]: fix - Store demo-imported image fields as {id,url,alt,thumbnail}`), so the importer fix is in the tree.
- `npm run build:free` exit 0, `main-D5rPvyjM.js`. That is the same bundle hash as pds-4-3 iteration 1 and pds-4-3a (no TS changed).
- The fresh install stored the object shape. I read the demo page's `_sek_data` with `wp eval` (post 179): `"backdropImage":{"id":180,"url":"https://free.sek.dev.tom-hopkins.com/app/uploads/2026/10/hero.jpg","alt":"Fieldwork studio hero backdrop","thumbnail":"https://free.sek.dev.tom-hopkins.com/app/uploads/2026/10/hero-150x150.jpg"}`.

### Capture log (screenshot-1 retake)

- **Stack:** `make up SITE=free` exit 0, `make isAccessible SITE=free` exit 0 (`OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`). Containers `sek_free_{php_fpm,nginx,php_cli,mysql}` Up.
- **Browser probe** (before touching the site): `agent-browser open about:blank` exit 0, `agent-browser close` exit 0. It worked, so I ran the bracket myself and wrote no runbook.
- **Before** (`/tmp/tmp.WDT4gyWM55/state-before.txt`). I copied two read-only `$wpdb` dump scripts into the container (`docker cp` to `/tmp/pds43r-dump-{a,b}.php`) and ran each with `cd docker/free-site && docker compose exec -T -w /var/www/html php-cli wp eval-file …`. Dump (a) is iteration 1's pds-4-3 script, the same fields as before. Dump (b) is pds-4-3a's superset (`handoffs/live-state-dump.php`: all post types, postmeta/options totals, `sek_*` option names, uploads file count). The third part is the in-container theme-dir check.
  ```
  active_template=starterkit-classic
  active_stylesheet=starterkit-classic
  twentytwentyone_installed=no
  _sek_demo_content[1]=16
  posts_total[page]=10
  posts_total[attachment]=12
  max_post_id=42
  option[sek_starter_install]=ABSENT
  option[sek_starter_demo_version]=ABSENT
  option[sek_starter_demo_page_id]=ABSENT
  option[sek_demo_content_version]="1"
  option[sek_demo_content_page_id]="4"
  ---
  active_template=starterkit-classic
  active_stylesheet=starterkit-classic
  twentytwentyone_installed=no
  _sek_demo_content[1]=16
  posts_total[page]=10
  posts_total[post]=9
  posts_total[attachment]=12
  posts_total[nav_menu_item]=0
  posts_total[all]=37
  postmeta_total=101
  max_post_id=42
  option[sek_starter_install]=ABSENT
  option[sek_starter_demo_version]=ABSENT
  option[sek_starter_demo_page_id]=ABSENT
  option[sek_demo_content_version]="1"
  option[sek_demo_content_page_id]="4"
  sek_option_names=sek_demo_content_page_id,sek_demo_content_version
  options_total=140
  uploads_files=114
  ---
  twentytwentyone dir ABSENT
  ```
  Part (a) is line-for-line the same as iteration 1's before dump. `git status --porcelain -- site/web/app/themes/` was empty.
- **Act:**
  - `wp theme install twentytwentyone --activate` (`Success: Switched to 'Twenty Twenty-One' theme.`). I saved the fresh-install dir listing (`docker exec sek_free_php_cli sh -c 'find /var/www/html/web/app/themes/twentytwentyone -maxdepth 2 | sort'`, 48 entries) to `/tmp/tmp.WDT4gyWM55/theme-dir-fresh.txt`.
  - `npm run build:free` exit 0 (`main-D5rPvyjM.js`).
  - Login per `wp-login-flow`: `set media reduced-motion`, `set viewport 1440 900`, `open 'https://free.sek.dev.tom-hopkins.com/wp/wp-login.php'`, `snapshot -i`, `fill @e2 admin`, `fill @e3 admin`, `click @e7`.
- **Install:**
  - `open 'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config'`, then `snapshot -i` and **Review the changes** (`@e71`), which landed on `admin.php?page=sek-starter-install`.
  - **Confirm and install** (`@e70`) led to `admin.php?page=sek-config&notice=starter_installed`. Notice: "The demo sections are installed and the demo page "SEK starter" is ready. View demo page".
  - `wp option get sek_starter_demo_page_id` gave 179. The image attachment is 180.
  - Screenshot 2 and the docs shot were not retaken (approved as-is).
- **Capture:**
  - `set media reduced-motion`, `set viewport 1440 900`, `open 'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/post.php?post=179&action=edit'`, `snapshot -i`. Clicked the Hero card (`@e85`) to expand it.
  - **Field probe:** after expanding, `snapshot -i` showed `button "Change" [ref=e103]` and `button "Remove" [ref=e104]` in the Hero card. The DOM probe returned `{"img":{"src":"https://free.sek.dev.tom-hopkins.com/app/uploads/2026/10/hero-150x150.jpg","alt":"Fieldwork studio hero backdrop","nw":150,"complete":true},"btns":["Change","Remove"],"selectImage":0}`, so the page has no "Select Image" button.
  - **Preview iframe:** I chose it by the wysiwyg exclusion. Two iframes are on the page. `wysiwyg-content-0-intro_ifr` is inside the TinyMCE wrap. The other is `title="Live Preview"` (height 900), which I used. Its `contentWindow.scrollTo(0,290)` read back `scrollY 290`, and its section roots are `["sek-hero","sek-features"]`. Then `window.scrollTo(0,0)`. This is the same 290 px preview scroll as iteration 1, so the hero text, the hero image and the feature-highlights heading are all in the preview pane.
  - `agent-browser screenshot --full /tmp/tmp.WDT4gyWM55/ed-full.png` produced a 1440x1991 capture.
  - `get box '#titlediv'` gave x58 y164.02 w1062. `get box '.sek-editor'` gave x58 y242.58 w1062 h1661, so its bottom is at 1903.58.
  - PIL crop `(58,164,1120,1904)` wrote `/tmp/tmp.WDT4gyWM55/ed-crop.png` (1062x1740). I copied it to `/data/projects/wp-component-editor/wporg-assets/screenshot-1.png` (`cmp` exit 0).
  - Same method as iteration 1, which used crop `(58,164,1120,1742)`. The left/right/top edges are the same. The bottom is 162 px lower because the Backdrop Image field now holds a 150 px thumbnail plus the Change/Remove row instead of the single "Select Image" button.
  - No value was edited, and Update was not pressed.
- **Remove and restore:**
  - `open 'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config'`, then `snapshot -i`. I clicked **Remove demo install** (`@e73`), not the showcase's "Remove demo content" button (`@e74`). That opened `admin.php?page=sek-starter-install&mode=remove`.
  - **Confirm and remove** (`@e70`) led to `notice=starter_removed`: "The demo install was removed: the files it added to the theme, the demo page and its image."
  - The theme-dir listing after removal diffed identical to the fresh-install listing (`THEME-DIR-IDENTICAL-TO-FRESH-INSTALL`).
  - `wp theme activate starterkit-classic` (`Success: Switched to 'Starterkit Classic' theme.`), then `wp theme delete twentytwentyone`, because it was absent before (`Deleted 'twentytwentyone' theme.`).
  - **After** dump (`/tmp/tmp.WDT4gyWM55/state-after.txt`, the same three parts). `diff /tmp/tmp.WDT4gyWM55/state-before.txt /tmp/tmp.WDT4gyWM55/state-after.txt` printed nothing (exit 0):

  **STATE-IDENTICAL**

  - `git status --porcelain -- site/web/app/themes/` was empty before and after (0 bytes, diff exit 0). I removed the container's `/tmp/pds43r-dump-*.php` (a re-listing found none) and ran `agent-browser close`.
- **Outside the dump contract (same caveat as iteration 1 and pds-4-3a):**
  - The core theme switch rewrites the `sidebars_widgets.time` stamp inside the already-existing `theme_mods_starterkit-classic` and `theme_mods_twentytwentyone` options. `options_total` is the same (140), so no option was added or removed.
  - Auto-increment IDs moved on (page 179, attachment 180). `max_post_id` is back to 42.

### Gate proofs (re-run in this pass, verbatim)

**`npm run check:wporg-assets`** (the first run of the pass, before any probe): exit 0, `[build-wporg-assets] fresh: 4 PNG(s) match a fresh render byte for byte.`

**Dimension gate.** I ran `cp wporg-assets/source/banner.svg /tmp/tmp.WDT4gyWM55/bad-banner.svg`. `sed` then changed the copy's viewBox to `viewBox="0 0 1544 700"` (confirmed with `rg -o`). The output dir `/tmp/tmp.WDT4gyWM55/out` was created empty. The run:
```
$ node --input-type=module -e "import { renderAssets } from './scripts/build-wporg-assets.mjs'
try { await renderAssets([{ source: '/tmp/tmp.WDT4gyWM55/bad-banner.svg', output: 'banner-1544x500.png', width: 1544, height: 500 }], '/tmp/tmp.WDT4gyWM55/out'); console.log('DID NOT THROW'); process.exitCode = 1 }
catch (e) { console.log('THREW:', e.message) }"
THREW: [build-wporg-assets] /tmp/tmp.WDT4gyWM55/bad-banner.svg: viewBox 1544x700 does not match the aspect of banner-1544x500.png (1544x500)
node exit=0
out contents: 0
```
The repo's `banner.svg` is unchanged (its hash is in the identical 15 of the tree diff).

**Freshness gate.**
```
$ cp wporg-assets/icon-256x256.png /tmp/tmp.WDT4gyWM55/icon-256x256.backup.png
$ cp wporg-assets/icon-128x128.png wporg-assets/icon-256x256.png
$ npm run check:wporg-assets            → stale check exit=1
[build-wporg-assets] STALE: /data/projects/wp-component-editor/wporg-assets/icon-256x256.png
[build-wporg-assets] 1 file(s) differ from a fresh render; run `npm run build:wporg-assets`.
$ cp /tmp/tmp.WDT4gyWM55/icon-256x256.backup.png wporg-assets/icon-256x256.png ; cmp → exit 0
$ npm run check:wporg-assets            → restored check exit=0
[build-wporg-assets] fresh: 4 PNG(s) match a fresh render byte for byte.
```

`node --check scripts/build-wporg-assets.mjs` exit 0. The script is byte-unchanged from iteration 1, where `npm run lint` passed. I did not re-run lint because no linted file changed.

### Screenshot reconcile (two-way, re-run)

I ran awk over `FREE/readme.txt` `== Screenshots ==` (line 100), for each direction:
```
readme 1 -> wporg-assets/screenshot-1.png OK
readme 2 -> wporg-assets/screenshot-2.png OK
readme 3 -> wporg-assets/screenshot-3.png OK
readme 4 -> wporg-assets/screenshot-4.png OK
wporg-assets/screenshot-1.png -> readme line 1 OK
wporg-assets/screenshot-2.png -> readme line 2 OK
wporg-assets/screenshot-3.png -> readme line 3 OK
wporg-assets/screenshot-4.png -> readme line 4 OK
```
`file`: screenshot-1 `1062 x 1740`, screenshot-2 `1440 x 900`, screenshot-3 `1440 x 1725`, screenshot-4 `1382 x 1934`. `stat -c '%s %n'`: 530041, 71273, 402435, 90205 (all non-zero).

| N | Caption (readme line) | File | Dimensions | Size (bytes) | What it shows |
|---|---|---|---|---|---|
| 1 | The demo page in the SEK editor: its hero and feature highlights sections on the left, and the live preview on the right. (102) | `wporg-assets/screenshot-1.png` (**retaken**) | 1062 x 1740 | 530041 | Edit screen of "SEK starter" (title, permalink). In the SEK editor, the Hero card is expanded: Eyebrow, Headline, Intro, **Backdrop Image showing the fjord thumbnail with Change / Remove**, Primary CTA, Section Padding. The Feature Highlights card is collapsed below. The live preview on the right shows the hero (eyebrow, headline, intro, "See how it works", fjord image) and the feature-highlights heading "A bounded set of sections, chosen on purpose" |
| 2 | The demo install's confirmation screen, which lists every file it will write into the theme before anything changes. (103) | `wporg-assets/screenshot-2.png` (unchanged) | 1440 x 900 | 71273 | as iteration 1 |
| 3 | The demo page on the front end of a classic theme, rendered through the SEK Starter page template. (104) | `wporg-assets/screenshot-3.png` (unchanged) | 1440 x 1725 | 402435 | as iteration 1 |
| 4 | The config editor open on the hero section's config, where its fields are defined. (105) | `wporg-assets/screenshot-4.png` (unchanged) | 1382 x 1934 | 90205 | as iteration 1 |

I viewed the retaken screenshot-1 with the Read tool. It shows its caption's screen, and the Backdrop Image field shows the selected image. There is no blank, wrong-screen or error page. The caption still holds as worded, so no caption change is needed.

## Deviations

- D1 (carried from iteration 1, now applied to the retake as well): screenshot-1 is a selector-box crop of a `--full` capture, not the raw full-page file. The reason is the same as before: at 1440x900 the fixed admin-menu background stops partway down a tall `--full` capture. The crop method and edges are unchanged; only the bottom moved with the taller field.
  - pre_approved: false
  - budget_counted: true (already counted in iteration 1; this pass does not add a new departure)

No new deviations. Not deviations:
- The retake's height changed (1578 → 1740) because the content is taller. The prompt asks for consistent framing, crop method and viewport, and all three held.
- The bracket used the pds-4-3a superset dump next to iteration 1's dump. That adds evidence and changes nothing.

## Coordination notes

- Coordination note 1 of iteration 1 (empty Backdrop Image field) is **resolved for this task's screenshot**. The pds-4-3a importer fix plus a fresh install made the field show the image. The suggested `COORDINATION-NOTE … demo image field empty` token is moot for screenshot-1. pds-4-3a records that the dev sites' existing Fieldwork showcase (page 4) still holds legacy bare IDs; that is outside this task.
- Coordination notes 2-4 of iteration 1 are unchanged. The maker accepted them as-is at the gate (visual-approval-result-1, "Observations presented").
- `[pds-2.5-1 → pds-4-3]` stays satisfied by the unchanged docs addendum. The documentation step flips the token.

## For the visual-approval gate

- `/data/projects/wp-component-editor/wporg-assets/screenshot-1.png`: **the only changed image.** It is the retaken editor shot on the demo page. Check that the Backdrop Image field now shows the fjord thumbnail with Change / Remove and that the framing matches the approved original.
- Unchanged and already approved (byte-identical to the images presented at gate 1, listed for completeness):
  - `/data/projects/wp-component-editor/wporg-assets/icon-256x256.png`
  - `/data/projects/wp-component-editor/wporg-assets/icon-128x128.png`
  - `/data/projects/wp-component-editor/wporg-assets/source/icon-alternative-256.png`
  - `/data/projects/wp-component-editor/wporg-assets/banner-1544x500.png`
  - `/data/projects/wp-component-editor/wporg-assets/banner-772x250.png`
  - `/data/projects/wp-component-editor/wporg-assets/screenshot-2.png`
  - `/data/projects/wp-component-editor/wporg-assets/screenshot-3.png`
  - `/data/projects/wp-component-editor/wporg-assets/screenshot-4.png`
  - `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/first-run-install-confirmation.png`

## Lessons applied

- `schema-generation-invariant` (prescribed): no SVG changed, so nothing was regenerated. `check:wporg-assets` (exit 0) and the stale (exit 1) proof show that the committed PNGs still match a fresh render.
- `capture-evidence-verified-not-re-run-for-asset-gates` (prescribed): the evaluator can verify the retake from this record without re-running it. The record holds the probe before touching the site, every command with absolute paths, both state dumps with `STATE-IDENTICAL`, the field DOM probe, the crop boxes and the two-way reconcile with sizes and dimensions.
- `fixture-isolation-for-round-trip-tests` (applied): the throwaway, gitignored `twentytwentyone` was used and then deleted. Update was never pressed. The bracket was proven by the dump diff, the theme-dir listing diff and the `git status` check.
- `config-enablement` (applied): the install card appears only with a config-less active theme, and the page id came from `sek_starter_demo_page_id` (179), not a guessed id.
- `handoff-runtime-read` (applied): I read iteration 1's bracket, crop method and preview scroll, plus pds-4-3a's dump script, the `@e73`/`@e74` hazard and the fresh-install requirement, at runtime instead of re-deriving them.
- `nested-repo-extraction-inheritance-breaks` (applied): docs-site was checked separately (`git -C docs-site status`, diff hash) and is unchanged. Nothing was committed.

## Notes

- `handoffs/index.yaml` was left as is for the orchestrator.
- Steps 1-3 and the docs addendum were not re-done. Their evidence is carried forward unchanged below. The two gate proofs above replace iteration 1's, which were re-run in this pass with the same results.

## Carried forward from generator-result-1

Verbatim from `generator-result-1.md` (Steps 1-3 and the docs addendum were not re-done in this pass). Scratch paths inside refer to iteration 1's dir `/tmp/tmp.pLQTA3Yd6F`.

### Live-tree differences from the prompt (the tree won)

- `SiteHeader.astro` (line 126) confirmed: `font-[family-name:var(--sek-font-family-display)] … font-semibold tracking-tight text-[color:var(--sek-color-on-surface)]`, text `SEK`.
- Tokens confirmed as authored (`surface #F4F0E9`, `on-surface #1C1C18`, `primary #486455`, `on-primary #FFFFFF`, `secondary #744D99`, `surface-variant #EBE1D2`). Also used: `on-surface-variant #4C463B`, `outline #7D7669`, `outline-variant #CEC5B6`.
- The root `sharp@0.34.5` (via astro) was there as predicted. Plain `npm install --save-dev sharp@^0.35.5` failed ERESOLVE on the known `@wordpress/e2e-test-utils-playwright` ↔ `@types/node` peer conflict. It succeeded with `--legacy-peer-deps`, the resolution `generator/general.md` documents for that exact conflict. The pre-install peer preflight (`npm ls --depth=0 | rg -i 'peer dep|missing|UNMET|invalid'`) printed nothing.
- WebFetch of the wp.org plugin-assets page confirmed: `icon-128x128`, `icon-256x256` (png|jpg|gif), `icon.svg` only with a PNG fallback, `banner-772x250` / `banner-1544x500` (jpg|png), lowercase `screenshot-N.(png|jpg)`, flat `/assets/` top-level dir. **Not confirmed:** where wp.org overlays the plugin name; the page summary did not say. I kept the lower-left third clear as instructed anyway.
- SVG comments cannot contain `--` (XML). The first build failed on `--sek-…` token names inside comments, so the comments say `token sek-color-…`.
- The free site's admin shows a dev-only `Bedrock: Search engine indexing has been discouraged…` notice on every admin screen. It is in screenshots 2 and 4 and in the docs shot, as in sibling docs captures such as `config-editor-section-list.png`. See the visual-approval block.

### Source list, generated-artefact status, idempotence, entry point (node-build-script.md)

- **Source enumeration (Discipline 1, adapted):** `SOURCES` is a fixed four-row table `{ source, output, width, height }` (icon.svg → 128, 256; banner.svg → 772x250, 1544x500). There is no glob, so `icon-alternative.svg` is never built. A missing listed source throws `source missing: <abs path>`. Fonts are a fixed two-file list (`configureFonts()` throws `bundled font missing: <path>`).
- **Subprocess (Discipline 2):** none. The header states this. `rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' -e 'spawn' -e 'child_process' scripts/build-wporg-assets.mjs` hits only lines 57-58, the header comment that says there is no subprocess.
- **Generated artefact (Discipline 4, inverted half):** the PNGs are committed (not gitignored), and `--check` is the drift guard. The header and README say they are never hand-edited.
- **Dimension gate:** gate 1 checks every row's viewBox aspect against the output aspect, before any render. Gate 2 renders each output in memory at `density = 72 * width / intrinsicWidth` and asserts the exact buffer size. Only then does the write phase run, and it reads each written file's metadata back. Default sharp metadata stripping; fixed `png({ compressionLevel: 9, adaptiveFiltering: false, palette: false })`.
- **Entry point:** `if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)`. `npm run build:wporg-assets` fires it (logs below). The one-liner imports do not.
- **Idempotence:** build run 2 and run 3, `sha256sum wporg-assets/icon-*.png wporg-assets/banner-*.png` identical (`diff` of the two hash files exit 0):

```
f12111d0d29370ce8740188008eee5e3acc9aec61eb4b4c49eb8bee3d0184a05  wporg-assets/icon-128x128.png
fea9b4f7028e912175ed5df31f8172d8b4a4d68a894049953cfa067c5faa2815  wporg-assets/icon-256x256.png
c0640ca53b25781d9784d8d31772771712090cb2301315b653c0edd53db4242e  wporg-assets/banner-1544x500.png
f3930126f1d714b6df7cfdffc6711bbd98c95573672381ee8a9517c7454fe712  wporg-assets/banner-772x250.png
```
  `npm run check:wporg-assets` → exit 0, `[build-wporg-assets] fresh: 4 PNG(s) match a fresh render byte for byte.` (re-run at the end of the session: exit 0).
- **Dimensions:** `file wporg-assets/*.png`: icon-128x128 `128 x 128`, icon-256x256 `256 x 256`, banner-772x250 `772 x 250`, banner-1544x500 `1544 x 500` (all 8-bit RGBA).
- **Font weight proof:** I rendered the icon wordmark at `font-weight` 400, 600 and 700 through `renderAssets` into scratch. The three hashes differ (`e675…`, `fea9…`, `d056…`), and the 600 render is byte-identical to `wporg-assets/icon-256x256.png` (`fea9…`). The variable Bitter face resolves the 600 named instance, not a fallback.

### Design

| Element | Token | Hex | Brand rule satisfied |
|---|---|---|---|
| Icon ground (chosen, `icon.svg`) | `primary` | `#486455` | green as identity: the icon is the plugin's identity mark in the directory |
| Icon wordmark (chosen) | `on-primary` | `#FFFFFF` | paired on-colour for primary (contrast ~6.4:1) |
| Alternative ground (`icon-alternative.svg`) | `surface` | `#F4F0E9` | warm neutral, exactly the site header |
| Alternative wordmark | `on-surface` | `#1C1C18` | the header wordmark colour |
| Banner field | `surface` | `#F4F0E9` | warmth from the warm neutrals |
| Banner identity tile + its wordmark | `primary` / `on-primary` | `#486455` / `#FFFFFF` | the only green on the banner, used as the identity mark |
| Banner title "Section Editor Kit" | `on-surface` | `#1C1C18` | Bitter 600, the title face |
| Banner body line | `on-surface-variant` | `#4C463B` | Manrope 400, the body face (Bitter + Manrope pairing) |
| Diagram page / section cards | `surface-variant`, `surface` | `#EBE1D2`, `#F4F0E9` | warm neutrals only |
| Diagram strokes and placeholder bars | `outline-variant`, `outline`, `on-surface-variant` | `#CEC5B6`, `#7D7669`, `#4C463B` | warm neutrals only |

Attribute extraction (`rg -o '(fill|stroke)="[^"]*"'`): icon.svg `#486455`, `#FFFFFF`; icon-alternative.svg `#1C1C18`, `#F4F0E9`; banner.svg `#1C1C18 #486455 #4C463B #7D7669 #CEC5B6 #EBE1D2 #F4F0E9 #FFFFFF` (fill) and `#CEC5B6` (stroke). Every value is a token. There is no amber or tertiary, no lavender, no gradient, no `<image>`, no href and no `@import`. Radii are `rx=4` (`radius-sm`) and `rx=2` (`radius-xs`).

- **Wordmark:** SVG `<text>` "SEK", `font-family="Bitter" font-weight="600"`, `letter-spacing` = -0.025em (icon: font-size 92 → -2.3; banner tile: 60 → -1.5; banner title: 64 → -1.6), rasterised only through the bundled Bitter.
- **Icon choice (green, `icon.svg`):** the icon's whole job is identity, and green is the brand's identity colour. A cream square also nearly disappears against the directory's white page, while green holds its edge. The site-header reading (cream ground, dark wordmark) is kept as `wporg-assets/source/icon-alternative.svg`, with its preview `wporg-assets/source/icon-alternative-256.png`. That preview was rendered with:
  ```
  node --input-type=module -e "import { renderAssets } from './scripts/build-wporg-assets.mjs'; await renderAssets([{ source: 'source/icon-alternative.svg', output: 'icon-alternative-256.png', width: 256, height: 256 }], 'wporg-assets/source')"
  ```
  → `[ 'wporg-assets/source/icon-alternative-256.png' ]`, exit 0, `256 x 256`. If the maker picks the alternative, the banner's identity tile (which repeats the green icon) would need the same swap.
- **Safe inset and 128 px legibility:** the ground is full-bleed square (wp.org rounds corners). The wordmark spans roughly x 46-210 and y 95-161 of 256, an inset of about 46 px horizontally. I viewed `icon-128x128.png` at 1:1 and "SEK" reads cleanly.
- **Banner layout:** identity tile (x 96-264, y 80-248), title and two-line body to its right (body baselines y 200 and 240). Everything on the left ends above y ≈ 250. **Lower-left clearance:** the region x < 515, y > 333 (the lower-left third) holds only the cream field; the whole left half below y 250 is empty. The diagram sits on the right (x 1064-1448). Viewed at 1544 and 772; text is legible at 772.
- **Banner words:** "Define sections in your theme's config, / compose pages from them with a live preview.", shortened from pds-4-2's short description ("Define sections in your theme's YAML config, compose pages from them in the admin with a live preview, and render them with your theme's templates."). The voice sweep found no U+2014 and no banned-term stems.
- **Font copy proof:** `cp` from `marketing-site/scripts/og-source/fonts/`, then `cmp` per file (exit 0 ×3) and `diff -r marketing-site/scripts/og-source/fonts wporg-assets/source/fonts` (exit 0, no output). sha256: Bitter `ef2b9a71…d4a7`, Manrope `3ae11c49…ae6`, OFL `e2fb92a3…c2`, identical on both sides.

### Lockfile (`node /tmp/tmp.pLQTA3Yd6F/lockdiff.cjs`, verbatim, then classified)

```
CHANGED node_modules/@emnapi/runtime 1.11.1 -> 1.11.3
CHANGED node_modules/@img/sharp-darwin-arm64 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-darwin-x64 0.34.5 -> 0.35.5
ADDED   node_modules/@img/sharp-freebsd-wasm32 0.35.5
CHANGED node_modules/@img/sharp-libvips-darwin-arm64 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-libvips-darwin-x64 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-libvips-linux-arm 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-libvips-linux-arm64 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-libvips-linux-ppc64 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-libvips-linux-riscv64 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-libvips-linux-s390x 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-libvips-linux-x64 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-libvips-linuxmusl-arm64 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-libvips-linuxmusl-x64 1.2.4 -> 1.3.4
CHANGED node_modules/@img/sharp-linux-arm 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-linux-arm64 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-linux-ppc64 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-linux-riscv64 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-linux-s390x 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-linux-x64 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-linuxmusl-arm64 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-linuxmusl-x64 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-wasm32 0.34.5 -> 0.35.5
ADDED   node_modules/@img/sharp-webcontainers-wasm32 0.35.5
CHANGED node_modules/@img/sharp-win32-arm64 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-win32-ia32 0.34.5 -> 0.35.5
CHANGED node_modules/@img/sharp-win32-x64 0.34.5 -> 0.35.5
ADDED   node_modules/astro/node_modules/@img/sharp-darwin-arm64 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-darwin-x64 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-darwin-arm64 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-darwin-x64 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-linux-arm 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-linux-arm64 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-linux-ppc64 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-linux-riscv64 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-linux-s390x 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-linux-x64 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-linuxmusl-arm64 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-libvips-linuxmusl-x64 1.2.4
ADDED   node_modules/astro/node_modules/@img/sharp-linux-arm 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-linux-arm64 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-linux-ppc64 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-linux-riscv64 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-linux-s390x 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-linux-x64 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-linuxmusl-arm64 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-linuxmusl-x64 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-wasm32 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-win32-arm64 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-win32-ia32 0.34.5
ADDED   node_modules/astro/node_modules/@img/sharp-win32-x64 0.34.5
ADDED   node_modules/astro/node_modules/sharp 0.34.5
CHANGED node_modules/sharp 0.34.5 -> 0.35.5
```

Classification:
- `node_modules/sharp` (CHANGED): sharp itself, re-hoisted to 0.35.5.
- Every `node_modules/@img/*` line (24 CHANGED, 2 ADDED: `sharp-freebsd-wasm32`, `sharp-webcontainers-wasm32`): `@img/*` platform packages for 0.35.
- Every `node_modules/astro/node_modules/@img/*` (23 ADDED) and `node_modules/astro/node_modules/sharp` (ADDED): the nested astro copy of sharp 0.34.5 and its `@img/*` set.
- `node_modules/@emnapi/runtime` 1.11.1 → 1.11.3 (CHANGED): **a sharp dependency.** `@img/sharp-wasm32@0.35.5` requires `@emnapi/runtime ^1.11.3`; at HEAD it required `^1.7.0`. The other two dependents, `@napi-rs/wasm-runtime@1.2.3` (`^1.7.1 || ^2.0.0-alpha.4`) and `@tailwindcss/oxide-wasm32-wasi@4.1.18` (`^1.7.1`), are unchanged and still satisfied.

No other package's version changed, and nothing was removed.

### Docs addendum

Manifest record (appended under a new `# First-run install` group, same six-field shape as siblings):
```yaml
  - id: first-run-install-confirmation
    description: >-
      The Install demo sections confirmation screen on a stock classic theme (Twenty
      Twenty-One), before anything is written: it names the theme, lists each file the
      install will write (.sek.yml, the hero and feature-highlights section files,
      post-types/page.yaml and sek-starter-template.php) and the demo page with one image,
      and offers Confirm and install and Cancel buttons.
    source:
      url: "https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-starter-install"
      viewport: "1920x1080"
      # pds-4-3: viewport (non-full) capture, hand-framed crop … (PIL box 36,32,796,488 → 760x456) …
      selector: viewport
      reducedMotion: true
    path: docs-site/src/assets/screenshots/first-run-install-confirmation.png
    consumedBy:
      - getting-started/demo-sections
```

I used `selector: viewport` and not the `.wrap` selector. The wrap is 1842 px wide because the environment notice spans the full width, so a wrap-box crop would render the list at about 0.4x in the docs column. The comparable admin sibling, `config-editor-section-list`, is also a `viewport` crop. The header got a dated provenance paragraph: pds-4-3, 2026-10-06, the throwaway `twentytwentyone` seed, removal and revert, and STATE-IDENTICAL, now 30 records.

Embed line (after the section's opening paragraph, relative path form of siblings):
```
![The Install demo sections confirmation screen for the Twenty Twenty-One theme: a list of each file the install will write and the demo page with one image, above the Confirm and install and Cancel buttons.](../../../assets/screenshots/first-run-install-confirmation.png)
```

The voice sweep over the docs-site diff's added lines found no U+2014 (`rg -c '—'` exit 1) and no banned-term stems (exit 1).

Two-way reconcile across the whole manifest (`python3 /tmp/tmp.pLQTA3Yd6F/reconcile.py`: every `assets/screenshots/<id>.png` embed under `docs-site/src/content/docs` against the manifest, and every record's `consumedBy` page against that page's embeds, plus non-empty file per record):
```
records=30 embedding_pages=17 embeds=39 problems=0
new record embedded by: ['getting-started/demo-sections']
```

Docs gates (run from `/data/projects/wp-component-editor/docs-site`):
- `npm run build` → exit 0 (34 pages; the `@astrojs/sitemap` "requires the `site` option" warning is the existing build's)
- `npm test` → exit 0 (3 files, 101 tests)
- `npm run type-check` → exit 0 (0 errors, 0 warnings, 0 hints)
- `npm run check:field-reference` → exit 0 ("up to date (43 fragment(s))")

Built HTML (`docs-site/dist/getting-started/demo-sections/index.html`): `id="what-the-install-writes"` is at offset 37269, the image at 38268, and the next section (`id="the-optional-pagephp-edit"`) at 40878, so the image renders inside "What the install writes":
```
<img src="/_astro/first-run-install-confirmation.iXxmMBVn_Z279t8N.webp" alt="The Install demo sections confirmation screen for the Twenty Twenty-One theme: a list of each file the install will write and the demo page with one image, above the Confirm and install and Cancel buttons." loading="lazy" decoding="async" width="760" height="456">
```
