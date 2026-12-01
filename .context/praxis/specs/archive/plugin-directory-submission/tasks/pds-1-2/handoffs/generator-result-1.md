# Generator Result: pds-1-2 (iteration 1)

## What was implemented

The Global Sections tab (trigger and content) in `ComponentSelectorModal` is now gated behind the existing compile-time flag `__FEATURE_FIELD_GLOBAL_SECTION__`, in front of the unchanged runtime `!isGlobalSectionEditContext` guard. The free profile folds the flag to `false`, so Rollup eliminates both JSX sites, the `GreyedOutTab` import and the upsell copy. Premium behaviour is unchanged: the flag is `true`, so the tab still renders and the `GreyedOutTab` fallback still appears when the pro plugin is inactive or `globalSectionsEnabled` is false.

The upsell copy was moved out of the shared `editorStrings` object (object properties are never tree-shaken) into a new module `src/strings/upsell.ts` exporting `upsellStrings` with `globalSectionsUpsellDescription`, `installProCta`, `learnMoreLabel` and `learnMoreUrl` (the previously hardcoded `https://example.com/section-editor-kit-pro` literal). The `// GreyedOutTab` group comment moved out with `learnMoreLabel` and was not carried anywhere the free build keeps. I also dropped `GreyedOutTab` from the `editor.ts` file-header consumer list since it no longer consumes anything from that module. `ComponentSelectorModal.tsx` imports `upsellStrings` and reads it only inside the gated branch; `GreyedOutTab.tsx` reads `learnMoreLabel` from it. Both are dropped from the free build.

Flag touchpoints confirmed (no new constant introduced): `vite-plugins/feature-flags.d.ts:36` (ambient), `vite.config.ts:63` (`define`, `'true'` for Vitest and premium), `build-profiles/free.yaml:40` (`global-sections: false`) folding through `vite-plugins/feature-flags.ts`. Gating precedent matches `src/App.tsx:90` and the `GlobalSectionsTab` lazy const in the same file.

Tests: no test reads the three moved keys through `editorStrings` (`rg -n 'globalSectionsUpsellDescription|installProCta|learnMoreLabel' src` showed only the three source consumers), so the existing `ComponentSelectorModal — Global Sections tab` block and `GreyedOutTab.test.tsx` pass unchanged. The flag-false path is not unit-testable; the free-bundle sweep below is the acceptance evidence.

### Step 0: baseline rows assigned to pds-1-2

`pcp-baseline.md` dispositions **zero** rows `fix:pds-1-2` (tally table: `fix:pds-1-2 | 0 | 0`; Plugin Check 2.1.0 does not detect the free-build upsell strings, section 6 item 4). Nothing from the baseline was assigned to this task, so no resolution table rows exist.

| Baseline ID | Finding | Resolved by | Evidence |
|---|---|---|---|
| (none assigned) | n/a | n/a | `pcp-baseline.md` section 4 disposition tally: `fix:pds-1-2` = 0 rows |

## Files changed

- `/data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx` — `__FEATURE_FIELD_GLOBAL_SECTION__ &&` added before both the `TabsTrigger` and `TabsContent` for `global-sections`; `GreyedOutTab` call site reads `upsellStrings.*` (incl. `learnMoreUrl`); added `upsellStrings` import
- `/data/projects/wp-component-editor/src/components/GreyedOutTab.tsx` — `learnMoreLabel` now read from `upsellStrings` (import swap only)
- `/data/projects/wp-component-editor/src/strings/editor.ts` — removed `globalSectionsUpsellDescription`, `installProCta`, `learnMoreLabel` and the `// GreyedOutTab` group comment; removed `GreyedOutTab` from the header consumer list
- `/data/projects/wp-component-editor/src/strings/upsell.ts` — NEW; `upsellStrings` object

## Acceptance evidence

Gate exit codes (type-check, lint, test, build:free, build:premium):

```
tc=0
lint=0
test=0     (135 files, 2123 tests passed)
free=0
prem=0
```

Free `main-*.js` filename: before `main-Bv2AQ_Va.js`, after `main-9AKGdIvh.js` (free CSS also moved `main-IbUw00KU.css` to `main-C83RmHQT.css`). Premium `main-*.js`: before `main--Y195Chw.js`, after `main-K6ha-wfG.js`.

Hard-gate sweep (verbatim output):

```
sweep-done
```

Premium regression guard (`rg -F -l 'GreyedOutTab' site/web/app/plugins/section-editor-kit-pro/dist/assets -g '!*.map'`):

```
site/web/app/plugins/section-editor-kit-pro/dist/assets/main-K6ha-wfG.js
```

### Map residue inventory (for pds-3-1)

Free `*.map` is a single file, `main-9AKGdIvh.js.map`. Walked `sources`/`sourcesContent` for the four tokens:

| Source module | Tokens found |
|---|---|
| `src/lib/migrations/failures.ts` | `section-editor-kit-pro` (comment) |
| `src/hooks/useMigrationFailureDrain.ts` | `section-editor-kit-pro` (comment) |
| `src/components/ComponentSelectorModal.tsx` | `GreyedOutTab` (the gated branch's source text, `import` and JSX) |

`src/strings/editor.ts` no longer appears (its `GreyedOutTab` mentions were removed by this task). `src/strings/upsell.ts` and `GreyedOutTab.tsx` are not in the free map at all. `Install Section Editor Kit Pro` and `example.com/section-editor-kit-pro` have no map hits. All maps are deleted by pds-3-1; no unrelated comments were edited.

### Pro-only identifiers (for pds-3-2 denylist)

Method: Node snippet collected `/\b[A-Za-z_$][A-Za-z0-9_$]{5,}\b/` tokens from `section-editor-kit-pro/dist/assets/*.js` and from the free `section-editor-kit/dist/assets/*.js` (maps excluded) and took pro minus free: 392 raw. I then hand-filtered to premium-meaningful names (component, hook, island-entry and module names, REST/data-field fragments, BEM class fragments, migration-engine identifiers, upsell strings), dropping content-hash chunk-ref tokens (`B3JfeIbm`...), generic English words from comments (`absent`, `strongest`...), CSS-in-JS property names (`marginBottom`...), local handler/state names (`setPopupOpen`, `handleAccept`...) and library glyph imports (`TriangleAlert`, `ExternalLink`, `DialogFooter`). All 60 names below were confirmed present in the raw diff programmatically.

- Components / modules / island entries: `MassMigrationPage`, `MassMigrationPendingChangeList`, `MassMigrationPreviewDialog`, `PendingChangeRow`, `ScopeHandleSelect`, `SectionUsageList`, `SectionsListUsageButton`, `UsageListPopup`, `DeleteWithUsageDialogue`, `RowActions`, `GreyedOutTab`, `massMigrationAdmin`, `globalSectionsList`, `sectionUsageList`, `sectionsListUsageButton`
- String objects: `massMigrationStrings`, `globalSectionsListStrings`, `sectionUsageListStrings`, `sectionsListStrings`, `upsellStrings`
- Hooks / functions: `useGlobalSectionOrphanReconciliation`, `mountIsland`, `mountIslands`, `collectFromSections`, `collectFromValues`, `deriveInitialEditValue`, `formatFailureReason`, `getEditAffordance`, `renderInlineEditor`, `isGlobalSectionEditContext`
- REST path fragments / payload fields / PHP-localised globals: `CATALOGUE_ENDPOINT`, `popupEndpoint`, `pending_changes`, `affected_pages`, `usage_count`, `section_path`, `edit_url`, `is_global`, `value_override`, `content_types`, `wcpMassMigration`, `sekGlobalSectionsRow`, `sekSectionsListRow`
- BEM class fragments: `dialog__delete`, `migration__apply`, `migration__accept`, `list__loading`
- Migration-engine: `scopeHandle`, `scopeType`, `scopeKind`, `proposedShape`, `proposedValues`, `orphaned`, `rulesCouldNotBeEvaluated`, `preflightError`, `previewChange`
- Upsell / Pro-CTA strings: `globalSectionsUpsellDescription`, `installProCta`, `learnMoreLabel`, `learnMoreUrl`, `previewMigrationsLabel`, `rebuildIndexLabel`, `deleteAnywayLabel`, `applyAllLabel`

Caveat for pds-3-2: this is the pro-minus-free difference of this build only; names that the free build also keeps (for example shared `editorStrings` keys) are correctly absent, and `isGlobalSectionEditContext`, `upsellStrings`, `GreyedOutTab` and the three moved string keys are in the list precisely because this task removed them from free.

### Placeholder-host inventory (for pds-3-2 allowlist)

Command: `rg -n -o -g '!*.map' '.{0,40}(localhost|example\.(com|invalid)).{0,40}' site/web/app/plugins/section-editor-kit/dist`. Two hits in total (confirmed with `rg -c`: 2), both in `dist/assets/main-9AKGdIvh.js`; none in any other chunk or the CSS. There are no `localhost` or `example.invalid` hits.

| File:line | Text | Class | Origin / note |
|---|---|---|---|
| `dist/assets/main-9AKGdIvh.js:7316` | `linkUrlPlaceholder: "https://example.com",` | `input-placeholder` | `src/strings/fields.ts:111`, rendered as the `placeholder` of the LinkField URL input (`LinkField.tsx:190`); not a followable link |
| `dist/assets/main-9AKGdIvh.js:19685` | `new URL(url, "http://example.com").search.substring(1)` | `parse-base` | `@wordpress/api-fetch` `getQueryString()` bundled library code; base for relative URL parsing only |

No `link`-class hit remains. The upsell `learnMoreUrl` (`https://example.com/section-editor-kit-pro`) was the only `link`-class literal and is gone from the free build (it no longer appears in the sweep above). Allowlist entries needed in the checker: the exact `linkUrlPlaceholder` placeholder form and the api-fetch `getQueryString` parse-base form (the latter is path-independent library code; match on the `new URL(url, "http://example.com")` shape rather than a chunk filename, since the hash changes).

## Deviations

None.

In-scope fix (not a deviation): removed the `GreyedOutTab` entry from the `editor.ts` header consumer list, because the module no longer holds any `GreyedOutTab` strings and a stale mention would ship into the map and mislead.

## Coordination notes

- Hand-off to pds-3-1: the free `.map` still carries the gated `ComponentSelectorModal.tsx` source (token `GreyedOutTab`) plus the two migration comments; all rely on pds-3-1 deleting every `.map`.
- Hand-off to pds-3-2: the denylist and placeholder allowlist inventories above are the inputs; the denylist is hash-agnostic by construction (identifier names only).
- Premium `main-*.js` filename changed (`main--Y195Chw.js` to `main-K6ha-wfG.js`) because `ComponentSelectorModal`/strings changed; any later task that rebuilds both profiles must expect the rebuilt names.
- `dist/` is gitignored, so no built artefacts appear in `git status`; only the four source files above are modified or new.

## Lessons applied

- `feature-flag-constants-live-in-two-places`: confirmed `__FEATURE_FIELD_GLOBAL_SECTION__` already exists in `vite-plugins/feature-flags.d.ts` (type-check) and the `vite.config.ts` `define` block (Vitest/build), and that the free profile folds it via `build-profiles/free.yaml`; introduced no new constant, so neither touchpoint needed edits. type-check and Vitest both green confirm the references resolve.
- `bundle-rebuild-precondition-for-typescript-regressions`: rebuilt both profiles after editing and judged the result from the emitted bundles, not the source: free `main-*.js` hash changed (`Bv2AQ_Va` to `9AKGdIvh`), the four-token sweep is empty on free, and `GreyedOutTab` is still present in the premium bundle. The sweep covers all free chunks, not just `main-*`, so the island-chunk caveat is covered.
- `test-failures-never-out-of-scope`: all five gates (tc, lint, test, build:free, build:premium) exited 0 before handoff; there were no red gates to carry or classify.
