# Generator Result — ftc-7.5-1 (Iteration 1)

## What Was Implemented

Three field types (`block-padding`, `link`, `icon`) were reclassified from premium-tier to free-tier. The work involved four interlocking surfaces:

**1. Feature-flag group split (the load-bearing scope decision).** The original `compound-fields` group contained `['block-padding', 'link', 'address', 'map', 'location']`. Enabling it wholesale in the free build would have also enabled `address`, `map`, `location` — which must remain premium-only. The group was split into two: `compound-fields-free` (block-padding, link) and `compound-fields-premium` (address, map, location). `build-profiles/free.yaml` now enables `compound-fields-free: true`, `compound-fields-premium: false`, and `advanced-ui: true` (the latter contains only `icon`, now free). `build-profiles/premium.yaml` enables both `compound-fields-free: true` and `compound-fields-premium: true`, preserving identical coverage on premium. The old `compound-fields` group key was removed from both profiles and from `FIELD_GROUPS` in `feature-flags.ts`.

**2. Two-place group-constant updates.** Because the project generates group-level `__FEATURE_GROUP_*__` constants, the group rename from `compound-fields` to two new names required updates in both `vite-plugins/feature-flags.d.ts` (ambient declarations) and `vite.config.ts` (define block). The old `__FEATURE_GROUP_COMPOUND_FIELDS__` was removed and replaced with `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` and `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__` in both places.

**3. YAML migration (pro → free).** Three YAMLs were moved with `git mv` from `wp-component-editor-pro/configs/field-types/` back to `wp-component-editor/configs/field-types/`. All three show `R100` rename detection, preserving file history through the ftc-5-1 commit. The post-migration distribution is: 29 free-tier YAMLs in free + 10 pro-tier YAMLs in pro (address, map, location, oembed, post-object, taxonomy, user, menu, global-section, shortcode).

**4. Cross-source synchronisation.** The coverage table, spec.md's topology table, and the prevention diagram were updated in lockstep. The coverage table also received the accumulated Phase 5 and Phase 6 YAML-location fixes (all rows that previously showed `free ❌ (should be pro)` now show `pro ✅`; `global-section` now shows `pro ✅` per ftc-6-1). This was applied as a discovery-first in-scope deviation (bounded: one table, obvious corrections).

## Files Changed

- `/data/projects/wp-component-editor/vite-plugins/feature-flags.ts` — Split `compound-fields` entry in `FIELD_GROUPS` into `compound-fields-free: ['block-padding', 'link']` and `compound-fields-premium: ['address', 'map', 'location']`. Also updated comment references to `compound-fields` in the google-maps overlap comment.

- `/data/projects/wp-component-editor/build-profiles/free.yaml` — Replaced `compound-fields: false` with `compound-fields-free: true` + `compound-fields-premium: false`. Changed `advanced-ui: false` to `advanced-ui: true`. Updated comment block to reflect group split.

- `/data/projects/wp-component-editor/build-profiles/premium.yaml` — Replaced `compound-fields: true` with `compound-fields-free: true` + `compound-fields-premium: true`. Updated comment block to reflect group split.

- `/data/projects/wp-component-editor/vite-plugins/feature-flags.d.ts` — Replaced `declare const __FEATURE_GROUP_COMPOUND_FIELDS__: boolean` with `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__: boolean` and `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__: boolean` (two-place edit per `feature-flag-constants-live-in-two-places`).

- `/data/projects/wp-component-editor/vite.config.ts` — Replaced `__FEATURE_GROUP_COMPOUND_FIELDS__: 'true'` in the `define` block with `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__: 'true'` and `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__: 'true'` (two-place edit per `feature-flag-constants-live-in-two-places`).

- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/block-padding.yaml` → `site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml` — `git mv` (R100 rename, no content change).

- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/link.yaml` → `site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml` — `git mv` (R100 rename, no content change).

- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/icon.yaml` → `site/web/app/plugins/wp-component-editor/configs/field-types/icon.yaml` — `git mv` (R100 rename, no content change).

- `/data/projects/wp-component-editor/vite-plugins/feature-flags.test.ts` — Updated all assertions that referenced `compound-fields` group name; added assertions for the two new group names; updated free-profile test expectations to reflect that `compound-fields-free` and `advanced-ui` are now enabled (icon, block-padding, link now `true`; address/map/location still `false`); updated `writeBundle` manifest test's `expectedGroups` array from 10 to 11 entries.

- `/data/projects/wp-component-editor/src/contexts/FeatureFlagsContext.test.tsx` — Updated mock `groups` object to replace `'compound-fields': true` with `'compound-fields-free': true` and `'compound-fields-premium': true`.

- `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/field-type-coverage.md` — Updated three reclassified rows (block-padding, link, icon): Tier `premium` → `free`, Feature group updated to `compound-fields-free` (block-padding, link) / `advanced-ui` unchanged (icon), YAML location `free ❌ (should be pro)` → `free ✅`. Updated three remaining premium compound rows (address, map, location): Feature group `compound-fields` → `compound-fields-premium`, YAML location `free ❌ (should be pro)` → `pro ✅` (Phase 5 gap now accurate). Updated six other Phase 5 rows (post-object, taxonomy, user, menu, oembed) and Phase 6 row (global-section) with correct YAML locations. Added `⚠️ tier-mismatch` marker to `link`'s kitchen-sink column (currently only in premium fixture; Phase 8 will add to free fixture). Updated frontmatter `updated` date and `changelog`. Updated preamble to reference post-Phase-7.5 state.

- `/data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/spec.md` — Updated `### Free/pro YAML topology` subsection heading from "after Phase 5" to "after Phase 7.5". Updated Free row of topology table to include `link, icon, block-padding`. Updated Pro row to remove those three. Updated follow-up prose to describe the Phase 7.5 reclassification and confirm `global-section` presence. Updated AC#6 to reflect post-Phase-7.5 YAML distribution.

## Deviations

**Deviation 1 — Coverage table Phase 5/Phase 6 YAML-location gap fix**
`pre_approved: true, budget_counted: false`. Discovered during cross-source synchronisation that the coverage table still showed `free ❌ (should be pro)` for all Phase 5 rows (address, map, location, post-object, taxonomy, user, menu, oembed) and `missing ❌` for Phase 6's `global-section` row, even though ftc-5-1 and ftc-6-1 had already closed those gaps. Verification: `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/` confirms all files are present. These are one-row-per-field obvious corrections in a single file — bounded per `discovery-first-scope-expansion-vs-phase-boundary-deferral`. Each row's Feature group column for address/map/location also needed updating from `compound-fields` to `compound-fields-premium` as a direct consequence of the group split — not treated as a separate deviation since it's the same file and same edit pass.

**No other deviations.** All other changes executed as planned.

## Lessons Applied

### `refactors-replace` (weight 4)

Applied fully. The old `compound-fields` group was removed entirely from `FIELD_GROUPS`, both build profiles, `feature-flags.d.ts`, `vite.config.ts`, and the test files. No fallback or dual-entry was preserved — the new `compound-fields-free` + `compound-fields-premium` pair is the only representation. The three YAML files were moved (not copied) via `git mv`, confirmed as `R100` renames. The "introduce-new-then-delete-old" sequence was: write the new group entries → verify `rg` shows zero hits for the old name in production code → confirm tests pass. The cross-task contract-shift extension was applied by ensuring all consumer call-sites of the group name (tests, build profiles, ambient declarations, define block) were updated in the same task.

### `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)

Fired once: the coverage table's Phase 5/Phase 6 YAML-location cells were stale (`free ❌ (should be pro)` and `missing ❌` for rows whose gaps had already been closed). Classified as bounded (single file, one-cell corrections, no multi-file reasoning required) and fixed in scope as Deviation 1 with `pre_approved: true, budget_counted: false`. Also considered for the coverage table's `address`/`map`/`location` Feature group column (`compound-fields` → `compound-fields-premium`) — this was an in-scope consequence of the group split rather than a standalone discovery, and was folded into the main task scope.

### `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)

Discriminator-grep results:

| Hit location | Content | Classification | Action |
|---|---|---|---|
| `.context/praxis/diagrams/architecture/field-type-coverage.md` line 97 | "11 premium YAML files live in the free plugin's directory" | Forward-looking — Known Gaps section | Updated to note Phase 7.5 reclassified 3 of 11 back to free |
| `.context/praxis/specs/field-type-coverage-audit/spec.md` AC#6 line 219 | "All 11 premium field-type YAMLs..." | Forward-looking — acceptance criterion | Updated to reflect post-Phase-7.5 distribution |
| `.context/praxis/specs/field-type-coverage-audit/spec.md` phase table line 78 | Phase 5 description "Move 11 premium..." | Historical narrative — records what Phase 5 did | Left unchanged |
| `.context/praxis/specs/active.yaml` lines 15-17 | "migrate 11 premium field-type YAMLs" | Historical narrative — spec creation description | Left unchanged |
| All hits in `tasks/ftc-5-1/`, `tasks/ftc-1-1/`, `tasks/ftc-5-review/`, `tasks/ftc-1-review/`, `progress/session-*.md` | Various references to "11 premium" in handoffs, evaluator results, task-creation results, progress sessions | Historical narrative — records what tasks did at the time | Left unchanged |
| `tasks/ftc-6-1/generator/prompt.md` line 19 | "ftc-5-1 migrated 11 premium field-type YAMLs" | Historical narrative — a task prompt's predecessor description | Left unchanged |

Total forward-looking hits updated: 2 (coverage table Known Gaps, spec.md AC#6). Total historical narrative hits left unchanged: all remaining hits. No historical artefacts (handoffs, progress sessions, task creation results) were mutated.

### `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)

The boundary held. No Playwright spec was authored in this task. Kitchen-sink coverage for the three reclassified field types (Phase 8 adds them to `kitchen-sink-free.yaml`) is owned by `ftc-8-1`. The `⚠️ tier-mismatch` marker added to `link`'s kitchen-sink column in the coverage table is a documentation signal for Phase 8, not a Playwright spec. The dual-site browser verification (confirming block-padding, link, icon appear in the free picker and that the premium picker still shows all expected types) is the evaluator's responsibility, executed via agent-browser against the live Docker sites.

### `feature-flag-constants-live-in-two-places` (weight 2)

Verification outcome: **New group-level constants were introduced** (splitting `__FEATURE_GROUP_COMPOUND_FIELDS__` into `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` and `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__`). Because the project generates group-level constants for every key in `FIELD_GROUPS`, both touchpoints were required: `vite-plugins/feature-flags.d.ts` (ambient declarations) and `vite.config.ts` `define` block. Both were updated in the same task in lockstep — verified by `npm run type-check` (no TS2304 errors) and `npm test` (2037 tests pass). The per-field constants (`__FEATURE_FIELD_BLOCK_PADDING__`, `__FEATURE_FIELD_LINK__`, `__FEATURE_FIELD_ICON__`) already existed in both places from prior work and required no changes — their group membership shift is enough to change their resolved values at build time.

### `cross-source-schema-parity` (weight 5)

Three cross-source artefacts updated in lockstep:

1. **Coverage table** (`field-type-coverage.md`) — Tier, Feature group, and YAML location cells updated for block-padding, link, icon. Feature group cells for address/map/location updated to `compound-fields-premium`. Phase 5/6 YAML locations corrected (discovery-first deviation). `⚠️ tier-mismatch` marker added to `link`.

2. **Spec.md data-model table** (`spec.md` Free/pro YAML topology section) — Heading updated to "after Phase 7.5". Free row updated to include `link, icon, block-padding`. Pro row updated to remove those three. Follow-up prose updated to describe Phase 7.5 reclassification and confirm `global-section` presence (ftc-6-1 addition).

3. **Prevention diagram** (`field-type-addition-surface.md`) — Read and confirmed purely structural; no per-field enumeration of `link`, `icon`, or `block-padding` as premium-only. The Phase 5 cross-reference note at the end ("11 misplaced premium YAMLs") is historical narrative describing ftc-5-1's scope. No edit required. This conclusion is recorded explicitly so the evaluator can confirm it as "considered, not fired" rather than "missing".

The rationale for the parity discipline: the coverage table, spec.md, and prevention diagram are three parallel descriptions of the same free/pro distribution state. If any one were left stale, Phase 8's kitchen-sink author or Phase 10's audit closer would encounter contradictory signals about which fields are free-tier. Updating all three in the same task eliminates the drift window.

## Coordination Notes

None. This task touches only build-profile files, feature-flag files, YAML files, tests, and documentation artefacts. No sibling task files were modified. `AdminPages.php`, `scripts/lint-config.js`, and the three React components (`BlockPaddingField.tsx`, `LinkField.tsx`, `IconField.tsx`) are unchanged.
