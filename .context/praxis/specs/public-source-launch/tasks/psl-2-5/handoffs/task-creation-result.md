# Task Creation Result: psl-2-5

## Task overview

psl-2-5 is the fourth rename slice, covering the wire names, each written on one side of the PHP↔JS boundary and read on the other. Free REST moves to `sekeditor/v1`, and Pro REST splits onto `sekeditorp/v1`. Script and style handles are renamed, including Pro's dequeues of free's handles. Admin page slugs move, along with the screen ids derived from them and the help-tab ids. The preview route and its query vars move. `window.sekCurrentValues` and `__sekPreviewCleanup` are renamed. Three dead `wcp*` localizations are dropped, and `wcpMassMigration` becomes `sekeditorpMassMigration`, with the `check-package.mjs` Tier A entry following it.

## Template catalogue patterns referenced

The generator adapts `generator/refactor.md` § Ledger-Authorised Rename Sub-Variant, organised by atomic group. The evaluator adapts `evaluator/prompt.md`, selected because the TypeScript gates are present; its bundle freshness, Playwright-Dispatch Variant and config-gated premium screen sections are the browser backbone. It adds Phase Sw from `evaluator/sweep-verification.md`, run over both source and the built dists. Documentation uses `documentation/standard.md` on sonnet: five diagrams to judge and two repos to stage.

## Validations rationale

`[check-prefix, type-check, type-check-pro, lint, test, test-pro, build:free, build:premium, php-test, check-pot, check-schema, lint-config, lint-config-field-types, check-free-source, release-free, release-pro, browser]` (the two `lint-config` tokens were added at round 1, M7). `check-free-source` is here because the Tier A rename changes that checker's token set and re-opens its `orphaned` exclusion evidence. `type-check-pro` was added while authoring, after the maker-approved proposal: this slice edits `pro/src/`, which the root `type-check` does not cover. It is called out to the maker in the phase summary.

## Prompt design choices

The Pro REST split gets a route table (route, namespace before and after, every caller), because a caller on the wrong namespace 404s in the browser while unit tests that mock `apiFetch` stay green. The preview route row is the path form, because the CSS class `sek-preview-error` and the `data-sek-preview` attribute share the stem and stay. Both plugins are reactivated on both sites after the route change, or `wp rewrite flush` is run. The rule is added on every `init`, but WordPress serves it only after the `rewrite_rules` option is re-flushed, which only activation does (corrected at round 1, H6). The `orphaned` re-measure uses the same two counts the checker's evidence string records, verified on the live tree at authoring (22 hits in 14 files).

## Concerns and risks

This is the widest browser surface in the phase. The evaluator's list (editor, save, preview payload, Yoast bridge, slugs, four islands, Pro REST namespace, single bundle) is long but each item maps to a renamed wire name. The docs-site screenshot manifest is edited here, but recaptures are psl-5-1's, so the prompt routes a note if any capture shows an old slug.

## Revisions after review

Round 1 (`task-creation-review-1.md`, full: 12 H, 12 M, 12 L across the phase; the maker said fix all) changed this task in these ways:
- **Theme prose.** This task owns the prose-only rows found in theme files and commits the theme edits, which psl-2-6's ZIP build needs. Its "State for psl-2-6" note lists the changed theme paths (H2).
- **Rewrite rule.** The reason for the reactivation is corrected, and `wp rewrite flush` is offered as an alternative (H6).
- **Screen ids.** The real forms are named (H7).
- **Diagrams.** The three architecture diagrams carry pre-brand `wce` identifiers and are marked outdated (H12; maker's choice: mark, do not rewrite).
- **Token files.** They are built from literal rows (M2).
- **Staging.** It covers every `git status` path (M5).
- **Stacks.** They are brought up first (M6).
- **Validations.** `lint-config` and `lint-config-field-types` were added (M7).
- **Sweeps.** They are limited to the checker's domain (M8).
- **Template clause.** The status-flip clause is disapplied (M10).
- **Smaller fixes.** A shorter commit subject (L1), `sequential-single-file-reshape` in the lessons (L5), and an expected total adjusted for added rows (L8).

Round 2 (`task-creation-review-2.md`) made two changes:
- The manifest now records `test-pro` as coming from the plan, not as a widening (R2-L2).
- The sweep roots come from `DOMAIN_ROOTS`, excluding `scripts/prefix-rename/` (R2-M1, R2-M2).

Round 3 (`task-creation-review-3.md`; the maker said fix them):
- Sweep exclusions come from `EXCLUDED_PATHS`, read with the checker's `node -e` import alongside `DOMAIN_ROOTS` (R3-H2).
- Maker decision (2026-11-25): the starterkit Composer name is renamed here, `sek/starterkit` to `sekeditor/starterkit`, with a new mapping row, the allowlist rule removed, the reconciliation regenerated (superseded at round 4: R4-H3, hand edit) and the lock hash refreshed; evaluator Sw6 checks it.

Round 4 (`task-creation-review-4.md`; the maker said fix them):
- `reconcile.mjs` is not run; `reconciliation.md` gets a three-edit hand change, which Sw6 checks exactly (R4-H3).
- The lock is noted as already stale before the edit, a `plugin-api-version` change is allowed, and `composer --version` is recorded (R4-L1).
