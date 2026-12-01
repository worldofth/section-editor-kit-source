# Generator Result — sba-3-2 (Admin-App Strings Stores)

## What was implemented

Created one `strings.ts` module inside each of the four premium admin islands under `src/admin/` and moved every user-facing string in those apps onto them, byte-identical, with zero test edits required (all 8 admin test files / 88 tests pass unmodified; the full repo suite is 130 files / 2048 tests, matching sba-3-1's post-extraction count exactly). Type-check, lint, and the full Vitest run are all green.

The plan named three admin apps; the live tree has a fourth (`sections-list`, added post-plan-snapshot at pa-9.5). Per the task prompt's "Reality Correction" section this fourth island is pre-approved in scope, not a deviation — it is cited as such below.

- **`src/admin/mass-migration/strings.ts`** covers `MassMigrationPage.tsx`, `MassMigrationPendingChangeList.tsx`, `MassMigrationPreviewDialog.tsx`, and `ScopeHandleSelect.tsx` — the largest surface (headings, tab labels, buttons, dialog copy, error banners, table headers, the scope-kind copy-helper functions relocated verbatim from `ScopeHandleSelect.tsx`).
- **`src/admin/global-sections-list/strings.ts`** covers `RowActions.tsx`, `DeleteWithUsageDialogue.tsx`, and `UsageListPopup.tsx` — including `UsageListPopup`'s own strings, which travel into the `sectionUsageList` and `sectionsListUsageButton` bundles the same way the component itself does (cross-bundle ownership; see the Sweep Table below).
- **`src/admin/section-usage-list/strings.ts`** covers `SectionUsageList.tsx`.
- **`src/admin/sections-list/strings.ts`** covers `SectionsListUsageButton.tsx`.

Several strings in `MassMigrationPage.tsx`, `MassMigrationPendingChangeList.tsx`, and `MassMigrationPreviewDialog.tsx` were rendered as fragments split across JSX text nodes and inline elements (e.g., `Rule <code>{f.rule.from}</code>{f.rule.to ? ...}: {f.reason}`), not single template literals. For every such fragment I verified the exact JSX-whitespace-collapsed rendered text with a throwaway `esbuild` transform (`loader: 'jsx'`) before extracting, rather than eyeballing indentation — JSX collapses embedded newlines/indentation in bare text to a single space, and getting this wrong would have been an invisible byte-identity regression no test would catch (the tests assert on `getByText`/exact strings, which happen to match either way only if the collapse is computed correctly). Two multi-line bare-text fragments in `MassMigrationPage.tsx` (the failures-list `<li>` and the pending-changes-count `<p>`) needed this verification; the `MassMigrationPreviewDialog.tsx` title/banner fragments already used explicit `{' '}` / `{' — '}` tokens so no ambiguity existed there.

## Files changed

**New:**
- `/data/projects/wp-component-editor/src/admin/mass-migration/strings.ts` — mass-migration island strings module (flat const, ~65 entries/functions).
- `/data/projects/wp-component-editor/src/admin/global-sections-list/strings.ts` — global-sections-list island strings module (~15 entries/functions), including `UsageListPopup`'s own copy.
- `/data/projects/wp-component-editor/src/admin/section-usage-list/strings.ts` — section-usage-list island strings module (~12 entries/functions).
- `/data/projects/wp-component-editor/src/admin/sections-list/strings.ts` — sections-list island strings module (3 entries).

**mass-migration (imports `massMigrationStrings`, literals replaced 1:1):**
- `src/admin/mass-migration/MassMigrationPage.tsx` — badge, rebuild button, tabs, scope-handle field label, submit button, loading/error states, failures banner (including the fragmented `<li>` rebuilt from `rulePrefix`/`ruleArrowSuffix`/`ruleDeleteSuffix`/`ruleReasonSeparator`), Apply All status messages, pending-changes count line, table column headers; two catch-block fallback messages.
- `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` — Accept/Delete Value/Manually Edit/Preview button labels, inline-editor Submit/Cancel/placeholder/validation-error strings, checkbox true/false display text, status indicator text (Applying…/Applied/Deleted/Edited), three catch-block fallback messages, Rule column arrow glyph + `delete` `<em>` text.
- `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` — dialog title fragments (Preview:/em-dash separator/arrow glyph/delete suffix/closed-state fallback), delete-rule banner, error-fragment banner, fetch-error fallback, loading indicator, `requestFailedWithStatus` function, iframe title attribute.
- `src/admin/mass-migration/ScopeHandleSelect.tsx` — removed the six local scope-kind copy-helper functions (`ariaLabel`, `placeholder`, `loadingPlaceholder`, `emptyMessage`, `errorMessage`, `errorInputPlaceholder`) and replaced every call site with the relocated `massMigrationStrings.scopeHandle*` equivalents. The two CSS-class-name helpers (`errorSpanClass`, `emptySpanClass`) are untouched — out of scope per the prompt.

**global-sections-list (imports `globalSectionsListStrings`, literals replaced 1:1):**
- `src/admin/global-sections-list/RowActions.tsx` — Usage/Delete button labels + aria-labels, the " | " row-action separator glyph, `window.alert` message builder + its "Unknown error" fallback (four call sites collapsed to one function + one fallback constant), the `UsageListPopup` title template.
- `src/admin/global-sections-list/DeleteWithUsageDialogue.tsx` — dialog title (`Delete "X"?`, HTML-entity-decoded quote characters preserved as literal `"` chars in the store, which renders byte-identical to the original `&quot;` entities), warning description, Cancel/Delete anyway button labels.
- `src/admin/global-sections-list/UsageListPopup.tsx` — loading/empty/error/close copy.

**section-usage-list (imports `sectionUsageListStrings`):**
- `src/admin/section-usage-list/SectionUsageList.tsx` — loading/error/empty states, table headers, kind-label function, View Pages button, popup-title template.

**sections-list (imports `sectionsListStrings`):**
- `src/admin/sections-list/SectionsListUsageButton.tsx` — Usage button label + aria-label, row-action separator glyph, popup-title template.

No test file was edited. Every existing assertion (`getByText`, `getByRole({ name })`, `toHaveBeenCalledWith`, class-scoped queries) still matches because every extracted string renders exactly what the inline literal rendered before — confirmed by a full green Vitest run with zero test diffs.

## Schema parity record

Runtime-read `sba-3-1`'s handoff (`.context/praxis/specs/sek-brand-application/tasks/sba-3-1/handoffs/generator-result-1.md`) and its canonical deliverable `src/strings/editor.ts` in full before drafting, per the prescribed `cross-category-schema-parity-via-predecessor-read` lesson. Conventions mirrored:

- **Flat `as const` object per module, no nesting.** All four new modules follow this exactly — no `link: { label, type }`-shaped sub-objects even where a component (e.g. `ScopeHandleSelect`) had six related copy-helper functions; they sit as flat, distinctly-named keys.
- **Meaning-based naming, not call-site naming.** E.g. `massMigrationStrings.applyAllCompleteMessage` not `pageApplyAllText3`; `globalSectionsListStrings.deleteWarningMessage` not `dialogText1`.
- **Interpolated strings are functions reproducing the original template byte-for-byte.** `applyAllCompleteMessage(processed, failed)`, `rulesCouldNotBeEvaluated(n)`, `failedToDeleteGlobalSection(message)`, etc. all take the minimum arguments needed and reconstruct the exact original output, including conditional-suffix shapes (`ruleArrowSuffix`/`ruleDeleteSuffix` mirror the ternary the original JSX used).
- **Cross-call-site reuse collapses to one entry within a module.** `massMigrationStrings.ruleDeleteSuffix` (`' (delete)'`) is shared verbatim by the `MassMigrationPage.tsx` failures banner and the `MassMigrationPreviewDialog.tsx` title `<em>`. `massMigrationStrings.ruleArrowGlyph` (`' → '`) is shared by three call sites across two files (`MassMigrationPage.tsx`'s `ruleArrowSuffix` composition, `MassMigrationPendingChangeList.tsx`'s Rule column, `MassMigrationPreviewDialog.tsx`'s title). `massMigrationStrings.applyingEllipsis` (`'Applying…'`) is shared by `MassMigrationPage.tsx`'s Apply All button and `MassMigrationPendingChangeList.tsx`'s row status. `massMigrationStrings.previewLabel` (`'Preview'`) is shared by the row Preview button and the dialog's closed-state title fallback.
- **Short literal glyphs get the same discipline as prose (sba-3-1's requiredMarker/emptyValueGlyph precedent).** The `' | '` row-action separator (RowActions.tsx, SectionsListUsageButton.tsx), the `' → '` arrow glyph, and the `'true'`/`'false'` checkbox display literals are all extracted despite being short, because they are genuinely rendered JSX text content.
- **Verbatim-preservation for em dashes.** `invalidJsonError`, `errorFragmentBannerText`, `preflightErrorMessage`, `scopeHandleEmptyMessage` all preserve their em dashes byte-for-byte — Phase 7 (`sba-7-1`) removes them, not this task, matching sba-3-1's `installProCta` precedent of leaving voice violations untouched with a routing note (comment in this case: I did not add per-entry comments since none of these strings carry a rename obligation like `installProCta` did — only the em-dash-preservation instruction applies, which is a Phase-7-wide constraint already documented in the prompt, not a per-string one-off).

**Divergence from sba-3-1, with reason:** sba-3-1's modules are organized by *feature cluster* across many components sharing one file (`editor.ts`, `fields.ts`). sba-3-2's modules are organized *per bundle* (one file per Vite entry), per the prompt's explicit "per-bundle placement is the architecture decision" instruction and spec.md's "Strings shape" section, which the prompt states wins over sba-3-1's cluster shape for this task. This is not a contradiction of sba-3-1's conventions — it's the documented boundary between the two tasks' scopes (editor chrome/fields vs. admin islands), and the prompt names it explicitly, so it is not recorded as a deviation.

## Sweep table

Per the prompt's Step 6 sweeps, run after all edits landed (against `src/admin/`, zero source-file hits is the clean signal):

| Sweep | Command | Result |
|---|---|---|
| aria-label | `rg -n 'aria-label="' src/admin/` | 1 hit — `MassMigrationPage.test.tsx:215`, a comment referencing the rendered aria-label for test-reader context, not a source literal |
| placeholder | `rg -n 'placeholder="' src/admin/` | Zero hits (exit 1) — fully clean |
| title | `rg -n 'title="' src/admin/` | 2 hits — both in `UsageListPopup.test.tsx` (test-authored `title` prop values passed into the mocked/real component, not source literals) |
| toast | `rg -Fn 'toast\.' src/admin/` | Zero hits (exit 1) — the admin islands render no toast calls; not applicable here |

**Cross-bundle ownership call (UsageListPopup):** `UsageListPopup.tsx` lives in `src/admin/global-sections-list/` and is imported by three call sites: `RowActions.tsx` (same directory), `SectionUsageList.tsx` (`section-usage-list/`), and `SectionsListUsageButton.tsx` (`sections-list/`, the third call site per `pa-9.5-review` fix H1). Its own internal copy (loading/empty/error/close text) lives exclusively in `global-sections-list/strings.ts` and travels into the `sectionUsageList` and `sectionsListUsageButton` bundles the same way the component does. The two consumer islands never render `UsageListPopup`'s internal strings directly — they only construct `endpoint`/`title` props and pass them in — so `section-usage-list/strings.ts` and `sections-list/strings.ts` do not duplicate any of `UsageListPopup`'s own copy. No shared `src/admin/strings.ts` was created.

**Borderline dispositions (candidate / decision / reason):**

| Candidate | Decision | Reason |
|---|---|---|
| `MassMigrationPreviewDialog.tsx` bare `{' '}` whitespace-glue tokens (title "Preview:"↔postTitle span, delete-banner "with"↔`<code>`) | left inline, not extracted | Pure JSX-whitespace-preservation glue between elements, not prose/content — distinct from the meaningful glyphs (em dash, arrow, pipe separator) that were extracted. Analogous to leaving `{' '}` spacing tokens out of scope the way sba-3-1 left CSS/layout concerns out |
| `' — '` em-dash title separator (`MassMigrationPreviewDialog.tsx`) | extracted as `titleRuleSeparator` | Genuinely rendered punctuation carrying meaning (visual separator between post title and rule), same discipline as sba-3-1's `emptyValueGlyph` precedent |
| `' \| '` row-action separator (`RowActions.tsx`, `SectionsListUsageButton.tsx`) | extracted as `rowActionSeparator` in both islands' modules (independently, not shared — different bundles) | A genuinely rendered visual-separator glyph between the pre-existing Edit anchor and the React-mounted buttons, not pure whitespace |
| `'true'`/`'false'` checkbox display literals (`MassMigrationPendingChangeList.tsx`) | extracted as `checkboxTrueLabel`/`checkboxFalseLabel` | Rendered JSX text content, even though it mirrors the underlying data value — same short-literal discipline as sba-3-1's `requiredMarker` |
| `DeleteWithUsageDialogue.tsx` `&quot;` HTML entities in `Delete &quot;{rowName}&quot;?` | extracted as literal `"` characters (`deleteConfirmTitlePrefix: 'Delete "'`, `deleteConfirmTitleSuffix: '"?'`) | `&quot;` and a literal `"` character decode/render identically in the DOM; storing the literal character (rather than re-encoding the HTML entity inside a `.ts` string) is the correct byte-identical representation for a non-JSX source file |
| `pagesUsingTitle` duplicated across `section-usage-list/strings.ts` and `sections-list/strings.ts` (and `usageLabel` duplicated across `global-sections-list/strings.ts` and `sections-list/strings.ts`) | duplicated independently, not shared via import | Per-bundle placement is the architecture decision — these are separate Vite entries with "share almost no copy" per the research doc's clustering note; the prompt explicitly forbids a shared `src/admin/strings.ts`. Coincidental verbatim overlap across bundles is expected and does not warrant cross-bundle coupling |
| `MassMigrationPage.tsx`, `MassMigrationPendingChangeList.tsx` `console.error('[SEK] background preview refresh failed', ...)` | left in place, out of scope | Console output, explicitly excluded by the prompt's Extraction Scope section |
| `ScopeHandleSelect.tsx` `errorSpanClass`/`emptySpanClass`, all BEM class name strings (`sek-mass-migration__*`), `data-*` attributes | left in place, out of scope | CSS classes and BEM names, explicitly excluded by the prompt |

## Deviations

None from the plan's shape beyond the pre-approved fourth-island inclusion (cited above, not counted as a deviation per the prompt's own framing). No string proved impossible to move; no test required weakening or deletion; no i18n wiring added.

## Lessons applied

- **`refactors-replace`** (prescribed, weight 4): every extraction is a pure move — the inline literal is gone from the component the instant its store entry exists. The three Step-6 sweeps (aria-label/placeholder/title) plus the `toast` check all confirm zero remaining source-file hits across `src/admin/`; the one `aria-label` hit is a test-file comment, and the two `title` hits are test-authored prop values, not surviving source literals. `ScopeHandleSelect.tsx`'s six local copy-helper functions were deleted outright (not left as dead code or wrapped) once their bodies moved into `massMigrationStrings`.
- **`cross-category-schema-parity-via-predecessor-read`** (prescribed, weight 3): re-read `sba-3-1`'s generator handoff in full (its "Store conventions established" section specifically) and `src/strings/editor.ts` in full before drafting any of the four new modules. This directly shaped the flat-object shape, the meaning-based naming, the cross-call-site-reuse-collapses-to-one-entry rule, and the short-literal-glyph-gets-the-same-discipline-as-prose precedent, all applied and cited above in the Schema parity record. The one point of divergence (per-bundle organization instead of per-feature-cluster organization) is explicitly authorized by both the task prompt and spec.md, not an ad hoc choice.
- **`test-failures-never-out-of-scope`** (universal, weight 5): ran `type-check`, `lint`, and the full Vitest suite (`npx vitest run`, no path filter) after the complete diff landed — all three gates green, 130 test files / 2048 tests passing, zero newly-introduced or pre-existing failures. Also ran `npx vitest run src/admin` as an early scoped check (88/88 passing) before the full-repo run.
- **`handoff-runtime-read`** (universal, weight 5): re-read `.context/praxis/specs/sek-brand-application/tasks/sba-3-1/handoffs/generator-result-1.md` at session start per the prompt's Step 1 instruction, confirming the store shape and the "Content type"/"Content Types" verbatim-preservation constraint (which this task's `ScopeHandleSelect.tsx` strings already carried forward unmodified — `'Content type handle:'`, `'Select a content type…'`, `'Loading content types…'`, `'No content types found — check the theme configuration.'`, `'Could not load content type list; using free-text input.'` all preserved byte-for-byte).
- **`enumerate-then-reconcile-for-completeness-contracts`** (universal, weight 3): rather than trusting the research doc's hotspot list as exhaustive, read every file under `src/admin/**` in full (all four islands' components and their test files) before extracting, then cross-checked with the four mechanical sweeps at the end — this surfaced the JSX-fragment cases (Rule column, dialog title, pending-changes count) whose exact rendered text needed `esbuild`-transform verification rather than eyeballing, since the research doc's hotspot list only named the em-dash-bearing lines, not the surrounding fragment structure.

## Acceptance reasoning

- **Four modules created** at the prescribed paths (`src/admin/mass-migration/strings.ts`, `src/admin/global-sections-list/strings.ts`, `src/admin/section-usage-list/strings.ts`, `src/admin/sections-list/strings.ts`), each a flat `as const` object, no `src/admin/strings.ts` barrel/shared module created.
- **Extraction coverage**: every component named in the prompt's Reality Correction inventory is covered; every file under `src/admin/**` (all four islands, all components, `main.tsx`/`index.tsx` entry points) was read in full and either had its literals extracted or confirmed to carry no user-facing strings (the `main.tsx`/`index.tsx` mount-point files have none).
- **Byte-identity verified**: full Vitest run (130 files / 2048 tests, matching sba-3-1's post-extraction total exactly) is green with zero test edits — the strongest available evidence that no rendered string changed by even a single byte. `type-check` and `lint` are also green with zero errors/warnings.
- **Removal discipline verified**: all Step-6 sweep commands return clean results against `src/admin/` (zero source-file hits across all four categories; the three surviving hits are test-file comments/props, not production literals).
- **Verbatim-preservation constraints hold**: `rg`-confirmed the em dashes named in the prompt (`MassMigrationPendingChangeList.tsx`, `MassMigrationPreviewDialog.tsx`, `ScopeHandleSelect.tsx`) and the "Content type"/"Content Types" vocabulary all moved into the store unchanged, byte-for-byte.
