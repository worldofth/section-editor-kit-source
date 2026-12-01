# Generator: psl-1-1 — Baseline the global-sections flow and diagnose the InsertionPoint bug

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator running a browser diagnostic and, depending on its outcome, a small React fix. This adapts `.context/praxis/templates/generator/react-component.md`; the diagnostic is framed by the static-context file `generator/insertion-point-diagnostic.md` in this task folder (three outcomes, verification discipline, dual recording). Read that file first and follow it.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. This task's folder: `.context/praxis/specs/public-source-launch/tasks/psl-1-1/`.

## Why this task exists

Phase 1 splits Pro's editor code out of free `src/`. Before anything moves, this task records how the global-sections flow behaves today on the premium site (the "before" half of assumption A1's browser evidence, which psl-1-6 completes), and settles whether `InsertionPoint` really fails to insert a global section (`.context/praxis/research/pro-free-source-split.md` §2 lists it as suspected). psl-1-4 then routes every `onSelect` caller through one registry-aware helper, so a fix here must stay small and local.

There are no predecessor tasks. The code you will read is at its pre-spec state.

## Read first (runtime-read list; locate by identifier, not line number)

- `generator/insertion-point-diagnostic.md` (this task folder): the question, the outcomes, the discipline.
- `src/components/InsertionPoint.tsx`: `handleSelect` (four arguments to `addSection`). Note it only mounts the modal when `availableSections.length > 1`, and auto-adds when exactly one section is available, so the flow needs a sections list with at least two allowed sections.
- `src/components/AddComponentButton.tsx`: `handleSelect` and its `isSynthetic` detection.
- `src/components/ComponentSelectorModal.tsx`: `isGlobalSectionEditContext`, the `global-sections` `TabsTrigger` and `TabsContent` (both gated on `__FEATURE_FIELD_GLOBAL_SECTION__ && !isGlobalSectionEditContext`; inside the content, `isPremiumActive && globalSectionsEnabled` chooses `GlobalSectionsTab` over the `GreyedOutTab` upsell), and `handleSelect` (the `mode === 'multi-select'` branch).
- `src/components/GlobalSectionsTab.tsx`: what it passes to `onSelect`.
- `src/components/fields/SectionPickerField.tsx`: the modal call with `mode="multi-select"`, `handleModalDone`.
- `src/lib/sectionsDataLayer.ts`: `addSectionRecipe`, `findSectionConfigByPath`, `reconcileSections` (its all-lists fallback) and the `children` branch of `reconcileFields`. Read these **after** step 2 of the diagnostic, not before.
- `src/lib/globalSectionConfig.ts`: `GLOBAL_SECTION_WRAPPER_CONFIG`.
- Tests you may extend: `src/components/InsertionPoint.test.tsx`, `src/components/AddComponentButton.test.tsx`, `src/components/ComponentSelectorModal.test.tsx`, `src/components/fields/SectionPickerField.test.tsx`.
- `.context/praxis/config/commands.json`: `wordpress.premium` (domain, login URL, credentials), `browser-testing.dev-site-tls`, `browser-testing.wp-login-flow`, `browser-testing.admin-url-quoting`, `browser-testing.screenshot`, `docker-db-query`.

## Environment preflight

1. `make up SITE=free`, `make up SITE=premium`, then `make isAccessible SITE=premium` (retry once on a 502 or a database "Connection refused" while the stack warms).
2. `npm run build:premium`. The premium site serves `site/web/app/plugins/section-editor-kit-pro/dist`; record the `main-*.js` filename so the evaluator can compare.
3. Browser launch: run `agent-browser close`, then open the first URL with `--ignore-https-errors` on that first command (`commands.json` → `browser-testing.dev-site-tls`; the flag is ignored if added to a running session). Quote every URL that contains `?`. Log in with `browser-testing.wp-login-flow` and `wordpress.premium.credentials`.
4. **Theme gate.** Global sections are enabled only when the active theme ships `config/post-types/global.yaml`; in this repo only `sage` does. Read the active theme: `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`. If it is not `sage`, record it, `wp theme activate sage`, run every flow, then re-activate the original theme and run `make isAccessible SITE=premium`. Leave the site as you found it.
5. **A global section to insert.** List Pro's global sections at `admin.php?page=sek-global-sections`. If none exists, create one through `admin.php?page=sek-global-sections-edit&action=create`, record its title and id, and leave it in place (it is dev data, not a fixture).
6. **A target page.** Discover a `page` whose sections list allows at least two section types (so `InsertionPoint` mounts its modal) and that already holds at least two sections, or add two ordinary sections first. Do not hardcode a post id; discover it (`wp post list --post_type=page --fields=ID,post_title`), and prefer a page you create for this task over a page someone else uses.

`_sek_data` readback (lesson `data-layer-context-flow`: only a readback catches silent loss): `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp post meta get <id> _sek_data`. Save the JSON to the task's `handoffs/` folder as `readback-<flow>-<before|after>.json` when it is short enough to be useful, otherwise quote the `__global_wrapper__` entries. `wp db query` fails on this stack with a TLS error; use `wp post meta get` or `commands.json` → `docker-db-query.fallback-1-wp-eval`.

Screenshots go to `<absolute path to this task folder>/handoffs/screenshots/`, created with `mkdir -p` first, always with an absolute path (`agent-browser screenshot --full <absolute-path>`).

## The diagnostic

Follow the static-context file's §3 order:

1. **Before (no source edit):** add a global section with the "Add section" button, save the post, read `_sek_data` back, reload the editor, confirm the global-section card still shows its referenced section, read back again.
2. **Insertion point:** hover between two section cards, open the in-between insertion point, choose the Global Sections tab, select the global section. Capture console errors and the visible outcome. If anything was added, save, read back and reload.
3. **Section picker:** the static-context file's §4 seeded probe, or its Vitest fallback.
4. **`children` reachability:** static-context §4.
5. Categorise (A, B or C) and act on that outcome's action path.
6. After any source change: `npm run test -- src/components/InsertionPoint.test.tsx src/components/AddComponentButton.test.tsx` (plus any other test file you touched), `npm run type-check`, `npm run lint`, `npm run build:premium`, then re-run flows 1 to 3 in the browser with readback. Lesson `bundle-rebuild-precondition-for-typescript-regressions`: a `.tsx` edit is inert in the browser until the premium build runs; confirm the `main-*.js` name changed, or grep the rebuilt chunk for your change if Vite's hash did not move.

Running these commands and the browser is in scope for you here, because the diagnostic is the deliverable. The evaluator re-runs everything independently.

## Boundaries

- The fix, if any, is local: `InsertionPoint.tsx` (Outcome A), one condition in `ComponentSelectorModal.tsx` if the section-picker probe shows a wrong write, or the single self-contained change Outcome C names. No registry, no shared helper, no move of global-section code (psl-1-4 and psl-1-5 own those).
- No Playwright spec in this task: the live-site reproduction belongs to agent-browser (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`).
- Leave the theme, the theme files and every committed fixture exactly as you found them. Delete any seeded file and prove `git status --porcelain -- site/web/app/themes` is empty.
- Do not stage or commit. Do not spawn sub-agents.

## Lessons to apply

The task's `lessons` array is `[three-outcome-diagnostic-framework, regression-not-reproducible-is-a-valid-outcome, data-layer-context-flow, bundle-rebuild-precondition-for-typescript-regressions, live-user-reproductions-belong-to-agent-browser-not-playwright]`. Read the lessons index at the path you were given, then each detail file. In short: observe before reading source and record the outcome twice; a no-op is valid when evidence supports it; every browser flow ends in a meta readback; rebuild the premium bundle after every `.tsx` edit; agent-browser, not Playwright, is the gate here.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`, as `handoffs/generator-result-<n>.md`. It must contain:

- `## Outcome decision: <A|B|C>` with the evidence, the two rejection rationales, and the sub-headings `### Section-picker finding` and `### children-field reachability` (static-context §5).
- A `## Browser baseline (A1 before-state)` section: the theme found and any switch, the global section used, the page id, each flow's result with screenshot paths and readback excerpts, and the premium `main-*.js` name before and after any rebuild. psl-1-6 cites this section when it flips A1.
- Files changed (or "no production change" for Outcome B), and the tests added with what each asserts.
- A Deviations section per `handoff/generator-result.md` § Deviations, each entry with `pre_approved` and `budget_counted`; D1 is the outcome decision (`pre_approved: true`, `budget_counted: false`).
- `decision: needed` with the reason, only on an Outcome C that needs psl-1-4's registries.
- Lessons applied: each of the five lesson ids verbatim, with the concrete step that applied it.

After the work, write a process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
