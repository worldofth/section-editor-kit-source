# Carry-Over Findings from Audit 2026-06-11-1

Post-completion supplement to audit run 2026-06-12-1, produced by a substance-level diff of the two runs' verifier outputs (both runs audited byte-identical source; the old run used text-search evidence, this run used LSP-backed evidence). Of the old run's ~54 verified/uncertain findings, approximately 44 have direct counterparts in this run's verified set — often with stronger evidence. The 10 findings below exist ONLY in the 2026-06-11-1 audit and should be treated as an addendum to this run's overview when scoping the fix dispatch.

## Class 1 — Deliberately dropped category (2 findings)

`boundary-contract-drift` ran on php-pro-plugin in the old run but was rejected from that area this run on `language: ts` applicability grounds (step-2 gate, Decision 2). The TS side of the contract is covered by this run's `lib-migrations-bcd-1`; these two PHP-side findings were not re-examined and still stand:

| Old finding_id | File | Claim |
|---|---|---|
| php-pro-plugin-boundary-contract-drift-1 | site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php:87-92 | `Runner::migrateAfterReconcile` lacks a `sectionPath` parameter and always hardcodes `sectionPath: []` in failure records — same contract surface as this run's lib-migrations-bcd-1, but a distinct defect |
| php-pro-plugin-boundary-contract-drift-2 | site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1742-1748 | PHP preview failure records include `postId`/`postTitle`/`editUrl` fields not declared in the TS `PreviewFailure` interface |

## Class 2 — Apparent misses (8 findings)

Judgment-based categories (no deterministic pre-filter) have run-to-run sampling variance: this run's finders swept different sites within the same area/category. These old-run findings were verified against the same source state and remain live:

| Old finding_id | Area / Category | File | Claim |
|---|---|---|---|
| php-pro-plugin-error-handling-theater-1 | php-pro-plugin / error-handling-theater | includes/RestController.php:1077-1086 | `handleGetSectionsRanked()` silently converts `$wpdb->get_results()` failure into a 200 response with `sections: []` |
| php-pro-plugin-error-handling-theater-2 | php-pro-plugin / error-handling-theater | includes/AdminPages.php:520-521 | `json_decode(file_get_contents())` silent false-on-failure swallow across 4 enqueue methods, no logging |
| php-pro-plugin-error-handling-theater-3 | php-pro-plugin / error-handling-theater | includes/AdminPages.php:614-617 | `enqueueSectionUsageListScript` — third occurrence of the same silent `file_get_contents → json_decode` failure (was `uncertain`/low-confidence in the old run) |
| php-free-plugin-error-handling-theater-6 | php-free-plugin / error-handling-theater | includes/PreviewController.php:401-406 | `renderFragments()` catch drops `Throwable` entirely, logs nothing, returns a generic string |
| php-free-plugin-inconsistent-patterns-1 | php-free-plugin / inconsistent-patterns | includes/AdminPages.php + includes/ConfigFormHandler.php | `wp_die()` called with bare strings in some guard positions and `__()`-wrapped strings in equivalent positions |
| php-free-plugin-inconsistent-patterns-3 | php-free-plugin / inconsistent-patterns | includes/ConfigLoader.php + wp-component-editor.php | `admin_notices` registered as an entry-file method reference in one place and an inline self-registration closure in another |
| php-free-plugin-comments-2 | php-free-plugin / comments | includes/AssetLoader.php:113-115 | Stale comment claims the CSS branch no-ops "until wpi-4-2 or later adds CSS" — wpi-4-2 completed without adding CSS |
| components-ui-dead-code-1 | components-ui / dead-code | src/components/ui/toggle.tsx:46 | `Toggle` exported but never imported by any consumer (only `toggleVariants` is consumed) |

## Methodology note

The comparison cuts both ways: this run's LSP-backed pass surfaced ~13 findings the old text-search pass missed or wrongly excluded, while the old run's finders visited 8 sites this run's finders did not. Deterministic categories (dead-code via LSP findReferences) are near-perfectly reproducible across runs; categories without a deterministic pre-filter (error-handling-theater, comments, inconsistent-patterns) sample the candidate space differently each run. Fix-dispatch scoping should read this run's overview.md as primary and this file as the addendum; the old audit folder need not be re-read beyond the 10 entries above.
