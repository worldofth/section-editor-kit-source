## What was implemented

A greenfield Node build script (`marketing-site/scripts/build-kit-zip.mjs`) that packages the two starter-kit themes (`site/web/app/themes/starterkit` [Sage/Blade] and `site/web/app/themes/starterkit-classic` [plain PHP]) into one lean ZIP at `marketing-site/public/downloads/starterkit-kit.zip`, wired to regenerate on `marketing-build` while tolerating a standalone (Phase-8-extracted) checkout where the monorepo theme sources are unreachable.

The include-set per theme is driven off `git ls-files -- <theme-path>` (via `execFile`, args array, `-C <repo-root>` so it works regardless of invocation cwd), which already excludes `node_modules`/`vendor`/`.env`/Sage's gitignored `public/build/` — on top of that the script applies a defensive hard-exclude (dir-name match on `node_modules`/`vendor`/`.git`; filename match on `.env` and `*-debug.log`/`npm-debug.log*`) in case a file was ever force-added. `composer.lock`/`package-lock.json` are kept (they're tracked and genuinely useful for reproducibility, not a dependency tree).

Sage needs its `public/build/` pre-built (gitignored, required to render) — the script copies Sage's tracked+kept file set into a `mkdtempSync` throwaway dir, symlinks the throwaway dir's `node_modules` to the committed theme's own `node_modules` (129 packages already present on disk — avoids a slow `npm ci` in this environment; falls back to `npm ci` via `execFile` if no `node_modules` is present), runs `npm --prefix <throwaway> run build` (vite), and copies the resulting `public/build/` into the ZIP staging tree as an explicit add-on-top-of-tracked-set. The committed theme is never written to. Classic ships its already-committed `public/` as-is, no build.

The ZIP is assembled by copying the two themes' kept files into a staging dir (`starterkit/`, `starterkit-classic/` top-level folders) plus a root `README.md` (copied from `marketing-site/kit/README.md`), then shelling out to the system `zip` binary (`execFile`, args array, `cwd` pinned to the staging dir so archive paths are relative) — no new npm dependency added for zipping since `zip` is already present on the system and the task text explicitly sanctions this as the default path.

A freshness guard (declared as a sanctioned deviation below) compares the emitted ZIP's mtime against the newest mtime among every tracked theme-source file (both themes) plus the placeholder README; if the ZIP is newer than all of them, regeneration is skipped. The CLI entry point (`npm run build:kit`) always forces a rebuild (ignores freshness) since an explicit on-demand invocation should always produce a current ZIP; the astro build-hook path always respects freshness so repeat `marketing-build` runs (Phase 7/8) stay cheap.

`astro.config.mjs` wires an inline integration hooking `astro:build:start` (fires before Astro's `public/` → `dist/` static-asset copy — `astro:build:done` would have left the regenerated ZIP out of `dist/downloads/` for that build) to call `buildKitZip()` directly (same process, no subprocess re-invocation of the script). `buildKitZip()` itself contains the standalone-extraction guard: if `site/web/app/themes/starterkit` or `-classic` doesn't exist, it logs a skip message and returns `{skipped: true}` rather than throwing, so a clean extracted checkout's `marketing-build` never hard-fails on a missing theme source. A genuine build failure while the theme source IS present still propagates and fails the build (not swallowed).

After every successful (non-skipped) run, the script re-asserts `git status --porcelain -- site/web/app/themes/` is empty via the same `execFile`/args-array discipline and throws if it isn't — a defensive backstop on top of the throwaway-copy isolation design, not a substitute for it.

`marketing-site/kit/README.md` was created as the minimal honest placeholder the script injects to the ZIP root; its path is pinned in an inline script comment so ms-6-2 knows exactly which file to author.

`marketing-site/.gitignore` gained a `public/downloads/` entry (the ZIP is generated output, never committed) with an inline forward-coordination note for Phase 8.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/scripts/build-kit-zip.mjs` — new. The packaging script (Deliverable 1). Exports `buildKitZip({force})` and `isThemeSourceReachable()`; runnable standalone (`node scripts/build-kit-zip.mjs`, always forces) or importable (astro hook, respects freshness).
- `/data/projects/wp-component-editor/marketing-site/kit/README.md` — new. Minimal placeholder injected to the ZIP root as `README.md` (Deliverable 4). Pinned for ms-6-2 to replace.
- `/data/projects/wp-component-editor/marketing-site/package.json` — added `"build:kit": "node scripts/build-kit-zip.mjs"` script (Deliverable 2).
- `/data/projects/wp-component-editor/marketing-site/astro.config.mjs` — added the `build-kit-zip` integration hooking `astro:build:start` (Deliverable 2); imports `buildKitZip` from the new script.
- `/data/projects/wp-component-editor/marketing-site/.gitignore` — added `public/downloads/` plus the Phase-8 forward-coordination note (Deliverable 3).

No files under `site/web/app/themes/` were edited — only read (confirmed clean throughout; see Lessons Applied).

## Packaging contract table

| Theme | `git ls-files` include-set | Explicit additions | Hard-excludes applied | Final file count (in emitted ZIP) |
|---|---|---|---|---|
| `starterkit` (Sage) | 70 tracked files | Sage `public/build/` (pre-built in throwaway copy): 7 files (`manifest.json`, `assets/app-*.css`, `assets/app-*.js`, `assets/editor-*.css`, `assets/editor-*.js`, `assets/editor.deps-*.json`, `assets/theme.json`) | 0 (none triggered — tracked set was already clean) | 77 |
| `starterkit-classic` | 50 tracked files | none (ships its already-committed `public/` as-is) | 0 (none triggered) | 50 |

Root of ZIP additionally carries `README.md` (the placeholder). Total emitted ZIP size: 240.0 KB (first run) / 246 KB after the production build (filesystem block-size rounding, same byte content — reconfirmed idempotent across three separate runs in this session, see below).

## Sage pre-build isolation record

- **Throwaway path used**: a fresh `mkdtempSync(os.tmpdir() + '/sek-kit-sage-*')` directory per run (e.g. observed `/tmp/sek-kit-sage-XXXXXX` during manual trial; the script itself uses a new one every invocation and deletes it in a `finally` block).
- **Built-in-copy confirmation**: manually traced before finalizing the script — copied Sage's 70 tracked files into a throwaway dir, symlinked the committed theme's `node_modules` in, and ran `npm run build` there; it succeeded (`vite v6.4.3 building for production... ✓ built in 281ms`) and produced `public/build/manifest.json` + 6 asset files inside the throwaway copy only. The committed theme's `public/` directory (which already has a local pre-existing `build/` from prior dev work, untracked/gitignored) was confirmed untouched by `git status --porcelain -- site/web/app/themes/` returning empty immediately after.
- **Committed-tree-clean assertion**: the script itself re-runs this exact assertion (`git -C <repo-root> status --porcelain -- site/web/app/themes/`) after every successful build and throws if non-empty. Observed empty (clean) on every one of the four script runs executed during this session (two standalone `build:kit` runs, two `marketing-build` runs — one cold, one hitting the freshness-skip path).

## Exclude-set + include-set assertion (from the unzipped ZIP)

Unzipped the emitted ZIP to a throwaway path and asserted:

- **Exclude-set**: `find <unzipped> -iname node_modules -o -iname vendor -o -iname .git -o -iname .env -o -iname '*-debug.log'` returned nothing (clean) across both themes.
- **Include-set**: confirmed present — `starterkit/public/build/` (the pre-built Sage assets), `starterkit/composer.json` + `composer.lock`, `starterkit/.sek.yml`, `starterkit/theme.json`, `starterkit/style.css`; `starterkit-classic/public/` (committed, as-is), `starterkit-classic/.sek.yml`, `starterkit-classic/style.css`; ZIP-root `README.md` carrying the placeholder content verbatim. (`starterkit-classic` has no `theme.json` in its tracked set at all — confirmed via its own file listing — so its absence from the zip is correct, not a packaging gap.)

## Two-theme activation evidence (docker WP)

Docker was unavailable at session start (`make ps SITE=free` showed no containers, `make isAccessible SITE=free` returned 404) and was brought up successfully with `make up SITE=free`; `make isAccessible SITE=free` returned `OK: ... HTTP 200` a few seconds later. Full agent-browser activation ran (no fallback needed).

1. Unzipped the packaged ZIP to a throwaway path, then copied the two packaged theme folders into the **bind-mounted** `site/web/app/themes/` host directory under throwaway names `starterkit-kit-check` / `starterkit-classic-kit-check` (host `site/` ↔ container `/var/www/html/` per `docker/free-site/docker-compose.yml`'s `volumes:` mapping — same tree, both sides).
2. Verified in-container visibility before activating: `docker exec sek_free_php_cli ls -la /var/www/html/web/app/themes/` listed both `*-kit-check` directories; `ls -la .../starterkit-kit-check/public/build/` confirmed the pre-built assets were present; `ls .../starterkit-kit-check/vendor` correctly reported "No such file or directory" (confirming the packaged tree, as shipped, carries no `vendor/` — matching the exclude-set contract).
3. For the Sage activation render check specifically, ran `composer install` inside the throwaway `starterkit-kit-check` copy via `docker exec -w .../starterkit-kit-check sek_free_php_cli composer install --no-interaction` — this succeeded cleanly from the packaged `composer.json`/`composer.lock` (confirming those tracked lockfiles are genuinely reproducible), proving the packaged Sage theme is installable exactly as the (forthcoming, ms-6-2-authored) README's manual-Composer-step will instruct. This is a verification-context-only action — `vendor/` was added to the **throwaway unpacked copy**, never to the ZIP itself or to the committed theme.
4. **`wp theme activate starterkit-kit-check`** → `Success: Switched to 'Starterkit' theme.` Loaded the site via agent-browser: page rendered (no `wp_die` fatal), and `<link rel="stylesheet">`/`<script src>` tags correctly pointed at `.../starterkit-kit-check/public/build/assets/app-CxKT2VwT.css` and `.../app-l0sNRNKZ.js` (the exact pre-built filenames from the throwaway Sage build) — both returned HTTP 200 via direct `curl`, and the CSS content confirmed as the real Tailwind v4 build output (`/*! tailwindcss v4.3.3 ... */`). Screenshot taken at `--full` (absolute path). The rendered page shows plain/unstyled-looking WP default blog-loop markup — this is Tailwind v4's `@layer properties` preflight reset correctly stripping default browser styling from markup that carries no Tailwind utility classes (the home page here is a generic WP post list, not a SEK-section page with Tailwind classes applied) — not a loading or activation failure; the asset references, 200s, and CSS content all confirm the pre-built theme is genuinely serving and being applied.
5. **`wp theme activate starterkit-classic-kit-check`** → `Success: Switched to 'Starterkit Classic' theme.` Loaded the site via agent-browser: fully rendered, styled SEK-section demo content (pre-existing fixture content from this docker install — cream/black section bands, CTA forms, testimonial cards all visibly styled). `<link>`/`<script>` tags pointed at `.../starterkit-classic-kit-check/public/css/app.css` and `.../public/js/app.js`, both returned HTTP 200. Screenshot taken at `--full` (absolute path), confirming "classic renders as-is."

## Cleanup

- `agent-browser close` run after both checks.
- Reactivated the originally-active theme: `wp theme activate starterkit-classic` → `Success: Switched to 'Starterkit Classic' theme.` (confirmed via `wp theme list` showing `starterkit-classic` as `active`, matching the pre-check state captured at session start).
- Removed both throwaway unpacked theme dirs from the host (`rm -rf site/web/app/themes/starterkit-kit-check site/web/app/themes/starterkit-classic-kit-check`); confirmed removal visible in-container too (same bind mount — `docker exec ... ls | grep kit-check` returned nothing).
- `git status --porcelain -- site/` returned empty after cleanup.
- Brought the docker stack back down (`make down SITE=free`) to restore the pre-session state; `make isAccessible SITE=free` returned `404` afterward, matching the down-at-session-start baseline.

## Build-wiring + standalone-extraction guard

- `marketing-site/package.json`: `"build:kit": "node scripts/build-kit-zip.mjs"` — standalone regeneration entry point, always forces a rebuild.
- `marketing-site/astro.config.mjs`: a `build-kit-zip` integration object hooking `astro:build:start`, calling `buildKitZip()` (imported directly, same process — no subprocess re-invocation) before Astro's static-asset copy. `isThemeSourceReachable()` (exported from the script) is the reachability check — `existsSync` on both theme dirs; when either is missing, `buildKitZip()` logs a skip message and returns `{skipped: true, reason: 'theme-source-unreachable'}` without throwing, so the hook — and therefore `marketing-build` — never hard-fails on a missing theme source.
- Verified directly: copied just `scripts/build-kit-zip.mjs` + `kit/README.md` into an isolated throwaway directory tree with no sibling `site/` directory (simulating the Phase-8 extracted checkout) and ran `node scripts/build-kit-zip.mjs` there — it logged the skip message, exited 0, and created no `public/` directory at all. This is the standalone-guard contract working as designed, exercised directly rather than only reasoned about.
- Verified the opposite (reachable) path three times in this repo: two standalone `npm run build:kit` runs (one from a clean/no-ZIP state producing 77+50 files, one re-run after deleting the ZIP again to confirm idempotence) and two `npm run build` (`marketing-build`) runs — one hitting the freshness-skip path (ZIP already fresh from the prior standalone run) and one from a fully clean state (`rm -rf dist public/downloads` then `build:kit` then `build`) — all four produced the ZIP in `public/downloads/starterkit-kit.zip`, and both `marketing-build` runs additionally produced it in `dist/downloads/starterkit-kit.zip` (hook-ordering proof: `astro:build:start` ran before the static copy in every case).
- `npm run type-check` (`astro check`): 42 files, 0 errors / 0 warnings / 0 hints.
- `npm run test` (vitest): 2 files, 52 tests, all passed.

## Gitignore entry

`marketing-site/.gitignore` gained:
```
# generated starter-kit download ZIP (schema-generation-invariant: emitted
# only by scripts/build-kit-zip.mjs, never hand-assembled or committed).
# Forward coordination note (ms-6-1 → Phase 8 extraction): once marketing-site
# is extracted to its own repo, the emitted ZIP will need to be committed
# there (or regenerated in that repo's own CI) — not solved here.
public/downloads/
```
Confirmed via `git status --porcelain --ignored -- marketing-site/public/downloads/` showing `!! marketing-site/public/downloads/` (ignored, not untracked).

## Placeholder README path pinned for ms-6-2

`marketing-site/kit/README.md` → copied verbatim to the ZIP root as `README.md`. The script's `README_SRC` constant and an inline comment both name this exact path and state that ms-6-2 owns the full content; regenerating the ZIP (via either `build:kit` or `marketing-build`) always re-injects whatever is currently at that path, so ms-6-2's authored content will flow through with zero script changes once it lands.

## Forward coordination note — committing the ZIP in the extracted repo

Recorded (not solved) per the task boundary: once `marketing-site/` is extracted to its own repository (Phase 8), the gitignored `public/downloads/starterkit-kit.zip` will need either (a) a one-time commit into that repo's initial history, or (b) a regeneration step wired into that repo's own CI/build pipeline (the script is already self-contained and portable — it only reaches outside `marketing-site/` for the two theme source directories, which is exactly the condition `isThemeSourceReachable()` is designed to detect and gracefully skip). This note is also inline in the `.gitignore` entry itself.

## Deviations

- **Freshness guard (pre_approved: true, per task text)**: added `isZipFresh()` — skips regeneration when the emitted ZIP's mtime is newer than every tracked theme-source file (both themes) plus the placeholder README. This is explicitly sanctioned in the task prompt ("Freshness-skip is permitted... You MAY add a freshness guard... If you add it, record it as a `pre_approved: true` deviation"). The CLI entry point (`build:kit`) always forces a rebuild (bypasses freshness) so an explicit standalone invocation is never silently a no-op; the astro hook always respects freshness so repeat `marketing-build` runs stay cheap in Phase 7/8. Verified both branches exercise correctly (see Build-wiring section above).
- **Zipping via the system `zip` binary rather than a Node zip library**: the task text explicitly offers this as the default ("If you zip via a Node library rather than the `zip` binary, no subprocess is needed for that step") — no zip npm library is a project dependency today, and adding one purely for this script felt like unnecessary dependency surface for a build-tooling task. `zip` is invoked via `execFile`/args-array/no-shell, identically to the git and npm call sites. Not a deviation from the prompt's intent, but noting the choice explicitly since the prompt framed the Node-library path as the "no subprocess" alternative.
- **Composer install during the Deliverable-5 activation check**: ran `composer install` inside the *throwaway unpacked* Sage copy (not the ZIP, not the committed theme) purely so the browser render check could prove the theme actually boots (Sage's `functions.php` `wp_die`s without `vendor/autoload.php`, and `vendor/` is correctly excluded from the packaged ZIP per the packaging contract — Composer is a separate manual end-user prerequisite, same category as the SEK-plugin-from-wp.org step the research doc names, and is expected to be documented in the full README ms-6-2 authors). This is a verification-context action only; it does not change the script, the ZIP contents, or the committed theme tree (confirmed clean throughout).

Everything else matches the task prompt as written. No scope expansions.

## Lessons applied

- **`subprocess-injection-via-args-array`** (weight 3): every `git`/`npm`/`zip` invocation in the script uses `execFileAsync` with an explicit args array, no `{shell: true}` anywhere, no `*Sync` variant, `maxBuffer: 32 * 1024 * 1024` on every call. The four-pattern discipline is documented in a file-header comment co-located with the first invocation (`gitLsFiles`). Ran the lesson's own audit pattern (`rg -F` for `exec(`, `execSync(`, `execFileSync(`, `shell: true`, `shell:true` against the script) — all five returned zero matches in executable code; the sole `shell: true` hit is inside the documentation comment that names the discipline, matching the lesson's own documented precedent for a clean result.
- **`fixture-isolation-for-round-trip-tests`** (weight 5): the Sage pre-build runs in a `mkdtempSync` throwaway copy populated from the same tracked+kept file list that lands in the ZIP, with `node_modules` symlinked in rather than built against the committed theme. The script asserts `git status --porcelain -- site/web/app/themes/` is empty after every run and throws if not (self-check backstop). Verified empty across all four script runs this session, and separately confirmed via the Deliverable-5 docker check (`git status --porcelain -- site/` empty after the full unzip→activate→cleanup cycle).
- **`host-vs-container-path-discipline`** (weight 3): the activation check unzipped the packaged themes into `site/web/app/themes/` on the HOST, which is bind-mounted 1:1 to `/var/www/html/web/app/themes/` inside `sek_free_php_cli` (confirmed via `docker/free-site/docker-compose.yml`'s `volumes: - ../../site:/var/www/html` mapping) — verified in-container visibility with `docker exec sek_free_php_cli ls -la /var/www/html/web/app/themes/` BEFORE running any `wp theme activate`, per the lesson's discipline.
- **`schema-generation-invariant`** (weight 3): the ZIP is produced only by `scripts/build-kit-zip.mjs`, is gitignored (never committed), and a second run is idempotent in content (re-ran `build:kit` twice from a deleted-ZIP state and got the same 77/50-file packaging contract both times; the freshness-skip path additionally proves a third+ run with no source changes is a true no-op).

## Coordination notes

None — this task does not touch a sibling task's deliverable. ms-6-2 (Download CTA wiring + full README content) is a downstream consumer of this task's contract (the ZIP's public path and the pinned README path) but no sibling-owned file was edited here.
