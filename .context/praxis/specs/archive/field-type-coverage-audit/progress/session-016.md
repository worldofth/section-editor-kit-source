## Session 16 - 2026-05-27T14:07:00Z

### Task: ftc-7.5-1 - Reclassify block-padding, link, icon as free-tier in build profile and re-migrate YAMLs
**Status**: passed
**Complexity**: 1.5hr

### What was done

This adhoc Phase 7.5 task reclassified three field types (`block-padding`, `link`, and `icon`) from premium-tier to free-tier by performing a targeted feature-flag group split and YAML re-migration. The work addressed a late-stage discovered opportunity to narrow the premium feature-flag group, reducing the scope of premium-only types while maintaining the critical free/pro boundary at the remaining compound-relational fields.

The generator completed four interlocking implementation surfaces: (1) split the compound-fields group in `vite-plugins/feature-flags.ts` into `compound-fields-free` (block-padding, link) and `compound-fields-premium` (address, map, location), enabling both in the free build profile while disabling `compound-fields-premium`; (2) updated the two-place feature-flag constants in `vite-plugins/feature-flags.d.ts` and `vite.config.ts` to declare and define the split group names, removing the old `__FEATURE_GROUP_COMPOUND_FIELDS__` constant pair; (3) re-migrated the three YAML files from `wp-component-editor-pro/configs/field-types/` to `wp-component-editor/configs/field-types/` using `git mv`, preserving R100 rename detection and file history; and (4) synchronized the cross-source documentation artefacts (coverage table, spec.md data-model table, prevention diagram) to reflect the post-Phase-7.5 free/pro distribution.

The implementation discovered and fixed a secondary gap: the coverage table still showed `free ❌ (should be pro)` for Phase 5 rows (address, map, location, post-object, taxonomy, user, menu, oembed) and `missing ❌` for the global-section row from Phase 6, even though ftc-5-1 and ftc-6-1 had already moved those files. These rows were corrected with one-cell updates to the YAML location cells. The address/map/location Feature group column was also updated from `compound-fields` to `compound-fields-premium` as a direct consequence of the group split.

All changes are git-tracked and grounded in the diff stat:
- `build-profiles/free.yaml` — group replacement
- `build-profiles/premium.yaml` — group replacement
- `vite-plugins/feature-flags.ts` — group split
- `vite-plugins/feature-flags.d.ts` — constant pair replacement
- `vite.config.ts` — constant pair replacement
- `vite-plugins/feature-flags.test.ts` — group-name and expectedGroups count updates
- `src/contexts/FeatureFlagsContext.test.tsx` — mock groups replacement
- 3 YAML files moved via `git mv` (block-padding, link, icon)
- `.context/praxis/diagrams/architecture/field-type-coverage.md` — tier, feature group, YAML location, and tier-mismatch marker updates
- `.context/praxis/specs/field-type-coverage-audit/spec.md` — topology table and AC#6 updates

### Decisions Made

The decision to split the compound-fields group was load-bearing: enabling the entire group would have exposed three premium types (address, map, location) in the free build, violating the spec's premium-tier contract. The group split preserves the critical boundary while narrowing the scope of premium-exclusive types. This decision connects to the spec's foundational free/pro topology model and cascades into the Phase 8 kitchen-sink extension scope (which now includes block-padding, link, and icon in the free fixture).

The re-discovery and correction of Phase 5/6 YAML-location rows in the coverage table was classified as a bounded deviation with pre-approval and no budget count. These were straightforward one-cell corrections in a single file for facts that had already been validated by the earlier phases but were not reflected in the audit table — classified as in-scope under the discovery-first-scope-expansion lesson because the corrected facts are obvious and the artefact is the canonical audit trail.

The prevention diagram (Step 3c of the generator) was read and confirmed to be purely structural with no per-field enumeration of premium-tier-only types that would have required updating. This conclusion was recorded explicitly so the evaluator could confirm it as "considered, not fired" rather than leaving it as an implicit gap.

### Validations

All validations passed:

- **Type-check** (`npm run type-check`): Clean exit. The FIELD_GROUPS split and two-place constant updates produced no TS errors.
- **Lint** (`npm run lint`): Clean exit. No ESLint regressions.
- **Test** (`npm run test`): 130 test files, 2037 tests, 0 failures. Generator correctly updated all group-name references and expectedGroups count. Mock groups replacement landed correctly.
- **Build** (`npm run build`): Clean exit (premium profile). All 43 lazy-loaded chunks emitted including BlockPaddingField, LinkField, IconField.
- **Lint-config-field-types**: Two invocations. Free plugin: 29 files checked (includes block-padding, icon, link in new location), 29 passed. Pro plugin: 10 files checked, 10 passed.
- **Browser** (free and premium scenarios): Load-bearing asymmetric pair confirmed the reclassification landed. Free site: block-padding, icon, link appear in the picker; all eight still-premium types (post-object, taxonomy, user, menu, address, map, location, oembed) absent. Premium site: full coverage intact with all 39 entries present (29 free-tier plus 8 still-premium plus 2 pro-exclusive).

### Lessons Applied

**`refactors-replace` (weight 4)**: Applied fully. The old `compound-fields` group was removed entirely from `FIELD_GROUPS`, both build profiles, the ambient declarations, the define block, and all test call-sites. No fallback or dual-entry was preserved. The three YAML files were moved via `git mv` with R100 rename detection, preserving file history. The sequence followed the lesson's discipline: write new entries → verify zero hits for old name → confirm tests pass. Contract-shift extension applied by updating all consumer call-sites (tests, profiles, ambient, define) in the same task.

**`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)**: Fired once with the coverage table Phase 5/6 YAML-location cell corrections. Classified as bounded (single file, one-cell corrections, no multi-file reasoning) and fixed in-scope as a pre-approved, non-budget-counted deviation. The discovery window — identifying that the coverage table's rows were stale after ftc-5-1 and ftc-6-1 had already closed the underlying gaps — was narrow and specific. The corrections are obvious one-line edits to facts already validated elsewhere.

**`predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)**: Applied with discriminator-grep verification. Forward-looking hits updated: field-type-coverage.md Known Gaps section (updated to note Phase 7.5 reclassified 3 of 11 back to free) and spec.md AC#6 (updated to post-Phase-7.5 distribution). Historical narrative hits left unchanged (Phase 5 phase-table entry, spec.md active description, all task-folder handoffs and progress sessions). No historical artefacts mutated.

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)**: The boundary held. No Playwright spec was authored. Kitchen-sink coverage for the three reclassified types is owned by ftc-8-1 (free fixture) and will be verified via agent-browser browser scenarios rather than Playwright. The `⚠️ tier-mismatch` marker added to link's kitchen-sink column in the coverage table is a documentation signal for Phase 8, not a Playwright spec.

**`feature-flag-constants-live-in-two-places` (weight 2)**: New group-level constants were introduced, splitting `__FEATURE_GROUP_COMPOUND_FIELDS__` into `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` and `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__`. Both touchpoints were updated in lockstep: vite-plugins/feature-flags.d.ts (ambient declarations) and vite.config.ts (define block). Verified by `npm run type-check` (no TS2304 errors) and `npm test` (2037 tests pass). Per-field constants (`__FEATURE_FIELD_BLOCK_PADDING__`, `__FEATURE_FIELD_LINK__`, `__FEATURE_FIELD_ICON__`) already existed and required no changes — their group membership shift is sufficient to change their resolved values at build time.

**`cross-source-schema-parity` (weight 5)**: Three cross-source artefacts updated in lockstep: coverage table (Tier, Feature group, YAML location, tier-mismatch marker for link); spec.md data-model table (Free row updated to include link, icon, block-padding; Pro row updated to remove them; follow-up prose updated); prevention diagram (read and confirmed as purely structural, no update required). The rationale for the parity discipline remains load-bearing: coverage table, spec.md, and prevention diagram are three parallel descriptions of the free/pro distribution. Updating all three in the same task eliminates the drift window.

### Cross-source Synchronisation Verification

**Spec.md data-model table** (`git diff -- spec.md`): The generator's Step 3b deliverable landed correctly. The Free/pro YAML topology section heading was updated from "after Phase 5" to "after Phase 7.5". The Free row (line 140) now includes link, icon, block-padding. The Pro row no longer lists these three. The follow-up prose (line 143) describes the Phase 7.5 reclassification and confirms global-section presence. AC#6 (line 219) was updated to reflect post-Phase-7.5 distribution: "Phase 5 moved the original 11 misplaced premium YAMLs... Phase 7.5 reclassified 3 of those... Post-Phase-7.5: 8 premium YAMLs in pro (post-object, taxonomy, user, menu, address, map, location, oembed) plus global-section and shortcode = 10 total pro. 29 free-tier YAMLs in free." Verified present and correct.

**Coverage table** (field-type-coverage.md): Updated rows verified correct:
- `block-padding`: Tier free, Feature group compound-fields-free, YAML free ✅
- `icon`: Tier free, Feature group advanced-ui, YAML free ✅
- `link`: Tier free, Feature group compound-fields-free, YAML free ✅, kitchen-sink ✅ (premium) ⚠️ tier-mismatch (correct — signals Phase 8)
- `address`, `map`, `location`: Feature group updated to compound-fields-premium, YAML location corrected to pro ✅
- Phase 5 rows (post-object, taxonomy, user, menu, oembed): YAML location corrected to pro ✅
- Phase 6 row (global-section): YAML location corrected to pro ✅
Preamble updated to "post-Phase-7.5 distribution". Known Gaps section updated to note Phase 7.5 reclassified 3 of 11 back to free.

**Prevention diagram**: Read and confirmed as purely structural. Step 2 (Component creation) through Step 10 (Coverage table update) describe the process for adding a new field type. No per-field enumeration of `link`, `icon`, or `block-padding` as premium-only appears in the text. The Phase 5 cross-reference note at the end ("11 misplaced premium YAMLs") is historical narrative describing ftc-5-1's scope and requires no edit. Conclusion: no update needed.

### Assumption Log Audit

All seven A-rows (A1–A7) confirmed by Phase 7 close per the ftc-7-review session documentation. ftc-7.5-1 introduces no new assumptions to validate. Log audit skipped.

### Issues Encountered and Fixed

None. Generator and evaluator handoffs reported clean execution.

### Next Action

ftc-7.5-1 passed all validations. The next task in the priority order is ftc-7.5-review (the only pending task whose single dependency ftc-7.5-1 is now passed).
