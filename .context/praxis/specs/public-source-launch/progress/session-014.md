## Session 14 - 2026-11-25T15:38:14Z

### Task: psl-2-7 - Rename completeness gate: fresh enumeration, zero-hit check:prefix, Plugin Check with prefixes enforced (planted control), full suites; flip A3 and A8
**Status**: passed
**Complexity**: 2hr

The documentation step followed `documentation/deviation.md`, because the union of the generator's Deviations sections lists `D1`. Iteration 1 (`generator-result-1.md`) records D1, and iteration 2 (`generator-result-2.md`) reads `None.` without withdrawing it, so the mechanical switch applies. The task is evaluator-first: the uncounted assessment (`counted_evaluation: false`, iteration 1) returned `iterate` with two findings, the generator fixed F2 and escalated F1 with `decision: needed`, the maker answered option (a) in `decision-1.md`, the generator applied that answer, and the counted verification (iteration 2) passed. The assessment round is rule (a) and the decision round is an orchestration wait under rule (d), so `failure_count` stays 0.

### What was done

The assessment evaluator re-enumerated every `sek`/`wcp` form in the rename domain independently of the inventory, using psl-2-1's per-stratum `git ls-files` plus `rg -o -i` command with no `\b`. It reconciled 1158 distinct forms against psl-2-1's 1141: all 443 forms that departed carried a `row:` disposition, and the arrivals were renamed forms or checker-test row ids, so there was no new and no unrenamed residue. It then ran the zero-hit sweep, read Plugin Check 2.1.0 from the installed copy, planted two unprefixed functions in an artifact copy, ran the real artifact, and ran every suite. It found F1 (Medium) and F2 (Low).

F2 was an allowlist coverage gap. The old-slug sweep's Data Models literals `sek-docs-` and `sek-pro-` had 27 hits that no `allowlist.yaml` rule covered: the `sek-docs-site` and `sek-marketing-site` repo and Netlify names, and the Pro DOM ids `sek-pro-rebuild-button` and `sek-pro-rebuild-progress`. None is rename residue (D5 limits the rename to PHP and PHP-registered names, and the repo names are external), but the allowlist header requires every remaining hit to sit inside a rule. Generator iteration 1 extended `slug-prefixed-dom-names` with `|sek-pro-rebuild-(?:button|progress)`, added the rule `repo-and-site-names` (`\bsek-(?:docs|marketing)-site\b`, example `operations/README.md:29`), and moved twelve form lines in `scripts/prefix-rename/reconciliation.md` from `out-of-scope:` to `allow:` (summary allow 467 to 479, out-of-scope 367 to 355, plus a dated psl-2-7 note). It checked the fix with a whole-domain sweep of the two literals: 38 occurrences, 0 uncovered, against 27 uncovered under the HEAD rules as the positive control. That reconciliation edit was made by hand, which is deviation D1 below.

F1 was one first-party Plugin Check warning on the real free artifact, in the vendor-inclusive harness passes V and V_repo only: `WordPress.NamingConventions.PrefixAllGlobals.InvalidPrefixPassed` at `includes/AdminPages.php:1`, "The "sekeditor/theme" prefix is not a valid namespace/function/class/variable/constant prefix in PHP." The installed `Prefix_Scanner` splits candidate prefixes on `_` (folding `-` and `\`) and never on `/`, so the hooks `sekeditor/theme_directory` and `sekeditor/theme_uri` both yield the candidate `sekeditor/theme`. In V's vendor-inclusive pool that candidate survives the subset pruning and clears the threshold. The stock-view passes A and A_repo, which match what a wp.org reviewer runs, are empty. The gate still exits 0, because `Prefixing_Check.php:110-111` forces every prefix item to a WARNING. The generator escalated it (`decision: needed`) with three options. The maker answered "ah great so it's wordpress being bad, lets go with the recommendation then", which `decision-1.md` records as option (a): accept it as a Pass V artefact, change no hook, record it in A3's limit 2 and add a harness note.

Generator iteration 2 applied the decision with a 13-line comment under the Pass V entry of the `scripts/plugin-check.sh` header (`:34-46`). The comment says which passes carry the item, why the scanner produces it, why A and A_repo stay clean, why the gate ignores it, and that any other first-party PrefixAllGlobals item in any pass is real. The generator then ran the full gate list that iteration 1 had deferred. No PHP, TypeScript, schema, `.pot`, mapping row or packaged file changed in either round.

The counted verification evaluator (iteration 2) re-ran Phases 1 to 3 in full and every Phase 4 gate except the builds and Playwright, which no changed file can reach. Its results:

- **Fresh enumeration.** 1159 distinct forms now against 1141. 443 departed forms, all `row:`. 461 arrivals: 460 as before plus `sekeditor/theme`, the prose in the new harness note, which carries the renamed stem and no old form. No new residue, no unrenamed residue.
- **Zero-hit sweep.** `npm run check:prefix` exit 0 (`clean: 0 hits`, 1029 files scanned, 31 binary skipped), and `--slice psl-2-2` to `psl-2-6` each exit 0. The nine spec sweep tokens give no uncovered hit and no rule covers an in-scope identifier. The root-namespace probe `namespace SEK(Pro)?;` finds none, with 44 `SEKEditor(Pro)` declarations as the control. The old slug, route and handle sweep gives 198 hits and 0 uncovered (iteration 1: 27).
- **Plugin Check scanner reading.** From the installed 2.1.0 copy: candidates need 4 or more characters (`Prefix_Scanner.php:551`), a namespace always counts (`:530`), matching is case-insensitive (`:488`, `:632`), candidates split on `_` only (`:503-505`, `:673`, `:681`), subset pruning at `:742-761`, and `Prefixing_Check.php:110-111` forces WARNING. After the rename the stock-view prefix is `sekeditor`; before it, the only first-party candidate `sek` failed the length filter and enforced nothing.
- **Planted control.** Two plants in an artifact copy, `psl_planted_control_v2` at `includes/helpers.php:186` and `zzplant_starter_probe_v2` at `starter/sections/sek-hero.php:89`, were each reported as `NonPrefixedFunctionFound` in A, A_repo, V and V_repo. Enforcement is proven in every pass that reaches each partition, so the emptiness of A on the real artifact is a clean result, not a broken pass.
- **Real run.** `npm run release:free` then `bash scripts/plugin-check.sh`, exit 0. Counts (ERROR/WARNING): A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0. First-party PrefixAllGlobals items: 0 in A, A_repo, K and K_repo, and exactly the accepted F1 item in V and V_repo. The other 13 V prefix items are third-party. `plugin_repo_errors=0`, `sek_core_plugin_repo_errors=0`, `sek_core_stub_plugin_repo_errors=0`, every smoke line `SMOKE PASS`, teardown complete.
- **Suites.** `make test` exit 0 (free 872 tests, 8280 assertions, 1 existing skip; premium 342 tests, 1736 assertions). `npm run test -- --run` 135 files and 2468 tests, `npm run test:pro -- --run` 17 files and 163 tests, `make check-pot`, `npm run check:schema`, `npm run lint:config` (6 of 6), `npm run lint:config:field-types` (38 of 38 and 1 of 1), `check:free-source` (277 files, 0 hits), `check:docs-links`, `release:free` and `release:pro` all exit 0. `build:free`, `build:premium` and both Playwright projects were not re-run, because neither round changed a file they read; iteration 1 ran them green at this HEAD (`test-results/psl-2-7-free` 25 passed and 2 skipped, `test-results/psl-2-7-premium` 33 passed).
- **Cross-plugin checks.** `wp plugin list` on premium shows both plugins active at 1.0.0. The three `version_compare` predicates in Pro's main file name `SEKEDITOR_VERSION` and `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`. Every Pro hook listener matches a free fire. The REST namespaces are `sekeditor/v1` and `sekeditorp/v1` with no cross callers. Pro dequeues free's renamed `sekeditor-editor-*` handles. Three agent-browser checkpoints from iteration 1 (free editor with preview and save, premium editor with preview and save, the Pro section-usage island) stand because no runtime file changed.

Iteration 1 recorded `npm run check:prefix -- --include-docs` as exit 1; iteration 2 reproduced it unchanged. Its figures are under the docs-site heading below.

### Assumption Log audit

The AVL is present in this spec's own `spec.md` (`rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` printed `88:### Assumption Validation Log`). It holds rows A1 to A8, and the task prompt names A3 and A8 for this task. Both were flipped, and the post-edit `git diff -- spec.md` shows both changed rows.

A3 moved from Pending to Refined, as the newest evaluator's `## A3 evidence` proposes and its own evidence supports. Refined, not Confirmed, because the rename is proven complete for PHP globals within three stated limits: Plugin Check judges PHP globals only, the harness's vendor-inclusive passes V and V_repo carry one accepted `InvalidPrefixPassed` "sekeditor/theme" WARNING (and derive third-party prefixes that loosen first-party enforcement), and Plugin Check never judges sek-core's namespaced classes. The Validation Method states the real run's prefix findings as none in A and A_repo, and one accepted harness artefact in V and V_repo, not the prompt's bare "(none)", which both generator iteration 2 and evaluator iteration 2 flagged as contradicting `build/pcp-report.json`.

A8 moved from Pending to Confirmed. psl-2-3 ran `check:docs-links` after renaming the constant and exporter regex (exit 0). Today's run also exits 0, docs-site is clean, and `docs-links.json` has one commit, `988b048` of 2026-10-15, so Phase 2 never committed to it.

A1 stays as found (Refined at Phase 1). A2, A4, A5, A6 and A7 stay Pending: the evidence of this task does not touch the export reproducibility, the update manifest, the privacy scan, asset licences or the data migration.

### Deviations from Plan

D1: `scripts/prefix-rename/reconciliation.md` was hand-edited, although its header says "Do not edit by hand" and it is regenerated by `node scripts/prefix-rename/reconcile.mjs`. A rerun would rebuild the whole file from the post-rename tree and discard the psl-2-1 baseline the file records, which is why psl-2-5 hand-edited it too (its D1). The twelve changed lines are exactly the forms where the two new allowlist rules add a span, computed with the checker's own `allowSpans`. The task prompt sanctioned it ("Then add the disposition to `reconciliation.md`"), so it is `pre_approved: true` and `budget_counted: false`, tallied in `sanctioned_count`.

The one non-deviation worth naming is F1. Accepting the item and recording it instead of renaming two hooks follows the maker's decision (option (a)); no plan element changed, so it is not recorded as a deviation.

### Disposition Shifts

Reinforced: the enumerate-then-reconcile contract caught an allowlist coverage gap (F2) that the sweep's pass/fail result alone would have hidden, and its positive control (27 uncovered under the HEAD rules) is what proved the fix. Reinforced: reading the installed scanner source, not its documentation, found the `/` split rule that explains F1. New: a vendor-inclusive harness pass can surface a first-party item that the stock reviewer view cannot see, so a harness note states which pass shows which items, and "any other first-party item is real".

### Lessons Applied

- `enumerate-then-reconcile-for-completeness-contracts`: applied. The assessment evaluator enumerated fresh (1159 forms against 1141, 443 departed all `row:`), and the generator swept all 1060 domain files for the two Data Models literals behind F2 (38 occurrences, 0 uncovered, 27 uncovered as the HEAD-rules control). The result lives in `reconciliation.md`'s lines and summary.
- `verify-framework-specifics-against-installed-source`: applied. Both generator rounds and both evaluator rounds re-read `Prefix_Scanner.php:488,503-505,530,551,647-658,673,681,742-761` and `Prefixing_Check.php:110-111` from `site/web/app/plugins/plugin-check/`, version 2.1.0 (`plugin.php:8`), and the harness note at `scripts/plugin-check.sh:34-46` was written from those lines.
- `scanner-default-ignores-hide-first-party-code`: applied. The note and A3 limit 2 state that V and V_repo lift Plugin Check's default `vendor` ignore and show the item, while A and A_repo do not; the report query counts `vendor/section-editor-kit/` as first-party.
- `flip-avl-row-at-validating-phase-not-closure`: applied. A3 and A8 are flipped in this task (`spec.md` rows A3 and A8), not left for closure.
- `test-failures-never-out-of-scope`: applied. Every gate is green at iteration 2; F1 was escalated and decided rather than passed through, and F2 was fixed.
- Universals visibly present: `handoff-runtime-read` (both generator rounds and the evaluator read psl-2-1, psl-2-3, psl-2-4, psl-2-5 and psl-2-6 handoffs), `out-of-scope-validation` (F1's alternative rename was not made inside this task) and `agent-git-discipline` (HEAD stayed `b23b4f9f`; nothing was committed by any step).

### Docs-site starting inventory for psl-5-1

`npm run check:prefix -- --include-docs` gives exit 1 with `FAILED: 73 hits in 16 files (1149 files scanned, 64 binary skipped)`. By slice: psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0. Every hit is in docs-site, under `docs-site/`:

| Hits | File |
|---|---|
| 17 | `src/content/docs/defining-sections/render-pipeline.mdx` |
| 13 | `src/content/docs/defining-sections/render-sections-template-tag.mdx` |
| 9 | `src/content/docs/getting-started/your-first-section.mdx` |
| 8 | `src/content/docs/core-concepts/handles-and-blade.mdx` |
| 6 | `src/content/docs/getting-started/demo-sections.mdx` |
| 4 | `src/assets/screenshots/RECIPE.md` |
| 3 | `src/content/docs/schema-evolution/mass-migration.mdx` |
| 3 | `src/content/docs/core-concepts/config-as-source-of-truth.mdx` |
| 2 | `src/content/docs/getting-started/install.mdx` |
| 2 | `src/content/docs/core-concepts/reconciliation.mdx` |
| 1 | `src/content/docs/schema-evolution/reconciliation-in-depth.mdx` |
| 1 | `src/content/docs/defining-sections/config-and-yaml.mdx` |
| 1 | `src/content/docs/core-concepts/sections-and-fields.mdx` |
| 1 | `src/content/docs/core-concepts/global-sections.mdx` |
| 1 | `src/assets/screenshots/manifest.yaml:551` |
| 1 | `astro.config.mjs:86` |

The forms are `sek_render_sections`, `sek_text`, `sek_image`, `sek_image_url`, `sek()`, `$sek_starter_sections`, `$sek_out`, `_sek_data`, `sek/render_mode`, `sek_text_value`, `sek_section_usage`, `SEKPro\`, and `sek/v1/{usage,render-content,migrations}`. A theme helper shown in a docs page takes `starterkit_*` per the mapping row notes.

### Files Changed

All changes are in the monorepo (no nested-repo edit). In-repo, from `git status --porcelain`:

- `scripts/plugin-check.sh`: 13 comment lines at `:34-46` (F1, decision-1 option (a)). `bash -n` exit 0, no executable line changed.
- `scripts/prefix-rename/allowlist.yaml`: `slug-prefixed-dom-names` extended and `repo-and-site-names` added (F2).
- `scripts/prefix-rename/reconciliation.md`: twelve disposition lines, the summary counts and a psl-2-7 note (F2, D1).
- `.context/praxis/specs/public-source-launch/spec.md`: AVL rows A3 and A8.
- `.context/praxis/specs/public-source-launch/tasks/index.yaml`, `progress/index.yaml` and this session file.
- The whole `tasks/psl-2-7/handoffs/` directory: evaluator, generator, decision and process-reflection files, `index.yaml` and `screenshots/`.

No mapping row was added. No PHP, TypeScript, schema, `.pot` or packaged file changed.

### Coordination Notes

The register sweep `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md` lists open and closed copies across sessions 002 to 013. The inbound sweep `rg -n -F '→ psl-2-7]' progress spec.md` returns no hit, so no note addressed to psl-2-7 exists to close, and nothing is flipped by this task. Two notes addressed to already-passed owners (`[psl-2-2 → psl-2-3]` and `[psl-2-2 → psl-2-4]` at `session-009.md:70,72`) are left as found, as session 13 left them. The older session-006, session-007, session-010 and session-012 copies stay as the older copies of the originals. The eight open notes of session 13, all addressed to later owners, are re-carried below with their origin tags and bodies verbatim from `session-013.md:90,92,94,96,98,102,104,106`, and one new note is opened for psl-5-1.

Opened by this task. The inventory below is the exact starting point for psl-5-1's docs-site pass.

COORDINATION-NOTE (closed: psl-5-1): [psl-2-7 → psl-5-1] docs-site (16 files, 73 hits) — `npm run check:prefix -- --include-docs` exits 1 with `FAILED: 73 hits in 16 files` (psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0), all old-form names in docs-site pages for psl-5-1 to rename: render-pipeline.mdx 17, render-sections-template-tag.mdx 13, your-first-section.mdx 9, handles-and-blade.mdx 8, demo-sections.mdx 6, RECIPE.md 4, mass-migration.mdx 3, config-as-source-of-truth.mdx 3, install.mdx 2, reconciliation.mdx 2, and one each in reconciliation-in-depth.mdx, config-and-yaml.mdx, sections-and-fields.mdx, global-sections.mdx, screenshots/manifest.yaml:551 (`_sek_data`) and astro.config.mjs:86 (`sek_render_sections`); psl-5-1 closes the stratum when the command exits 0 (deferred: the Phase 2 sweep domain excludes docs-site, a nested repo that psl-5-1 owns)

Re-carried to later owners, origin tag and body verbatim from `session-013.md`.

COORDINATION-NOTE (closed: psl-4-2; re-addressed to psl-4-3): [psl-1-6, re-carried → psl-4-2] playwright.config.ts, tests/e2e/shared/global-setup.ts — the free-only-stack Playwright run is unproven: with Pro present, `--project=spot-check-free` still fails in `globalSetup` (`Premium Docker site is not accessible ... HTTP 404`) once the premium stack is down, because the setup keys on Pro's presence and cannot see the project selection (Playwright 1.59.1); only `playwright test --list --project=spot-check-free` was proven in a Pro-absent scratch copy (27 tests, no premium project). Task creation for psl-4-2 should add a `spot-check-free` Playwright run on a free-only stack (a clone with no Pro plugin and no `docker/premium-site/`, run with `SITE=free`, since the Makefile default is `SITE ?= premium`), a scope its plan does not carry today; psl-1-review confirmed psl-4-2 as owner (the maker accepted it in `human-decision-result-1.md`), so the run is required there (deferred: psl-4-2's gate is a clone, `npm ci`, the free build and a `dist/` byte-compare with no Playwright run, and psl-1-6 cannot prove a stack the export has not produced); original token at session-006.md:111 — re-addressed to psl-4-3 at session-030 by the maker task-creation decision (2026-11-27); see the open token [psl-1-6, re-addressed → psl-4-3] in session-030.md.

COORDINATION-NOTE (open): [psl-1-6, re-carried → psl-4-1] Makefile, docker/premium-site/ — the export must not carry `docker/premium-site/` (D12), and the Makefile default `SITE ?= premium` means every target (`make up`, `make check-pot`, `npm run check:pot`) then needs `SITE=free` or fails loudly in a free-only checkout; `docs-site/` is required by `check:docs-links` (exit 2 without it) and its two Vitest cases skip with a logged reason (deferred: the export manifest and the Makefile default belong to the Phase 4 export, outside this toolchain task); original token at session-006.md:116

COORDINATION-NOTE (closed: psl-5-1): [psl-1-review, re-carried → psl-5-1] docs-site/src/lib/field-reference/section.schema.json — psl-1-5 D1 removed `type: global-section` from free's committed schema (the free-schema loss is accepted, with no Pro-side schema extension, per M1 and the maker's decision), but the docs-site copy still lists it, which breaks the copy's byte-identical contract with free's schema; psl-5-1 refreshes it per the bullet added to `project-plan.md` (refresh the copy from free's committed schema, then `npm run generate:field-reference`; `global-sections-authoring.mdx` keeps documenting the type in prose) (deferred: docs-site is a nested repo this review's fixes did not touch, and the refresh belongs to the Phase 5 docs work; closes when psl-5-1's trace shows the docs-site copy equals free's schema)

COORDINATION-NOTE (closed: psl-5-1): [psl-2-3, re-carried → psl-5-1] `docs-site/src/content/docs/getting-started/demo-sections.mdx` pins the old `PAGE_PHP_REPLACEMENT` text including `$sek_out`, plus `defining-sections/render-sections-template-tag.mdx`, `defining-sections/render-pipeline.mdx`, `getting-started/install.mdx`, `getting-started/your-first-section.mdx`, `core-concepts/handles-and-blade.mdx` name the old function and filter names (`sek_render_sections`, `sek_text`, `sek_image`, `sek()`, `SEK_*`). A docs page showing a theme helper takes `starterkit_*` per row notes. `npm run check:docs-links` does not validate these pages, so the drift is out-of-scope for psl-2-3; docs-site is a nested repo owned by psl-5-1. (deferred: docs-site is a nested repo; psl-2-3 edits only the main repo)

COORDINATION-NOTE (closed: psl-5-1): [psl-2-5 → psl-5-1] docs-site/src/assets/screenshots/RECIPE.md:166 (`sek/v1/usage`), docs-site/src/content/docs/defining-sections/render-pipeline.mdx:27 (`sek/v1/render-content`), docs-site/src/content/docs/schema-evolution/mass-migration.mdx:35,67,82 (`sek/v1/migrations`) — five `check:prefix --include-docs --slice psl-2-5` hits still name the old REST namespace; the correct forms are `sekeditor/v1/render-content` and `sekeditorp/v1/usage` and `sekeditorp/v1/migrations` (deferred: docs-site pages other than the screenshot manifest are psl-5-1's by the prompt, D4)

COORDINATION-NOTE (closed: phase-2-review): [psl-2-6 → psl-2-review] .context/praxis/templates/ and .frameworks/ (20 lines in 10 files: evaluator/prompt.md 7, composition-diagram.md 3, generator/general.md 3, and seven files with 1 each) and five pre-brand diagrams under .context/praxis/diagrams/architecture/ (overall-architecture.md 32 lines, crud-operations.md 14, wordpress-integration-bridge.md 16, reconciliation-flow.md 4, recursive-nesting.md 10) — old `sek`-form identifiers in template examples and pre-brand `wce` identifiers in diagrams were reported, not edited; the review decides: rewrite the examples and diagrams, or keep them as historic and outdated (deferred: praxis templates, framework routes and unrelated architecture diagrams are outside the rename slice, and the diagrams' `wce` forms are outside the sek mapping) (resolved at psl-2-review review-fix, findings L5 and L6: the live-instruction lines were rewritten to the current names in templates/evaluator/prompt.md, evaluator/php-evaluator.md, evaluator/prompt-markdown-only.md, generator/general.md and generator/provisioning-runbook.md; dated origin stories and the .frameworks go-live example stay as history; reconciliation-flow.md and recursive-nesting.md are now `status: outdated` like the other three pre-brand diagrams, whose rewrite the psl-2-review documentation step routes to psl-6-4 (follow-up.md))

COORDINATION-NOTE (closed: phase-2-review): [psl-2-3, re-carried → psl-2-review] .context/praxis/lessons/wp-cross-plugin-hook-contract.md (lines 22 and 24) and .context/praxis/lessons/index.yaml (line 177) still name `SEK_VERSION` and `SEK_PRO_REQUIRES_SEK_VERSION`; `plugin-main-file-is-not-global-scope.md` was named by the origin note but no longer matches the two constants — lessons are a historic record, so the review decides whether to rewrite them or keep them as written (deferred: psl-2-6's generator scope covered commands.json and the diagrams, not the lessons tree) (resolved at psl-2-review review-fix, finding L5: the rule text of wp-cross-plugin-hook-contract.md and its index.yaml summary now name `SEKEDITOR_VERSION`, `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`, `sekeditor_extension_registry()` and `sekeditor/register_extensions`, with a dated clause; origin stories kept)

COORDINATION-NOTE (closed: phase-2-review): [psl-2-6 → psl-2-review] .context/praxis/config/commands.json:173 — the debug-log attribution filter still reads `slug/SEKEditor\\/sek_` after the rename, so the bare `sek_` is the old function prefix and a filter on it would miss the new `sekeditor_` function prefix; the checker passes (evaluator Low feedback), so the review decides whether to change it to `sekeditor_` (deferred: the generator left it as an allowlisted form and the evaluator marked it non-blocking) (resolved at psl-2-review review-fix, finding L2: notes.plugin-check now reads `slug/SEKEditor\\/sekeditor_`, matching `scripts/plugin-check.sh:75` MARK_RE)

Template and framework residue and the pre-brand diagram residue are both non-zero, so the first `[psl-2-6 → psl-2-review]` note above is the single review token for them.

review-addressed, no token: the F1 forward risk (the other `/`+`_` free hooks `sekeditor/register_extensions`, `sekeditor/render_mode`, `sekeditor/render_global_section` and `sekeditor/editor_extensions` yield scanner candidates that sit below the threshold today, so a later hook addition could raise a second `InvalidPrefixPassed` in Pass V) is pure commentary, and the harness note at `scripts/plugin-check.sh:34-46` already tells a reader to treat any other first-party PrefixAllGlobals item as real.

### Next action

Run `psl-2-review`, the Phase 2 review. It reads this session, the eight re-carried and one new open note above, and the three review-addressed notes (`[psl-2-6 → psl-2-review]` twice and `[psl-2-3, re-carried → psl-2-review]`), and dispositions the open ones.
