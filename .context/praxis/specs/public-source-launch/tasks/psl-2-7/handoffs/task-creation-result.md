# Task Creation Result: psl-2-7

## Task overview

psl-2-7 closes Phase 2 by proving the rename complete. It reruns the inventory-independent enumeration and reconciles it, runs the zero-hit sweep, runs Plugin Check with prefix enforcement now switched on (proven by a planted control), and runs the full suites. The documentation step then flips A3 (completeness) and A8 (docs-links byte-stable) to terminal states. It runs on the evaluator-first pipeline: the generator runs only if the assessment finds residue.

## Template catalogue patterns referenced

The pipeline is `templates/base/evaluator-first-pipeline.yaml`, whose header carries the loop rules (a) to (e). The evaluator adapts `evaluator/php-evaluator.md`, per the selection rule, with Phase Sw and the Playwright-Dispatch Variant. The generator adapts `generator/general.md` with `refactor.md`'s rename disciplines, scoped to the evaluator's numbered findings and with the `decision: needed` escalation. Documentation uses `documentation/standard.md` on sonnet, because it flips two AVL rows.

## Validations rationale

`[check-prefix, php-test, test, test-pro, check-pot, check-schema, lint-config, lint-config-field-types, release-free, release-pro, plugin-check, browser]` (the two `lint-config` tokens were added at round 1, M7), the plan's list plus `check-pot` and `check-schema` (maker-approved). The assessment runs every one of them, plus `check:free-source`, `check:docs-links` (A8) and both builds before Playwright.

## Prompt design choices

The enumeration restarts from psl-2-1's recorded commands, not from the mapping, because the lesson's point is that a mapping-anchored check cannot see a form nobody wrote down. The spec's own sweep tokens are re-run independently of `check:prefix`, so a checker defect cannot certify itself.

For Plugin Check, the prompt sends the evaluator to the installed 2.1.0 source (`site/web/app/plugins/plugin-check/includes/Scanner/Prefix_Scanner.php`, found at authoring). Round 1 settled two facts from that installed source (H3).
- A `PrefixAllGlobals` finding is always a WARNING: `Prefixing_Check::add_result_message_for_file` forces `$error = false` and severity 6.
- `build/pcp-report.json` records every pass's items with their type.

So `plugin-check.sh`, which gates only on `plugin_repo` ERRORs, exits 0 on a prefix finding. The evidence is the WARNING items in the report. The planted control runs on a scratch copy through `ARTIFACT`, and the real run comes last so the report reflects the real artifact.

## Concerns and risks

Prefix findings are WARNINGs (settled at round 1), so the gate script's exit code says nothing about them; the evaluator reads the report's WARNING items instead. Docs-site hits are expected and routed to psl-5-1 as a starting inventory, not counted as residue. A3 may honestly end `Refined`, because Plugin Check judges PHP globals only, so wire names rest on the sweep alone.

## Revisions after review

Round 1 (`task-creation-review-1.md`, full: 12 H, 12 M, 12 L across the phase; the maker said fix all) made these changes:

- H1: an independent probe for the root namespace declarations.
- H3: Plugin Check evidence is read from the report's WARNING items, and exit 0 is expected.
- H4: the predicate-count filter.
- M1: sweep-token hits must be covered by allowlist rules.
- M2: token files are built from literal rows.
- M7: `lint-config` gates.
- M8: out-of-domain trees are swept as informational.
- M12: a second independent sweep covers the old slugs, routes and handles.
- L12: the rule (b) departure is recorded in the manifest.

Round 2 (`task-creation-review-2.md`) made three changes:
- **R2-H1.** Prefix items are now read from every pass. Pass V scans the whole artifact, vendor included, so it carries `includes/`, `starter/` and the main file. At task creation, passes A and A_repo were empty and all 66 first-party items sat in V and V_repo. An item counts as first-party unless it is under `vendor/` outside `vendor/section-editor-kit/`. An empty pass must be explained, never read as clean.
- **R2-L3.** The `Prefixing_Check` line range is consistent across the files.
- **R2-M1 and R2-M2.** Sweep roots come from `DOMAIN_ROOTS`, with `scripts/prefix-rename/` excluded.

Round 3 (`task-creation-review-3.md`; the maker said fix them):
- Sweep exclusions come from `EXCLUDED_PATHS` (R3-H2).
- An `empty` Plugin Check pass is explained from the script and `commands.<pass>`, since per-pass output is torn down (R3-M2).
- Wording: function span 108-114 (R3-L2), `$rel` stripping per pass (R3-L3), list indentation and tense (R3-L4).
