## Session 11 - 2026-07-10T00:00:00Z

### Task: sba-3-2 - Admin-app strings stores: per-bundle modules for mass-migration, global-sections-list, section-usage-list, sections-list
**Status**: passed
**Complexity**: 2hr

### What was done

Created one `strings.ts` module inside each of the four premium admin islands under `src/admin/` and moved every user-facing string in those apps onto them, byte-identical. The plan named three admin apps; the live tree contains a fourth (`src/admin/sections-list/`, added post-plan-snapshot at pa-9.5), which was pre-approved in scope per the task prompt's "Reality Correction" section.

**Per-bundle modules created:**

- `src/admin/mass-migration/strings.ts` — covers MassMigrationPage.tsx, MassMigrationPendingChangeList.tsx, MassMigrationPreviewDialog.tsx, and ScopeHandleSelect.tsx; the largest surface with 65+ entries/functions, including relocated scope-kind copy-helper functions (ariaLabel, placeholder, loadingPlaceholder, emptyMessage, errorMessage, errorInputPlaceholder). The six local helper functions were deleted entirely from ScopeHandleSelect.tsx and replaced with calls to massMigrationStrings equivalents.

- `src/admin/global-sections-list/strings.ts` — covers RowActions.tsx, DeleteWithUsageDialogue.tsx, and UsageListPopup.tsx, including UsageListPopup's own internal strings (loading/empty/error/close); 15+ entries/functions. This module owns the cross-bundle ownership of UsageListPopup copy.

- `src/admin/section-usage-list/strings.ts` — covers SectionUsageList.tsx; 12+ entries/functions covering loading/error/empty states, table headers, kind-label function, View Pages button, and popup-title template.

- `src/admin/sections-list/strings.ts` — covers SectionsListUsageButton.tsx; 3 entries including the Usage button label, aria-label, row-action separator glyph, and popup-title template.

**Schema parity verified:** All four modules follow sba-3-1's flat `as const` object shape, meaning-based naming (not call-site naming), interpolated strings as functions reproducing exact original output, and cross-call-site reuse collapsed to single entries within each module. Glyphs (`' | '`, `' → '`, `'true'`/`'false'`) extracted with same discipline as prose, following sba-3-1's requiredMarker/emptyValueGlyph precedent. Em dashes preserved verbatim per the Phase 7 constraint already documented in the prompt. One documented divergence from sba-3-1: modules organized per-bundle (one file per Vite entry) rather than per-feature-cluster, per the prompt's explicit "per-bundle placement is the architecture decision" instruction and spec.md's Strings shape section.

**Cross-bundle ownership call handled:** UsageListPopup.tsx lives in global-sections-list but is imported by three call sites: RowActions.tsx (same directory), SectionUsageList.tsx (section-usage-list/), and SectionsListUsageButton.tsx (sections-list/). Its internal copy lives exclusively in global-sections-list/strings.ts and travels into the sectionUsageList and sectionsListUsageButton bundles the same way the component does. No shared `src/admin/strings.ts` was created; the two consumer islands pass endpoint/title props into UsageListPopup and never render its internal strings directly.

**JSX whitespace verification:** Two multi-line bare-text fragments in MassMigrationPage.tsx required explicit verification via esbuild transform (loader: 'jsx') to compute exact JSX-whitespace-collapsed rendered text: the failures-list `<li>` and the pending-changes-count `<p>`. The rendered output was verified byte-for-byte against the interpolated string functions; no invisible whitespace regressions were introduced.

**Sweep results:** All four Step-6 sweeps (aria-label, placeholder, title, toast) returned zero source-file hits across `src/admin/`. Three hits found: MassMigrationPage.test.tsx line 215 (comment referencing aria-label for test context, not source literal), UsageListPopup.test.tsx lines 155 and 174 (test-authored title prop values passed into the component, not source literals). No surviving inline literals.

### Validations

- Type-check: PASS
- Lint: PASS
- Tests: PASS (130 test files / 2048 tests, all passing; 8 admin test files / 88 tests passing; zero test files modified)
- Build: PASS (build:premium green; all four island chunks emitted: massMigrationAdmin-*.js, globalSectionsList-*.js, sectionUsageList-*.js, sectionsListUsageButton-*.js)

### Schema Parity Record (Signal for sba-3-3)

The four new modules mirror the conventions established in sba-3-1's `src/strings/editor.ts` exactly:

- **Flat `as const` per module.** No nesting, no `link: { label, type }`-shaped sub-objects even where ScopeHandleSelect had six related copy-helper functions.
- **Meaning-based naming.** E.g., `massMigrationStrings.applyAllCompleteMessage` not `pageApplyAllText3`; `globalSectionsListStrings.deleteWarningMessage` not `dialogText1`.
- **Interpolated strings as functions.** `applyAllCompleteMessage(processed, failed)`, `rulesCouldNotBeEvaluated(n)`, `failedToDeleteGlobalSection(message)` all take minimum arguments and reconstruct exact original output, including conditional-suffix shapes (`ruleArrowSuffix`/`ruleDeleteSuffix` mirror the ternary the original JSX used).
- **Cross-call-site reuse collapses to one entry.** `massMigrationStrings.ruleDeleteSuffix` shared by failures banner and dialog title; `ruleArrowGlyph` shared across three call sites in two files; `applyingEllipsis` shared by Apply All button and row status; `previewLabel` shared by Preview button and dialog fallback.
- **Short literal glyphs get same discipline as prose.** The `' | '` separator, `' → '` arrow, and `'true'`/`'false'` checkbox display literals extracted despite brevity, consistent with sba-3-1's precedent.
- **Verbatim em-dash preservation.** `invalidJsonError`, `errorFragmentBannerText`, `preflightErrorMessage`, `scopeHandleEmptyMessage` all preserve em dashes byte-for-byte; Phase 7 removes them per documented constraint, mirroring sba-3-1's `installProCta` pattern of leaving voice violations untouched with routing note.

**Documented divergence:** sba-3-1 organizes by feature cluster across many components sharing one file (editor.ts, fields.ts); sba-3-2 organizes per-bundle (one file per Vite entry). This is not a contradiction — it is the documented boundary between the two tasks' scopes (editor chrome/fields vs. admin islands), explicitly named in the prompt and spec.md's Strings shape section, which wins over sba-3-1's cluster shape for this task.

**Continuity signal for sba-3-3:** The per-bundle placement decision is load-bearing for sba-3-3's own organization (PHP consolidation will follow the same per-plugin discipline). sba-3-3 should mirror the flat schema, meaning-based naming, and interpolation-function pattern established here, applying them to PHP strings with consistent text domains and the same em-dash preservation constraint.

### Lessons Applied

- **`refactors-replace`** (prescribed, weight 4): Every extraction is a pure move — the inline literal is gone from the component the instant its store entry exists. The three Step-6 sweeps (aria-label/placeholder/title) plus the toast check all confirm zero remaining source-file hits across `src/admin/`; the surviving hits are test comments and test-authored prop values, not production literals. ScopeHandleSelect.tsx's six local copy-helper functions were deleted outright once their bodies moved into massMigrationStrings.

- **`cross-category-schema-parity-via-predecessor-read`** (prescribed, weight 3): Re-read `.context/praxis/specs/sek-brand-application/tasks/sba-3-1/handoffs/generator-result-1.md` in full before drafting any of the four new modules, specifically the "Store conventions established" section. This directly shaped the flat-object shape, the meaning-based naming, the cross-call-site-reuse-collapses-to-one-entry rule, and the short-literal-glyph-gets-the-same-discipline-as-prose precedent, all applied and cited in the Schema parity record above. The one documented divergence (per-bundle organization vs. per-feature-cluster) is explicitly authorized by both the task prompt and spec.md, not an ad hoc choice.

- **`test-failures-never-out-of-scope`** (universal, weight 5): Ran type-check, lint, and full Vitest suite (npx vitest run, no path filter) after complete diff landed. All three gates green: 130 test files / 2048 tests passing, matching sba-3-1's post-extraction count exactly; zero test file modifications required; every existing assertion (getByText, getByRole, toHaveBeenCalledWith) still matches because extracted strings render exactly what inline literals rendered before.

- **`handoff-runtime-read`** (universal, weight 5): Re-read sba-3-1's generator handoff at session start per the prompt's Step 1 instruction, confirming the store shape and the "Content type"/"Content Types" verbatim-preservation constraint (which ScopeHandleSelect.tsx strings already carried forward unmodified: 'Content type handle:', 'Select a content type…', 'Loading content types…', 'No content types found — check the theme configuration.', 'Could not load content type list; using free-text input.' all byte-for-byte).

- **`enumerate-then-reconcile-for-completeness-contracts`** (universal, weight 3): Rather than trusting the research doc's hotspot list as exhaustive, read every file under `src/admin/**` in full (all four islands' components and test files) before extracting. Cross-checked with four mechanical sweeps at the end. This surfaced the JSX-fragment cases (Rule column, dialog title, pending-changes count) whose exact rendered text required esbuild-transform verification rather than eyeballing, since the research doc only named the em-dash-bearing lines, not the surrounding fragment structure.

- **`out-of-scope-validation`** (universal, weight 3): CSS class names (BEM names, data-* attributes) and console.error output confirmed as out-of-scope per the prompt's Extraction Scope section and left untouched.

- **`agent-git-discipline`** (universal, weight 3): No `git` commands run (orchestrator handles commits). Diff verified via evaluator's mechanical reproduction of all three sweeps (aria-label/placeholder/title) returning identical results to generator's sweep table.

### Next action

- sba-3-3 (PHP strings consolidation) now unblocked. Both sba-3-1 and sba-3-2 have passed; sba-3-3's dependency chain is satisfied. The per-bundle organization decision established here provides a clear precedent for sba-3-3's per-plugin PHP consolidation.
- Phase 3 review (sba-3-review) gates on sba-3-3 completion.

