# Evaluator: psl-1-3 — Replace free's Pro detection with an editor-extensions filter and a CMS `extensions` record

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator. You run the mechanical checks, a cross-source parity check, the browser checks on both sites and a qualitative review, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`; its rules for error capture, the Docker preflight, `--testdox` named-test verification, the patch round-trip triage (diagnostic only, never `git stash -u`) and the verdict apply as written.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-1-3/`. Shorthands in prose: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`. Runnable commands below spell the full path; expand the shorthand in any command you write (`rg` treats `FREE` as a literal path and exits 2).

Read first: the newest `handoffs/generator-result-<n>.md` (key table, disposition table, helper path, gates, sweeps), the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[php-test, type-check, lint, test, build:free, build:premium, release-free, browser]`) and `.context/praxis/config/commands.json`.

## Phase 1: Mechanical checks (collect-all, sequential)

Docker preflight first: `make up SITE=free`, `make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`. Then, each redirected to a log with `echo "exit=$?"` read off the command:

1. `php-test` → `make test` (both suites ran; the premium suite did not print its skip line).
2. `type-check` → `npm run type-check`
3. `lint` → `npm run lint`
4. `test` → `npm run test -- --run`
5. `build:free` → `npm run build:free`
6. `build:premium` → `npm run build:premium`
7. `release-free` → `npm run release:free` (exit 0, `OK: every rule passed`, no `BYPASSED`; the Tier B rule passes with one allowlist entry). Never alongside another packaging command.

Named tests: confirm the new Pro filter test and the moved global-config tests ran, one `--testdox` invocation per file (template § PHPUnit Dot-Progress vs Named-Test Verification, premium shape).

## Phase 2: Contract and parity

- **Producers agree with the consumer** (lesson `cross-source-schema-parity`). Re-derive the generator's key table yourself: read `MetaBox::render()`, `AdminPages::renderEditorPage()`, Pro's global-section edit page `$cmsData`, Pro's filter callback, `CmsData`/`CmsContextValue`, the TS helper and `TestCmsProvider`. Any key the table marks wrongly, or any producer still emitting `isPremiumActive`, `globalSectionsEnabled` or `featureFlagsUrl`, is a High finding.
- **Old approach gone.** Re-run the generator's two sweeps verbatim and compare. Also `rg -n "getGlobalContentTypeConfig|validateNoGlobalSectionTypes" site/web/app/plugins/section-editor-kit/includes; echo "SWEEP_DONE exit=$?"` must give `exit=1`, and for each deleted file (`src/contexts/FeatureFlagsContext.tsx`, its test, and `src/lib/featureFlags.ts` if deleted) `git ls-files <path>` prints nothing and `test -e <path>` fails.
- **Disposition table.** Each row from the generator's global-handling enumeration has a disposition with a reason; re-run the enumeration command it quotes and check no row is missing.
- **Behaviour parity of the moved helper.** The Pro helper returns null when `global.yaml` is absent, throws on a missing `sections` field and on a nested `global-section` field, with the same messages as the deleted free method (`git show HEAD:site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php`). The moved tests cover each case.

## Phase 3: Browser (only if Phases 1 and 2 are green)

Bundle freshness: compare `stat -c "%y %n"` of both plugins' `dist/assets/main-*.js` with every modified `.ts`/`.tsx` file; rebuild both if either is older. Launch: `agent-browser --help` once; `agent-browser close`, then the first `open` with `--ignore-https-errors` (`browser-testing.dev-site-tls`; one session covers both origins only if launched with the flag); quote URLs with `?`; log in per `browser-testing.wp-login-flow` with each site's credentials. Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/eval-*.png`.

Theme gate on premium: only `sage` ships `config/post-types/global.yaml`. Read the active theme (`docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`); switch to `sage` if needed and restore afterwards, then `make isAccessible SITE=premium`.

Read each page's data-cms with `agent-browser eval` (`JSON.parse(document.querySelector('script[data-cms]').textContent)`), and clear and reload the network log before checking requests (`notes.sek-preview-payload-capture` explains the rolling buffer):

1. **Free site, a page's editor:** `extensions` is `{}`; no old key; the modal's "Add section" shows no Global Sections tab (the free build has the flag off); no request for `feature-flags.json`; no console error.
2. **Premium site, a page's editor:** `extensions.globalSections` is `{enabled: true, editContext: false}`; the modal shows the Global Sections tab with live content; no request for `feature-flags.json`.
3. **Premium site, the config editor** (`admin.php?page=sek-config-edit&type=section&action=create`): `extensions.globalSections.editContext` is `true`, and the modal (open it from a sections or children field in the editor preview if the page offers one, else record the data-cms value only) shows no Global Sections tab.
4. **Premium site, Pro's global-section edit page** (`admin.php?page=sek-global-sections-edit&action=create`): its data-cms carries `extensions.globalSections.editContext: true` and no old key; the modal shows no Global Sections tab.
5. **Round trip:** on the premium page from check 2, add a global section with the "Add section" button, save, read `_sek_data` back (`docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp post meta get <id> _sek_data`), reload: the `__global_wrapper__` entry keeps its `unique_id` (lesson `data-layer-context-flow`).

## Phase 4: Qualitative review

- The filter is generic: free PHP names no extension, the context array carries `screen` and `post_id`, the result is cast to an object, and a non-array answer degrades to `{}`.
- Pro's callback merges into earlier answers rather than replacing them, and runs in Pro's priority-10 wiring.
- The TS helper defaults safely for missing or malformed input and is the only free-tree reader of `globalSections`.
- `WordPressProvider`'s memo dependencies include `extensions`.
- Deleted files were removed with `git rm` (tracked) and nothing still imports them.
- Scope: no move of global-sections modules, no Vite, profile or packager change; `writeBundle` and `dist/feature-flags.json` in `package-free.mjs` untouched (psl-1-5's).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the parity re-derivation, the browser results with data-cms excerpts and screenshot paths, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
