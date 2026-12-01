# Generator — ifm-7.5-2: PHP mass-migration recursive descent

You are a generator implementing the section-callsite recursive-descent fix for Phase 7.5 MT-4 (PHP / mass-migration side). The companion TS-side fix is ifm-7.5-1 and is out of scope for this task — tasks run sequentially via `work-next`, so by the time you execute ifm-7.5-1 has either already landed (per the task index dependency: `ifm-7.5-2.dependencies: [ifm-7.5-1]`) or has not yet run; either way you do NOT touch any TypeScript.

## Working directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## The architectural anchor (non-negotiable)

Lesson **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5) is the load-bearing constraint for this task — same lesson that anchors ifm-7.5-1, applied here to the PHP side.

The rule, restated for this task:

- Section instances live wherever the page-type config places them, at arbitrary depth inside `sections` / `children` / `tabs` wrappers. There is no fixed location and no enumerable list of "places sections can live."
- On the TypeScript side, `reconcileFields` (`src/lib/sectionsDataLayer.ts`) handles this by recursing the config tree driven by the discriminator at each level. ifm-7.5-1 mirrors that descent in the TS migration walker.
- On the PHP side (this task), the three mass-migration handlers — `handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll` — currently read `$data['sections'] ?? []` at the top level and miss the same descent. For real fields-based page-type configs whose sections live at `page_tabs.content_tab.content[]` (or any other tabs/children-wrapped path), the iteration yields zero entries and migrations silently never fire.
- Your fix MUST mirror the same descent shape — driven by the config-tree discriminator (`field.type === 'sections' | 'children' | 'tabs'`) at each level. Do NOT enumerate "places sections can live." Do NOT implement a path-find-then-loop walker. Both shapes silently drift the moment a new wrapper field-type or nesting permutation is introduced.

The runner contract (`WCEPro\Migrations\Runner::migrateAfterReconcile`) is correct and must not change. The callsites are too narrow.

## What you are fixing — the live symptom

The user manually tested Phase 7 on the premium docker site and reported:

> I also tried to load up mass migration and use these migrations to test there as well, but when i enter in the section handle header-5 it says there are no migrations.

Detailed reproduction is in `live-fixture.md`. The short version: `header-5.yaml` declares two migrations (`heading → header`, `primary_button_text → delete`). Posts 222 and 224 each carry a `header-5` section instance, but nested four levels deep at `page_tabs.content_tab.content[0]` in the post-type config `main.yaml`. The current PHP preview handler reads `$data['sections']` at the top level — which does not exist in the wrapped tabs-shape `_wce_data` — and returns zero pending changes.

The Mass Migration page therefore shows "no migrations" for `header-5` even though the migrations are declared, the value is present, and the handle is correct.

## Approach decisions — you choose, with rationale

### Decision 1: Shared helper or repeated inline descent?

The three handlers (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`) each currently have a section-scope branch that reads `$data['sections']`. The fix MUST cover all three.

Lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) is explicit:

> Reuse, do not duplicate: if the existing usage-index walker (`findAffectedPagesByHandle`) already encodes this descent, lift its shape into a shared helper that both the usage index and the migration callsite use. If it doesn't, factor the descent once and use it from both surfaces. The TS and PHP sides each get their own descent helper (parity is on the runner contract, not the walker), but each helper should be a single reusable function on its side.

Investigate `GlobalSectionsRepository::findAffectedPagesByHandle` at `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php:430`. Read what it actually does. The briefing in `predecessor-output.md` claims it queries the usage index by handle — it does NOT do per-post descent — but verify at runtime (lesson `handoff-runtime-read` weight 5).

If it does NOT encode the descent (i.e., it returns affected POSTS without iterating their `_wce_data` for section instances), then:

- **Option A**: Factor the descent into a new shared helper on the PHP side, say `WCEPro\Migrations\SectionDescent` or a method on the Runner class. Both the existing usage-index walker (if it stands to benefit) AND the three migration handlers consume it.
- **Option B**: Inline the descent into each of the three migration handlers. This minimises new file surface but accepts three near-identical implementations.

The lesson clearly favours Option A ("factor the descent once and use it from both surfaces"). Option B is acceptable only with explicit rationale documenting why the shared helper was rejected. Choose with rationale; record verbatim in the Deviations section of your generator-result handoff.

### Decision 2: PendingChange threading at depth

The current `handleMigrationsPreview` already populates `PendingChange.sectionId` and `PendingChange.templatePath` for top-level section entries (ifm-7-2 extension). When the walker reaches a section instance nested inside `tabs → tab → sections`, those same fields must still be populated correctly from the matched section entry, not from a synthesised value.

`buildPendingChange` / `collectPreviewEntriesForPost` (private helpers in RestController.php) accept `$sectionId` and `$templatePath` as `string` parameters defaulting to `''`. Your walker must pass the section instance's actual `id` and `templatePath` at every recursive boundary where a section's migrations fire.

### Decision 3: Test corpus shape

PHPUnit tests for this task must target descent shapes, not hardcoded paths. The corpus mirrors ifm-7.5-1's unit-test corpus on the PHP side:

- Section instance directly under top-level `sections` field (the existing simplest shape; current code already handles this).
- Section instance nested inside `tabs → tab → sections → section` (the live reproduction shape from `main.yaml`).
- Section instance nested inside `children`.
- Section with empty/undefined `migrations` — runner not invoked.
- Section migration failure (target-missing) — failure surfaced in the preview response's `failures` array with section context.
- Multiple section instances at the same depth — each independent.
- For apply / apply-all: section instance correctly located and written back at depth (assert the `_wce_data` write-back is in-place at the same descent location, not flattened to top-level).

Place tests in `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/` alongside `RestEndpointsTest.php`. Naming: extend the existing file with new test methods, OR add a new file like `RestEndpointsDescentTest.php`. Generator's choice.

### Decision 4: `parity-cases.json` fixture relevance

The shared parity-cases.json fixture (ifm-5-1, ifm-5-2) pins the RUNNER contract, byte-identical across TS and PHP. It does NOT pin the WALKER contract — the walker is asymmetric (TS and PHP each have their own helper) per the lesson. New PHPUnit test cases should NOT extend the parity-cases.json fixture; they live as PHPUnit `@dataProvider` arrays or test-class fixtures in the new test methods. Document this distinction in the handoff so the reviewer sees the boundary is preserved.

## Read these files first (in this order)

1. `live-fixture.md` (this folder) — links to `../../manual-test-reproduction.md`.
2. `predecessor-output.md` (this folder) — verbatim slices of the three handlers, the Runner contract, ConfigLoader's resolve/assemble methods, the live `_wce_data` shape, and the PendingChange schema.
3. `integration-sites.md` (this folder) — file paths touched, the reuse question for `findAffectedPagesByHandle`, the parity-fixture container mount topology, and the PHPUnit suite organisation.
4. `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — read the full bodies of `handleMigrationsPreview` (lines 1300-1416), `handleMigrationsApply` (lines 1586-1712), `handleMigrationsApplyAll` (lines 1732-1836), `applyMigrationToPost` (lines 1865-1900), `writePostData` (lines 1904-1990). Also read the private helpers `pathExistsInArray`, `getValueAtPath`, `setValueAtPath`, `removeValueAtPath`, `parseScopeString`, `resolveScopeResources`, `buildPendingChange`, `readPostEditorData`, `collectPreviewEntriesForPost`.
5. `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — the runner contract (550 lines). Read in full so you can confirm no algorithmic changes are needed.
6. `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — the resolved-config producer. Especially `assemblePostType()` (the existing migrations-key propagation per ifm-3-2) and `resolveField()` (the recursion that resolves nested `sections` / `children` / `tabs`).
7. `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` — particularly `findAffectedPagesByHandle()` (line 430). Confirm whether it encodes section-instance descent (it appears not to — only post-level lookup via the usage-index table — but verify).
8. `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — the existing PHPUnit suite. New tests follow its structure.
9. `site/web/app/themes/sage/config/post-types/main.yaml` AND `site/web/app/themes/sage/resources/views/blocks/header-5.yaml` — the live regression fixture config files.

## Predecessor Output — current state you build on

Phase 5 (ifm-5-1, ifm-5-2) shipped the PHP Runner with cross-source parity. Phase 6 (ifm-6-1, ifm-6-2, ifm-6-3) shipped the REST endpoints and the React island. Phase 7 (ifm-7-1, ifm-7-2) and Phase 7 review extended the PendingChange shape and added section-scope routing branches to apply and apply-all.

Current state of the three handlers (verbatim slices in `predecessor-output.md`):

- `handleMigrationsPreview` section-scope branch reads `$data['sections'] ?? []` and loops with handle match. Misses tabs-nested sections.
- `handleMigrationsApply` section-scope branch (added by ifm-7-1 iter-3) reads `$data['sections']` for sectionIndex lookup. Misses same.
- `handleMigrationsApplyAll` section-scope branch (added by ifm-7-review H1 fix) reads `$data['sections']` for sectionIndex lookup. Misses same.

All three have the symmetric MT-4 descent gap.

ConfigLoader's `assemblePostType()` ALREADY propagates the `migrations` key (per ifm-3-2 deviation: line 141-143). For SECTIONS resolved via `resolveField()` → `resolveHandles()`, verify whether their `migrations` key is preserved through the resolve pipeline — this is the briefing-side question your handoff must answer with grep evidence at runtime. If the resolve pipeline drops `migrations` from sections (it shouldn't — `resolveHandles` swaps string handles for full section configs, which include all the section's keys — but verify), that is a precondition fix that must land in this task.

Read the current state of every file you touch before making changes — do not assume original contents.

## What you must deliver

1. **A PHP recursive descent walker**. Option A: a new helper file (e.g., `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` or a method on `Runner`). Option B: inlined into each of the three handlers. Pick one with rationale.

2. **The three handlers refactored**. `handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll` section-scope branches replace their top-level `$data['sections']` read with the recursive descent. The walker:
   - Walks the resolved post-type config tree.
   - At each section-instance boundary, checks whether the section's handle matches the scope handle (preview/apply-all) or is the specific target section (apply).
   - Reads the section's `(values, lostValues)` from the `_wce_data` tree at the SAME descent location.
   - Invokes the Runner against `(values, lostValues, sectionConfig.fields, sectionConfig.migrations OR rule)`.
   - For preview: pushes pending changes into the accumulator.
   - For apply / apply-all: writes back to the SAME descent location (not the top level).

3. **PendingChange sectionId / templatePath threading at depth**. Confirm the section's actual `id` and `templatePath` reach `buildPendingChange` at every depth, not synthesised or empty.

4. **Symmetry across handlers**. The three handlers must behave consistently — same descent shape, same handle-match semantics, same write-back location. Apply-all is just preview-then-apply across the post list; if preview finds 2 pending changes per post for handle X, apply-all writes 2 changes per post for handle X.

5. **PHPUnit test corpus** in `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/`. New file or extension of `RestEndpointsTest.php`. Covers all six descent-shape cases listed under Decision 3 above. Tests target descent shapes, not hardcoded paths.

6. **Live-fixture verification**. Add at least one PHPUnit integration test that seeds a post with the live reproduction shape (`page_tabs.content_tab.content[0]` with `handle: 'header-5'` plus header-5.yaml's migrations) and asserts `handleMigrationsPreview` returns the expected PendingChange entries. This is the canonical end-to-end test for the fix.

7. **Generator-result handoff** at `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`. Include:
   - The Approach Decision (A vs B for the helper; reuse vs new for the walker shape) with rationale.
   - The `findAffectedPagesByHandle` investigation result and whether you reused it.
   - The ConfigLoader propagation grep evidence (does `resolveField` / `resolveHandles` preserve the `migrations` key on resolved sections?).
   - Deviations section with verbatim quotes of any deviation from the prompt's planned approach.
   - File list (created / modified) with one-line purposes.

8. **Process reflection** at `handoffs/process-reflection-generator.md`.

## What you do NOT do

- Do NOT revert the user's manual edits in `site/web/app/themes/sage/resources/views/blocks/header-5.yaml`. Do NOT delete or re-edit posts 222 / 224 on the premium docker site.
- Do NOT modify `WCEPro\Migrations\Runner` (the runner contract). The fix is at the callsite layer, not the runner — same architectural framing as ifm-7.5-1.
- Do NOT modify `parity-cases.json` or the existing PHPUnit `RunnerTest` (the runner parity tests). Those test the runner contract; your walker is a separate concern.
- Do NOT touch any TypeScript. The TS-side fix is ifm-7.5-1's responsibility.
- Do NOT add a `wp_update_post` or other `save_post`-firing write — ifm-6-3's FR-13 write strategy (revision → meta → index refresh) is unchanged and must remain (lesson `wp-cross-plugin-hook-contract` weight 3).
- Do NOT run `git commit`. Orchestrator owns commits (lesson `agent-git-discipline` weight 3).
- Do NOT pass a baseline mechanical failure as `pass`. Lesson `test-failures-never-out-of-scope` (weight 5).

## Validation gates this task must clear

The evaluator runs these in order:

```
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
cd /data/projects/wp-component-editor/ && make test           # php-test — both free and premium suites
cd /data/projects/wp-component-editor/ && npm run build:premium  # consumer-bundle check: PendingChange shape consumed correctly
```

Run them yourself before declaring the task done. If any fails, iterate; do not hand off red.

### Important PHP-specific disciplines

- **PHPUnit `--testdox` for named-test verification**: `make test`'s dot-progress output does NOT print class or method names. To verify your new test class / methods were discovered and ran, use:
  ```bash
  docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor-pro && vendor/bin/phpunit --testdox tests/Migrations/<YourTestFile>.php --bootstrap tests/bootstrap.php"
  ```
  (Note: `wp-component-editor-pro` has no `vendor/bin/phpunit` of its own; use the base plugin's binary with `--bootstrap`.)
- **Container path discipline**: any new fixture files used in PHPUnit must be readable inside the docker container. The canonical parity fixture is duplicated at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` because the repo-root `tests/` is NOT bind-mounted into the container (ifm-5-2 deviation; lesson `host-vs-container-path-discipline` weight 3). If you author fixture files, place them under the plugin's `tests/fixtures/` directory and verify with `docker exec <container> ls -la <path>` at authoring time, or use `__DIR__`-relative paths inside the test.
- **`remove_all_actions('rest_api_init')` test setUp**: the premium Bootstrap registers the real RestController at `plugins_loaded → rest_api_init` before test setUp fires. Clearing the action queue and creating a fresh `WP_REST_Server` ensures each test starts with a clean REST endpoint registry. The existing `RestEndpointsTest.php` setUp shows the pattern — mirror it (ifm-6-1 deviation).
- **MySQL temporary-table reopen trap (lesson weight 2)**: if any new SQL in your walker (unlikely — the walker is config-tree-driven, not SQL-driven) aliases the same wpdb table twice in one statement, the WP test harness wraps `wptests_*` tables as TEMPORARY and MySQL forbids the second reference. Use distinct aliases, derived-table wrapping, or merge in PHP.

## Output format

After all implementation work, write the generator-result handoff per the schema, then the process reflection. Iteration number is appended by the orchestrator.
