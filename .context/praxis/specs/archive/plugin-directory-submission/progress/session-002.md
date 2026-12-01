## Session 2 - 2026-10-02

### Task: pds-1-2 - Gate the Global Sections upsell tab (and its strings) out of the free build entirely
**Status**: passed
**Complexity**: 2hr

### What was done

The Global Sections tab and its upsell strings have been gated out of the free build using the existing compile-time feature flag `__FEATURE_FIELD_GLOBAL_SECTION__`. The `TabsTrigger` and `TabsContent` for `global-sections` in `ComponentSelectorModal.tsx` are now wrapped with `__FEATURE_FIELD_GLOBAL_SECTION__ &&`, ensuring the free build's Rollup passes eliminate both JSX sites, the `GreyedOutTab` import, and all associated upsell copy.

The upsell strings (`globalSectionsUpsellDescription`, `installProCta`, `learnMoreLabel`, and the hardcoded URL `https://example.com/section-editor-kit-pro`) were moved from the shared `src/strings/editor.ts` module into a new, feature-gated module `src/strings/upsell.ts` exporting `upsellStrings`. This ensures they are tree-shaken entirely from the free bundle since object properties are never eliminated by Rollup. The `// GreyedOutTab` group comment in `editor.ts` was removed, as it no longer served any purpose.

Files changed in the implementation:
- `src/components/ComponentSelectorModal.tsx` — added `__FEATURE_FIELD_GLOBAL_SECTION__ &&` guards before `TabsTrigger` and `TabsContent`; now imports and reads `upsellStrings` only within the gated branch.
- `src/components/GreyedOutTab.tsx` — removed import from `editorStrings` and now reads `learnMoreLabel` from `upsellStrings` instead.
- `src/strings/editor.ts` — removed the three moved keys (`globalSectionsUpsellDescription`, `installProCta`, `learnMoreLabel`) and the `// GreyedOutTab` comment; removed `GreyedOutTab` from the header consumer list.
- `src/strings/upsell.ts` — new file; exports `upsellStrings` object with the four moved elements.

The flag already exists in two places per the established pattern: `vite-plugins/feature-flags.d.ts:36` (type-check) and `vite.config.ts:63` (Vitest and premium build). The free profile folds it via `build-profiles/free.yaml:40` (`global-sections: false`), so no new constant was introduced.

### Implementation Details

Both the generator and evaluator confirmed the complete absence of the upsell strings from the free build. The free `dist/` filename changed from `main-Bv2AQ_Va.js` to `main-9AKGdIvh.js` (and CSS from `main-IbUw00KU.css` to `main-C83RmHQT.css`), reflecting the tree-shaking of the gated code. The premium build's `main-*.js` changed from `main--Y195Chw.js` to `main-K6ha-wfG.js` but remains functionally unchanged: the Global Sections tab still renders, `GreyedOutTab` still appears when the pro plugin is inactive or `globalSectionsEnabled` is false.

Hard-gate sweep (verbatim output from the evaluator):

```
sweep-done
```

The free bundle contained zero instances of `Install Section Editor Kit Pro`, `GreyedOutTab` (outside the gated source text in maps), `globalSectionsUpsellDescription`, `installProCta`, `learnMoreLabel`, or `learnMoreUrl` after compilation. Premium regression guard confirmed `GreyedOutTab` is still present in the premium build at `site/web/app/plugins/section-editor-kit-pro/dist/assets/main-K6ha-wfG.js`, confirming the upsell remains available to premium users.

### Validations

- Type-check: exit=0
- Lint: exit=0
- Test (full suite): exit=0 (135 files, 2123 tests passed)
- Build (free): exit=0
- Build (premium): exit=0

### Map Residue and Inventories

The free `.map` file (`main-9AKGdIvh.js.map`) still carries premium source content through `sourcesContent`, with residual tokens from three modules:
- `src/lib/migrations/failures.ts` — comment containing `section-editor-kit-pro`
- `src/hooks/useMigrationFailureDrain.ts` — comment containing `section-editor-kit-pro`
- `src/components/ComponentSelectorModal.tsx` — the gated branch's source text containing `GreyedOutTab` and the import statement

The source maps are deleted entirely by pds-3-1 (the packaging step); no unrelated comments were edited.

The pro-only identifiers inventory (for the pds-3-2 denylist) collected 60 distinct identifiers present in the premium build but absent from the free build, including component names (`MassMigrationPage`, `GreyedOutTab`, `UsageListPopup`), string objects (`massMigrationStrings`, `upsellStrings`), REST fields (`pending_changes`, `affected_pages`, `usage_count`, `edit_url`, `is_global`), and migration-engine terms (`scopeHandle`, `orphaned`, `rulesCouldNotBeEvaluated`, `preflightError`).

The placeholder-host inventory identified exactly two hits in the free bundle (both in `main-9AKGdIvh.js`):
1. `linkUrlPlaceholder: "https://example.com"` at line 7316 — input placeholder text from `src/strings/fields.ts`, rendered as the LinkField URL input placeholder (not a followable link, classified `input-placeholder`).
2. `new URL(url, "http://example.com").search.substring(1)` at line 19685 — base URL for relative-URL parsing in bundled `@wordpress/api-fetch` library code (classified `parse-base`).

The upsell `learnMoreUrl` (`https://example.com/section-editor-kit-pro`) was the only `link`-class literal and is now absent from the free bundle.

### Lessons Applied

**`feature-flag-constants-live-in-two-places`** — The `__FEATURE_FIELD_GLOBAL_SECTION__` flag already exists in both required locations (type-check ambient declaration and Vitest/build define block), and the free profile folds it via the established `build-profiles/free.yaml` mechanism. No new constant was introduced, so neither the type-check surface nor the build-config surface needed edits. The type-check and Vitest gates both confirm the flag resolves correctly and folds to `false` in the free build.

**`bundle-rebuild-precondition-for-typescript-regressions`** — Both profiles were rebuilt after source edits and the result was evaluated from the emitted bundles, not assumed from the source: the free `main-*.js` hash changed from `Bv2AQ_Va` to `9AKGdIvh`, the hard-gate sweep returned `sweep-done` (confirming zero upsell residue), and `GreyedOutTab` remains present in the premium bundle. The sweep covers all free chunks, not just `main-*`, so island chunks are covered by the evidence.

**`test-failures-never-out-of-scope`** — All five validation gates (type-check, lint, test, build:free, build:premium) exited 0 before handoff. No test files were modified because no test reads the moved string keys through `editorStrings`; the existing `ComponentSelectorModal — Global Sections tab` and `GreyedOutTab.test.tsx` blocks pass unchanged.

### Assumption Validation Log Audit

The pds-1-2 work does not affect any row in the Assumption Validation Log. All seven assumptions (A1–A7) are either scoped to later phases or unrelated to the upsell gating:

- **A1** (WP_Filesystem for config/templates) — Phase 2 evidence, not this task.
- **A2** (Custom page template render) — Phase 2 evidence, not this task.
- **A3** (Guarded page.php edit) — Phase 2 evidence, not this task.
- **A4** (Two self-contained sections) — Phase 2 evidence, not this task.
- **A5** (Marketing/docs sites live) — Deferred to Phase 6 (pds-6-1); the spec planning decision D1 moves this out of Phase 1 entirely. Not affected by pds-1-2.
- **A6** (PCP REST/nonce annotations) — Phase 5 evidence (pds-5-2), not this task.
- **A7** (Un-minified source-in-plugin) — Build capability, validated at Phase 6 human review. Not affected by pds-1-2.

No AVL rows were updated.

### Coordination Notes

COORDINATION-NOTE (closed: pds-3-1): [pds-1-2 → pds-3-1] free dist/*.map — sourcesContent still carries premium tokens (modules: src/lib/migrations/failures.ts, src/hooks/useMigrationFailureDrain.ts, src/components/ComponentSelectorModal.tsx); package:free must strip every .map and every sourceMappingURL comment (deferred: maps are removed at packaging, Phase 3). (resolved: pds-3-1 — all 33 .map files stripped and 33 sourceMappingURL comment lines removed; evaluator: unzip -Z1 | rg '\.map$' and rg -uu -F sourceMappingURL over the extract both returned no hits, with a positive control)

COORDINATION-NOTE (closed: pds-3-2): [pds-1-2 → pds-3-2] check:package denylist — pro-only identifiers recorded in tasks/pds-1-2/handoffs/generator-result-1.md (section "Pro-only identifiers"); the denylist's migration-engine entries come from this list (deferred: the checker is authored in Phase 3). (resolved: pds-3-2 — premium-denylist built from the pds-1-2 list: Tier A loads all 64 names, whole-identifier, over dist/**/*.{js,css}; Tier B 9 substring tokens over every text file outside third-party vendor; 5 exact-line allowlist entries each reasoned in the generator handoff; GlobalSectionsTab/GlobalSectionField deliberately excluded; evaluator: independent rg -uu sweeps returned exactly the 5 allowlisted Tier B lines and 0 Tier A hits, and 12 mutations fired premium-denylist or its co-failures as expected)

COORDINATION-NOTE (closed: pds-3-2): [pds-1-2 → pds-3-2] check:package placeholder-URL rule — legitimate placeholder-host hits in the free compiled JS (input placeholders, URL-parse bases; see "Placeholder-host inventory" in the same handoff) need allowlist entries so the rule does not fire on them (deferred: the checker is authored in Phase 3). (resolved: pds-3-2 — placeholder-urls is URL-shaped with two allowlisted bundle shapes, linkUrlPlaceholder "https://example.com" and new URL(url, "http://example.com") at main-D5rPvyjM.js:7316 and :19685; evaluator: independent URL-shape sweep returned exactly those two plus section-editor-kit.php:31, and the two shapes stayed quiet in check:package)

Self-grep verification: `rg -n 'COORDINATION-NOTE \(open\)' /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/progress/session-002.md` returned 3 matches (3 open notes carried).

### Next action

The upsell gating is complete and verified absent from the free build. pds-1-3 (font bundling and Google Fonts CDN removal) and pds-1-2 are independent; both proceed in parallel. pds-1-4 (PHP compliance sweep) runs after both and depends on their completion. Phase 1 will conclude with a phase review (pds-1-review) across all compliance tasks before moving to Phase 2 (first-run install).
