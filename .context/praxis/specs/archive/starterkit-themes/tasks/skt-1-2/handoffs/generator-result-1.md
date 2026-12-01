## What was implemented

Relocated the nine gated picker YAMLs — `address.yaml`, `location.yaml`, `map.yaml`, `menu.yaml`, `oembed.yaml`, `post-object.yaml`, `shortcode.yaml`, `taxonomy.yaml`, `user.yaml` — from the pro plugin's `configs/field-types/` directory into the free plugin's `configs/field-types/` directory using `git mv`, one invocation per file. This makes the editor's "add field" menu list these nine field types on a free-only install (pro not present), completing the free-enablement work skt-1-1 started at the field-group level.

Before moving anything, I read `AdminPages.php::loadFieldTypes()` (lines 468-536) to confirm the overlay mechanics: it scans the free dir first, then — only when the premium plugin is active — scans the premium dir and overlays its results onto the free results keyed by `handle`. When a handle exists in both, it emits a collision warning (`emitCollisionWarning`, line 515, the preserved cross-plugin contract) and additionally records a `collision`-type entry in `fieldTypeLoadErrors` (lines 516-526, the newer error-envelope channel). This confirms the move-don't-copy discipline is load-bearing: leaving copies in both directories would trigger this collision path for all nine handles on any premium-active install. I also read `post-object.yaml` as the representative example YAML and confirmed the config shape is engine-neutral — plain `label`/`handle`/`type`/`fields` declarations with no plugin-relative paths, PHP includes, or pro-directory assumptions that would break by relocating to the free dir.

`global-section.yaml` was left untouched in the pro plugin's `configs/field-types/` directory — it remains a premium-only field type and was excluded from the move set per the task brief.

## Files changed

All nine moves were staged via `git mv` (rename-detected, git history preserved):

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/address.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/address.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/location.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/location.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/map.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/map.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/menu.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/menu.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/oembed.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/oembed.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/post-object.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/post-object.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/shortcode.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/shortcode.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/taxonomy.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/taxonomy.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/configs/field-types/user.yaml` → `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/configs/field-types/user.yaml`

No file contents were edited — this is a pure relocation. `AdminPages.php` and `global-section.yaml` were not touched.

## Acceptance-gate self-checks (all passed)

1. `rg --files` over the free plugin's `configs/field-types/` matched all nine target filenames — nine matches.
2. `ls` on the pro plugin's `configs/field-types/` returned exactly `global-section.yaml` — nothing else remains.
3. `git diff --cached --name-status | rg '^R'` returned nine `R100` entries, one per moved file, confirming git detected clean renames (100% similarity) rather than add+delete pairs.

## Deviations

None. All nine files moved via `git mv` exactly as specified; `global-section.yaml` left in place; no YAML contents edited; `AdminPages.php` not touched.

## Coordination notes

The freed `shortcode.yaml` picker now lives in the free plugin's `configs/field-types/`, which makes the "Shortcode" option appear in the free "add field" menu. However, populating the shortcode field's dropdown at runtime (the REST route backing shortcode data) is a separate concern ported by skt-1-3. The picker relocation (this task) and the REST route port (skt-1-3) together are what make the shortcode field fully functional on a free-only install — this task alone only makes the field type selectable in the picker.

## Lessons applied

`premium-suite-default-test` (weight 2): this lesson bears directly on the choice to move rather than copy. The AdminPages overlay + collision-warning path (`loadFieldTypes()` lines 509-529) is a free↔premium contract exercised specifically when the premium plugin is active — i.e., only the premium PHPUnit suite's test run would exercise the collision-detection assertions for these nine handles. Had I copied the YAMLs (leaving duplicates in pro), a premium-active test run would hit the collision path for all nine handles and any premium-suite assertions expecting a clean (non-colliding) field-type load would fail. Using `git mv` to remove the pro copies is the concrete mechanism that keeps the premium suite's collision-path assertions green: with the source files gone from pro, `scanFieldTypesDirectory($premiumDir, ...)` in the premium branch (line 503) no longer finds these nine handles at all, so `$byHandle[$handle]` is never already-set for them and `emitCollisionWarning`/the error-envelope collision entry never fires for these nine. I did not modify `AdminPages.php` or the test suites myself (out of scope for this task per the Boundaries section) — the lesson is applied by construction, via the move-don't-copy discipline, and its validity will be confirmed by the evaluator's `make test` run against both free and premium PHPUnit suites.
