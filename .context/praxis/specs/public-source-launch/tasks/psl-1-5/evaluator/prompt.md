# Evaluator: psl-1-5 — Move Pro's TypeScript to `pro/src/`, give Pro its own build, collapse to one build profile

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator. You run both builds' mechanical checks, both release gates, the PHP suites, a restructure-completeness phase, browser checks across the editor, the four islands and live preview, and a qualitative review, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`; its error capture, Docker preflight, patch round-trip triage (diagnostic only, never `git stash -u`), build invariants (new-symbol leak and deletion completeness), bundle-freshness and verdict rules apply as written.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-1-5/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Read first: the newest `handoffs/generator-result-<n>.md` (move table, deletion table, `FieldType` choice, layout, gates, sweeps, CSS proof), the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[type-check, lint, test, build:free, build:premium, test-pro, type-check-pro, php-test, release-free, release-pro, browser]`), and `.context/praxis/config/commands.json`. This task creates the `test-pro` and `type-check-pro` tokens; read them from `commands.json` and confirm they exist. A missing token is a High finding.

**Changed default.** After plan decision P1, a bare `npm run build` is the **free** build into the free dist. The template's note "Phase 1 `npm run build` only rebuilds the premium profile" is now false; run `build:free` and `build:premium` explicitly before any browser check.

## Phase 1: Mechanical checks (collect-all, sequential; never two packaging commands at once)

Each redirected to a log with `echo "exit=$?"` read off the command:

1. `type-check` → `npm run type-check`
2. `lint` → `npm run lint` (it now also lints `pro/`)
3. `test` → `npm run test -- --run` (must not pick up `pro/**` tests: confirm the count of Pro test files in its output is zero)
4. `build:free` → `npm run build:free`
5. `type-check-pro` → the token's command
6. `test-pro` → the token's command with `--run` if the token does not already exit non-interactively
7. `build:premium` → `npm run build:premium`
8. Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`), then `php-test` → `make test` (both suites; `site/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php`'s manifest-key cases confirmed by `--testdox`, premium shape)
9. `release-free` → `npm run release:free` (exit 0, `OK: every rule passed`, no `BYPASSED`)
10. `release-pro` → `npm run release:pro` (exit 0; its freshness rule runs `build:premium`)

## Phase 2: Restructure completeness

- **Moves landed with history.** For each row of the move table, `git status --porcelain` shows a rename (`R`) or a delete-plus-add pair the generator explains; the old path is gone (`git ls-files <old>` prints nothing) and no empty stub directory remains (`find src/admin src/globalSections 2>/dev/null`).
- **Deletion list complete** (refactor template § Deletion List as Authorisation Contract): each listed path is gone; nothing outside the list was deleted (`git status --porcelain | rg '^ ?D'` compared with the table).
- **Source sweep, re-run yourself:** `rg -n "globalSection|GlobalSection|global-section|__global_wrapper__|isPremiumActive|upsell|GreyedOutTab|__FEATURE_FIELD_GLOBAL_SECTION__|__FEATURE_GROUP_GLOBAL_SECTIONS__" src vite.config.ts vite-plugins build-profiles; echo "SWEEP_DONE exit=$?"`. Every hit must be in the generator's disposition table as a comment naming history. `rg -n "global-section" src/types` must return no type hit. `rg -n "@pro/|from ['\"]\.\./\.\./pro" src; echo "SWEEP_DONE exit=$?"` → `exit=1` (free never imports Pro).
- **Bundle sweep, re-run yourself** after Phase 1's builds: `rg -uu -g '!*.map' -c "__global_wrapper__|globalSectionsTabLabel|installProCta|massMigrationAdmin|globalSectionsList" site/web/app/plugins/section-editor-kit/dist; echo "SWEEP_DONE exit=$?"` → `exit=1`; the same over `site/web/app/plugins/section-editor-kit-pro/dist` hits (positive control). Also run the template's new-symbol leak check for every symbol the generator moved, against `site/web/app/plugins/section-editor-kit/dist/assets/*.js`.
- **One React instance.** `site/web/app/plugins/section-editor-kit-pro/dist/.vite/manifest.json` has exactly one `vendor-react` chunk, imported by the main entry and each island.
- **Flags in two places** (lesson `feature-flag-constants-live-in-two-places`): every `declare const __FEATURE_*__` in `vite-plugins/feature-flags.d.ts` has a matching `define` key in `vite.config.ts` (and in Pro's config, through the shared module if any), and vice versa. Compare the two lists mechanically (`rg -o '__FEATURE_[A-Z_]+__'` on each, `sort -u`, `diff`).
- **Profiles collapsed.** `build-profiles/premium.yaml` is gone; the default profile is `free.yaml`; `writeBundle` is gone; neither packager requires `dist/feature-flags.json`; `rg -n "premium\.yaml" scripts vite-plugins vite.config.ts pro package.json; echo "SWEEP_DONE exit=$?"` → `exit=1` or only history comments.
- **CSS input set** (lesson `build-input-set-is-what-the-toolchain-reads`): repeat the generator's Pro-only-class proof: the class is in Pro's built CSS and absent from free's. Confirm `pro/src/index.css` carries its own `@source` and free's `src/index.css` still pins only `../src`.
- **Manifest keys.** Read `site/web/app/plugins/section-editor-kit-pro/dist/.vite/manifest.json`: keys `pro/src/main.tsx`, the four `pro/src/admin/…` entries and `src/preview/preview.ts` exist, and `rg -n "'src/main\.tsx'|'src/admin/" site/web/app/plugins/section-editor-kit-pro/includes; echo "SWEEP_DONE exit=$?"` → `exit=1`.
- **Tokens and notes.** `commands.json` parses (`node -e "JSON.parse(require('fs').readFileSync('.context/praxis/config/commands.json','utf8'))"`), has `validation.test-pro` and `validation.type-check-pro`, and `notes.build-profiles` describes one profile and the free default truthfully.

## Phase 3: Browser (only if Phases 1 and 2 are green)

Bundle freshness: rebuild both (`npm run build:free && npm run build:premium`) if any dist predates a modified `.ts`/`.tsx`; check each **island chunk's** content hash, not only `main-*.js` (lesson `bundle-rebuild-precondition-for-typescript-regressions`, island-chunk discriminator). Launch: `agent-browser --help` once; `agent-browser close`, then the first `open` with `--ignore-https-errors`; quote URLs with `?`; log in per `browser-testing.wp-login-flow`; screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/eval-*.png`. Theme gate on premium: only `sage` ships `global.yaml`; read the active theme with `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`, switch if needed, restore at the end and run `make isAccessible SITE=premium`.

Premium:

1. The page editor loads with no console error; the Global Sections tab shows.
2. Insert a global section between two sections; save; `wp post meta get <id> _sek_data` (same `docker compose … php-cli` prefix); reload; read back: the entry and its `unique_id` survive at the chosen index.
3. Each island mounts and fetches (network log cleared and the page reloaded before checking): `admin.php?page=sek-global-sections`, `admin.php?page=sek-pro-section-usage`, the usage button on `admin.php?page=sek-config`, `admin.php?page=sek-mass-migration`.
4. Live preview renders for the page from check 2 (verify the iframe's `contentDocument` and the preview POST, template § Patterns "Iframe / live-preview host verification").

Free: the page editor loads with no console error, no Global Sections tab, and a normal section round-trips (save, read back with `docker/free-site/docker-compose.yml`, reload).

## Phase 4: Qualitative review

- `pro/vite.config.ts` and `vite.config.ts` share what must agree (aliases, `manualChunks`, `envDir`, the feature-flags plugin, `define`) without copy drift.
- The `FieldType` extension choice is typed soundly: Pro's augmentation is the only place `'global-section'` enters the union, and the discriminated `SectionConfigField` still narrows in Pro's field component.
- Exports narrowed only after checking both trees (lesson `ts-export-visibility-discipline`).
- psl-1-4's temporary import is gone, not left as dead code (lesson `predecessor-scaffolding-cleanup-at-contract-shift`).
- Comments: none in free describes Pro behaviour as free behaviour; history comments are allowed (D4).
- Scope: no Playwright global-setup, Makefile, `export-docs-links` or `lint:config:field-types` change (psl-1-6).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the completeness phase with each sweep's marker, the browser results with readback excerpts and screenshot paths, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
