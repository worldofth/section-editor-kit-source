capture: complete

# pds-4-3 generator result (iteration 1)

**Pass:** fresh run (rule 4). The handoff listing (`find …/pds-4-3/handoffs -maxdepth 1 \( -name '*-result-*.md' -o -name 'capture-runbook-*.md' \) -printf '%T@ %f\n' | sort -rn`) printed nothing at session start; the directory held only `index.yaml` and `task-creation-result.md`.

Scratch dir: `/tmp/tmp.pLQTA3Yd6F` (outside the repo, from `mktemp -d`; holds every log named below).

## What was implemented

- **`wporg-assets/` at the repo root** (Step 1 layout): README, the four generated PNGs, four captured screenshots, and `source/` with `icon.svg`, `banner.svg`, the maker-gate second candidate `icon-alternative.svg` + `icon-alternative-256.png`, and `fonts/` (Bitter, Manrope, OFL copied byte-identical from `marketing-site/scripts/og-source/fonts/`). Nothing under it is gitignored.
- **`scripts/build-wporg-assets.mjs`**: build mode writes the four PNGs; `--check` re-renders into a `mkdtempSync` dir and byte-compares (0 fresh / 1 stale / 2 could not run). Mirrors `build-og-images.mjs`'s `configureFonts()` and the dynamic `import('sharp')` after it (nothing is imported from it). It exports `SOURCES`, `renderAssets(table, outDir)` and `checkAssets(table, committedDir)`. It spawns no subprocess.
- **Wiring**: `package.json` gets `build:wporg-assets`, `check:wporg-assets` and devDependency `sharp ^0.35.5`. `package-lock.json` changed via `npm install` only. `.context/praxis/config/commands.json` gets the `validation.build-wporg-assets` / `check-wporg-assets` tokens and a `notes.build-wporg-assets` entry (what it produces, screenshots captured not generated and outside the check, font provenance and refresh, alternative candidate).
- **Screenshots 1-4**: captured live on the free site after a fresh demo install on a throwaway `twentytwentyone`, state-bracketed to `STATE-IDENTICAL`.
- **Docs addendum** (nested `docs-site/` repo, uncommitted): `first-run-install-confirmation.png`, one manifest record + provenance header lines, and an embed under `## What the install writes` on `getting-started/demo-sections.mdx`.

## Files changed

Monorepo:
- `/data/projects/wp-component-editor/scripts/build-wporg-assets.mjs`: new rasteriser and freshness check.
- `/data/projects/wp-component-editor/wporg-assets/README.md`: what goes to SVN `/assets/` (top-level PNGs only), how to regenerate, font provenance and refresh.
- `/data/projects/wp-component-editor/wporg-assets/icon-128x128.png`, `icon-256x256.png`, `banner-772x250.png`, `banner-1544x500.png`: generated.
- `/data/projects/wp-component-editor/wporg-assets/screenshot-1.png` … `screenshot-4.png`: captured.
- `/data/projects/wp-component-editor/wporg-assets/source/icon.svg`, `banner.svg`: build inputs.
- `/data/projects/wp-component-editor/wporg-assets/source/icon-alternative.svg`, `icon-alternative-256.png`: second candidate (not built, not shipped).
- `/data/projects/wp-component-editor/wporg-assets/source/fonts/Bitter-Variable.ttf`, `Manrope-Variable.ttf`, `OFL.txt`: copied.
- `/data/projects/wp-component-editor/package.json`: two scripts and `sharp` devDependency.
- `/data/projects/wp-component-editor/package-lock.json`: via `npm install --save-dev sharp@^0.35.5 --legacy-peer-deps`.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: two validation tokens and one note.

Nested `docs-site/` repo:
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/first-run-install-confirmation.png`: new (760x456).
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/manifest.yaml`: one record and a dated provenance paragraph in the header.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/demo-sections.mdx`: the section's opening paragraph is split at its last sentence (no words changed) so the image sits after the screen description and before "The install writes these files into the theme:" and its table.

`git status --porcelain`: ` M .context/praxis/config/commands.json`, ` M package-lock.json`, ` M package.json`, `?? scripts/build-wporg-assets.mjs`, `?? wporg-assets/` (plus this task's `handoffs/`). `git -C docs-site status --porcelain`: ` M src/assets/screenshots/manifest.yaml`, ` M src/content/docs/getting-started/demo-sections.mdx`, `?? src/assets/screenshots/first-run-install-confirmation.png`. HEAD unchanged in both repos (`587b342b`, `eb80aae`). Nothing committed.

## Acceptance Reasoning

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

### Gate proofs (verbatim)

**Dimension gate.** `cp wporg-assets/source/banner.svg /tmp/tmp.pLQTA3Yd6F/bad-banner.svg`, then `sed` changed its viewBox to `0 0 1544 700`, and `/tmp/tmp.pLQTA3Yd6F/out` was created empty:
```
$ node --input-type=module -e "import { renderAssets } from './scripts/build-wporg-assets.mjs'
try { await renderAssets([{ source: '/tmp/tmp.pLQTA3Yd6F/bad-banner.svg', output: 'banner-1544x500.png', width: 1544, height: 500 }], '/tmp/tmp.pLQTA3Yd6F/out'); console.log('DID NOT THROW'); process.exitCode = 1 }
catch (e) { console.log('THREW:', e.message) }"
THREW: [build-wporg-assets] /tmp/tmp.pLQTA3Yd6F/bad-banner.svg: viewBox 1544x700 does not match the aspect of banner-1544x500.png (1544x500)
node exit=0
out contents: 0
wporg-assets/source/banner.svg: OK        (sha256sum -c of the pre-copy hash)
npm run check:wporg-assets → exit 0
```

**Freshness gate.**
```
$ cp wporg-assets/icon-256x256.png /tmp/tmp.pLQTA3Yd6F/icon-256x256.backup.png
$ cp wporg-assets/icon-128x128.png wporg-assets/icon-256x256.png
$ npm run check:wporg-assets            → stale check exit=1
[build-wporg-assets] STALE: /data/projects/wp-component-editor/wporg-assets/icon-256x256.png
[build-wporg-assets] 1 file(s) differ from a fresh render; run `npm run build:wporg-assets`.
$ cp /tmp/tmp.pLQTA3Yd6F/icon-256x256.backup.png wporg-assets/icon-256x256.png ; cmp → exit 0
$ npm run check:wporg-assets            → restored check exit=0
[build-wporg-assets] fresh: 4 PNG(s) match a fresh render byte for byte.
```

**Exit 2 (could not run), with no repo perturbation:**
```
$ node --input-type=module -e "import { checkAssets } from './scripts/build-wporg-assets.mjs'
process.exitCode = await checkAssets([{ source: '/tmp/tmp.pLQTA3Yd6F/does-not-exist.svg', output: 'icon-256x256.png', width: 256, height: 256 }])"
[build-wporg-assets] CHECK COULD NOT RUN: [build-wporg-assets] source missing: /tmp/tmp.pLQTA3Yd6F/does-not-exist.svg
exit=2
```

`node --check scripts/build-wporg-assets.mjs` → exit 0. `npm run lint` → exit 0 (parse-only for `.mjs`: `eslint.config.js` applies rules to `**/*.{ts,tsx}` only).

### Capture log

- **Stack:** `make up SITE=free` exit 0 (all four containers Running); `make isAccessible SITE=free` exit 0 (`OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`).
- **Browser probe** (before touching the site): `agent-browser open about:blank` exit 0, `agent-browser close` exit 0. The probe worked, so I ran the bracket myself and wrote no runbook.
- **Before** (`/tmp/tmp.pLQTA3Yd6F/state-before.txt`, via `docker cp` + `docker compose exec -T -w /var/www/html php-cli wp eval-file /tmp/pds43-state-dump.php`, using `$wpdb`):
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
  ```
  The options came from reading the classes: `StarterInstaller::OPTION` (`sek_starter_install`), and the two descriptors' `versionOption`/`pageIdOption` (DemoDescriptor.php:82-83, 109-110), written and deleted by DemoImporter.php:170-171, 221-222. `twentytwentyone` dir in container: `twentytwentyone dir ABSENT`, so there was no listing to take. `git status --porcelain -- site/web/app/themes/` was empty.
- **Act:** `wp theme install twentytwentyone --activate` (`Success: Switched to 'Twenty Twenty-One' theme.`). I recorded the fresh-install dir listing in the container (`find … -maxdepth 2 | sort`, 48 entries). `npm run build:free` exit 0 (`main-D5rPvyjM.js`). Login per `wp-login-flow` (`snapshot -i`, `fill @e2 admin`, `fill @e3 admin`, `click @e7`).
- **Determinism:** before each capture I ran `agent-browser set media reduced-motion` then `agent-browser set viewport 1440 900` for the wp.org shots (1920 1080 for the docs shot), always with `snapshot -i` and `@ref` clicks. All `admin.php?page=…` URLs were quoted.
- **Flow and captures:**
  1. `open 'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config'` showed the "Install demo sections" card, and I clicked **Review the changes** (`@e71`), which landed on `admin.php?page=sek-starter-install`. Before Confirm:
     - **screenshot-2:** `agent-browser screenshot --full /data/projects/wp-component-editor/wporg-assets/screenshot-2.png` (page height = viewport, 1440x900).
     - **docs shot:** at 1920x1080 I re-opened the same URL and took `agent-browser screenshot /tmp/tmp.pLQTA3Yd6F/docs-confirm-viewport.png` (viewport, 1920x1080). `get box '#wpbody-content > .wrap'` gave x58 y42 w1842 h421.5. A PIL crop (36,32,796,488) went to `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/first-run-install-confirmation.png` (760x456).
  2. **Confirm and install** (`@e70`) redirected to `admin.php?page=sek-config&notice=starter_installed`. Notice: "The demo sections are installed and the demo page "SEK starter" is ready. View demo page", link `https://free.sek.dev.tom-hopkins.com/sek-starter-demo/`. `wp option get sek_starter_demo_page_id` → 173; the image attachment is 174.
  3. **screenshot-1:**
     - `open 'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/post.php?post=173&action=edit'` and clicked the Hero card (`@e85`) to expand it.
     - Scrolled the preview iframe (selected with the wysiwyg-exclusion filter from `commands.json`) to 290 px so the hero text, the hero image and the feature-highlights heading are all in the preview pane; `window.scrollTo(0,0)`.
     - `agent-browser screenshot --full /tmp/tmp.pLQTA3Yd6F/ed-full4.png` (1440x1829), then a PIL crop (58,164,1120,1742) = `#titlediv` top to the `.sek-editor` bottom (boxes from `get box`) to `/data/projects/wp-component-editor/wporg-assets/screenshot-1.png` (1062x1578).
     - Preview DOM: two `section` roots (`sek-starter-hero` at 235, `sek-starter-features` at 990 inside the iframe document).
     - No value was edited, and Update was not pressed.
  4. **screenshot-3 (logged out):** an isolated session `agent-browser --session pds43anon` (set media reduced-motion, set viewport 1440 900), `open 'https://free.sek.dev.tom-hopkins.com/sek-starter-demo/'`. DOM: `{"adminbar":false,"body":["page-template-sek-starter-template","page-template-sek-starter-template-php"],"roots":["sek-starter-hero","sek-starter-features"],"err":0,"img":[1439],"h":1725}`. Then `agent-browser --session pds43anon screenshot --full /tmp/tmp.pLQTA3Yd6F/front-full.png`, copied unchanged to `/data/projects/wp-component-editor/wporg-assets/screenshot-3.png` (1440x1725), and closed that session.
  5. **screenshot-4:**
     - `open 'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config-edit&type=section&path=sek-hero.yaml'` (the Hero row's Edit link) and expanded the first field card (`@e85`), which shows Label "Eyebrow", handle `eyebrow` and its description.
     - `window.scrollTo(0,0)`, then `agent-browser screenshot --full /tmp/tmp.pLQTA3Yd6F/config-exp1.png` (1440x2046), then a PIL crop (48,42,1430,1976) = the `#wpbody-content > .wrap` box (x58 y42 h1934) with a 10 px margin, to `/data/projects/wp-component-editor/wporg-assets/screenshot-4.png` (1382x1934).
     - **Save Config was never pressed.**
- **Remove and restore:**
  - On the Sections page, **Remove demo install** (`@e73`) opened the remove screen (`page=sek-starter-install&mode=remove`), which listed the 7 file deletions, 2 empty-folder removals and the demo page and image. **Confirm and remove** (`@e70`) led to `notice=starter_removed`: "The demo install was removed: the files it added to the theme, the demo page and its image."
  - The container theme-dir listing after removal diffed identical to the fresh-install listing (`THEME-DIR-IDENTICAL-TO-FRESH-INSTALL`).
  - `wp theme activate starterkit-classic` (`Success: Switched to 'Starterkit Classic' theme.`), then `wp theme delete twentytwentyone` (it was absent before): `Deleted 'twentytwentyone' theme.`
  - **After** dump (`/tmp/tmp.pLQTA3Yd6F/state-after.txt`) is identical to the before dump, line for line. `diff state-before.txt state-after.txt` printed nothing:

  **STATE-IDENTICAL**

  - Theme dir in container: `twentytwentyone dir ABSENT`. `git status --porcelain -- site/web/app/themes/` was empty. `agent-browser close` ran, and the temporary files under `/tmp/` in the container were removed.
- **Outside the dump contract, recorded for honesty:** switching themes is WordPress core behaviour and rewrites the `time` stamp inside `theme_mods_starterkit-classic` and `theme_mods_twentytwentyone` (`sidebars_widgets.time`: 1791202065 → 1791282481 and 1791202160 → 1791282763). Both options already existed before the run (`theme_mods_twentytwentyone` from earlier tasks' runs); no option was added or removed. Every pds-2-5-style theme switch does this.

### Screenshot reconcile

| N | Caption (readme line) | File | Dimensions | Size (bytes) | What it shows |
|---|---|---|---|---|---|
| 1 | The demo page in the SEK editor: its hero and feature highlights sections on the left, and the live preview on the right. (102) | `wporg-assets/screenshot-1.png` | 1062 x 1578 | 480444 | Edit screen of "SEK starter" (title, permalink), SEK editor: Hero card expanded (Eyebrow, Headline, Intro, Backdrop Image, Primary CTA, Section Padding), Feature Highlights card collapsed below; live preview on the right with the hero (eyebrow, headline, intro, "See how it works", fjord image) and the feature-highlights heading "A bounded set of sections, chosen on purpose" |
| 2 | The demo install's confirmation screen, which lists every file it will write into the theme before anything changes. (103) | `wporg-assets/screenshot-2.png` | 1440 x 900 | 71273 | "Install demo sections" for theme "Twenty Twenty-One": `.sek.yml`, 4 section files, `post-types/page.yaml`, `sek-starter-template.php`, the demo-page line (8 items, no page.php checkbox), Confirm and install + Cancel |
| 3 | The demo page on the front end of a classic theme, rendered through the SEK Starter page template. (104) | `wporg-assets/screenshot-3.png` | 1440 x 1725 | 402435 | Logged-out Twenty Twenty-One front end of `/sek-starter-demo/`: hero (text, button, image) and the three-card feature highlights; body class `page-template-sek-starter-template` |
| 4 | The config editor open on the hero section's config, where its fields are defined. (105) | `wporg-assets/screenshot-4.png` | 1382 x 1934 | 90205 | "Edit Section" for `sek-hero.yaml`: Label Hero, Handle sek-hero, Template Path, Category, Icon, File Path; field list with the first field expanded (Label Eyebrow, Handle eyebrow, Description), the other six fields collapsed (shown by type: Text, WYSIWYG, Image, Link, Block Padding, Hidden), Migrations, Save Config (not pressed) |

The reconcile works in both directions:
- readme → file: lines 1-4 of `== Screenshots ==` each have a non-empty `wporg-assets/screenshot-N.png`.
- file → readme: each of `screenshot-1..4.png` has its readme line.

There are no orphans and no gaps. I viewed every capture with the Read tool, and each shows its caption's screen (no blank, wrong-screen or error page).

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

### Final tree hashes (`find wporg-assets -type f | sort | xargs sha256sum`)

```
c0640ca53b25781d9784d8d31772771712090cb2301315b653c0edd53db4242e  wporg-assets/banner-1544x500.png
f3930126f1d714b6df7cfdffc6711bbd98c95573672381ee8a9517c7454fe712  wporg-assets/banner-772x250.png
f12111d0d29370ce8740188008eee5e3acc9aec61eb4b4c49eb8bee3d0184a05  wporg-assets/icon-128x128.png
fea9b4f7028e912175ed5df31f8172d8b4a4d68a894049953cfa067c5faa2815  wporg-assets/icon-256x256.png
23ed1e515d9a6265b50e36c0e56bc7ae33cdfef56721f3cde1984b340c3224c8  wporg-assets/README.md
9ef1c39194e380b4bc27fb545ffe8540a023910573dd48d79a2f6617bcb8ecd7  wporg-assets/screenshot-1.png
8534cd5233a73796f9b1edb5d06a45f97bc630a3a6f30fb274e66197e07a1e67  wporg-assets/screenshot-2.png
d25696745710c94172b1cb2f60acb18c5b565f3a32a8e014ba83bb04fd563c4c  wporg-assets/screenshot-3.png
2ed3649de0622ca2a6911189403f2d5b7d3d213c8fefedb1bec258a62043b5aa  wporg-assets/screenshot-4.png
ad14c2bdef34b659c74693d07a2dc610a1ff3fabac49030687fb3f74d21b991d  wporg-assets/source/banner.svg
ef2b9a711fb02f1e5823b34da1b7450e0fc76793b7d733a8b41006e24916d4a7  wporg-assets/source/fonts/Bitter-Variable.ttf
3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6  wporg-assets/source/fonts/Manrope-Variable.ttf
e2fb92a39ce799c8021882ce9175b5e331732bd6003b00a4c9ebba96839778c2  wporg-assets/source/fonts/OFL.txt
c119d3c74c14af3cad70510513dd03b639f05ed1d7ba614115f1ecedc640ea3b  wporg-assets/source/icon-alternative-256.png
c233c9b8cee29bd706311ef1ac737cfe3ffecf03d63845e758e28f95ffb4228a  wporg-assets/source/icon-alternative.svg
202f7adb2d5b6c80b7104f7a6d207aabd61eb5f5093d84a920f169d9b94227d1  wporg-assets/source/icon.svg
```

## Deviations

- D1: Screenshots 1 and 4 are crops of `--full` captures, not the raw full-page files. At a 1440x900 viewport, a `--full` capture of these tall admin screens paints the fixed admin-menu background only to about y 1020, leaving a broken black strip on the left. I cropped each full capture to a selector-derived box (screenshot-1: `#titlediv` top to the `.sek-editor` bottom; screenshot-4: the `#wpbody-content > .wrap` box) and recorded the PIL boxes above. The prompt sanctions "a viewport shot then a crop, per RECIPE.md"; a crop of a full capture is the same mechanism applied to a taller source. Screenshots 2 and 3 are uncropped.
  - pre_approved: false
  - budget_counted: true

In-scope fixes: `--legacy-peer-deps` on the sharp install (the documented known conflict in `generator/general.md`); SVG comments rewritten without `--` after the first build's XML parse error.

Not deviations (the decided scope and the contract held):
- The three maker decisions are task-creation decisions.
- The screenshot-1 preview iframe was scrolled to 290 px so both sections show in the preview, as the `## For pds-4-3` required state asks. Nothing was edited.
- Screenshot-3 is the "logged-out view" that contract allows, taken in an isolated `--session`.
- No caption needed changing. `FREE/readme.txt` was not touched.

## Coordination notes

These are observations found while capturing. They are out of this task's boundaries (no plugin source, no readme edit), so I fixed none of them, and they are routed to the Phase 4 review.

1. **Editor image field shows the demo hero image as empty (likely product defect).** In screenshot-1, Hero → Backdrop Image shows only "Select Image" (no thumbnail), while the preview renders the image.
   - Cause from source: `DemoImporter::expandLeafValue()` `case 'image'` (DemoImporter.php:840-842) stores a bare attachment ID. The demo page's `_sek_data` has `"backdropImage":174`.
   - The editor's `ImageField` `toImageData()` (src/components/fields/ImageField.tsx:24-29) only accepts an object `{id,url,alt,thumbnail}` and maps anything else to the empty default.
   - The gallery path in the same importer (`resolveGalleryItem`, :894-907) does build the object shape.
   - The same shape mismatch likely affects the Fieldwork showcase's image fields.
   - This needs a decision (importer emits the object shape, or the field accepts a bare ID) and a pds-4-3 retake of screenshot-1 afterwards. Owner: Phase 4 review → a follow-up task. Suggested token: `COORDINATION-NOTE (open): [pds-4-3 → pds-4-review] demo image field empty in editor (DemoImporter image leaf stores bare ID; ImageField expects object); screenshot-1 shows it`.
2. **Screenshot-4 required state is partly met.** The config editor labels collapsed field cards by **type** (Text, Text, WYSIWYG, Image, Link, Block Padding, Hidden), not by field label, so only the expanded first field shows its name (Eyebrow). The caption ("where its fields are defined") is still accurate as worded, so I did not recommend a caption change. Also visible on that screen, all product UI strings outside this task:
   - an "Inactive Fields 1" badge on the starter hero config;
   - the field-type label "Block Padding" (the brand bans `block` in user-facing copy);
   - the add-field button reads "Add a section".
3. **The dev-only Bedrock environment notice** appears in screenshots 2 and 4 and in the docs shot. It does not exist on a production site. It is the maker's call at the gate whether that is acceptable for wp.org: a revise round could retake with the notice absent, for example by capturing where `WP_ENV` is production, which this task did not change.
4. `[pds-2.5-1 → pds-4-3]` (session-014.md:71) is satisfied by the docs addendum. The documentation step flips the token; I did not edit progress files.

## For the visual-approval gate

- `/data/projects/wp-component-editor/wporg-assets/icon-256x256.png`: the chosen icon (green ground, white Bitter 600 "SEK"). Judge it as the plugin's identity mark.
- `/data/projects/wp-component-editor/wporg-assets/icon-128x128.png`: the same icon at 1:1. Judge legibility at directory size.
- `/data/projects/wp-component-editor/wporg-assets/source/icon-alternative-256.png`: the site-header reading (cream ground, dark wordmark). Compare with the chosen icon. Picking it means a revise round swaps the two SVGs, and the banner tile should follow.
- `/data/projects/wp-component-editor/wporg-assets/banner-1544x500.png`: the retina banner (identity tile, title, Manrope line, neutral section-stack diagram, lower-left clear). Judge the composition and the words.
- `/data/projects/wp-component-editor/wporg-assets/banner-772x250.png`: the standard banner. Judge text legibility at listing size.
- `/data/projects/wp-component-editor/wporg-assets/screenshot-1.png`: editor on the demo page. Judge it; note the empty Backdrop Image field (coordination note 1).
- `/data/projects/wp-component-editor/wporg-assets/screenshot-2.png`: confirmation screen. Judge it; note the Bedrock dev notice and the empty lower half at 1440x900.
- `/data/projects/wp-component-editor/wporg-assets/screenshot-3.png`: logged-out front end on Twenty Twenty-One. Judge whether it shows the starter well (the site title carries the site's own name).
- `/data/projects/wp-component-editor/wporg-assets/screenshot-4.png`: config editor on `sek-hero.yaml`. Judge whether a single expanded field plus type-labelled cards is enough (coordination note 2).
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/first-run-install-confirmation.png`: the docs shot (760x456 crop). Judge the framing for the docs page.

## Lessons applied

- `schema-generation-invariant` (prescribed): the four PNGs are produced only by `build:wporg-assets`. `check:wporg-assets` is the generate/check pair, proven fresh, stale (exit 1) and could-not-run (exit 2). For the cross-repo copy facet: fonts copied with `cp` and proven with `cmp` and `diff -r`, the canonical source named in the README and in the commands.json note, and a refresh procedure documented (re-copy, `cmp`, rebuild).
- `capture-evidence-verified-not-re-run-for-asset-gates` (prescribed): the capture is recorded so the evaluator can verify it without re-running:
  - determinism (reduced motion, fixed viewports);
  - every command and absolute path;
  - both state dumps and STATE-IDENTICAL;
  - the two-way readme↔file reconcile with sizes and dimensions, plus the docs manifest↔embed reconcile.
  The agent-browser probe ran before the site was touched.
- `fixture-isolation-for-round-trip-tests` (applied): the install ran only on a throwaway, gitignored `twentytwentyone`, never a committed theme. Save Config and Update were never pressed, and removal was verified by an in-container listing diff and `git status --porcelain -- site/web/app/themes/`.
- `config-enablement` (applied): the install card appears only when the active theme has no SEK config. That is why `twentytwentyone` was installed and activated first, and the demo page id came from `sek_starter_demo_page_id`, not a guessed slug.
- `nested-repo-extraction-inheritance-breaks` (applied): docs-site edits were checked with `git -C docs-site status` and `diff`, and the reconcile ran with explicit `docs-site` paths. Nothing was committed in either repo.
- `handoff-runtime-read` (applied): I read pds-4-2's generator handoff (`## For pds-4-3`) and evaluator result (verdict pass, no deviations changing the shot list) at runtime, and cross-checked the readme lines 102-105 (identical).
- Also used: `subprocess-injection-via-args-array` (no call site; stated in the header), `host-vs-container-path-discipline` (theme-dir checks inside the container), `verify-framework-specifics-against-installed-source` (`npm view sharp` peer and engines, and the weight-instance render proof instead of assuming variable-font behaviour).

## Notes

- Peer preflight before install: `npm ls --depth=0` exit 0, no peer/missing/UNMET/invalid lines.
- `handoffs/index.yaml` was left as is for the orchestrator.
