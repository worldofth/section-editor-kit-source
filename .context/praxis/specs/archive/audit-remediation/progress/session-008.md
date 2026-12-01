# Session 8 — ar-4-1: Remove four dead artefacts + correct stale AssetLoader comment

## Summary

Phase 4 complete. Four dead artefacts removed across every layer they occupied, and one stale comment corrected.

**Popover trio removed**: Project-authored `PopoverHeader`, `PopoverTitle`, and `PopoverDescription` deleted from `src/components/ui/popover.tsx` (function definitions and export entries); four actively-used base components (`Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverAnchor`) untouched.

**themeStylesheetUrl three-layer removal**: Dead value removed from TS type declaration (`window.wcpMassMigration` block in `MassMigrationPreviewDialog.tsx`), test fixture (`WCP_GLOBAL` constant in `MassMigrationPreviewDialog.test.tsx`), and PHP injection layer (`wp_localize_script` array in `AdminPages.php`). Remaining three fields (`nonce`, `restRoot`, `adminUrl`) intact in all three carriers.

**WCE_QUERY_NAMESPACE inline-then-delete**: Local consumer in `useRegisteredShortcodes.ts` updated from `[WCE_QUERY_NAMESPACE, 'shortcodes', 'registered']` to `['wce', 'shortcodes', 'registered']` (inline literal); then the `export const WCE_QUERY_NAMESPACE = 'wce' as const` declaration and its docblock deleted. No undefined-symbol gap: type-check passed with both edits on the same pass.

**AssetLoader comment corrected**: The `if (!empty($entry['css']))` parity branch in `enqueueYoastIntegration()` now carries an accurate comment: "The integration entry ships no CSS (wpi-4-2 shipped without adding CSS), so this branch is an intentional parity no-op mirroring enqueue()." The stale claim ("will no-op until wpi-4-2 or later adds CSS") replaced. Branch itself untouched.

## Validation Results

All checks passed on first run:

- **type-check**: `npm run type-check` — exit 0
- **lint**: `npm run lint` — exit 0
- **test**: `npm run test -- src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — exit 0 (9 tests passed, 258ms)
- **build**: `npm run build` — exit 0
- **php-test**: Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible` all exit 0), then `make test` — exit 0 (255 tests, 1358 assertions, all passed)

Post-removal sweeps (zero-hit verification):

- `rg 'PopoverHeader\|PopoverTitle\|PopoverDescription' src/ tests/` → exit 1 (no survivors)
- `rg 'themeStylesheetUrl' src/ site/ tests/` → exit 1 (three-layer removal complete)
- `rg 'WCE_QUERY_NAMESPACE' src/ tests/` → exit 1 (no survivors)
- Base quartet and three remaining carriers intact and verified

## Lessons Applied

### refactors-replace (weight 4)

Governed all four removal units. Each artefact deleted entirely from every layer it occupied — no fallback path, no "for reference" retention. The deletion-list contract treated as both authoritative scope and closed-loop obligation. Post-removal sweeps confirmed zero hits for every removed identifier across source trees and test suites.

Evidence: popover trio, themeStylesheetUrl three-layer, WCE_QUERY_NAMESPACE all swept post-removal with exit code 1 (zero matches).

### handoff-runtime-read (weight 5)

Applied discipline: every edit site located by identifier, not by line number. Target files read immediately before editing. Line numbers in the prompt (~36-38 for useRegisteredShortcodes, ~57 for docblock, ~48/~58/~68 for popover functions, ~886 for PHP) treated as authoring-time references only. Identifier-based search located exact text in each case. The two-step `WCE_QUERY_NAMESPACE` inline-then-delete verified no undefined-symbol gap (type-checker confirmed it on the same pass).

Evidence: all seven file edits located by identifier; type-check exit 0 on inline + delete in one pass.

### fix-all-errors (weight 3)

No pre-existing type errors, lint warnings, or broken references encountered in any touched files beyond those caused by the removals themselves. The removals were self-contained: `cn` import and `React` still used by remaining four popover components (no orphaned imports). State: none encountered.

Evidence: type-check and lint both exit 0 with no fallout cleanup required.

## Assumption Validation Log

No row in scope for Phase 4. The spec carries four AVL entries (A1–A4):

- **A1** (full export sweep ~half actionable) — validates in Phase 5 (dual-build sweep), not Phase 4.
- **A2** (no feature-flag false-reading cluster beyond ~3–5 lazy exports) — validates in Phase 5 (findReferences vs both build profiles), not Phase 4.
- **A3** (IconField error pattern is canonical) — already validated in Phase 2 (ar-2-1, per-field Vitest confirmed mirrored UI across ButtonGroupField and ColorField).
- **A4** (landing after safety spec avoids merge conflict) — scheduling assumption, validates during cross-spec sequencing, not Phase 4 task execution.

No AVL row advanced by dead-artefact removal. All rows untouched.

## Diagrams

No diagram impact. Deterministic grep of `.context/praxis/diagrams/**` for every identifier this spec touches (`themeStylesheetUrl`, `Popover*` trio, `WCE_QUERY_NAMESPACE`) returned zero diagram matches. The task's `diagrams` array is empty. No diagram-evaluation step required.

## Commit Message

```
[ar-4-1]: refactor - Remove four dead artefacts and correct stale AssetLoader comment

Remove project-authored but never-consumed Popover component variants (PopoverHeader,
PopoverTitle, PopoverDescription) from src/components/ui/popover.tsx. Delete the
themeStylesheetUrl dead artefact across its three layers (TS type declaration, test
fixture, PHP injection). Inline the WCE_QUERY_NAMESPACE literal into its sole consumer
in useRegisteredShortcodes.ts and remove the now-unused export. Correct the stale
comment above the AssetLoader CSS parity branch to reflect current reality (wpi-4-2
shipped without adding CSS, making the branch an intentional no-op).

All four removals verified by post-removal sweeps (zero residual references). Base
Popover quartet, three remaining window-type fields (nonce/restRoot/adminUrl), and
the parity branch itself all preserved and verified intact.
```

No deviations from spec. All removals applied as specified; post-removal sweeps verified zero residue.
