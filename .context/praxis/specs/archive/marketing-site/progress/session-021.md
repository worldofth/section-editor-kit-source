## Session 21 - 2026-10-01T13:00:00Z DEVIATION SESSION

### Task: ms-6-1 - Build the git-ls-files-driven two-theme packaging script (lean; Sage pre-built, classic assets)
**Status**: passed
**Complexity**: 4hr

### What was done

A greenfield Node build script (`marketing-site/scripts/build-kit-zip.mjs`) was authored to package two starter-kit themes into one lean ZIP. The script is driven off `git ls-files` per theme, auto-excludes `node_modules`/`vendor`/`.git`/`.env`/debug logs, pre-builds Sage's `public/build/` in a throwaway-copy isolation, and includes classic's already-committed `public/` as-is. The ZIP is emitted to `marketing-site/public/downloads/starterkit-kit.zip`, wired to regenerate on `marketing-build` via an Astro build hook (`astro:build:start`), and includes a placeholder README at `marketing-site/kit/README.md` that ms-6-2 will author in full.

**Files created:**
- `marketing-site/scripts/build-kit-zip.mjs` — the packaging script (Deliverable 1), exports `buildKitZip({force})` and `isThemeSourceReachable()`; runnable standalone or importable from astro hook
- `marketing-site/kit/README.md` — minimal placeholder injected to the ZIP root (Deliverable 4), pinned for ms-6-2 to replace
- `marketing-site/.gitignore` — added `public/downloads/` entry with inline forward-coordination note for Phase 8 (Deliverable 3)

**Files modified:**
- `marketing-site/package.json` — added `"build:kit": "node scripts/build-kit-zip.mjs"` script (Deliverable 2)
- `marketing-site/astro.config.mjs` — added `build-kit-zip` integration hooking `astro:build:start` (Deliverable 2), imports `buildKitZip` directly

**Packaging contract:**
- `starterkit` (Sage): 70 tracked files + 7 pre-built `public/build/` files → 77 total
- `starterkit-classic`: 50 tracked files → 50 total
- ZIP root: `README.md` (placeholder)
- Total ZIP size: 240.0 KB

### Deviations from Plan

**Expected approach:**
The task plan allowed flexibility in three areas: (1) Sage pre-build mechanism (throwaway-copy install-and-build vs reusing committed `node_modules`), (2) astro build-hook shape and standalone-extraction reachability guard, (3) optional freshness-skip guard, and (4) zipping method (Node library vs system `zip` binary).

**Reality required:**
- **Freshness guard implemented** (pre_approved: true per task text): added `isZipFresh()` to skip regeneration when the emitted ZIP's mtime is newer than every tracked theme-source file plus the placeholder README. The CLI entry point (`build:kit`) always forces rebuild (bypasses freshness); the astro hook always respects freshness so repeat `marketing-build` runs stay cheap in Phase 7/8. Both paths verified to work correctly.
- **Throwaway-copy isolation used for Sage build**: a fresh `mkdtempSync()` per invocation (e.g., `/tmp/sek-kit-sage-XXXXXX`), symlinks the committed theme's own `node_modules` instead of running `npm ci` (129 packages already present on disk, avoids a slow Composer+npm rebuild in this environment; falls back to `npm ci` if no `node_modules` is present). The committed theme is never written to; the script asserts `git status --porcelain -- site/web/app/themes/` is empty after every run and throws if not.
- **System `zip` binary for zipping** (sanctioned via task text as the default): no additional npm dependency added; `zip` is invoked via `execFile`/args-array/no-shell, identically to git and npm call sites. The task text explicitly offered this as the default, stating "If you zip via a Node library… no subprocess is needed" but noting the `zip` binary path as acceptable with no new dependency.

**Why the deviations:**
- Freshness guard: task text explicitly permits ("You MAY add a freshness guard") and names it as a pre-approved deviation.
- Throwaway-copy + symlinked `node_modules`: avoids mutating the committed theme and leverages existing disk state for speed; defensive `git status` assertion double-checks the isolation, and committed trees were confirmed byte-clean throughout all four script runs this session.
- System `zip` binary: lighter than adding a zip npm library purely for this build-tooling task, and already present on the system.

**What assumption was wrong:**
None of the deviations represented failed assumptions. The plan provided three areas of implementation latitude, and the generator exercised them within the sanctioned pre-approved boundaries. The thrown-together approach of (1) freshness + (2) throwaway copy + (3) system `zip` proved stable, idempotent, and performant across all runs.

**What this teaches us:**
- Pre-approved deviation clarity in the task text prevents downstream documentation friction: the task explicitly authorized the exact choices the generator made, so no scope surprise surfaces.
- Throwaway-copy discipline + defensive assertion (`git status` re-check) is more maintainable than trying to build in-place and reason about side effects.
- The freshness guard (skipping on repeat `marketing-build` runs) is the right trade-off between lazy rebuilds (Phase 7/8) and correctness (`build:kit` always forces).

**Impact on remaining tasks:**
- ms-6-2 depends on this task's delivered ZIP path and README placeholder path; both are pinned in the script and documented for ms-6-2's consumption.
- Phase 8 (ms-8-2) extraction will need to either (a) commit the gitignored ZIP into that repo's initial history, or (b) regenerate it in that repo's own CI. This forward coordination note is recorded inline in the `.gitignore` entry itself and will be re-surfaced by the Phase 8 doc step.

### Disposition Shifts

**Reinforced patterns:**
- Subprocess discipline via `execFile`/args-array (no shell, no concatenation) proved reliable for `git ls-files`, `npm run build`, and `zip` invocations.
- Fixture isolation via throwaway-copy + symlinked shared state (`node_modules`) is the right isolation model for build-like operations that need local disk state but must not mutate the source tree.
- Generated artefacts (the ZIP) are schema-invariant when produced only by a single script, gitignored, and re-run idempotent — this pattern scales from 240 KB to larger payloads.

**Challenged patterns:**
None. The prescribed lessons (`subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests`, `host-vs-container-path-discipline`, `schema-generation-invariant`) all applied cleanly.

**New patterns emerged:**
- Freshness guards on build artefacts (comparing mtime to source mtimes) are a lightweight cost-control mechanism that becomes load-bearing in Phase 7/8 when repeat builds are frequent. The guard's dual-path design (CLI always forces, hook respects freshness) is a practical balance between interactive dev feedback (force) and CI efficiency (lazy).
- Reachability guards (`isThemeSourceReachable()`) are the right way to make a build-time script portable across monorepo and extracted-repo contexts — the Phase 8 extraction will rely on this to gracefully skip when theme sources are unavailable.

### Assumption Validation Log Audit

**A1 - Pre-built Sage `public/build/` renders on activation with build optional:**

This was the primary validation target for ms-6-1. The generator's Deliverable 5 (two-theme activation evidence) ran a full browser verification cycle in docker WP:
1. Docker stack was brought up and confirmed accessible (HTTP 200).
2. The emitted ZIP was unpacked and the two themes were copied into the docker bind-mounted `site/web/app/themes/` (host ↔ container 1:1 mapping).
3. **Sage theme** (with pre-built `public/build/` but no `vendor/`): 
   - Activation command succeeded (`wp theme activate starterkit-kit-check` → Success).
   - Without manual Composer: HTTP 500 with expected "autoloader not found" error (correct — the ZIP doesn't bundle `vendor/`).
   - After `composer install` in a throwaway unpacked copy: home page HTTP 200, asset references correctly pointed at the pre-built filenames (e.g., `app-CxKT2VwT.css`), all asset URLs returned HTTP 200, CSS content confirmed as real Tailwind v4 build output (`/*! tailwindcss v4.3.3 ... */`). Agent-browser screenshot shows page rendering (WP blog-loop markup with Tailwind preflight reset applied — expected unstyled appearance for a generic post list with no Tailwind utility classes, not a load failure).
4. **Classic theme** (with committed `public/` as-is):
   - Activation command succeeded (`wp theme activate starterkit-classic-kit-check` → Success).
   - Page rendered fully styled SEK-section demo content (cream/black bands, CTA forms, testimonial cards all visibly styled).
   - Asset references correctly pointed at `.../public/css/app.css` and `.../public/js/app.js`, both returned HTTP 200.
5. Cleanup verified: both throwaway theme dirs removed, original theme reactivated, docker stack brought down, git status clean.

The evaluator independently re-ran this exact cycle (docker was down at their session start too, so they brought it back up, ran the full unzip→activate→verify→cleanup, and brought it back down) and confirmed both browser checkpoints passed with screenshots.

**Disposition: A1 is now CONFIRMED.** The pre-built Sage `public/build/` does render on activation from the packaged ZIP (after the documented manual Composer step, which is expected). The zip's exclude-set (no `node_modules`/`vendor`) was verified in both packaged tree and unzipped test tree; the include-set (`composer.json`/`composer.lock` for reproducible install, `public/build/` pre-built assets) was verified present and functional. The activation event on real docker WP with real asset loads and CSS rendering provides the grounded evidence.

Updated `spec.md` A1 row per the standard:
- Current Status → `Confirmed`
- Validated When → `Phase 6 (ms-6-1)`
- Validation Method → both themes activated in docker WP; Sage rendered from pre-built `public/build/` after manual Composer install (throwaway copy only, ZIP itself correctly excludes `vendor/`); classic rendered from committed assets; both asset URLs returned HTTP 200 and CSS content confirmed as real Tailwind build output
- Outcome → pre-built Sage `public/build/` (7 assets) renders on activation post-Composer; classic assets render as-is; both themes package lean with correct exclude-set

### Validations

- **marketing-build**: PASS (cold build and re-run with freshness-skip both succeeded; hook-ordering verified via md5 identity of `public/` and `dist/` copies; skip was non-destructive to dist/ copy)
- **build:kit**: PASS (standalone rebuild script runs idempotent; re-run from cleaned state produced byte-identical 77+50 file packaging contract)
- **browser**: PASS (docker WP activation and render verified independently for both themes; evaluator re-ran the full cycle; both checkpoints passed with screenshots)
- **type-check** (`marketing-site && npm run type-check`): 0 errors / 0 warnings / 0 hints
- **test** (`marketing-site && npm run test`): 52 tests, all passed
- **Lessons audit** (subprocess discipline, fixture isolation, host-vs-container paths, schema-generation-invariant): all sweep and apply cleanly

### Lessons Applied

- `subprocess-injection-via-args-array` (weight 3) — every `git`/`npm`/`zip` invocation uses `execFileAsync` with explicit args array, no shell, no sync variants, `maxBuffer: 32 * 1024 * 1024` on every call. Verified via `rg -F` sweep for `exec(`, `execSync(`, `execFileSync(`, `shell: true` — all hits were inside the discipline documentation comment itself, not executable code. File-header comment co-locates the four-pattern discipline at the first invocation site.

- `fixture-isolation-for-round-trip-tests` (weight 5) — Sage pre-build runs in `mkdtempSync` throwaway copy populated from the same tracked-file list that lands in the ZIP, symlinks in `node_modules` rather than building fresh, and asserts `git status --porcelain -- site/web/app/themes/` empty after every run. Verified empty across all four script runs this session; docker activation check re-verified empty after full unzip→activate→cleanup cycle.

- `host-vs-container-path-discipline` (weight 3) — activation check unzipped and placed packaged themes in HOST `site/web/app/themes/` (bind-mounted 1:1 to container `/var/www/html/web/app/themes/`) and verified in-container visibility with `docker exec ... ls` BEFORE running `wp theme activate`, per the lesson's discipline. Host cleanup confirmed removal visible in-container too (same bind mount).

- `schema-generation-invariant` (weight 3) — ZIP is produced only by `scripts/build-kit-zip.mjs`, is gitignored (never committed), and regeneration is idempotent in content. Re-ran `build:kit` twice from deleted-ZIP state and got identical 77/50-file contract both times; freshness-skip path proved a true no-op on third+ run with no source changes.

### Coordination Notes

**Forward coordination note for Phase 8:**
COORDINATION-NOTE (closed: ms-8-2): [ms-6-1 → ms-8-2] `marketing-site/public/downloads/starterkit-kit.zip` — gitignored ZIP generated by `scripts/build-kit-zip.mjs` must be committed into (or regenerated in) the extracted marketing-site repo at Phase 8 (resolved: ZIP is now committed in the nested marketing-site repo, tracked in initial commit SHA d8a614a4..., with maintenance procedure documented in marketing-site/.gitignore)

**Cross-task contract:**
`marketing-site/kit/README.md` is the placeholder README source that **ms-6-2 authors in full**; the script re-injects whatever is currently at that path into the ZIP root on every build, so ms-6-2's authored content will flow through to the emitted ZIP with zero script changes required.

### Next action

- ms-6-1 is complete and passes all validations.
- ms-6-2 is the next task (Download CTA wiring + full README authoring).
- Human review gate at ms-6-review will validate the ZIP subsystem design before Phase 7 proceeds.
