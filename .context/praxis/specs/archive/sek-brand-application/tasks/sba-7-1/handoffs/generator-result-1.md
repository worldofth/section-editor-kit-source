# Generator Result — sba-7-1 (Voice Violation Closure Over the Stores)

## What was implemented

Closed the brand's terminology-violation list over the ten Phase 3 string stores: the "component" family moved to section vocabulary, "Content Types" moved to post-type vocabulary (unhyphenated "Post Types" everywhere), the last sanctioned "WP Component Editor" survivor renamed to "Section Editor Kit Pro", and em dashes left user-facing prose (replaced with colons per voice.yaml's three-beat rule). Terminology and punctuation only — sentence structure, register, and tone were left as-is per the prompt's scope boundary; sba-7-2 owns the expressive rewrite.

Per Step 0, I re-read the highest-numbered (and only) `generator-result-1.md` for sba-3-1, sba-3-2, and sba-3-3 in full before any edit, confirming the store shapes, the exact routing markers ("routed to Phase 7 (sba-7-1)"), and the byte-pinned `ConfigFileManagerTest.php` prefix assertions that must NOT change (they carry no em dash and are untouched by this task, confirmed still intact).

Per Step 1, I ran the four live-grep families against the ten stores before any edit (not trusting the prompt's advisory line numbers), and re-ran the same four sweeps plus the two orphan/wire-contract sweeps after all edits landed (Step 7). All sweeps are clean; see the sweep table below.

### (a) Full sweep table

Legend: `fix` = value/key changed · `keep-glyph` = em dash retained as a pre-approved visual separator · `exempt-code-surface` = React component name / file-path / internal navigational comment, not brand prose · `already-clean` = no violation.

**Family A — "component" → section vocabulary**

| Candidate (file:line) | Disposition | Reason |
|---|---|---|
| `Strings.php` (free) `noConfigFoundForPostType()` "No component editor configuration found…" | fix (discovered) | Not named in the prompt's inventory; surfaced by the live `component` sweep. Minimal term swap: "component editor configuration" → "section editor configuration", sentence structure unchanged. |
| `cli/lib/strings.js` `usage` block "Scaffold a new section component" | fix | → "Scaffold a new section" |
| `cli/lib/strings.js` `addSectionUsage` "Scaffold a new section component (YAML config…)" | fix | → "Scaffold a new section (YAML config…)" |
| `editor.ts:29` `addComponentLabel: 'Add Component'` | fix (rename + value) | → `addASectionLabel: 'Add a section'` (ddp-05 exact form). Key-collision deviation — see Deviations. |
| `editor.ts:38` `inlineSectionTooltip` "…stored in this component…" | fix (Family A + D combined) | → "…stored in this section…"; em dash removed in the same edit per the prompt's explicit instruction. |
| `editor.ts:56` `addComponentDialogDescription: 'Choose a component to add to your page.'` | fix (rename + value) | → `addSectionDialogDescription: 'Choose a section to add to your page.'` |
| `editor.ts:62` `noComponentsFound: 'No components found'` | fix (rename + value) | → `noSectionsFound: 'No sections found'` |
| `editor.ts:63` `componentPreviewAlt: 'Component preview'` | fix (rename + value) | → `sectionPreviewAlt: 'Section preview'` |
| `editor.ts:68` `installProCta: 'Install WP Component Editor Pro'` | fix (value; Family C) | → `'Install Section Editor Kit Pro'`; routing comment removed (this task IS the routing target). |
| `editor.ts:111` `insertComponentAt` template `Insert component at position ${n}` | fix (rename + value) | → `insertSectionAt`, `` `Insert section at position ${n}` `` |
| `editor.ts:112` `addComponentText: 'Add component'` | fix (rename + value) | → `addSectionText: 'Add a section'` |
| `editor.ts:130` `toggleComponentAria` template `Toggle ${label} component` | fix (rename + value) | → `toggleSectionAria`, `` `Toggle ${label} section` `` |
| `editor.ts:131` `addComponentAria` template `Add ${label} component` | fix (rename + value) | → `addSectionAria`, `` `Add ${label} section` `` |
| `editor.ts:134` `searchComponentsPlaceholder: 'Search components...'` | fix (rename + value) | → `searchSectionsPlaceholder: 'Search sections...'` |
| `editor.ts:135` `searchComponentsAria: 'Search components'` | fix (rename + value) | → `searchSectionsAria: 'Search sections'` |
| `editor.ts:146` `noComponentsAddedYet: 'No components added yet'` | fix (rename + value) | → `noSectionsAddedYet: 'No sections added yet'` |
| `editor.ts` header doc comment + all `// ComponentX` section-marker comments (lines 2–7, 16, 34, 38, 45, 48, 55, 58, 130, 135, 141, 143) | exempt-code-surface | Name the React component consumers (`ComponentCard`, `ComponentSelectorModal`, …) — code surface, explicitly exempt per voice.yaml. |
| `fields.ts` header comment + `SectionPickerField` cross-module-import comment (lines 2–3, 8–9) | exempt-code-surface | Same — React component names / directory paths in comments. |
| `validation.ts:7` comment referencing `src/components/SaveValidator.tsx` | exempt-code-surface | File path, not prose. |
| `admin/section-usage-list/strings.ts:12`, `admin/global-sections-list/strings.ts:12-13`, `admin/mass-migration/strings.ts:16,118` (comments) | exempt-code-surface | All reference `UsageListPopup` / the owning React component, or the CSS-class-helper carve-out — code surface. |

**Family B — "Content Types" → post-type vocabulary**

| Candidate (file:line) | Disposition | Reason |
|---|---|---|
| `Strings.php` (pro) `massMigrationDescription()` "…section or content type…" | fix | → "…section or post type…" |
| `mass-migration/strings.ts:32` `contentTypeTabLabel: 'Content Type'` | fix (rename + value) | → `postTypeTabLabel: 'Post Type'` |
| `mass-migration/strings.ts:33-34` `scopeHandleFieldLabel` content-type branch "Content type handle:" | fix (value only) | → "Post type handle:"; the `'section' \| 'content-type'` param type is unchanged (wire contract). |
| `mass-migration/strings.ts:119-120` `scopeHandleAriaLabel` → "Content type handle" | fix (value only) | → "Post type handle" |
| `mass-migration/strings.ts:121-122` `scopeHandlePlaceholder` → "Select a content type…" | fix (value only) | → "Select a post type…" |
| `mass-migration/strings.ts:123-124` `scopeHandleLoadingPlaceholder` → "Loading content types…" | fix (value only) | → "Loading post types…" |
| `mass-migration/strings.ts:125-128` `scopeHandleEmptyMessage` content-type branch "No content types found — check the theme configuration." | fix (value; Family B + D combined) | → "No post types found: check the theme configuration." |
| `mass-migration/strings.ts:129-132` `scopeHandleErrorMessage` content-type branch "Could not load content type list…" | fix (value only) | → "Could not load post type list; using free-text input." |
| `mass-migration/strings.ts:133` `scopeHandleErrorInputPlaceholder` ('e.g. hero' / 'e.g. page') | already-clean | No content-type wording present; untouched. |
| `Strings.php` (free) `contentTypesLabel()` "Content Types" | fix (rename + value) | → `postTypesLabel()`, "Post Types" (feeds submenu title + list h1). |
| `Strings.php` (free) `noContentTypeConfigsFound()` "No content type configs found." | fix (rename + value) | → `noPostTypeConfigsFound()`, "No post type configs found." |
| `Strings.php` (free) `createNewContentType()` / `editContentType()` | fix (rename + value) | → `createNewPostType()` "Create New Post Type", `editPostType()` "Edit Post Type" |
| `Strings.php` (free) `postTypesDirectoryLabel()` "Post-Types Directory" | fix (value only, no key rename) | → "Post Types Directory" (hyphenation normalisation per the prompt's explicit instruction) |
| `Strings.php` (free) doc comments "Shared by the … Content Types …" / "Sections / Content Types list tables" (6 comment sites) | fix (comment accuracy) | Updated to "Post Types" for internal-doc accuracy; not user-facing but directly describes the renamed methods. |
| `AdminPages.php` call sites (`registerMenu()` submenu ×2, `renderContentTypesPage()` h1, `renderContentTypesPage()` empty-state, `renderEditorPage()` ternary) | fix (call-site update) | All 5 call sites updated to the renamed `Strings::` methods. |
| Wire-contract surfaces: TS `'section' \| 'content-type'` discriminator, `/sek/v1/usage/content-types-ranked`, `content-type=` query param, `sek-mass-migration__content-type-select-*` CSS classes, `sek-config-content-types` menu slug | exempt-wire-contract | Explicitly out of scope per the prompt's Wire-contract exemption; verified UNCHANGED by Step 7 sweep 5 (25 hits, all wire-contract surfaces). |

**Family C — WCE reconcile-and-verify**

| Candidate | Disposition | Reason |
|---|---|---|
| `editor.ts:68` `installProCta` | fix | The one expected fix, per the prompt. |
| Full-store sweep for `WCE`/`WP Component Editor` | already-clean (verified) | Zero hits after the fix (Step 7 sweep 3, exit=1). The Phase 2 rename already moved admin titles to SEK. |

**Family D — em-dash removal**

| Candidate | Disposition | Reason |
|---|---|---|
| `editor.ts:38` `inlineSectionTooltip` | fix | Prose; colon. Combined with Family A. |
| `fields.ts:32` `googleMapsKeyMissing` | fix | Prose; colon. |
| `mass-migration/strings.ts:81` `invalidJsonError` | fix | Prose; colon. |
| `mass-migration/strings.ts:107` `errorFragmentBannerText` | fix | Prose; colon. |
| `mass-migration/strings.ts:108` `preflightErrorMessage` | fix | Prose; colon. |
| `mass-migration/strings.ts:125-128` `scopeHandleEmptyMessage` both branches | fix | Prose; colon on both the section and post-type branch. |
| `Strings.php` (free) `couldNotWriteSekYml()` | fix | Prose; colon. Routing-comment removed (task IS the target). |
| `Strings.php` (free) `fieldTypeParseError()` / `fieldTypeSchemaError()` | fix | `%s — %s` → `%s: %s` per the prompt's explicit sanction. |
| `Strings.php` (free) `duplicateSectionHandle()` | fix | "…in theme — "…" → "…in theme: "…" |
| `cli/lib/strings.js` `bladeSectionTemplate()` | fix | Generated Blade file content; "…section — edit fields…" → "…section: edit fields…" |
| `editor.ts:84` `emptyValueGlyph: '—'` | keep-glyph | Pre-approved by the plan; standalone visual placeholder, no surrounding clause. |
| `mass-migration/strings.ts:102` `titleRuleSeparator: ' — '` | keep-glyph | Pre-approved; title/rule visual separator in the preview dialog. |
| `fields.ts:126` `menuLocationsSuffix` `` `— ${locations}` `` | keep-glyph | Pre-approved; leading-dash location suffix, no surrounding clause. |
| Every remaining `—` hit across all ten stores (~55 sites) | exempt-code-surface | All are code comments (module headers, section-marker banners, inline notes) — not rendered/rendered-prose. Verified via Step 7 sweep 2; none is inside a returned string literal. |

### (b) Old-key → new-key rename map

| Old key/method | New key/method | Store | Consumer count |
|---|---|---|---|
| `addComponentLabel` | `addASectionLabel` (**deviation** — see below) | `src/strings/editor.ts` | 2 (`AddComponentButton.tsx` default label, `ComponentSelectorModal.tsx` dialog title) |
| `addComponentDialogDescription` | `addSectionDialogDescription` | `src/strings/editor.ts` | 1 (`ComponentSelectorModal.tsx`) |
| `noComponentsFound` | `noSectionsFound` | `src/strings/editor.ts` | 1 (`ComponentSelectorModal.tsx`) |
| `componentPreviewAlt` | `sectionPreviewAlt` | `src/strings/editor.ts` | 1 (`ComponentSelectorModal.tsx`) |
| `insertComponentAt` | `insertSectionAt` | `src/strings/editor.ts` | 2 (`InsertionPoint.tsx` ×2 call sites) |
| `addComponentText` | `addSectionText` | `src/strings/editor.ts` | 1 (`InsertionPoint.tsx`) |
| `toggleComponentAria` | `toggleSectionAria` | `src/strings/editor.ts` | 2 (`ComponentListItem.tsx`, `ComponentGridItem.tsx`) |
| `addComponentAria` | `addSectionAria` | `src/strings/editor.ts` | 2 (`ComponentListItem.tsx`, `ComponentGridItem.tsx`) |
| `searchComponentsPlaceholder` | `searchSectionsPlaceholder` | `src/strings/editor.ts` | 1 (`ComponentSearch.tsx`) |
| `searchComponentsAria` | `searchSectionsAria` | `src/strings/editor.ts` | 1 (`ComponentSearch.tsx`) |
| `noComponentsAddedYet` | `noSectionsAddedYet` | `src/strings/editor.ts` | 1 (`ComponentList.tsx`) |
| `contentTypeTabLabel` | `postTypeTabLabel` | `src/admin/mass-migration/strings.ts` | 1 (`MassMigrationPage.tsx`) |
| `Strings::contentTypesLabel()` | `Strings::postTypesLabel()` | `section-editor-kit/includes/Strings.php` | 3 (`AdminPages.php`: `registerMenu()` ×2, `renderContentTypesPage()` h1) |
| `Strings::noContentTypeConfigsFound()` | `Strings::noPostTypeConfigsFound()` | `section-editor-kit/includes/Strings.php` | 1 (`AdminPages.php::renderContentTypesPage()`) |
| `Strings::createNewContentType()` | `Strings::createNewPostType()` | `section-editor-kit/includes/Strings.php` | 1 (`AdminPages.php::renderEditorPage()` ternary) |
| `Strings::editContentType()` | `Strings::editPostType()` | `section-editor-kit/includes/Strings.php` | 1 (`AdminPages.php::renderEditorPage()` ternary) |

React component NAMES and filenames (`ComponentCard.tsx`, `ComponentSelectorModal.tsx`, `AddComponentButton.tsx`, etc.) do NOT rename — code surface, explicitly exempt, confirmed unchanged.

### (c) Per-surface test-update list

**Vitest** (16 files, ~85 changed assertions/props):

| File | Changed literals |
|---|---|
| `src/components/ComponentSearch.test.tsx` | 4 (`Search components...` / `Search components` → sections, placeholder + aria) |
| `src/components/InsertionPoint.test.tsx` | 9 assertions (`Insert component at position N` → section, `Add Button component` → section) + 1 new `within(dialog)` scoping fix for the `Add a section` collision (see Deviations) |
| `src/components/ComponentSelectorModal.test.tsx` | 17 (dialog title, 9× placeholder, empty-state text, alt text, 2× `/add hero section component/i` → `/add hero section section/i`, 2× `/install wp component editor pro/i` → `/install section editor kit pro/i`) |
| `src/components/AddComponentButton.test.tsx` | 5 (button name/text ×4, dialog description ×1) |
| `src/components/ComponentList.test.tsx` | 4 (`No components added yet` ×3, `Add Component` ×1) |
| `src/components/ConfigEditorRecursiveNesting.integration.test.tsx` | 16 (`Add Component` button-name assertions; test titles/inline comments left as descriptive prose, not assertions) |
| `src/components/fields/SectionsField.test.tsx` | 4 (`No components added yet` ×2, `Add Component` ×2) |
| `src/components/fields/ChildrenField.test.tsx` | 3 (`No components added yet`) |
| `src/components/fields/__tests__/ChildrenField.test.tsx` | 1 regex assertion + 1 comment |
| `src/components/fields/FieldRenderer.test.tsx` | 2 assertions + 1 comment |
| `src/components/RecursiveNesting.integration.test.tsx` | 2 |
| `src/components/NewFieldTypes.integration.test.tsx` | 2 |
| `src/components/Reconciliation.integration.test.tsx` | 1 |
| `src/components/GreyedOutTab.test.tsx` | 8 (`ctaText` prop ×7, button-name assertion ×1) |
| `src/admin/mass-migration/MassMigrationPage.test.tsx` | 9 (`Content Type` tab-name ×5, `Content type handle` aria-label/combobox-name ×4) |
| `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` | 1 (em-dash regex → colon) |

**PHPUnit** (1 file, discovered via `make test`, not anticipated by the prompt's inventory):

| File | Changed literals |
|---|---|
| `site/web/app/plugins/section-editor-kit/tests/MetaBoxTest.php` | 1 (`No component editor configuration found` → `No section editor configuration found`, pinning the `noConfigFoundForPostType()` fix) |

Per the prompt's own audit: no PHPUnit test pins any of the four em-dash-bearing `Strings.php` messages, and `ConfigFileManagerTest.php`'s byte-for-byte prefix pins carry no em dash — both confirmed still true; neither was touched.

**CLI**: zero test edits. `cli/tests/commands/add-section.test.js` asserts only `toHaveBeenCalledWith(expect.stringContaining('Usage'))` — a loose substring that survives the "section component" → "section" wording change unchanged. No test anywhere in `cli/tests/` asserts the Blade-template body content.

**Playwright**: 1 spec edited, 2 swept-clean, 1 comment-only sweep:

| File | Changed literals |
|---|---|
| `tests/e2e/premium/mass-migration-admin.spec.ts` | 3 code sites (`ariaLabel` ternary value, 2× `getByRole('button', {name: 'Content Type'})`) + 4 doc-comment updates for accuracy |
| `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` | swept — 0 changes (uses only `content-type=` query param + `CONTENT_TYPE` fixture constant, both wire contracts) |
| `tests/e2e/premium/migrations-content-type-tabs.spec.ts` | swept — 0 changes (same: wire-contract-only) |
| `tests/e2e/free/spot-check-post-type-yaml-save.spec.ts` | swept — 0 changes (one comment references "Content Type" as a page name descriptively, not an assertion; left as-is) |

I additionally swept ALL of `tests/e2e/` with `rg -F` per old string (per the prompt's Step 6 instruction) — no spec beyond the four above contained any changed literal.

## Files changed

**TS stores:**
- `/data/projects/wp-component-editor/src/strings/editor.ts` — 11 key renames + value changes (Family A), `installProCta` value (Family C), `inlineSectionTooltip` (Family A+D combined). Routing comment removed.
- `/data/projects/wp-component-editor/src/strings/fields.ts` — `googleMapsKeyMissing` em-dash→colon (Family D).
- `/data/projects/wp-component-editor/src/admin/mass-migration/strings.ts` — `contentTypeTabLabel`→`postTypeTabLabel` rename+value, 6 scope-handle value updates (Family B), 3 em-dash→colon fixes (Family D).

**PHP stores:**
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php` — 4 method renames + values (Family B), `postTypesDirectoryLabel()` hyphenation fix, `noConfigFoundForPostType()` component→section fix (Family A, discovered), 4 em-dash→colon fixes (Family D), 6 doc-comment accuracy updates, all "routed to Phase 7" markers removed.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — `massMigrationDescription()` content-type→post-type value fix (Family B).

**CLI store:**
- `/data/projects/wp-component-editor/cli/lib/strings.js` — "section component"→"section" fix ×2 (Family A), `bladeSectionTemplate()` em-dash→colon (Family D), stale routing comment updated.

**PHP call sites:**
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — 5 call sites updated to the renamed `Strings::` methods.

**PHP test (discovered, in-scope fix):**
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/MetaBoxTest.php` — assertion updated to the new `noConfigFoundForPostType()` copy.

**TS consumers (key renames threaded through):**
- `/data/projects/wp-component-editor/src/components/AddComponentButton.tsx` — `addComponentLabel`→`addASectionLabel`.
- `/data/projects/wp-component-editor/src/components/ComponentListItem.tsx`, `ComponentGridItem.tsx` — `toggleComponentAria`/`addComponentAria`→`toggleSectionAria`/`addSectionAria`.
- `/data/projects/wp-component-editor/src/components/ComponentSearch.tsx` — `searchComponentsPlaceholder`/`searchComponentsAria`→`searchSectionsPlaceholder`/`searchSectionsAria`.
- `/data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx` — `addComponentLabel`/`addComponentDialogDescription`/`noComponentsFound`/`componentPreviewAlt`→ new keys.
- `/data/projects/wp-component-editor/src/components/InsertionPoint.tsx` — `insertComponentAt`/`addComponentText`→ new keys.
- `/data/projects/wp-component-editor/src/components/ComponentList.tsx` — `noComponentsAddedYet`→`noSectionsAddedYet`.
- `/data/projects/wp-component-editor/src/components/GreyedOutTab.tsx` — doc-comment example string updated (not a store consumer; cosmetic).
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.tsx` — `contentTypeTabLabel`→`postTypeTabLabel`.

**Vitest / PHPUnit / Playwright test files:** see the per-surface table above (16 Vitest files, 1 PHPUnit file, 1 Playwright spec).

## Sweep Table

Embedded above under "What was implemented → (a) Full sweep table" per the `sweep-table-in-handoff` lesson — every hit from the four live-grep families is a row with candidate / disposition / reason; no hit is unaccounted.

## Deviations

1. **Key-rename collision (`addComponentLabel` → `addASectionLabel`, not `addSectionLabel`).** The prompt's prescribed rename map says `addComponentLabel` → `addSectionLabel`. Live-reading `editor.ts` at Step 0/1 showed `addSectionLabel` already exists as a distinct, unrelated function: `` (label: string) => `Add ${label}` `` — the per-item add-label used by `AddComponentButton.tsx` (multi-section fallback), `ComponentListItem.tsx`, and `ComponentGridItem.tsx` for named-item buttons (e.g. "Add Hero Section"). Applying the prescribed rename verbatim would have silently overwritten this second key (both TS object keys, so the later declaration in the same object literal would win, breaking the per-item add-label at three call sites with no compiler error). I renamed the "Add a section" shared string to `addASectionLabel` instead — the indefinite article distinguishes it from the existing per-item `addSectionLabel(label)` function, and both consumers (`AddComponentButton.tsx` default prop, `ComponentSelectorModal.tsx` dialog title) were updated to the new name. Recorded inline in the store with a comment explaining the naming choice.

2. **Discovered survivor beyond the prompt's Family A inventory: `MetaBox.php`'s `noConfigFoundForPostType()`.** The prompt's Family A prose does not name this string, but the Step 1 live `component` sweep surfaced it (`"No component editor configuration found for this post type…"`). In scope by the sweep's own authority (mirrors Family C's explicit "if the sweep surfaces a survivor this prompt did not anticipate, fix it and record it as a discovered row" clause, generalised). Fixed with a minimal term swap ("component editor configuration" → "section editor configuration"), sentence structure unchanged. This in turn required an in-scope fix to `MetaBoxTest.php`'s pinned assertion (discovered by running `make test`, per `test-failures-never-out-of-scope`).

3. **Test-only disambiguation in `InsertionPoint.test.tsx`.** The prompt's own literal instructions map both `addComponentLabel` ("Add Component") and `addComponentText` ("Add component") to the identical new value "Add a section". Before this task the two strings were byte-distinct (different capitalisation on "component"), so `InsertionPoint.tsx`'s own trigger-button text ("Add component" / now "Add a section") and `ComponentSelectorModal`'s dialog title ("Add Component" / now "Add a section") never collided in a `getByText` query. After the fix both render literally "Add a section" simultaneously once the modal opens (the trigger button stays mounted). `InsertionPoint.test.tsx`'s `'opens modal when multiple sections available'` test failed with a multiple-elements-found error. Fixed by scoping the query to the dialog (`within(screen.getByRole('dialog')).getByText('Add a section')`) — this strengthens rather than weakens the assertion (it now specifically verifies the dialog's own content, not "some element somewhere says this"), per `test-failures-never-out-of-scope` and the "update, never weaken" instruction.

4. **Cosmetic doc-comment updates beyond strict assertion scope.** Updated several non-assertion comments that directly named the old terminology/CTA text, to avoid leaving stale documentation adjacent to the fixed values: `GreyedOutTab.tsx`'s CTA doc-comment example, `cli/lib/strings.js`'s stale em-dash-preservation note (now says the em dash was removed), 6 PHP doc comments referencing "Content Types list tables", and 4 doc/inline comments in `mass-migration-admin.spec.ts` referencing "Content Type"/"Content type handle". None of these are test assertions and none change test behaviour; they are pure documentation-accuracy touch-ups on files already in the diff.

No wire-contract boundary was ambiguous — the Family B exemption list (scope-kind discriminator, REST route, query param, CSS class fragments, menu slug) was unambiguous on live-read and confirmed unchanged by the Step 7 verification sweep.

## Lessons applied

- **`sweep-table-in-handoff`** (prescribed, weight 3): the full candidate/disposition/reason table above is the deliverable's audit spine — every hit from all four live-grep families is a row, including the ~55 comment-only em-dash hits (grouped by disposition, not omitted) and the two discovered survivors (MetaBox.php string, MetaBoxTest.php pin).
- **`handoff-runtime-read`** (universal, weight 5): read `sba-3-1`, `sba-3-2`, and `sba-3-3`'s `generator-result-1.md` in full at Step 0 before any edit — this is what surfaced the exact routing-comment text to remove, the `ConfigFileManagerTest.php` pins to leave alone, and the store-shape conventions (flat `as const` for TS, static-method classes for PHP) that this task had to preserve while renaming.
- **`test-failures-never-out-of-scope`** (universal, weight 5): ran the full gate set repeatedly through the pass — `npm run type-check` (green), `npm run lint` (green), `npx vitest run` at repo root (131/131 files, 2053/2053 tests green — required two in-scope fixes: the `InsertionPoint.test.tsx` disambiguation and the missed `SectionsField.test.tsx`/multiple-file `No components added yet` sweep), `cd cli && npx vitest run` (6/6 files, 51/51 tests, unchanged), and `make test` (free PHPUnit 467/467, premium PHPUnit 261/261 — required the in-scope `MetaBoxTest.php` fix after the free suite surfaced it). No red signal was passed through; every failure was fixed in this diff.

## Reality-Test Execution Notes

Not applicable — this task does not carry `reality_test: true`.

## Resume Instructions

Not applicable — this task did not pause at a `type: human` gate; it ran to completion in a single pass.
