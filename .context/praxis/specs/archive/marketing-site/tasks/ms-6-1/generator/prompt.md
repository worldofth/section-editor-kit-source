# Generator: ms-6-1 — git-ls-files-driven two-theme packaging script

You are a generator implementing task ms-6-1 of the `marketing-site` spec (Phase 6, starter-kit ZIP subsystem). Your deliverable is a **greenfield Node build script** that packages the two starter-kit themes into one lean downloadable ZIP, emitted into the marketing-site's static download path and regenerated on build. This is a build-tooling task, not a component or content task.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

## Mode-B self-contained brief (Node build-script shape)

Empty `context[]` by design (see `generator/general.md` § "Self-Contained Prompt with Runtime-Read List"). Read the live files in the runtime-read list below at session start; the live trees are authoritative over any excerpt quoted here. Re-locate every edit site by structural marker (script name, config key, package.json field), not line number (`handoff-runtime-read`, weight 5).

This is a departure from the `self-contained-astro-subpackage` content shape used in Phases 1–5: the deliverable is a plain `.mjs` build script plus its build-wiring, not an `.astro` page. The `general.md` guidance on build scripts, `execFile` subprocess discipline, and surgical config edits governs here.

## Lessons to apply (read the detail files, then design the script so the pitfalls cannot occur)

Four lessons are prescribed for this task. Read each detail file under `.context/praxis/lessons/` before writing:

- **`subprocess-injection-via-args-array`** (weight 3) — every shell-out (git, zip, the Sage `npm`/vite build) MUST use `execFile` / `promisify(execFile)` with arguments passed as an explicit **array** — never `exec`, never `execSync`, never `spawn({shell: true})`, never string concatenation of a path into a command. Place the four-pattern discipline as an inline comment near the first subprocess invocation. Bump `maxBuffer` (e.g. 32 MB) for the `git ls-files` call since a theme can list many files.
- **`fixture-isolation-for-round-trip-tests`** (weight 5) — pre-building Sage writes compiled assets into the theme tree. Do the Sage build against a **throwaway copy** of the theme (copy the tracked tree to a temp dir, build there, read the built `public/build/` from the copy), never in place against the committed theme. After the whole script run, the committed theme trees must be byte-clean: assert `git status --porcelain -- site/web/app/themes/` is empty and record it. (Sage's `public/*` is gitignored so an in-place build would not corrupt git history, but the isolation discipline and the plan's explicit gotcha both require the throwaway-copy approach; honour it.)
- **`host-vs-container-path-discipline`** (weight 3) — the activation check (Deliverable 5) unzips themes into the docker WP install. A host-side path is meaningless inside the container. Place the unzipped themes under the **bind-mounted** themes directory so the host path and the container path resolve to the same tree, and verify the theme is visible inside the container with `docker exec <container> ls -la <container-path>` before activating. Do not pass a host-absolute path to an in-container `wp` command.
- **`schema-generation-invariant`** (weight 3) — the ZIP is a **generated artefact**. It is emitted only by this script and is never hand-assembled or hand-edited. It is build output: gitignore it (Deliverable 3), do not commit it, and make a second script run produce an equivalent artefact (idempotent — re-running regenerates the same include-set).

## Predecessor Output (read live before implementing)

Phase 3 (ms-3-2) assembled the starter-kit page; ms-3-3 threaded external URLs and left the two "Download the starter kit" buttons (`StarterKitHero.astro`, `ConvertBand.astro`) at `href="#"` with an inline note that the ZIP endpoint is "the downstream ZIP-packaging deliverable" — i.e. this task. **This task does NOT wire those buttons** — that is ms-6-2's job. This task's job is to produce the ZIP at a stable public path that ms-6-2 can point them at.

Verified current state (confirm against the live tree):

- `marketing-site/public/` contains only `icons/sprite.svg`. There is **no `public/downloads/` directory** and no ZIP anywhere yet. You create the download path.
- `marketing-site/src/config/urls.ts` exports `siteUrl`, `docsUrl`, `wpOrgUrl`, `freemiumUrl`. There is no download/ZIP export. You do NOT need to add one here (ms-6-2 owns the CTA wiring and will decide whether a config export or a plain public path is used).
- `marketing-site/scripts/` already contains `build-icons.mjs` — read it as the house pattern for a marketing-site build script (ESM `.mjs`, `import.meta`-relative path resolution, how it is invoked). Your script is a sibling: `marketing-site/scripts/build-kit-zip.mjs`.
- `marketing-site/astro.config.mjs` and `marketing-site/package.json` are the build-wiring surfaces. Read both before editing.

## The two themes (read before implementing — the packaging contract)

Read these to ground the include/exclude set:

- `site/web/app/themes/starterkit/` — the **Sage/Blade** theme. Requires Composer (`functions.php` `wp_die`s without `vendor/autoload.php`); its `public/build/` is **gitignored** (`.gitignore`: `/public/*` except `.gitkeep`) and is **required to render**. Build command is `npm run build` (vite). So `git ls-files` for this theme will NOT list `public/build/` — you must pre-build it and inject the built assets explicitly.
- `site/web/app/themes/starterkit-classic/` — the **plain-PHP classic** theme. No Composer, no Acorn; it ships **pre-compiled, committed** `public/` assets (its `.gitignore` deliberately does NOT exclude `/public/*`) and runs as-is. `git ls-files` lists its `public/` already.
- `site/web/app/themes/starterkit/package.json` and `site/web/app/themes/starterkit-classic/package.json` — the build scripts and engine floors.
- `.context/praxis/research/marketing-site-research.md` — **§5** is the authoritative packaging contract (exact include/exclude, the two-themes build difference, the plugin-distribution gap, MIT-for-kit vs GPL-for-plugin). Author to §5; do not sample it.
- `.context/praxis/config/commands.json` — the `wordpress.*` docker commands (`make up`, container-name convention `sek_<site>_<service>`, login flow, screenshot flag shape) for the Deliverable 5 activation check.

## Deliverables

### 1. The packaging script — `marketing-site/scripts/build-kit-zip.mjs`

A greenfield ESM Node script that emits one lean ZIP bundling both themes.

Per-theme include-set driven off `git ls-files`:

- For each theme, derive the tracked file list with `git ls-files -- <theme-path>` (via `execFile`, args array). This is the honest include-set: `git ls-files` already omits `node_modules`, `vendor`, `.env`, and (for Sage) `public/build/` because they are gitignored.
- **Hard-exclude anyway**, defensively (belt-and-suspenders, in case a file was force-added): `node_modules/`, `vendor/`, `.git/`, `.env`, and debug logs (`*-debug.log`, `npm-debug.log`). A tracked `composer.lock` / `package-lock.json` is **kept** (they belong in a reproducible kit); only the dependency *trees* are excluded.
- Lay the ZIP out with each theme under its own top-level directory (`starterkit/` and `starterkit-classic/`) plus the top-level README (Deliverable 4), so an end user unzips to two activatable theme folders.

Sage pre-build (the one build step), honouring `fixture-isolation-for-round-trip-tests`:

1. Copy Sage's tracked tree to a throwaway temp dir (do not build in place).
2. In the copy, install + build so `public/build/` is produced (`npm --prefix <copy> ci` or `install`, then `npm --prefix <copy> run build`, all via `execFile` args arrays). If an install is too heavy to run in this environment, you may build against the already-present `site/web/app/themes/starterkit/node_modules` by copying (or symlinking) it into the throwaway tree, but the **build output must come from the copy**, not from writing into the committed theme. **Never build in the committed theme "just this once" to save time** — the throwaway copy is non-negotiable (`fixture-isolation-for-round-trip-tests`, weight 5). The committed-tree-clean assertion in step 5 / Verify is the backstop, but the isolation is a design requirement, not something the assertion grants you permission to skip.
3. Inject the copy's resulting `public/build/` into the Sage entry in the ZIP. (`git ls-files` did not list it, so this is an explicit add on top of the tracked set.)
4. Clean up the temp dir.

Classic ships as-is: its tracked `public/` is already in the `git ls-files` set — include it unchanged, no build.

Shell-outs (git, zip, npm) use `execFile`/`promisify(execFile)` with args arrays and no shell (`subprocess-injection-via-args-array`); the four-pattern discipline is an inline comment near the first invocation. If you zip via a Node library rather than the `zip` binary, no subprocess is needed for that step — but any git/npm shell-out still follows the discipline.

Emit to `marketing-site/public/downloads/starterkit-kit.zip` (create `public/downloads/` if absent). Log the final path, the per-theme file counts, and the total size.

### 2. Build wiring that regenerates the ZIP on build — but survives standalone extraction

Wire the script so `marketing-build` (`cd marketing-site && npm run build`) regenerates the ZIP, AND so a standalone checkout (post-Phase-8 extraction, where the monorepo theme sources are NOT reachable) does **not** hard-fail the build.

- Add a `"build:kit": "node scripts/build-kit-zip.mjs"` script to `marketing-site/package.json` so the kit can be regenerated standalone on demand.
- Hook regeneration into the astro build via a small inline integration in `marketing-site/astro.config.mjs`. **The hook MUST run before Astro's `public/` → `dist/` static copy**, so the regenerated ZIP is picked up into `dist/downloads/` for the same build. Use the `astro:build:start` hook (it fires before the static copy); do NOT use `astro:build:done` (it fires after the copy, so the ZIP would land in `public/downloads/` but be absent from `dist/downloads/` for that build — a silent gap that ms-6-1's own `public/`-only checks would not catch, deferring the failure to ms-6-2's gate). If you choose a different hook, it must preserve this ordering guarantee (ZIP emitted into `public/downloads/` before the static copy). The emitted ZIP must therefore appear in BOTH `public/downloads/` and the built `dist/downloads/` after `marketing-build` — verify both (see Verify).
- Guard the hook with a **theme-source reachability check**: if `site/web/app/themes/starterkit` is not reachable from the marketing-site tree (the standalone case), **log a clear skip message and continue** (the previously-emitted ZIP under `public/downloads/` remains in place and is still copied into `dist/`), rather than throwing. The script itself must export its main routine (or be importable) so the hook can call it; the reachability guard lives at the hook/script boundary.
- Do not make the astro build throw on a missing theme source. The guard is the mechanism that lets Phase 8's isolated-build check (`marketing-build` in a clean checkout) stay green.
- **Freshness-skip is permitted (record it as a deviation if you add it).** The Sage pre-build (install + vite in a throwaway copy) is heavy and runs on every `marketing-build`; Phase 7 (ms-7-2) and Phase 8's isolated build each pay that cost. You MAY add a freshness guard — skip regeneration when the emitted ZIP is newer than every tracked theme source (and the placeholder README) — so repeat builds are cheap. If you add it, record it as a `pre_approved: true` deviation and ensure the skip still leaves a valid ZIP in `public/downloads/` for the static copy. Do NOT instead remove the regenerate-on-build behaviour to make builds fast; the freshness guard is the sanctioned way to keep builds cheap without losing regeneration.

### 3. Gitignore the generated ZIP (and the download dir's binary output)

The ZIP is generated output (`schema-generation-invariant`). Add `public/downloads/` (or `public/downloads/*.zip`) to `marketing-site/.gitignore` so the binary artefact is not committed into the monorepo. Keep the directory itself materialisable (a `.gitkeep` is fine if the build expects the dir to pre-exist, but the script should create it if missing). Note for ms-6-2 / Phase 8: when marketing-site is extracted to its own repo, the emitted ZIP will need to be committed there (or regenerated in that repo's CI) — record this as a forward coordination note, do not solve it here.

### 4. Placeholder top-level README injected into the ZIP root — `marketing-site/kit/README.md`

The ZIP needs a top-level README, but its **full brand-conformant content is authored by ms-6-2** (the Sage-vs-classic choice narrative, per-theme install steps, the manual wp.org plugin prerequisite, and the demo-importer pointer). To give the script something stable to inject and to pin the cross-task contract:

- Create `marketing-site/kit/README.md` with a **minimal honest placeholder** (a title, a one-line "see the install steps below", and a clearly-marked `TODO (ms-6-2): author full kit README` line). Keep it brand-plain; do not manufacture claims.
- The script copies this file to the ZIP **root** as `README.md`. Pin this path (`marketing-site/kit/README.md` → ZIP-root `README.md`) in an inline comment in the script so ms-6-2 knows exactly which file to author and that regenerating the build will re-inject it.

Do not author the full README here — a placeholder only. ms-6-2 replaces its content.

### 5. Validate the ZIP end-to-end: exclude-set + two-theme activation in docker WP

This task carries a `browser` validation — run it yourself at the generator layer (`agent-browser` is the browser gate; a `wp eval`+curl check is supplementary only). See `general.md` § "`agent-browser` is the browser gate".

1. Run the script and **unzip** the emitted ZIP to a throwaway path. Assert the exclude-set on the unzipped tree: no `node_modules/`, no `vendor/`, no `.git/`, no `.env`, no debug logs. Assert the include-set: Sage carries `public/build/` (pre-built) and `composer.json`/`composer.lock`; classic carries its committed `public/`; both carry `.sek.yml`, `theme.json`, `style.css`, source; the ZIP root carries `README.md`.
2. **Activate both themes in the docker WP install** (`host-vs-container-path-discipline`): bring the stack up if needed (`make up SITE=free` / confirm with `make ps`; if `make up` is denied by the sandbox, fall back to `make isAccessible` as a liveness signal and note it). Unzip each packaged theme into the bind-mounted themes directory under a **throwaway name** (e.g. `starterkit-kit-check`, `starterkit-classic-kit-check`) so you are testing the PACKAGED tree, not the live committed theme. Verify visibility inside the container with `docker exec <container> ls -la <container-themes-path>` before activating. Activate each via `wp theme activate` (docker exec, args array), load the site with `agent-browser`, and confirm: **classic renders as-is**; **Sage renders from its pre-built `public/build/`** (no `node_modules`/`vendor` present in the packaged tree). Capture a screenshot per theme (absolute output path; `--full` before the path, per `commands.json` → `browser-testing.screenshot`).
3. **Clean up**: deactivate the throwaway themes, restore the originally-active theme, remove the throwaway theme dirs and the unzipped throwaway paths. Confirm `git status --porcelain -- site/` is clean afterward (`fixture-isolation-for-round-trip-tests`). `agent-browser close` when done.

If the docker stack cannot be brought up in this environment, fall back per `browser-crash-fallback-via-analysis` (weight 4): record the exclude/include-set assertion from step 1, do a `wp eval-file`+curl render sanity check if possible, and state explicitly in the handoff that the full agent-browser activation could not run and why — do not silently claim a browser pass.

## Boundaries

- **Scope is the packaging script + its build-wiring + the gitignore entry + the placeholder README.** Do NOT author the full kit README content (ms-6-2), do NOT wire the Download CTA buttons (ms-6-2), and do NOT add a download export to `src/config/urls.ts` (ms-6-2 decides the CTA mechanism).
- Do NOT edit the theme sources under `site/web/app/themes/` for packaging convenience. The themes are shipped fixtures; the script reads them, it does not mutate them. The committed theme trees must end byte-clean.
- Do NOT commit the generated ZIP; it is gitignored build output.
- Do NOT use `exec`/`execSync`/`spawn({shell:true})` or concatenate paths into a command string anywhere (`subprocess-injection-via-args-array`).
- Do NOT run `git commit`/`git add`/`git init`/`git rm` — the orchestrator owns commits (`agent-git-discipline`).

## Verify

```
cd marketing-site && npm run build:kit         # the script runs standalone and emits the ZIP
cd marketing-site && npm run build             # marketing-build regenerates the ZIP and the site builds
```

Plus the Deliverable 5 agent-browser activation of both packaged themes in docker WP. Notes:

- `marketing-build` must stay green AND must regenerate the ZIP (confirm the astro build hook fired, or that the ZIP timestamp updated). It must NOT hard-fail — the standalone-extraction guard is the design bar.
- **`dist/downloads/` presence check (hook-ordering proof).** After `marketing-build`, confirm the ZIP exists in BOTH `marketing-site/public/downloads/starterkit-kit.zip` AND `marketing-site/dist/downloads/starterkit-kit.zip`. The `dist/` copy is the one the live site serves; its presence proves the hook ran before Astro's static copy. A ZIP in `public/` but absent from `dist/` means the hook fired too late (e.g. `build:done`) — fix the hook ordering, do not ship it (ms-6-2's CTA and the deployed download both depend on `dist/downloads/`).
- After everything, `git status --porcelain -- site/web/app/themes/` must be empty (no fixture corruption from the Sage pre-build), and the generated ZIP must not appear as a tracked change (it is gitignored).
- `test-failures-never-out-of-scope` (weight 5): a red `marketing-build`, a dirty theme tree, or a failed activation is not a pass-eligible state — fix within the task or escalate as a blocker.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation summary; files created/modified (absolute paths); the **packaging contract table** (per theme: include-set source = `git ls-files` count, explicit additions = Sage `public/build/`, hard-excludes applied, final file count); the **Sage pre-build isolation record** (throwaway path used, built-in-copy confirmation, committed-tree-clean assertion); the **exclude-set + include-set assertion** from the unzipped ZIP; the **two-theme activation evidence** (screenshots, classic-as-is + Sage-from-prebuilt confirmations, or the documented fallback if docker was unavailable); the **build-wiring + standalone-extraction guard** description; the gitignore entry; the placeholder README path pinned for ms-6-2; the forward coordination note on committing the ZIP into the extracted repo; deviations (with `pre_approved`/`budget_counted` flags); and lessons applied (`subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests`, `host-vs-container-path-discipline`, `schema-generation-invariant`). Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the research/theme/config files and predecessor handoffs you read under `predecessor_reads`.
