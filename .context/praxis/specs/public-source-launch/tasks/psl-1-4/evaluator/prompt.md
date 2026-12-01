# Evaluator: psl-1-4 — Free editor registries and the bootstrap split

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator. You run the mechanical checks, a refactor-completeness and data-layer phase, the browser round trips with `_sek_data` readback, and a qualitative review, in one integrated assessment. You never modify source or project files (dev-site data you create to run a flow is allowed and recorded). Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`; its error capture, patch round-trip triage (diagnostic only, never `git stash -u`), bundle-freshness, deletion-completeness and verdict rules apply as written.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-1-4/`.

Read first: the newest `handoffs/generator-result-<n>.md` (its `## Registry API`, the temporary import's shape, the `onSelect` inventory, gates, browser results, deviations), the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[type-check, lint, test, build:free, build:premium, browser]`) and `.context/praxis/config/commands.json`.

## Phase 1: Mechanical checks (collect-all)

Each redirected to a log with `echo "exit=$?"` read off the command: `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free`, `npm run build:premium`. `php-test` and the release gates are not in the validations: `not-applicable`.

## Phase 2: Refactor completeness and the data layer

- **Old paths gone** (lesson `refactors-replace`). Each sweep ends with `; echo "SWEEP_DONE exit=$?"`:
  - `rg -n "enrichedSectionLists|__globalWrapper|GLOBAL_SECTION_WRAPPER_CONFIG" src/main.tsx src/App.tsx src/editor` → only the temporary import's line in `main.tsx`, if its shape names the module.
  - `rg -n "global-section|GlobalSectionField" src/components/fields/FieldRenderer.tsx` → no hit.
  - `rg -n "GlobalSectionsTab|GreyedOutTab|upsellStrings|globalSectionsTabLabel|isPremiumActive|globalSections" src/components/ComponentSelectorModal.tsx` → no hit.
  - `rg -n "useGlobalSectionOrphanReconciliation" src/App.tsx` → no hit.
  - `rg -n "availableSections\.some" src/components` → no hit (every caller uses `isRegisteredSectionConfig`).
- **Registration before reconcile.** Read the comment at the `initSectionEditors()` call and the import order in `src/main.tsx`; confirm a Vitest case proves a registered list keeps a wrapper instance in `values`, and a case with nothing registered yields a preserved stub that survives the save serialisation (the deviation the generator recorded). Run those cases by name: `npm run test -- --run <file> -t '<name>'`.
- **No new descent** (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`). `git diff -- src/lib/sectionsDataLayer.ts src/lib/migrations src/contexts/ConfigContext.tsx`: no new recursive walker or enumerated path list. A `children`-branch fallback, if added, reuses one shared lookup with `reconcileSections`'s fallback rather than copying it. A second walker is a High finding.
- **The toast reaches the store** (lessons `module-store-subscribe-before-publish-effect-ordering`, `post-mount-async-reconciliation`). The effect slot renders after `Toaster` in document order, and the orphan-effect test renders the real `Toaster` rather than a mocked sonner module.
- **Free build carries no global-sections code.** After `npm run build:free`: `rg -uu -g '!*.map' -c "__global_wrapper__|GLOBAL_SECTION_WRAPPER_CONFIG|useGlobalSectionOrphanReconciliation|function GlobalSectionField|function GlobalSectionsTab" site/web/app/plugins/section-editor-kit/dist; echo "SWEEP_DONE exit=$?"` → `exit=1`. Positive control: the same pattern over `site/web/app/plugins/section-editor-kit-pro/dist` hits. `globalSectionsTabLabel` and the `// GlobalSectionsTab` / `// GlobalSectionField` comments in `src/strings/editor.ts` and `src/strings/fields.ts` still ship in the free dist until psl-1-5 moves those strings (the free build is unminified, and Rollup keeps unused object properties of a live object); they are expected here and are not a finding.
- **Scaffolding marked for psl-1-5.** The temporary flag import exists in `main.tsx` exactly as the handoff states, and the handoff names it for deletion.

## Phase 3: Browser (only if Phases 1 and 2 are green)

Bundle freshness first (template § Bundle Freshness Check, both outDirs; rebuild if stale). Launch: `agent-browser --help` once; `agent-browser close`, then the first `open` with `--ignore-https-errors` (`browser-testing.dev-site-tls`); quote URLs with `?`; log in per `browser-testing.wp-login-flow`; screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/eval-*.png`. Theme gate on premium: only `sage` ships `config/post-types/global.yaml`; read the active theme with `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`, switch if needed, and restore it and run `make isAccessible SITE=premium` at the end.

Every flow ends in a save, `wp post meta get <id> _sek_data` (same `docker compose … php-cli` prefix), a reload and a second readback (lesson `data-layer-context-flow`). Discover target pages; do not hardcode ids.

1. Premium: add a global section with the "Add section" button; the `__global_wrapper__` entry keeps `values.reference.unique_id`.
2. Premium: insert a global section between two sections with the insertion point; it lands at the chosen index with the right `order`.
3. Premium: the Global Sections tab is visible in the page editor's modal, absent on the config editor (`admin.php?page=sek-config-edit&type=section&action=create`) and on Pro's global-section edit page; if psl-1-1 hid it in the section picker, it is still hidden there.
4. Premium, orphan reconciliation: create a global section, add it to a page and save; delete it in `admin.php?page=sek-global-sections`; reload the page editor. The orphan toast shows and the section becomes the orphan stub; read `_sek_data` back before and after.
5. Free: the editor loads with no console error; add a normal section, save, read back, reload.

A lost or altered `unique_id`, a section at the wrong index, a missing orphan toast, or a console error is a High finding.

## Phase 4: Qualitative review

- Registries follow the `failures.ts` module-store shape, export only what consumers import, and use direct imports (no barrel, lesson `barrel-files`).
- `bootstrap.tsx` is `main.tsx`'s old body moved, with only the registry reads changed: compare with `git show HEAD:src/main.tsx` (template Comment-Only profile item 4's `git diff -w` approach works for the moved block).
- `registerSelectorTab`'s `isVisible` receives what the gate needs (the CMS value and the modal mode); the modal holds no global-sections knowledge.
- The `registerEditorEffect` slot obeys the rules of hooks (components, not hook calls).
- Scope: no file moved to `pro/`, no Vite, profile, `package.json` or PHP change; `GreyedOutTab.tsx` and `upsell.ts` still exist (psl-1-5 deletes them).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the completeness sweeps with their markers, the browser flows with readback excerpts and screenshot paths, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
