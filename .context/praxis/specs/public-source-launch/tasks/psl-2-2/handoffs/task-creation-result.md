# Task Creation Result: psl-2-2

## Task overview

psl-2-2 is the first rename slice. It renames the namespace class (`SEK\` and its `Core`, `Migrations` and `Tests` sub-namespaces to `SEKEditor\`; `SEKPro\` to `SEKEditorPro\`) in every consumer at once. That covers both plugins, `packages/sek-core`, the three themes' fully qualified `\SEK\SectionRenderer` calls, string class references in PHP, JSON, TypeScript and shell, tests, scripts and runbooks. It also regenerates the Composer autoload: three PSR-4 maps, the free lock's `sek-core` entry, and `dump-autoload` in both plugins.

## Template catalogue patterns referenced

The generator adapts `generator/refactor.md` § Ledger-Authorised Rename Sub-Variant. The mapping's `assigned_task` column is the authorisation contract, with the pre-substitution cross-check and atomic change groups. The evaluator adapts `evaluator/php-evaluator.md`, per the selection rule (a PHP gate and no TypeScript gates). It adds Phase Sw from `evaluator/sweep-verification.md` and the Playwright-Dispatch Variant from `evaluator/prompt.md`. Documentation uses `documentation/standard.md` on haiku.

## Validations rationale

`[check-prefix, php-test, test, test-pro, check-pot, check-schema, lint-config, lint-config-field-types, release-free, release-pro, plugin-check, browser]` (the two `lint-config` tokens were added at round 1, M7). The plan's list was extended with `test-pro`, `check-pot` and `check-schema` (maker-approved). `release-free` runs `checkClassmap`, which fails on a stale autoload map. `plugin-check` follows `release-free` because it reads `build/section-editor-kit/`. `browser` covers both Playwright projects, run sequentially, and an agent-browser smoke on both sites.

## Prompt design choices

`MARK_RE` is left to psl-2-3, whose row `tooling-plugin-check-mark-re` renames the whole span (round 4, R4-M1). The Composer section names the containers explicitly: the free php-cli container tmpfs-masks the Pro plugin, so Pro's `dump-autoload` runs in the premium container. It also states the expected lock diff: the `sek-core` entry's autoload block and its `dist.reference`, which for a path repository is Composer's config hash. The `content-hash` may stay unchanged. This was corrected at round 1, M9. The prompt forbids dev-site requests until both autoloaders are regenerated, because Pro `use`s free's namespaces and a half-renamed request fatals.

## Concerns and risks

`composer update section-editor-kit/sek-core` can move more than the target package if the lock is old. If it does, the prompt restores the lock with `git checkout` and re-runs; it never hand-edits the lock. Whether Pro's `content-hash` goes stale after its map change is left to `composer validate`; the generator regenerates with `--lock` only if `validate` asks for it. The slice rule (renaming prose mentions too) means runbooks and test markdown change here, not in psl-2-6.

## Revisions after review

Round 1 (`task-creation-review-1.md`, full: 12 H, 12 M, 12 L across the phase; the maker said fix all) changed this task in eight ways:
- It added probes for the backslash-free root namespace declarations (H1).
- The "no old namespace" autoload probe now searches both `SEK\\` and `SEKPro\\` (H5).
- The theme call-site list now names all seven files (H10).
- The stacks are brought up before the first `docker compose exec` (M6).
- `lint-config` and `lint-config-field-types` were added to the gates and validations (M7).
- The evaluator's independent sweeps are limited to the checker's domain (M8).
- The lock-diff expectation is corrected (M9), and the rename template's status-flip clause is disapplied (M10).
- Staging is now every `git status` path (M5), the evaluator's diff read is filtered (L7), and the expected total allows for added rows (L8).

Round 2 (`task-creation-review-2.md`) made two more changes:
- The Sw5 diff read now takes added lines only, plus a per-file `numstat` balance check (R2-H4).
- The sweep roots come from `DOMAIN_ROOTS`, excluding `scripts/prefix-rename/` (R2-M1, R2-M2).

Round 3 (`task-creation-review-3.md`; the maker said fix them):
- Sw5 now compares removed lines against added lines with the namespace substitution undone, which catches a sibling form renamed on a namespace line and replaces the `numstat` check (R3-H1, R3-M1, R3-L1).
- Sweep exclusions come from `EXCLUDED_PATHS`, read with the checker's `node -e` import alongside `DOMAIN_ROOTS` (R3-H2); the generator gate names that source (R3-L5).

Round 4 (`task-creation-review-4.md`; the maker said fix them):
- Sw5 also excludes `.context/`, so the orchestrator's handoff-index entries are not residue (R4-H1), and its `SEKEditor` premise is restated against psl-2-1's committed files (R4-H2).
- `MARK_RE` now follows psl-2-1's mapping: psl-2-3's row owns the whole span, so this slice leaves it alone. This reverses the round-1 decision to move its namespace alternative here (R4-M1).
