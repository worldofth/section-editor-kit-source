# Evaluator Result: ms-6-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable  # repo-root build not-applicable per task profile; marketing-scoped build below
  marketing-build: passed
  build-kit: passed
  browser: passed
  overall: passed

# Marketing-scoped mechanical checks (Isolated Sub-Package profile; validations = [marketing-build, browser])

## `cd marketing-site && npm run build:kit`
- exit code: 0
- output (verbatim):
```
> build:kit
> node scripts/build-kit-zip.mjs

[build-kit-zip] emitted /data/projects/wp-component-editor/marketing-site/public/downloads/starterkit-kit.zip
  starterkit (Sage):    70 tracked, 0 hard-excluded, +7 pre-built public/build/ → 77 files
  starterkit-classic:   50 tracked, 0 hard-excluded → 50 files
  total size:           240.0 KB
  committed theme trees confirmed byte-clean (git status --porcelain empty)
```

## `cd marketing-site && npm run build` (marketing-build, cold — public/downloads + dist removed first)
- exit code: 0
- output (verbatim, trimmed to the kit-hook line + build summary):
```
15:05:02 [types] Generated 27ms
[build-kit-zip] emitted /data/projects/wp-component-editor/marketing-site/public/downloads/starterkit-kit.zip
  starterkit (Sage):    70 tracked, 0 hard-excluded, +7 pre-built public/build/ → 77 files
  starterkit-classic:   50 tracked, 0 hard-excluded → 50 files
  total size:           240.0 KB
  committed theme trees confirmed byte-clean (git status --porcelain empty)
15:05:03 [build] output: "static"
...
15:05:03 [build] 7 page(s) built in 987ms
15:05:03 [build] Complete!
```
- Hook-ordering check: `marketing-site/public/downloads/starterkit-kit.zip` AND `marketing-site/dist/downloads/starterkit-kit.zip` both present after this run, identical md5 (`9f00145cea3e9fff378aafd021279220`) — confirms `astro:build:start` fired before Astro's `public/`→`dist/` static copy, not after.

## `cd marketing-site && npm run build` (marketing-build, re-run with no source changes — freshness-skip path)
- exit code: 0
- ZIP mtime unchanged (`1790863503` before and after) — confirms the freshness guard skipped regeneration.
- `dist/downloads/starterkit-kit.zip` still present after the skip-path run — confirms a skipped build still leaves a valid ZIP in both `public/` and `dist/`, satisfying the "skip must not drop dist/ copy" bar.

Both build gates green, hook-ordering proven, freshness-skip proven non-destructive. No red gate anywhere — `test-failures-never-out-of-scope` is clean.

# Phase 2: Subprocess + fixture-isolation discipline audit (independent)

## Subprocess discipline (`subprocess-injection-via-args-array`, weight 3)
`rg -F` sweep of `marketing-site/scripts/build-kit-zip.mjs` for `exec(`, `execSync(`, `execFileSync(`, `shell: true`, `shell:true`:
```
//   3. No shell — `shell: true` never appears anywhere in this file.
//   1. execFile only — never exec, never execSync, never spawn({shell:true}).
SWEEP_DONE exit=0
```
Both hits are inside the file's own header-comment documenting the discipline (lines 17, 22) — no executable-code hit. Structural read of every subprocess call site (`gitLsFiles`, `buildSagePublicBuild`'s `npm ci`/`npm run build`, `zipStagingDir`'s `zip`, and the post-build `git status --porcelain` assertion) confirms each uses `execFileAsync` with an explicit args array (path/flag elements never concatenated into a string) and `maxBuffer: 32 * 1024 * 1024`. The four-pattern discipline comment is present at the file header (lines 16–29), co-located with the first invocation. Clean.

## Fixture isolation (`fixture-isolation-for-round-trip-tests`, weight 5)
`git status --porcelain -- site/web/app/themes/` → empty, independently re-run after both build:kit and marketing-build runs above. Script-level confirmation: `buildSagePublicBuild` populates a `mkdtempSync(os.tmpdir()+'/sek-kit-sage-')` throwaway dir with the tracked+kept file set, symlinks in the committed theme's own `node_modules`, and runs `npm run build` there — the committed theme's `public/build/` is never written; only the throwaway copy's output is read back via `cpSync` into the ZIP staging tree. Matches the handoff's claim. Clean — no dirty Sage tree.

## Generated-artefact discipline (`schema-generation-invariant`, weight 3)
- `rg -n 'downloads' marketing-site/.gitignore` → `28:public/downloads/`.
- `git status --porcelain --ignored -- marketing-site/public/downloads/` → `!! marketing-site/public/downloads/` (ignored, not tracked/untracked). `git status --porcelain -- marketing-site/public/downloads/` (non-ignored view) → empty.
- Idempotence: re-ran `build:kit` and `marketing-build` three times total across this session (cold build:kit, cold marketing-build, freshness-skip marketing-build) — every non-skipped run reproduced the identical 77/50-file packaging contract and identical ZIP content (md5-identical `public/` vs `dist/` copies). Confirmed only `scripts/build-kit-zip.mjs` produces the ZIP (no other write site in the repo).

# Phase 3: Packaging-contract re-verification (unzip + assert)

Independently unzipped `marketing-site/public/downloads/starterkit-kit.zip` to a throwaway `/tmp` path (cleaned up afterward) and asserted directly, not from the handoff table:

- **Exclude-set**: `find <unzipped> -iname node_modules -o -iname vendor -o -iname .git -o -iname .env -o -iname '*-debug.log' -o -iname 'npm-debug.log*'` → no matches, clean.
- **Include-set**:
  - ZIP root: `README.md` present, content matches the described placeholder verbatim (title + "see install steps below" + `TODO (ms-6-2)` line).
  - `starterkit/` (Sage): `public/build/` present with `assets/` + `manifest.json` (real pre-built output); `composer.json`, `composer.lock`, `.sek.yml`, `theme.json`, `style.css`, `resources/` all present.
  - `starterkit-classic/`: committed `public/` present (`css/app.css`, `js/app.js`, `icons/sprite.svg`); `.sek.yml`, `style.css`, `resources/` present. No `theme.json` — independently confirmed via `git ls-files -- site/web/app/themes/starterkit-classic | rg theme.json` (no match) that this theme genuinely has no tracked `theme.json` in the source tree, so its absence in the ZIP is a correct pass-through, not a packaging gap.

No Sage-missing-`public/build/` finding; no stray dependency trees; no absolute-path leakage in the archive (zip was built with `cwd` pinned to the staging dir).

# Phase 4: Two-theme activation re-verification (browser)

`validations` includes `browser`. Full independent re-run (not just a review of the generator's claims — docker was down at my session start too, so I brought it up, ran a fresh unzip→activate→verify→cleanup cycle, and brought it back down):

1. `make ps SITE=free` / `make isAccessible SITE=free` initially showed the stack down (404). `make up SITE=free` succeeded; `make isAccessible SITE=free` returned HTTP 200 within ~15s poll.
2. Confirmed pre-check baseline active theme: `starterkit-classic` (via `wp theme list`).
3. Unzipped the packaged ZIP to a throwaway `/tmp` path, copied `starterkit/` → `site/web/app/themes/starterkit-eval-check` and `starterkit-classic/` → `site/web/app/themes/starterkit-classic-eval-check` on the HOST (bind-mounted 1:1 to `/var/www/html/web/app/themes/` per `docker/free-site/docker-compose.yml`'s `volumes: - ../../site:/var/www/html`).
4. Verified in-container visibility via `docker exec sek_free_php_cli ls -la /var/www/html/web/app/themes/` BEFORE any activation — both `*-eval-check` dirs listed; confirmed `starterkit-eval-check/public/build/` present (pre-built assets) and `vendor/`/`node_modules/` absent in both packaged trees (exclude-set holds in the live container too).
5. **Classic**: `wp theme activate starterkit-classic-eval-check` → `Success`. `curl` of the home page returned HTTP 200 with `<link>`/`<script>` tags pointing at `.../starterkit-classic-eval-check/public/css/app.css` and `.../public/js/app.js`, both independently curled to HTTP 200. agent-browser screenshot (`handoffs/screenshots/evaluator-classic-activation.png`) shows fully rendered, styled SEK-section demo content (cream/black bands, CTA form, testimonial cards) — matches "classic renders as-is."
6. **Sage, as-shipped (no Composer)**: confirmed the theme activates (`wp theme activate` succeeds) but the home page returns HTTP 500 with `Error locating autoloader. Please run composer install.` — this is the expected, contract-correct behavior per research §5 (Sage requires a manual Composer step; the kit is not supposed to bundle `vendor/`). Independently reproduces the generator's documented Composer-prerequisite claim rather than taking it on faith.
7. Ran `composer install --no-interaction` inside the throwaway unpacked `starterkit-eval-check` copy only (not the ZIP, not the committed theme) — succeeded cleanly from the packaged `composer.json`/`composer.lock`, confirming those lockfiles are genuinely reproducible.
8. Reloaded: home page HTTP 200, `<link>`/`<script>` tags pointed at `.../starterkit-eval-check/public/build/assets/app-CxKT2VwT.css` and `app-l0sNRNKZ.js` — the exact pre-built filenames from the ZIP's `public/build/`, independently curled to HTTP 200, CSS content independently confirmed as real Tailwind v4 build output (`/*! tailwindcss v4.3.3 ... */`). agent-browser screenshot (`handoffs/screenshots/evaluator-sage-activation.png`) shows plain/unstyled WP blog-loop markup — consistent with the generator's explanation (Tailwind v4 preflight reset on a generic post-list page with no Tailwind utility classes applied, not a load failure) — the asset 200s and real CSS payload are the load-bearing evidence, and both independently reproduce.
9. **Cleanup**: `agent-browser close`; reactivated `starterkit-classic` (confirmed via `wp theme list`, matching the pre-check baseline); removed both `*-eval-check` host dirs (confirmed gone in-container too via `docker exec ... ls`); `git status --porcelain -- site/` → empty; `make down SITE=free`; `make isAccessible SITE=free` → 404 afterward, matching the down-at-session-start baseline.

browser_checkpoints:
  - description: "Sage theme (packaged, pre-built public/build/, no vendor/node_modules) activates and renders after a Composer install in a throwaway copy — asset 200s + real Tailwind build output confirmed"
    status: passed
    screenshot: ".context/praxis/specs/marketing-site/tasks/ms-6-1/handoffs/screenshots/evaluator-sage-activation.png"
  - description: "Classic theme (packaged, committed public/ as-is) activates and renders fully styled SEK-section demo content"
    status: passed
    screenshot: ".context/praxis/specs/marketing-site/tasks/ms-6-1/handoffs/screenshots/evaluator-classic-activation.png"

No fallback needed — full agent-browser activation ran independently end-to-end, re-confirming (not merely reviewing) the generator's Deliverable 5 evidence.

# Verdict

All four phases pass independently: both build gates green with regeneration + hook-ordering + non-destructive freshness-skip proven; subprocess sweep clean with confirmed args-array/no-shell discipline at every call site; committed theme trees byte-clean after every run; ZIP gitignored and genuinely untracked with idempotent re-runs; unzipped tree satisfies the full exclude-set and include-set (Sage `public/build/` present, classic's correctly-absent `theme.json` independently confirmed as a source-tree fact, not a gap); both themes independently activated and rendered in docker WP with cleanup fully restoring pre-session state (themes, git status, docker stack).

No findings. No qualitative issues.

verdict: pass
iteration: 1
