# Documentation Result: psl-1-5

Format followed: the deviation format (`documentation/deviation.md`). The runtime switch read the Deviations section of the only generator handoff (`generator-result-1.md`), whose union contains `D1`, so the mechanical rule applied.

```yaml
session_file: /data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/progress/session-005.md
session_number: 5
commit_message: |
  [psl-1-5]: refactor - Move Pro TypeScript to pro/src with its own build

  Pro's TypeScript moves to pro/src/ (40 files by git mv, so history
  follows) and Pro builds from pro/vite.config.ts as one module graph over
  pro/src and free's src, sharing vite-plugins/shared-config.ts with free's
  config. Free's src/ carries no Pro module, string, type member or flag.
  Pro gets its own entry (index.css, globalSections/register, then
  initSectionEditors), tsconfig, Vitest config and a CSS @source line that
  is proven the only thing adding Pro-only classes.

  global-section leaves free's FieldType union and returns through Pro by
  declaration merging into an empty FieldTypeExtensions interface, proven
  by a renamed-key mutant that fails Pro's type-check. The build collapses
  to one profile: premium.yaml, the global-sections flag group, writeBundle
  and dist/feature-flags.json are deleted, and both packagers stop
  requiring that file. The upsell (GreyedOutTab, upsell strings) and the
  dead globalSectionsApi.create() are deleted. Pro's PHP manifest keys now
  read pro/src/...; commands.json gains the test-pro and type-check-pro
  tokens.

  Deviation D1: free's three JSON schemas were regenerated, so they no
  longer describe type: global-section (schema freshness failed after the
  union change). Recorded with budget_counted true and carried to the phase
  review with the docs-site schema copy.

  Validated: type-check, lint, free and Pro Vitest, both builds, PHP suites,
  release:free and release:pro, and browser checks on both sites. Free dist
  has zero Pro hits; Pro has one vendor-react chunk.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded:
  - type: technical_constraint
    description: "D1: free's three JSON schemas regenerated (global-section variant removed, -90 lines each) because removing 'global-section' from free's unions failed the schema-freshness test and the generator could not process the mapped extension member until it was tagged @hidden; ConfigTransformerTest's schema-derived form-less list reduced; type: global-section YAML no longer validates against free's shipped schema; docs-site's copied schema still lists it. pre_approved false, budget_counted true."
diagram_updates:
  diagrams_checked: 4
  diagrams_affected: 4
  actions:
    - path: .context/praxis/diagrams/architecture/overall-architecture.md
      action: updated
      reason: "Island entry paths to pro/src/admin, Pro's own entry and shared initSectionEditors, orphan hook and global-section registration now in pro/src and unconditional, flag references removed, one vendor-react instance; changelog entry. No node or edge added or removed."
    - path: .context/praxis/diagrams/architecture/field-type-addition-surface.md
      action: updated
      reason: "Step 1 extension route (declaration merging into FieldTypeExtensions), Step 3 registering module in pro/src, Step 4 single profile (premium.yaml gone, shared-config.ts holds the define defaults), Step 6 schema note (D1); changelog entry."
    - path: .context/praxis/diagrams/architecture/field-type-coverage.md
      action: updated
      reason: "Union count sentence (42 built-in plus Pro's global-section by merge), registered-types paragraph now names pro/src/globalSections/register.ts and unconditional registration; changelog entry. The row cells are unchanged in value."
    - path: .context/praxis/diagrams/architecture/release-pipeline.md
      action: updated
      reason: "P_BUILD (tsc -p pro/tsconfig.json then vite build --config pro/vite.config.ts), P_SNAPSTART (pro/ and Pro's discoverable globs), Pro key point (no feature-flags.json required); updated and tasks frontmatter; changelog entry. The Mermaid render is the maker's to run (exact command in the coordination note below)."
```

## Task status read-back (mandatory)

Command: `rg -n -A16 'id: psl-1-5$' .context/praxis/specs/public-source-launch/tasks/index.yaml`

```
126:  - id: psl-1-5
...
131-    status: passed
...
137-    failure_count: 0
138-    last_failure_reason:
...
141-    deviations:
142-      - description: "D1: free's three JSON schemas (section, post-type, field-type) were regenerated ...
```

Command: `rg -n '^next_task:' .context/praxis/specs/public-source-launch/tasks/index.yaml`

```
4:next_task: psl-1-6
```

`status` shows `passed`, `next_task` shows `psl-1-6`, `failure_count` stays 0 (evaluator verdict pass at iteration 1, no counted iterate), `last_failure_reason` is empty, and `current_phase` stays 1. Phase 1 is not complete (psl-1-6 and psl-1-review remain), so `phase_completed` is null.

## Deviation records (Step 4)

- Per-deviation walk: D1 in the generator union, filled in the task-level array? Y (`tasks[psl-1-5].deviations` holds one entry with `description`, `pre_approved: false`, `budget_counted: true`, `notes`). The flags were copied from the generator handoff, not inferred.
- Meta-level: `current_count` 1 to 2 (n = 1 budget-counted entry), `sanctioned_count` unchanged at 2 (p = 0), `tasks_with_deviations` recomputed with `python3 yaml` as `psl-1-1, psl-1-4, psl-1-5`.
- `rg '^\s*deviations: \[\]' tasks/index.yaml` lists lines 82, 99 and 162 (psl-1-2, psl-1-3, psl-1-6); psl-1-5 (line 141) does not appear.
- The gate-forced `eslint-disable-next-line` on the empty `FieldTypeExtensions` interface is an in-scope fix, not a deviation, and is recorded in the session narrative only.

## Assumption Log audit (spec: public-source-launch, its own AVL)

Command: `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md`

```
88:### Assumption Validation Log
```

The log has rows A1 to A8, all `Pending`. The prompt names A1 only.

- A1: considered. Its evidence is split across psl-1-5 and psl-1-6 (lesson `flip-avl-row-at-validating-phase-not-closure`, split-evidence facet). This task's share is recorded in session-005 under `### A1 evidence (psl-1-5 share)`: the one `vendor-react` chunk, Pro's suites green after the split (17 files, 163 tests, `type-check:pro` exit 0), and the browser checks across editor, islands and preview on both sites. psl-1-6 is the flip point. The row is left as found (`Pending`), and no `spec.md` edit was made, so `git diff -- spec.md` is empty and no row update is narrated.
- A2 to A8: out of this task's scope and left as found (`Pending`); A2 (free build reproducible from a fresh clone of the export) is not exercised until the export tasks.

## Coordination notes (Step 3d)

Sweep 1, `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md`: four lines before this session. Dispositions as found: `session-001.md:95` closed (psl-1-4), `session-002.md:64` closed (psl-1-3), `session-004.md:142` closed (psl-1-4), `session-004.md:146` open, addressed to psl-1-review (diagram renders not run).

Sweep 2, inbound, `rg -n -F '→ psl-1-5]' progress spec.md`: zero hits. Nothing was addressed to this task, so no source token was flipped and the closure count `rg -n '^COORDINATION-NOTE \(closed: psl-1-5' progress` is zero by design.

Carried or emitted in `session-005.md` (anchored self-grep `rg -n '^COORDINATION-NOTE \(open\)' progress/session-005.md` returned lines 123 to 127, count 5, equal to the five carried):

- `[psl-1-4, re-carried → psl-1-review]` the four-diagram Mermaid render note, re-carried with its description verbatim (the named diagram files exist and their changelogs say the render was not run). The origin copy at `session-004.md:146` still reads open and was not edited.
- `[psl-1-5 → psl-1-review]` the same render request for this task's three Mermaid diagrams (`overall-architecture.md`, `field-type-addition-surface.md`, `release-pipeline.md`; `field-type-coverage.md` has no fence). The maker runs `npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg` and reports the exit codes.
- `[psl-1-5 → psl-1-6]` free's tree now names `pro/` in three config places, and `tsc` and `eslint` behave as probed, for `check:free-source` and the scratch-copy proof.
- `[psl-1-5 → psl-1-review]` D1's schema consequence and the docs-site schema copy (the decision between a Pro-side schema extension and accepting the loss).
- `[psl-1-5 → psl-1-review]` the evaluator template's "npm run build only rebuilds premium" note is now false.

Owner self-check: psl-1-6 and psl-1-review both have `status: pending` in `tasks/index.yaml` and run after this task.

## Diagram decisions (per diagram)

- `overall-architecture.md`: minor update, applied. Pro's entry registers then inits, the four islands build from `pro/src/admin/**`, the orphan hook and `global-section` registration live in `pro/src` and are unconditional, and the flag references are gone. Node ids are unchanged.
- `field-type-addition-surface.md`: minor update, applied. Step 1 gains the declaration-merging extension route; Step 3's registering module sits in `pro/src/` and is imported by `pro/src/main.tsx`; Step 4 loses the `premium.yaml` branch; Step 6 notes that free's schemas describe built-in types only.
- `field-type-coverage.md`: minor update, applied. `global-section` leaves free's union (42 built-in members plus Pro's merge) and registers unconditionally from `pro/src/globalSections/register.ts`; row cells unchanged in value.
- `release-pipeline.md`: minor update, applied. Pro builds from `pro/vite.config.ts`, `pro` joins `PRO_SOURCE_STATUS_PATHS` with its own discoverable globs, and `dist/feature-flags.json` is neither emitted nor required.

All four changes are wording or label updates with no node or edge added or removed, so none was flagged `outdated`. I read the fence diffs for balanced brackets, parentheses and quotes and for lexer-breakers; the render itself was not run and is carried by the coordination notes above.

## Staging list (monorepo, single repo)

Built from `git status --porcelain` at the repo root. The orchestrator can stage with `git add -A`, which covers every path below (renames and deletions included). The explicit list:

- Task folder: the whole `.context/praxis/specs/public-source-launch/tasks/psl-1-5/handoffs/` directory (generator, evaluator and documentation results, all process reflections, `index.yaml`, the four `readback-*.json` files and `screenshots/`).
- Spec records: `.context/praxis/specs/public-source-launch/progress/session-005.md`, `.context/praxis/specs/public-source-launch/progress/index.yaml`, `.context/praxis/specs/public-source-launch/tasks/index.yaml`. `spec.md` is not changed.
- Config and diagrams: `.context/praxis/config/commands.json`, and the four edited diagrams `.context/praxis/diagrams/architecture/{overall-architecture,field-type-addition-surface,field-type-coverage,release-pipeline}.md`.
- Root files: `README.md`, `package.json`, `tsconfig.node.json`, `vite.config.ts`, `build-profiles/free.yaml`, deletion `build-profiles/premium.yaml`, new `vite-plugins/shared-config.ts`, modified `vite-plugins/{feature-flags.ts,feature-flags.d.ts,feature-flags.test.ts}`.
- Pro tree: all of `pro/` (40 renames from `src/` plus the new `pro/src/main.tsx`, `pro/src/index.css`, `pro/src/types.ts`, `pro/src/strings/globalSections.ts`, `pro/src/globalSections/{savedWrapper,wrapperLists}.test.tsx`, `pro/vite.config.ts`, `pro/tsconfig.json`), plus the old-path sides of the renames (`src/admin/**`, `src/globalSections/**`, `src/components/GlobalSections*`, `src/components/fields/GlobalSectionField*`, `src/lib/globalSection*`, `src/hooks/useGlobalSectionOrphanReconciliation*`).
- Deletions: `src/components/GreyedOutTab.tsx`, `src/components/GreyedOutTab.test.tsx`, `src/strings/upsell.ts`.
- Free source edits: `src/main.tsx`, `src/index.css`, `src/types/index.ts`, `src/strings/{editor,fields}.ts`, `src/contexts/CmsContext.tsx`, `src/lib/sectionsDataLayer.ts`, and the free tests `src/editor/bootstrap.test.tsx`, `src/contexts/{ConfigContext,WordPressProvider}.test.tsx` (the file paths are `src/contexts/ConfigContext.test.tsx` and `src/contexts/WordPressProvider.test.tsx`), `src/lib/sectionsDataLayer.test.ts`, `src/components/fields/FieldRenderer.test.tsx`, `src/components/ComponentSelectorModal.test.tsx`.
- Packaging: `scripts/package-free.mjs`, `scripts/package-pro.mjs`, `scripts/package-pro.test.ts`, `scripts/check-package-pro.test.ts`.
- PHP and schemas: `site/web/app/plugins/section-editor-kit-pro/includes/{AdminPages,AssetLoader}.php`, `site/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php`, `site/web/app/plugins/section-editor-kit/tests/ConfigTransformerTest.php`, `site/web/app/plugins/section-editor-kit/schemas/{section,post-type,field-type}.schema.json`.
- E2E comment: `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`.

No nested-repo file changed (docs-site and marketing-site untouched), so there is one commit message and one list.

## Process reflection

Written to `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-5/handoffs/process-reflection-documentation.md`.
