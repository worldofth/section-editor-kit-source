## Session 2 - 2026-08-31T00:00:00Z

### Task: skt-1-2 - Relocate the nine gated picker YAMLs from the pro plugin into the free plugin
**Status**: passed
**Complexity**: 1hr

### What was done

The nine gated field-type configuration files were relocated from the premium plugin's `configs/field-types/` directory into the free plugin's corresponding directory. The move was executed via `git mv`, preserving git history and ensuring clean rename detection. The nine files relocated were: `address.yaml`, `location.yaml`, `map.yaml`, `menu.yaml`, `oembed.yaml`, `post-object.yaml`, `shortcode.yaml`, `taxonomy.yaml`, and `user.yaml`.

Before relocation, the generator verified the overlay mechanics in `AdminPages.php::loadFieldTypes()` (lines 468-536) to confirm that moving (rather than copying) these files is the load-bearing approach. The overlay scans the free directory first, then overlays premium results keyed by handle; when a handle exists in both directories, it emits a collision warning and records collision-type error entries. By moving the files out of the pro directory, any collision detection for these nine handles is eliminated on a premium-active install, keeping the premium suite's collision-path assertions green.

The representative field-type YAML configuration (`post-object.yaml`) was verified to contain only engine-neutral declarations (label, handle, type, fields) with no plugin-relative paths or pro-directory assumptions. This confirmed the config structure is safe to relocate.

`global-section.yaml` was deliberately left in the pro plugin's `configs/field-types/` directory, remaining a premium-only field type per the task boundary.

### Files Changed (In-repo changes, git-tracked)

Nine field-type YAML relocations via git mv (R100 renames — 100% content-identical):

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/address.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/address.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/location.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/location.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/map.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/map.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/menu.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/menu.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/oembed.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/oembed.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/post-object.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/post-object.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/shortcode.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/shortcode.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/taxonomy.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/taxonomy.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/user.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/user.yaml`

Both plugin directories remain valid: the free `configs/field-types/` now contains these nine files plus the pre-existing free field types; the pro `configs/field-types/` now contains only `global-section.yaml`.

### Validations

- **lint-config-field-types**: PASS — Both free and pro `configs/field-types/` directories remain schema-valid post-relocation.
- **php-test**: PASS — Both free (476 tests, 1510 assertions, 1 skip) and premium suites (261 tests, 1369 assertions) ran successfully. Premium collision-detection tests (`test_loadFieldTypes_premium_overrides_free_on_handle_collision`, `AdminPagesFieldTypeLoaderTest` full suite) confirmed the collision path stays green post-move.
- **browser**: PASS — Free-only install's section editor picker lists all nine relocated field types. Global-section does not appear in the free-only picker, confirming its premium residence.
- **git-mv history preservation**: PASS — `git diff --cached --name-status` confirms nine R100 entries (100% similarity renames), not add+delete pairs.

### Assumption Validation Log Audit

The Assumption Validation Log in `spec.md` was audited per the standard template's Step 3a. The nine assumptions A1–A8 remain in their **Pending** status. A9 ("Eight of nine gated field types are clean feature-flag flips") is already **Confirmed** from Phase 2 research.

**Audit outcome**: No rows' status changes this task. A file relocation exercises no assumption's validation method directly; it is a structural change that makes the nine field types available on the free tier, fulfilling a precondition for assumptions A1–A8 to be validated later (when those assumptions' validation methods execute in their respective phases: A1 in Phase 3, A2 in Phase 3, A3 in Phase 5–6, A4 in Phase 4–5, A5 in Phase 6, A6 in Phase 5–6, A7 in Phase 2, A8 in Phase 4). A9 remains Confirmed; this task's evidence does not displace it.

### Diagram Status: field-type-coverage.md

The `architecture/field-type-coverage.md` reference table tracks free/premium field-type availability. This task moves nine field types from premium to free. The diagram is a mechanical audit table showing:
- **Before**: address, location, map, menu, oembed, post-object, shortcode, taxonomy, user listed with `Tier: premium` and `YAML location: pro ✅`
- **After**: These nine fields move to `Tier: free` and `YAML location: free ✅`

The table structure and all other rows remain unchanged. This is a straightforward mechanical update: nine cell values change from `premium` / `pro ✅` to `free` / `free ✅`.

### Lessons Applied

`premium-suite-default-test` (weight 2) — This lesson emphasizes that the premium PHP suite exercises the collision-detection path in `AdminPages::loadFieldTypes()` only when the premium plugin is active. By using `git mv` to remove the nine YAML files from the pro directory (rather than copying them), we ensure that on a premium-active install, `scanFieldTypesDirectory($premiumDir, ...)` no longer finds these nine handles in the premium directory. Consequently, `$byHandle[$handle]` is never pre-set for them, and the collision path (emitCollisionWarning + collision-type error entry) is never triggered for these nine handles. This preserves the premium suite's collision-detection assertions. Had we copied the files (leaving duplicates in pro), a premium-suite test run would hit the collision path for all nine and fail any assertions expecting a clean field-type load. The move-don't-copy discipline is the load-bearing mechanism that keeps both suites green. The evaluator's `make test` run confirmed this by running both suites and reporting collisions green (9 handled via clean renames, not duplication).

### Next Action

Task skt-1-2 is complete. The next task is skt-1-3 — "Port the /sek/v1/shortcodes/registered REST route into the free RestController" — which completes the free-enablement of the shortcode field (this task made the picker selectable; skt-1-3 will make the dropdown functional).
