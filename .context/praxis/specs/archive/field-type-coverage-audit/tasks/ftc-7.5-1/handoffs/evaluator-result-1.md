# Evaluator Result: ftc-7.5-1 (Iteration 1)

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  lint-config-field-types: passed
  browser: passed
  overall: passed
```

## Phase 1 — Mechanical Checks

All five checks from the validations array ran in sequence. No failures.

- **type-check** (`npm run type-check`): Clean exit. `tsc -b --noEmit` produced no errors. The FIELD_GROUPS split and two-place constant updates in `feature-flags.ts` / `feature-flags.d.ts` / `vite.config.ts` are type-consistent.
- **lint** (`npm run lint`): Clean exit. No ESLint regressions.
- **test** (`npm run test --`): 130 test files, 2037 tests, 0 failures. `vite-plugins/feature-flags.test.ts` (11 tests) passed — generator correctly updated all `compound-fields` group-name references and the `expectedGroups` count (now 11 entries). `src/contexts/FeatureFlagsContext.test.tsx` passed — mock groups object updated from `compound-fields: true` to the two new keys.
- **build** (`npm run build`, premium profile): Clean exit. All 43 lazy-loaded chunks emitted including `BlockPaddingField`, `LinkField`, `IconField` in the premium bundle.
- **lint-config-field-types** (`npm run lint:config:field-types`): Two invocations. Free plugin: 29 files checked, 29 passed (includes `block-padding.yaml`, `icon.yaml`, `link.yaml` in their new free location). Pro plugin: 10 files checked, 10 passed (no `block-padding`, `icon`, `link` — correctly absent). 0 failures across both.

## Phase 2 — Browser Testing

### Docker Preflight

Both sites brought up successfully:
- `make up SITE=free` — all free containers started/running.
- `make up SITE=premium` — all premium containers already running.
- `make isAccessible SITE=free` — `OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200`
- `make isAccessible SITE=premium` — `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`

### Bundle Freshness Check

On initial check, the free plugin's dist bundle (`main-B_HZTRQG.js`, timestamp `2026-05-27 10:38`) was **older** than all modified source files (all modified at `2026-05-27 13:56–13:57`). The premium bundle (`main-DnAwv3qO.js`, `2026-05-27 14:07`) was fresh from the phase 1 `npm run build` pass (which uses the premium profile).

Ran `npm run build:free` to rebuild the free bundle. Post-rebuild:
- Free: `main-EesQJb1_.js` at `2026-05-27 14:07` — fresh.
- Premium: `main-DnAwv3qO.js` at `2026-05-27 14:07` — still fresh.

The free build output confirmed the reclassification: `IconField-BfRm8PAX.js`, `BlockPaddingField-DsUg6bjZ.js`, `LinkField-DRcy7avO.js` all emitted as separate lazy chunks — confirming these three fields are now included in the free build.

### Scenario A — Free Site (load-bearing scenario)

Login: `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php` with `admin`/`admin`. Navigated to `admin.php?page=wce-config`, clicked first Edit link, clicked "Add Component" to open the picker.

**Presence check (three newly-free types):**
- `Add Block Padding component` — **present** ✓
- `Add Icon component` — **present** ✓
- `Add Link component` — **present** ✓

**Absence check (eight still-premium types):**
- `post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed` — **all absent** ✓

The complete picker list on the free site: Block Padding, Button Group, Calendar, Checkbox, Children, Color, Date Range, Date & Time, Email, File, Gallery, Hidden, Icon, Image, Link, Number, Password, Radio, Range, Repeater, Sections, Select, Switch, Tabs, Text, Textarea, Time, URL, WYSIWYG — 29 entries total, all free-tier, zero premium leakage.

Category tabs visible: All, Color, Compound, Date & Time, Icon, Layout, Range, Selection, Text, WordPress Content, WordPress Media — the "WordPress Relational" category tab (which would surface post-object/taxonomy/user/menu) is absent from the free site, confirming group-gating is working.

**Result: passed**

### Scenario B — Premium Site (regression-net scenario)

Login: `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php` with `admin`/`admin`. Navigated to `admin.php?page=wce-config`, clicked first Edit link, clicked "Add Component" to open the picker.

**Presence check (all expected types):**

Free-tier entries (29): Block Padding ✓, Button Group ✓, Calendar ✓, Checkbox ✓, Children ✓, Color ✓, Date Range ✓, Date & Time ✓, Email ✓, File ✓, Gallery ✓, Hidden ✓, Icon ✓, Image ✓, Link ✓, Number ✓, Password ✓, Radio ✓, Range ✓, Repeater ✓, Sections ✓, Select ✓, Switch ✓, Tabs ✓, Text ✓, Textarea ✓, Time ✓, URL ✓, WYSIWYG ✓

Still-premium entries (8): Address ✓, Location ✓, Map ✓, Menu ✓, oEmbed ✓, Post Object ✓, Taxonomy ✓, User ✓

Pro-exclusive entries (2): Global Section ✓, Shortcode ✓

Total: 39 picker entries. All present. "WordPress Relational" category tab is present on premium (as expected). The group split did not break premium coverage.

**Result: passed**

### Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "Free site — picker opens with block-padding, icon, link visible (asymmetric proof — three reclassified types present); all eight still-premium types absent"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7.5-1/handoffs/screenshots/checkpoint-01-free-picker-full-list.png"
  - description: "Premium site — full picker list including all 39 entries (coverage-intact proof — three newly-free + eight still-premium + 28 unchanged)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7.5-1/handoffs/screenshots/checkpoint-03-premium-picker-full-list.png"
```

Note: L1 review-fix consolidated the original four-entry block to two entries after the review surfaced that checkpoint-01 ≡ checkpoint-02 (md5 `af30f2e7...`) and checkpoint-03 ≡ checkpoint-04 (md5 `ec092c59...`); the duplicates were deleted and the two distinct screenshots' descriptions merged.

## Phase 3 — Qualitative Audits

### A.1 — Group-narrowing verification: PASS

`rg -n 'compound-fields' --glob '!node_modules' --glob '!dist' --glob '!*.log'` returned:

- `vite-plugins/feature-flags.ts`: lines 13–14 — `compound-fields-free: ['block-padding', 'link']` and `compound-fields-premium: ['address', 'map', 'location']`. Zero hits for standalone `compound-fields:` group key.
- `build-profiles/free.yaml`: lines 32–33 — `compound-fields-free: true`, `compound-fields-premium: false`. No standalone `compound-fields:`.
- `build-profiles/premium.yaml`: lines 31–32 — `compound-fields-free: true`, `compound-fields-premium: true`. No standalone `compound-fields:`.
- `vite-plugins/feature-flags.test.ts`: All references are to `compound-fields-free` or `compound-fields-premium`; comments mentioning `compound-fields` use it in descriptive prose (e.g., "compound-fields split into free + premium halves").
- `src/contexts/FeatureFlagsContext.test.tsx`: lines 15–16 — mock groups updated to `compound-fields-free: true` and `compound-fields-premium: true`.

No remaining production-code hit for the standalone `compound-fields` group key. Split is complete per `refactors-replace` discipline.

### A.2 — YAML migration completeness: PASS

Free plugin directory confirms all three YAMLs present:
```
site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml  (3.8k, Apr 13)
site/web/app/plugins/wp-component-editor/configs/field-types/icon.yaml           (3.5k, Apr 13)
site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml           (3.5k, Apr 13)
```

Pro plugin directory confirms all three absent (`ls` with 2>&1 piped through `rg -v 'No such file'` returned empty).

Git rename audit:
```
R100  site/web/app/plugins/wp-component-editor-pro/configs/field-types/block-padding.yaml  →  site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml
R100  site/web/app/plugins/wp-component-editor-pro/configs/field-types/icon.yaml           →  site/web/app/plugins/wp-component-editor/configs/field-types/icon.yaml
R100  site/web/app/plugins/wp-component-editor-pro/configs/field-types/link.yaml           →  site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml
```

All three show `R100` — `git mv` used correctly, history preserved.

### A.3 — Coverage table parity: PASS

`field-type-coverage.md` rows verified:
- `block-padding`: Tier `free`, Feature group `compound-fields-free`, YAML `free ✅`. Correct.
- `icon`: Tier `free`, Feature group `advanced-ui`, YAML `free ✅`. Correct.
- `link`: Tier `free`, Feature group `compound-fields-free`, YAML `free ✅`, kitchen-sink `✅ (premium) ⚠️ tier-mismatch`. Correct — tier-mismatch marker signals Phase 8.

Preamble updated to "post-Phase-7.5 distribution". Known Gaps section updated to note Phase 7.5 reclassified 3 of 11 back to free, leaving 8 still in pro.

### A.4 — Spec data-model table parity: PASS

`spec.md` topology section heading updated to "after Phase 7.5". Free row (line 140) includes `link, icon, block-padding`. Pro row does not list these three. Follow-up prose (line 143) describes Phase 7.5 reclassification and confirms global-section presence. AC#6 (line 219) updated to reflect post-Phase-7.5 distribution: "Phase 5 moved the original 11 misplaced premium YAMLs... Phase 7.5 reclassified 3 of those... Post-Phase-7.5: 8 premium YAMLs in pro... 29 free-tier YAMLs in free."

### A.5 — Predecessor-scaffolding cleanup: PASS

Discriminator-grep results cross-checked against the generator's classification table:

**Forward-looking hits updated (2):**
- `field-type-coverage.md` Known Gaps section (line 99): updated to reference Phase 7.5 reclassifying 3 of 11 back to free. Correct.
- `spec.md` AC#6 (line 219): updated to post-Phase-7.5 distribution. Correct.

**Historical narrative hits left unchanged (all remaining):**
- All hits in `tasks/ftc-5-1/` handoffs, evaluator results, generator results, documentation results, task-creation-result — left unchanged. Confirmed: these files contain only the original "11 premium" language from when Phase 5 was authored; no edits landed.
- All hits in `tasks/ftc-1-1/`, `tasks/ftc-1-review/`, `tasks/ftc-5-review/`, `progress/session-*.md` — left unchanged.
- `spec.md` line 78 Phase 5 description ("Move 11 premium...") — left unchanged as historical narrative of what Phase 5 did.
- `.context/praxis/specs/active.yaml` Phase 5 description — left unchanged.
- `tasks/ftc-6-1/generator/prompt.md` line 19 — left unchanged as a task prompt's predecessor description.

The generator's classification table matches the actual rg output. Zero historical artefacts mutated.

No forward-looking doc found that still claims "11 premium YAMLs" without the Phase 7.5 qualification.

### A.6 — Feature-flag constants parity: PASS

Per-field constants for the three reclassified types appear in both places:
- `vite-plugins/feature-flags.d.ts`: `declare const __FEATURE_FIELD_BLOCK_PADDING__: boolean` (line 20), `declare const __FEATURE_FIELD_LINK__: boolean` (line 21), `declare const __FEATURE_FIELD_ICON__: boolean` (line 35). All present.
- `vite.config.ts`: `__FEATURE_FIELD_BLOCK_PADDING__: 'true'` (line 47), `__FEATURE_FIELD_LINK__: 'true'` (line 48), `__FEATURE_FIELD_ICON__: 'true'` (line 62). All present.

New group-level constants appear in both places:
- `vite-plugins/feature-flags.d.ts`: `declare const __FEATURE_GROUP_COMPOUND_FIELDS_FREE__: boolean` (line 6), `declare const __FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__: boolean` (line 7). Both present.
- `vite.config.ts`: `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__: 'true'` (line 34), `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__: 'true'` (line 35). Both present.

Both touchpoints updated in lockstep per `feature-flag-constants-live-in-two-places` (weight 2). No TS2304 errors (confirmed by passing type-check).

Old `__FEATURE_GROUP_COMPOUND_FIELDS__` — zero hits in production code (confirmed by passing test suite; the feature-flags.test.ts assertions all reference the new names).

### A.7 — Out-of-scope guard: PASS

`git status --short | rg 'src/components/fields/|\.php|tests/e2e/.*\.spec\.ts'` returned empty. No React component files, PHP files, or Playwright spec files touched.

Test file edits in `src/` (specifically `src/contexts/FeatureFlagsContext.test.tsx`) are in-scope: the mock `groups` object replaced `compound-fields: true` with the two new group keys — a justified call-site update for the group rename. Audit `vite-plugins/feature-flags.test.ts` updates are similarly justified as call-site updates for the group name change and the updated `expectedGroups` array count.

## Phase 3 — Code Quality

**Build-profile semantics**: `compound-fields-free` and `compound-fields-premium` read naturally alongside the existing group names. The naming convention is consistent (`lowercase-kebab-with-suffix` pattern matching `core-fields`, `wordpress-media`, etc.). Sorted correctly within the group block (alphabetical ordering within the compound-fields sub-block). The comment block is comprehensive and accurately describes the google-maps overlap.

**Feature-flag group semantics**: The FIELD_GROUPS edit is minimal — one entry split into two adjacent entries (lines 13–14). No unrelated changes introduced. The mapping is syntactically clean and consistent with the existing format.

**YAML content invariance**: `git diff` on all three migrated YAML files returns empty. The files are byte-identical to their pre-migration content — pure R100 renames with no mid-move edits. The category/label cleanup the generator explicitly deferred to Phase 10 was correctly not applied here.

**Markdown / prose quality**: Coverage table rows follow the existing column format with consistent cell content. The `⚠️ tier-mismatch` marker on `link`'s kitchen-sink column is clear and consistent with the table's annotation style. The spec.md topology prose is coherent and the Phase 7.5 qualification note reads naturally inline with the Phase 5 reference.

**Deviation 1 assessment**: The coverage table Phase 5/Phase 6 YAML-location gap fix is correctly classified as bounded (`pre_approved: true, budget_counted: false`). The corrected rows (`free ❌ (should be pro)` → `pro ✅` for address/map/location/post-object/taxonomy/user/menu/oembed, `missing ❌` → `pro ✅` for global-section) are straightforward one-cell corrections in a single file that were factually stale after ftc-5-1 and ftc-6-1 had already moved those files. The address/map/location Feature group column update from `compound-fields` → `compound-fields-premium` is a direct consequence of the group split, not a separate deviation.

## Findings

No Critical, High, Medium, or Low findings.

All seven A.1–A.7 audits passed. No out-of-scope edits. No stale cross-source references in forward-looking docs. No historical artefact mutations. No missing two-place constant updates. No content changes in migrated YAMLs.

## Verdict

```yaml
verdict: pass
iteration: 1
```

**Rationale**: All five validations (type-check, lint, test, build, lint-config-field-types) passed. Browser phase passed on both sites — the load-bearing asymmetric pair confirmed the reclassification landed correctly (free site shows block-padding/icon/link, eight still-premium types absent) and premium coverage is intact (all 39 entries present). All seven qualitative audits passed. Zero findings at any severity. The four interlocking surfaces (group split, two-place constants, YAML migration, cross-source docs) are each complete and consistent.
