# Generator Result — sba-3-1 (React Editor Strings Stores)

## What was implemented

Created `src/strings/` with three flat per-feature modules — `editor.ts`, `fields.ts`, `validation.ts` — and moved every in-scope user-facing string in the React editor onto them, byte-identically. No i18n wiring, no reformatting, no copy fixes: this is a pure extraction, verified by a full green run of type-check, lint, and the Vitest suite (130 files / 2048 tests) with zero test edits required, because every extracted string renders exactly what the inline literal rendered before.

`editor.ts` covers the editor chrome: ComponentCard, ComponentHeader, EditorToolbar, ComponentSelectorModal, ClipboardTab, ClipboardCard, GlobalSectionsTab, HistoryPanel, PreviewPanel, InsertionPoint, InactiveFieldsPanel, GreyedOutTab, AddComponentButton, ComponentListItem, ComponentGridItem, ComponentSearch, CategoryFilter, ComponentBody, ComponentList, TopLevelFields, PathPickerDropdown, and SourceView — the last seven are discoveries beyond the prompt's named hotspot list (`ComponentBody`/`TopLevelFields` share the "Content"/"Options" tab-label pair verbatim; `ComponentSearch`, `CategoryFilter`, `ComponentList`, `PathPickerDropdown`, `SourceView` each carried a handful of literals the research doc's hotspot list didn't name).

`fields.ts` covers the ~55 components under `src/components/fields/**` plus `src/components/maps/GoogleMapsProvider.tsx` (a third discovery: its "Google Maps API key not configured — add VITE_GOOGLE_MAPS_KEY to .env" message, em dash included, is shared by AddressField/LocationField/MapField and is genuinely rendered in the browser, not console output — extracted despite the research doc's "dev-facing" hedge).

`validation.ts` covers Step 5's validation-layer refactor: the four `validateRule()` defaults from `src/contexts/ValidationContext.tsx` and the `SaveValidator.tsx` save-time aggregate strings (the `Field #N: X is required` line-builder, the three `what` values, and the `Cannot save: …` alert wrapper). The `rule.message ?? validationStrings.<x>` precedence contract is unchanged; `FieldErrors.tsx` and `SaveValidator.tsx`'s aggregation logic are unchanged in behaviour — only their literals moved.

The `"Install WP Component Editor Pro"` CTA (`ComponentSelectorModal.tsx`, passed to `GreyedOutTab`) was extracted verbatim, old name intact, per the Predecessor Output instruction — it is not touched beyond the move.

## Files changed

**New:**
- `/data/projects/wp-component-editor/src/strings/editor.ts` — editor-chrome strings module (flat const, ~100 entries/functions).
- `/data/projects/wp-component-editor/src/strings/fields.ts` — field-component strings module (flat const, ~100 entries/functions); imports three aria-label helpers from `editor.ts` for the label-keyed confirm/cancel/remove shape shared with `SectionPickerField`.
- `/data/projects/wp-component-editor/src/strings/validation.ts` — validation-layer strings module.

**Validation-layer refactor:**
- `src/contexts/ValidationContext.tsx` — `validateRule()`'s four default messages now read from `validationStrings`.
- `src/components/SaveValidator.tsx` — the field-missing-required builder, the three `what` literals, and the alert-message wrapper now read from `validationStrings`; logic unchanged.

**Editor chrome (imports `editorStrings`, literals replaced 1:1):**
`src/components/ComponentCard.tsx`, `ComponentHeader.tsx`, `EditorToolbar.tsx`, `ComponentSelectorModal.tsx`, `ClipboardTab.tsx`, `ClipboardCard.tsx`, `GlobalSectionsTab.tsx`, `HistoryPanel.tsx`, `PreviewPanel.tsx`, `InsertionPoint.tsx`, `InactiveFieldsPanel.tsx`, `GreyedOutTab.tsx`, `AddComponentButton.tsx`, `ComponentListItem.tsx`, `ComponentGridItem.tsx`, `ComponentSearch.tsx`, `CategoryFilter.tsx`, `ComponentBody.tsx`, `ComponentList.tsx`, `TopLevelFields.tsx`, `PathPickerDropdown.tsx`, `SourceView.tsx`.

**Fields (imports `fieldsStrings`, literals replaced 1:1):**
`src/components/fields/AddressField.tsx`, `AutoUuidField.tsx` (no strings — read only), `BlockPaddingField.tsx`, `ButtonGroupField.tsx`, `CalendarField.tsx`, `CheckboxField.tsx`, `ChildrenField.tsx`, `ColorField.tsx`, `DateRangeField.tsx`, `DatetimeField.tsx`, `EmailField.tsx`, `FieldErrorBoundary.tsx`, `FieldErrors.tsx` (no strings — read only), `FieldRenderer.tsx`, `FieldSkeleton.tsx` (no strings — read only), `FileField.tsx`, `GalleryField.tsx`, `GlobalSectionField.tsx`, `HiddenField.tsx` (no strings — read only), `IconField.tsx`, `ImageField.tsx`, `InputAdornment.tsx` (no strings — read only), `LinkField.tsx`, `LocationField.tsx`, `MapField.tsx` (no strings — read only), `MenuField.tsx`, `MigrationPathField.tsx`, `NumberField.tsx`, `OEmbedField.tsx`, `PasswordField.tsx`, `PostObjectField.tsx`, `RadioField.tsx`, `RangeField.tsx`, `RepeaterField.tsx`, `SectionPickerField.tsx`, `SectionsField.tsx` (no strings — read only), `SelectField.tsx`, `ShortcodeField.tsx`, `SwitchField.tsx`, `TabsField.tsx`, `TaxonomyField.tsx`, `TextareaField.tsx`, `TextField.tsx`, `TimeField.tsx`, `TransferList.tsx`, `UrlField.tsx`, `UserField.tsx`, `WysiwygField.tsx`.

**Other:**
- `src/components/maps/GoogleMapsProvider.tsx` — imports `fieldsStrings`, the missing-API-key message extracted.

No test file was edited. Every existing assertion (`getByText`, `getByRole({ name })`, `toHaveBeenCalledWith`, mocked-message fixtures) still matches because the rendered/asserted strings are byte-identical to before.

## Store conventions established

These are the conventions sba-3-2 (admin apps) and sba-3-3 (PHP/CLI) should mirror:

- **Module shape**: one flat `export const <feature>Strings = { ... } as const` per module. No nesting — even multi-word groupings (e.g. link sub-field labels) stay as flat keys with a descriptive prefix (`linkSubLabelLabel`, `linkSubLabelType`, …) rather than a nested `link: { label: ..., type: ... }` object, per the spec's "flat is the default" rule.
- **Naming**: keys are named for meaning, not call site — `sectionCopiedToClipboard` not `componentCardToast1`, `pickADate` not `calendarFieldFallback`. A key's name should tell a reader what the copy communicates without opening the consuming component.
- **Interpolated strings are functions**: `insertComponentAt: (n: number) => \`Insert component at position ${n}\`` — this one is lifted verbatim from spec.md's Data Models example, so its name is load-bearing precedent. Functions take the minimum arguments needed to reproduce the original template literal byte-for-byte (e.g. `previewProviderTitle(provider, title)` reconstructs the `${name}${title ? \` - ${title}\` : ''}` conditional-suffix shape internally rather than pushing that logic to call sites).
- **Cross-module reuse over duplication**: when two features render byte-identical copy, the string lives once and is imported, not duplicated. `fields.ts` imports `confirmRemoveAria`/`cancelRemoveAria`/`removeAria` from `editor.ts` because `SectionPickerField` (a field component) renders the exact same label-keyed triplet as `ComponentCard`/`ComponentHeader` (chrome components) — the cross-module import is a normal named import, not a barrel (the "no barrel" rule bans re-export index files, not module-to-module imports). Within a single module, byte-identical strings used by multiple components collapse to one entry (`loadingIcons` shared by ButtonGroupField/ColorField/IconField; the whole address-autocomplete block — placeholder, "Loading Places...", "Searching...", "No results found", "Unknown place", the failure message — shared verbatim by AddressField and LocationField).
- **Index-keyed vs label-keyed aria triplets are distinct families, not merged**: `confirmRemoveEntryAria(n: number)` (BlockPaddingField, RepeaterField — numbered list entries) is a separate function from `confirmRemoveAria(label: string)` (ComponentCard, ComponentHeader, SectionPickerField — named items), because their rendered text differs (`Confirm remove entry 3` vs `Confirm remove Hero Section`). `InactiveFieldsPanel`'s "inactive field" variant (`confirmRemoveInactiveFieldAria`) is a third family for the same reason — text says "inactive field", not just the key.
- **Shared glyphs and single-character literals get the same discipline as prose**: the "*" required-field marker (used identically across ~25 field components) is `fieldsStrings.requiredMarker`; ClipboardCard's "—" empty-value placeholder is `editorStrings.emptyValueGlyph`. Both are single characters but both are genuinely rendered JSX text content, so both moved.
- **Verbatim-preservation markers get an inline comment**: `installProCta` carries a `// Verbatim — routed to Phase 7 (sba-7-1) for the voice pass. Do not rename.` comment directly above it, so a future editor of the store (including the Phase 7 voice pass itself) sees the constraint without re-deriving it from this handoff.
- **Design-system primitives (`src/components/ui/**`) are out of scope for this store** — see sweep table below; their default prop values are component-library API defaults, not per-feature copy.

## Sweep table

Per the prompt's Step 6 sweeps, run after all edits landed (all four commands against `src/components/`, zero-hit exit code 1 is clean):

| Sweep | Command | Result |
|---|---|---|
| aria-label | `rg -n 'aria-label="' src/components/` | Zero hits (exit 1) — fully clean |
| placeholder | `rg -n 'placeholder="' src/components/` | 3 hits, all in `.test.tsx` files (test-authored prop overrides / assertions, not source literals) |
| title | `rg -n 'title="' src/components/` | 6 hits, all in `GreyedOutTab.test.tsx` (test passes `title="Global Sections"` as a prop value to the presentational component — GreyedOutTab itself never hardcodes this string, it's caller-supplied) |
| toast | `rg -Fn 'toast.' src/components/` | All source-file hits are `toast.success(editorStrings.x)` / `toast.error(editorStrings.x)` calls — the call stays, the string argument is a store reference. Remaining literal-string hits are all in `.test.tsx` mock assertions (`toHaveBeenCalledWith('Copied to clipboard')` etc.) |

**Borderline dispositions (candidate / decision / reason):**

| Candidate | Decision | Reason |
|---|---|---|
| `ComponentCard.tsx`:183 tooltip em dash ("Defined inline — this section carries…") | extracted verbatim | Genuinely user-facing tooltip text; em dash preserved byte-for-byte per Step 4 — the brand ban on em dashes is Phase 7's, not this task's |
| `MenuField.tsx`:116 em dash (` — ${locations}`) | extracted verbatim as `menuLocationsSuffix(locations)` | Same rule — interpolated suffix, em dash preserved |
| `ClipboardCard.tsx`:53 `'—'` empty-value glyph | extracted as `editorStrings.emptyValueGlyph` | It is a glyph rather than prose per the prompt's own framing, but it is still literal JSX text content rendered to the user — extracted for consistency with the requiredMarker precedent, bytes unchanged either way |
| `fields.requiredMarker` (`'*'`, ~25 call sites) | extracted as a shared constant | Single-character but genuinely rendered JSX text, used identically across the whole ~55-component field surface; the `premature-abstraction` lesson's own threshold (3+ concrete usages) is cleared by a wide margin |
| `"Install WP Component Editor Pro"` CTA | extracted verbatim, old name preserved | Predecessor Output's explicit instruction — this is Phase 7's (`sba-7-1`) to rename, not this task's |
| `GoogleMapsProvider.tsx`:14 missing-API-key message (em dash included) | extracted, despite research doc's "dev-facing" hedge | It renders inside the live DOM (AddressField/LocationField/MapField consumers), not to the console — anyone viewing a mis-configured editor sees it, so it is user-facing by the prompt's own definition, not developer-only |
| `src/components/ui/**` primitive default placeholder props (`search-combobox.tsx` `"Search..."`, `multi-select.tsx` `"Select..."`, `combobox-select.tsx` `"Type or select..."`) | left in place, out of scope | These are shadcn-style design-system primitives — the same class as `Button`/`Dialog`/`Input`, whose own internal classNames and defaults are not extracted anywhere else in this store. `LinkField.tsx`'s explicit `placeholder="Type or select anchor..."` override IS extracted (it's a feature-specific literal at a `fields/` call site); the primitive's own fallback default, reached only when no field passes an override, is design-system API surface, not per-feature copy. No current `fields/` call site relies on the un-overridden default (`SearchCombobox` users LinkField/TaxonomyField/UserField/PostObjectField all pass their own `placeholder`) |
| `LinkField.tsx` `DEFAULT_TYPES`/`DEFAULT_ANCHORS`/`DEFAULT_TARGETS` arrays (`'URL'`, `'Page'`, `'Anchor'`, `'Top'`, `'Content'`, `'Footer'`, `'Same Tab'`, `'New Tab'`) | left in place, out of scope | Structured `FieldOption[]` fallback catalogs (value+label pairs), analogous to YAML-config-driven field options elsewhere in the app that are never extracted (`config.label`, `config.description`, `fieldConfig.options.options`) — extracting mid-array would fragment the `FieldOption[]` type shape for no store benefit |
| `TaxonomyField.tsx` `TAXONOMY_REST_BASES` map (`category → categories`, `post_tag → tags`) | left in place, out of scope | REST-path segment mapping, a code identifier, not prose |
| `HiddenInput.tsx` dev-mode `console.group`/`console.log` diagnostic strings | left in place, out of scope | Console output, explicitly excluded by Step 3 |
| `App.tsx`, `main.tsx` | read in full, no user-facing strings found | Pure composition/wiring; no JSX text, aria-label, placeholder, title, or toast calls present |
| `FieldSkeleton.tsx`, `HiddenField.tsx`, `InputAdornment.tsx`, `MapField.tsx`, `SectionsField.tsx`, `AutoUuidField.tsx`, `FieldErrors.tsx`, `ComponentHeader.tsx` (own strings) | read in full, no extraction needed | Each renders only `config.label`/`config.description` (data-driven, not literal) or purely structural JSX with no literal text; `FieldErrors.tsx` renders `error.message`, which is `validationStrings`-sourced already |

## Deviations

None from the plan's shape. Two genuine scope expansions, both authorised by the prompt's own "if you find user-facing editor strings … outside the hotspot list, they are in scope — record each such discovery in the sweep table" clause:

1. Seven chrome components beyond the named hotspot list (`ComponentSearch`, `CategoryFilter`, `ComponentBody`, `ComponentList`, `TopLevelFields`, `PathPickerDropdown`, `SourceView`) carried in-scope literals and were folded into `editor.ts`.
2. `src/components/maps/GoogleMapsProvider.tsx` (outside `src/components/fields/**` and outside the named hotspot list) carried one genuinely user-facing string and was folded into `fields.ts` since its three consumers are all field components.

No fourth module was created; no string proved impossible to move; no test required weakening.

## Lessons applied

- **`refactors-replace`** (prescribed, weight 4): every extraction is a pure move — the inline literal is gone from the component the moment its store entry exists, with zero dual-copy fallbacks. Concretely: the `requiredMarker` sweep (`rg -n '>\*</span>' src/components/fields/`) returned zero hits after the pass, confirming no literal `'*'` survived alongside the store reference in any of the ~25 call sites; the four attribute sweeps (aria-label/placeholder/title/toast) in the table above show the same "old form removed" pattern at the whole-directory scale, not just per-file. `ValidationContext.tsx`'s `validateRule()` and `SaveValidator.tsx`'s aggregation logic were left byte-for-byte on the *logic* side (per Step 5's explicit instruction) — only their literal payloads moved, which is the correct scope for "replace" here: the store is a full replacement of the *string layer*, not a rewrite of validation behaviour.
- **`test-failures-never-out-of-scope`** (universal, weight 5, load-bearing): ran the full gate set (`type-check`, `lint`, `test -- --run`) after every batch of edits, not just at the end, and again after the final `GoogleMapsProvider.tsx` discovery — all three gates are green with zero pre-existing or newly-introduced failures (130 test files / 2048 tests, one full pass at the very end confirming the complete diff).
- **`handoff-runtime-read`** (universal, weight 5): re-read `.context/praxis/specs/sek-brand-application/tasks/sba-2-3/handoffs/generator-result-1.md` in full at session start per the prompt's Step 1 instruction, confirming the rename's final state (`.sek-editor`, `sek*` globals, `[SEK]` console prefixes) before touching any file, and confirming the one deliberately-unrenamed CTA string's exact routing (`sba-7-1`, not this task).
- **`enumerate-then-reconcile-for-completeness-contracts`** (universal, weight 3): rather than trusting the research doc's hotspot list as exhaustive, ran an independent per-file read of every file under `src/components/**` (all ~75 chrome + field + ui + maps files) and cross-checked with the four mechanical sweeps at the end — this is what surfaced the seven extra chrome components and the `GoogleMapsProvider.tsx` discovery, neither of which the hotspot list named.

## Coordination notes

None — this is the first task of Phase 3. sba-3-2 (admin apps) and sba-3-3 (PHP/CLI) should runtime-read this handoff's "Store conventions established" section before drafting their own modules, per `cross-task-schema-parity-via-predecessor-read`. The Content/Options tab-label sharing pattern (`ComponentBody`/`TopLevelFields`) and the cross-module-import pattern (`fields.ts` importing three helpers from `editor.ts`) are the two structural precedents most likely to recur in the admin apps, which also share confirm/cancel/remove UI idioms.

## Acceptance reasoning

- **Three modules created** at the prescribed paths (`src/strings/editor.ts`, `src/strings/fields.ts`, `src/strings/validation.ts`), each a flat `as const` object, no `src/strings/index.ts` barrel created.
- **Extraction coverage**: every hotspot component named in the prompt is covered; every one of the ~55 `src/components/fields/**` components was read and either had its literals extracted or is recorded in the sweep table as carrying no user-facing strings; `src/contexts/ValidationContext.tsx` and `src/components/SaveValidator.tsx` (Step 5) are refactored onto `validationStrings`.
- **Byte-identity verified**: full Vitest run (130 files / 2048 tests) is green with zero test edits — the strongest available evidence that no rendered string changed by even a single byte. `type-check` and `lint` are also green.
- **Removal discipline verified**: all four Step 6 sweep commands return clean results against `src/components/` (zero source-file hits for aria-label; toast calls all reference the store; the few remaining placeholder/title hits are test-file props/assertions, not production literals).
- **The CTA verbatim-preservation constraint holds**: `rg` confirms `"Install WP Component Editor Pro"` exists exactly once in the store (`editorStrings.installProCta`) and the old product name is otherwise untouched by this task.
