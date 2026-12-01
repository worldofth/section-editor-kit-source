# Generator Result — ar-4-1: Remove four dead artefacts + correct stale AssetLoader comment

## What was implemented

Four removal units and one comment correction were applied as described in the prompt, in strict deletion-list order. No redesign, renaming, or structural change was made to any surrounding code.

**Unit 1 — Popover trio removal**: The three project-authored, never-consumed functions `PopoverHeader`, `PopoverTitle`, and `PopoverDescription` were deleted from `src/components/ui/popover.tsx` — both their function definitions (which occupied the lower half of the file after `PopoverAnchor`) and their three entries in the `export { ... }` block. The four actively-used base components (`Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverAnchor`) and their exports are untouched.

**Unit 2 — `themeStylesheetUrl` three-layer removal**: The value was removed from all three layers it occupied:
- TS type layer: the `themeStylesheetUrl?: string` field and its two-line explanatory comment were deleted from the `declare const window: Window & { wcpMassMigration?: { ... } }` block in `MassMigrationPreviewDialog.tsx`. The remaining three fields (`nonce`, `restRoot`, `adminUrl`) are unchanged.
- Test fixture layer: the `themeStylesheetUrl: '...'` entry was deleted from the `WCP_GLOBAL` constant in `MassMigrationPreviewDialog.test.tsx`. The remaining three keys (`nonce`, `restRoot`, `adminUrl`) are unchanged.
- PHP injection layer: the `'themeStylesheetUrl' => get_stylesheet_uri(), // ifm-7-2: ...` line was deleted from the `wp_localize_script` array in `AdminPages.php`. The remaining three pairs (`restRoot`, `nonce`, `adminUrl`) are unchanged.

**Unit 3 — `WCE_QUERY_NAMESPACE` inline-then-delete**: The ordered two-step was respected. First, the single local consumer in the `queryKey` array was updated from `[WCE_QUERY_NAMESPACE, 'shortcodes', 'registered']` to `['wce', 'shortcodes', 'registered']`. Then, once no local reference remained, the `export const WCE_QUERY_NAMESPACE = 'wce' as const` declaration and its three-line docblock were deleted. The `queryKey` itself survives carrying the inlined literal.

**Unit 4 — AssetLoader comment correction**: The comment above the `if (!empty($entry['css']))` parity branch in `enqueueYoastIntegration()` was rewritten. The stale claim ("this branch will no-op until wpi-4-2 or later adds CSS to the integration entry") was replaced with an accurate description ("The integration entry ships no CSS (wpi-4-2 shipped without adding CSS), so this branch is an intentional parity no-op mirroring enqueue()"). The branch itself is untouched.

## Files changed

- `/data/projects/wp-component-editor/src/components/ui/popover.tsx` — Removed the `PopoverHeader`, `PopoverTitle`, and `PopoverDescription` function definitions (36 lines deleted) and their three export entries; the four base exports remain.
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPreviewDialog.tsx` — Removed the `themeStylesheetUrl?: string` field and its two-line comment from the `wcpMassMigration` window type declaration (4 lines deleted).
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — Removed the `themeStylesheetUrl: '...'` entry from the `WCP_GLOBAL` module-level constant (1 line deleted).
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` — Removed the `'themeStylesheetUrl' => get_stylesheet_uri()` line (with its inline comment) from the `wp_localize_script` array (1 line deleted).
- `/data/projects/wp-component-editor/src/hooks/useRegisteredShortcodes.ts` — Inlined `'wce'` literal into the `queryKey` array; deleted the `export const WCE_QUERY_NAMESPACE` declaration and its three-line docblock (7 lines net removed).
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` — Rewrote the two-line stale comment above the `if (!empty($entry['css']))` parity branch (2 lines changed, not deleted).

## Deviations

None. All four removal units and the comment correction were applied exactly as specified. The post-removal sweeps returned zero hits for every removed identifier. No unexpected live consumers were found.

## Lessons applied

### `refactors-replace` (weight 4)

Applied as the governing discipline for all four removal units. Each removed artefact was deleted entirely from every layer it occupied — no fallback path, no commented-out "for reference" retention. The deletion-list contract was treated as both authoritative scope (nothing more) and as a closed-loop obligation verified by post-removal sweep.

Post-removal sweep results:
```
popover-trio exit=1    (zero matches for PopoverHeader|PopoverTitle|PopoverDescription in src/ tests/)
themeStylesheetUrl exit=1  (zero matches in src/ site/ tests/)
wce-namespace exit=1   (zero matches for WCE_QUERY_NAMESPACE in src/ tests/)
```

All three sweeps returned exit=1 — no survivors.

### `handoff-runtime-read` (weight 5)

Applied by locating every edit site by identifier, not by line number. Each target file was read immediately before editing it. For `useRegisteredShortcodes.ts`, the live file was the authoritative source for locating the `queryKey` consumer and the `WCE_QUERY_NAMESPACE` docblock — line numbers cited in the prompt (~36-38, ~57) were treated as authoring-time references, not absolute positions. The same discipline applied to the `popover.tsx` function definitions (~48, ~58, ~68) and the PHP line (~886). In each case the identifier-based search located the exact text without relying on line numbers that could have shifted from prior edits.

### `fix-all-errors` (weight 3)

No pre-existing type errors, lint warnings, or broken references were encountered in any of the touched files beyond those caused by the removals themselves. The removals were self-contained — no imports became unused, no other identifiers were orphaned. The `popover.tsx` file had no unused import from removing the trio (the `cn` import and `React` are both still used by the remaining four components). State: none encountered.
