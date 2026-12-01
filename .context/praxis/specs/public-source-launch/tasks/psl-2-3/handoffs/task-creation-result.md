# Task Creation Result: psl-2-3

## Task overview

psl-2-3 is the second rename slice: free functions (`sek()` becomes `sekeditor()`, plus `sek_text`, `sek_render_sections`, `sek_docs_url`, `sek_extension_registry`, `sek_bootstrap` and the rest), constants (`SEK_*` to `SEKEDITOR_*`, `SEK_PRO_*` to `SEKEDITORP_*`), Pro's `sekp_fs`, the `$GLOBALS` slots, the starter's file-scope variables, the theme-owned helpers under P8, and the tooling regexes and runbook `sed` lines that read these names. It carries the slice's riskiest edit: the cross-plugin version gate, which self-deactivates Pro if any saved intermediate state fails it.

## Template catalogue patterns referenced

The generator adapts `generator/refactor.md` § Ledger-Authorised Rename Sub-Variant. The evaluator adapts `evaluator/php-evaluator.md`, with Phase Sw from `evaluator/sweep-verification.md` and the Playwright-Dispatch Variant from `evaluator/prompt.md`. It adds a phase for the version gate and the cross-plugin contract. Documentation uses `documentation/standard.md` on haiku (maker decision).

## Validations rationale

`[check-prefix, php-test, test, test-pro, check-pot, check-schema, lint-config, lint-config-field-types, check-docs-links, release-free, plugin-check, browser]` (the two `lint-config` tokens were added at round 1, M7). `check-docs-links` is A8's evidence: the JSON must stay byte-identical after `SEK_DOCS_BASE_URL` and the generator's regex are renamed. `plugin-check` exercises the renamed smoke (`function_exists('sekeditor')`, the renamed constant, the starter install). `browser` covers both Playwright projects and the three themes rendering.

## Prompt design choices

The edit order for the version gate comes from the lesson's edit-order paragraph and is written as numbered steps. The prompt names all three predicate copies Phase 1 left (priorities 4, 10 and 20), because a missed copy deactivates Pro. Five atomic groups are named explicitly, each a name and the tooling or test that reads it. The theme check compares rendered sections with `_sek_data`, because an un-renamed `function_exists('sek')` guard fails quietly into `the_content()`. The gitignored dev mu-plugin is edited by the agent (maker decision), with its `sekp_fs_loaded` hook left for psl-2-4.

## Concerns and risks

`PAGE_PHP_REPLACEMENT` is also pinned in docs-site's `demo-sections.mdx`, which is psl-5-1's. The prompt routes a coordination note rather than editing docs-site.

## Revisions after review

Round 1 (`task-creation-review-1.md`, full: 12 H, 12 M, 12 L across the phase; the maker said fix all) changed this task in eight ways:
- **Predicate count.** The version-predicate check filters out the comment line (H4).
- **Token files.** They are built from literal rows only, with regex rows run separately (M2).
- **Staging** covers every `git status` path (M5).
- **Stacks.** They are brought up first (M6).
- **Validations.** `lint-config` and `lint-config-field-types` were added (M7).
- **Evaluator sweeps.** Limited to the checker's domain (M8).
- **Template clause.** The status-flip clause is disapplied (M10).
- **Smaller fixes.** A shorter commit subject (L1), the expected total allows for added rows (L8), and a read-only proof of `pro-test-build.mjs`'s renamed regex (L9). Runbook `sed` changes cannot be exercised end to end in this task. The evaluator runs each changed extraction read-only against the live file.

Round 2 (`task-creation-review-2.md`) made one change here: the sweep roots now come from `DOMAIN_ROOTS`, excluding `scripts/prefix-rename/` (R2-M1, R2-M2).

Round 3 (`task-creation-review-3.md`; the maker said fix them):
- Sweep exclusions come from `EXCLUDED_PATHS`, read with the checker's `node -e` import alongside `DOMAIN_ROOTS` (R3-H2).

Round 4 (`task-creation-review-4.md`; the maker said fix them):
- `MARK_RE` is renamed here in one edit, per psl-2-1's row `tooling-plugin-check-mark-re`; psl-2-2 no longer touches it (R4-M1).
