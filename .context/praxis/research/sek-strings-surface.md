# Research: user-facing strings surface

Produced during `sek-brand-application` spec creation (2026-07-09) by a codebase exploration agent. Counts are snapshots; verify at task time.

## Centralisation status

NO strings store exists anywhere. Every user-facing string is an inline literal (JSX text, aria-label, placeholder, title, toast.*, bare PHP string) EXCEPT the validation-message layer, which is centralised in `src/contexts/ValidationContext.tsx` `validateRule()` (~lines 256-303) — the in-repo exemplar for the store shape.

## React editor (src/), snapshot counts

`aria-label=` 76, `placeholder=` 38, `title=` 19, `toast.*` 10, plus JSX text tail. Rough distinct total 250-350.

Hotspots: `ComponentCard.tsx` (5 aria + tooltip + toasts), `LinkField.tsx` (6 placeholders), `ShortcodeField.tsx`, `BlockPaddingField.tsx`, `ComponentSelectorModal.tsx` (tabs, upsell, buttons), `InactiveFieldsPanel.tsx`, `ComponentHeader.tsx`, `src/admin/mass-migration/*`, `SectionPickerField.tsx`, `RepeaterField.tsx`.

Clustering (informs store shape — DECIDED: per-feature modules):
- (a) ~55 field components under `src/components/fields/` repeating a stereotyped set (required-marker, placeholder, 1-2 aria-labels) → shared `fields` strings module + templated helpers;
- (b) core editor chrome (ComponentCard, ComponentHeader, EditorToolbar, ComponentSelectorModal, ClipboardTab, HistoryPanel, PreviewPanel, InsertionPoint) → editor-core module, carries most prose + toasts;
- (c) `src/admin/*` standalone apps (mass-migration, global-sections-list, section-usage) → own modules (separately bundled, share almost no copy).

Toast inventory (verbatim): 'Copied to clipboard', 'Copy failed' (InactiveFieldsPanel); 'Failed to load global sections' (GlobalSectionsTab); 'Failed to load clipboard entries', 'Failed to remove clipboard entry' (ClipboardTab); 'Section copied to clipboard', "Couldn't copy section" (ComponentCard).

## PHP plugins (free + pro only)

i18n posture: free has 11 `__()` + 33 `esc_html__/esc_attr__` with INCONSISTENT text domain (mostly omitted; only ConfigFormHandler.php:112 passes it); pro has 24 esc-i18n calls, domain consistent. NO `load_plugin_textdomain` in either. Headers declare domains. i18n-shaped but not wired.

Admin titles/menus (verbatim, bare literals in add_*_page, NOT i18n-wrapped):
- Free: page_title "WCE Config Editor", menu "Config Editor" (slug wce-config); "Sections"; "Content Types" (slug wce-config-content-types); hidden "Edit Configuration File".
- Pro: "Section Usage", "Mass Migration", "Global Sections", hidden "Edit Global Section".
- Display names: "WP Component Editor" / "WP Component Editor Pro" (headers + pro Bootstrap.php:86 notice).

Notices/errors: ConfigLoader.php:470, ConfigFileManager.php:433 (notice-error echoes), 'Config saved successfully.', '.wce.yml created successfully…', 'Global section saved.', 'Global Sections feature is disabled because global.yaml is invalid: …'. MetaBox renders via edit_form_after_title (no metabox title).

Rough distinct: free ≈ 40, pro ≈ 20.

## CLI (cli/)

~45 distinct; inline console.log/error + four USAGE blocks (bin.js, commands/*). Terminology otherwise clean. Includes interactive prompts, schema-validation errors, and generated Blade template content (add-section.js:105 — contains an em dash).

## Terminology violations (genuinely user-facing)

"component": AddComponentButton.tsx:29 'Add Component' (label+aria); ComponentSelectorModal.tsx:193 'Add Component' button, :329 alt "Component preview", :293 + GreyedOutTab.tsx:7 "Install WP Component Editor Pro"; InsertionPoint.tsx:58,69 `Insert component at position ${n}` aria, ~:72 'Add component' text; ComponentListItem.tsx:41 + ComponentGridItem.tsx:43 `Add ${label} component` aria; ComponentCard.tsx:183 tooltip "…stored in this component…"; plugin headers/descriptions; CLI help "Scaffold a new section component" (bin.js:9, add-section.js:10).

"WCE" user-visible: AdminPages.php:37 "WCE Config Editor"; :787 "WCE Config Editor Setup" (esc_html__); `[WCE]`/`[WCE Preview]` console prefixes (MassMigrationPage.tsx:311, preview/preview.ts:13/19/182 — dev console, borderline).

"Content Types" (→ post-type vocabulary): AdminPages.php submenu registration :57-58, :218, :225 'No content type configs found.', :295 'Create New Content Type'/'Edit Content Type'; MassMigrationPage.tsx:428 'Content type handle:'; ScopeHandleSelect.tsx :120 aria, :124 'Select a content type…', :128 'Loading content types…', :134 'No content types found — …', :140 'Could not load content type list; using free-text input.'. NOTE inconsistency: setup form already says "Post-Types Directory" (AdminPages.php:805).

"block"/"easy"/"simple"/"powerful"/"seamless"/"solution"/"clever"/"page builder": no genuinely user-facing hits (all code identifiers, CSS classes, or comments).

## Em dashes in user-facing strings (brand hard rule)

ComponentCard.tsx:183 (tooltip); MenuField.tsx:116 (visible); MassMigrationPendingChangeList.tsx:233; MassMigrationPreviewDialog.tsx:110, :250; ScopeHandleSelect.tsx:133, :134; GoogleMapsProvider.tsx:14 (dev-facing); cli/commands/add-section.js:105 (generated Blade content); ClipboardCard.tsx:53 uses '—' as an empty-value glyph (judgement call — glyph, not prose). PHP: em dashes only in comments/tests, none in emitted copy.

## Validation message layer (the exemplar)

`validateRule()` defaults (each overridable via rule.message): required → 'This field is required' (262); email → 'Please enter a valid email address' (274); minLength → `Minimum length is ${rule.value} characters` (286); maxLength → `Maximum length is ${rule.value} characters` (298). Rendered by FieldErrors.tsx. Save-time aggregates in SaveValidator.tsx:54/61.

## Translation infrastructure

None: no .pot/.po/.mo in target plugins or src/; no load_plugin_textdomain; no wp.i18n/@wordpress/i18n in JS. Extraction into per-feature modules is the seam a future gettext pipeline could hook into; translation itself stays out of scope.
