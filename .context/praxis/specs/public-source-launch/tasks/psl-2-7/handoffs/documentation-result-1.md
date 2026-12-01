format_followed: documentation/deviation.md (the union of generator-result-1.md and generator-result-2.md Deviations sections lists D1; iteration 2 reads "None." and does not withdraw it)

session_file: /data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/progress/session-014.md
session_number: 14

commit_message: |
  [psl-2-7]: chore - Prove rename complete; flip A3 and A8

  The rename completeness gate passed after one uncounted assessment round
  and one maker decision. A fresh enumeration independent of the inventory
  reconciled 1159 forms against psl-2-1's 1141 with no residue,
  `npm run check:prefix` and every slice exit 0, and Plugin Check 2.1.0
  prefix enforcement was proven by a planted control reported in all four
  passes that reach each partition. The real artifact has no first-party
  prefix finding in the stock passes A and A_repo and one accepted
  vendor-inclusive harness artefact in V and V_repo ("sekeditor/theme",
  produced because the scanner never splits on "/"); the maker kept the
  sekeditor/* hook convention (decision-1, option (a)).

  The F2 fix extends the allowlist (slug-prefixed-dom-names, new
  repo-and-site-names) and re-dispositions twelve reconciliation.md lines
  by hand (D1, pre-approved). The F1 note is a comment-only change at
  scripts/plugin-check.sh:34-46. A3 flips to Refined and A8 to Confirmed.
  Full suites are green. The docs-site starting inventory for psl-5-1 is
  73 hits in 16 files.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

staging_list:
  note: "Built from `git status --porcelain` at the monorepo root. Single repo (no nested-repo edit). test-results/ and build/ are not staged."
  files:
    - .context/praxis/specs/public-source-launch/spec.md
    - .context/praxis/specs/public-source-launch/tasks/index.yaml
    - .context/praxis/specs/public-source-launch/progress/index.yaml
    - .context/praxis/specs/public-source-launch/progress/session-014.md
    - .context/praxis/specs/public-source-launch/tasks/psl-2-7/handoffs/   # whole directory: decision-1.md, evaluator-result-1.md, evaluator-result-2.md, generator-result-1.md, generator-result-2.md, documentation-result-1.md, process-reflection-evaluator.md, process-reflection-generator.md, process-reflection-documentation.md, index.yaml, screenshots/
    - scripts/plugin-check.sh
    - scripts/prefix-rename/allowlist.yaml
    - scripts/prefix-rename/reconciliation.md

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null   # psl-2-review is the remaining Phase 2 task

deviations_recorded:
  - type: implementation_approach
    description: "D1: scripts/prefix-rename/reconciliation.md was hand-edited (twelve form lines out-of-scope to allow, summary counts, a psl-2-7 note) instead of regenerated with reconcile.mjs, because a rerun would discard the psl-2-1 baseline (same reason as psl-2-5 D1). pre_approved: true, budget_counted: false; the task prompt sanctioned it ('Then add the disposition to reconciliation.md')."

diagram_updates: null   # the task's diagrams array is empty; Step 5 skipped

## Per-deviation table walk

| Deviation | In tasks[psl-2-7].deviations | pre_approved | budget_counted |
|---|---|---|---|
| D1 (generator-result-1.md) | Y | true | false |

Meta: `current_count` 7 (unchanged, n = 0), `sanctioned_count` 6 to 7 (p = 1), `tasks_with_deviations` re-derived with the task-index `python3` command: `psl-1-1, psl-1-4, psl-1-5, psl-1-6, psl-2-1, psl-2-2, psl-2-4, psl-2-5, psl-2-7`. The check `rg '^\s*deviations: \[\]'` lists 30 other tasks and not psl-2-7. No straggler rows were added by the generator, so no `budget_counted: true` entry.

## Task status read-back (mandatory)

`rg -n -A16 'id: psl-2-7$' tasks/index.yaml` (head of output):

```
321:  - id: psl-2-7
326-    status: passed
332-    failure_count: 0   # the only iterate was the uncounted assessment (rule (a)); the maker-decision round is an orchestration wait (rule (d))
333-    last_failure_reason:
336-    deviations:
337-      - description: "D1: scripts/prefix-rename/reconciliation.md was hand-edited ...
```

`rg -n '^next_task:|^current_phase:' tasks/index.yaml`:

```
3:current_phase: 2
4:next_task: psl-2-review
```

Status is `passed` and `next_task` is `psl-2-review`. `failure_count` stays 0 per the intent (uncounted assessment, rule (a); decision round, rule (d)). `current_phase` stays 2. `progress/index.yaml` reads `total_sessions: 14`, `last_session: 14`, with the session 14 entry (type `deviation`, timestamp 2026-11-25T15:38:14Z, same as the session header).

## Assumption Log audit

Command: `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md`

Result: `88:### Assumption Validation Log`

This block audits the AVL in `public-source-launch/spec.md` (the spec under review). It has rows A1 to A8.

- **A3: updated to Refined** (status from evaluator-result-2 `## A3 evidence`, which its own evidence supports). `Validated When` is `Phase 2 (psl-2-7)`. Refined, not Confirmed, because completeness is proven for PHP globals within three limits (Plugin Check judges PHP globals only; one accepted `InvalidPrefixPassed` "sekeditor/theme" WARNING in the vendor-inclusive V and V_repo with third-party prefixes loosening V; Plugin Check never judges sek-core's namespaced classes). The Validation Method says "none in A/A_repo; one accepted harness artefact in V/V_repo" in place of the prompt's "(none)", as generator-result-2 and evaluator-result-2 both require, so the record matches `build/pcp-report.json`.
- **A8: updated to Confirmed.** `Validated When` is `Phase 2 (psl-2-3, psl-2-7)`. psl-2-3 `check:docs-links` exit 0 after the constant and regex rename; today exit 0; docs-site clean; one commit to `docs-links.json` (`988b048`, 2026-10-15, [gl-3-4]), none during Phase 2.
- **A1** stays as found (Refined at Phase 1). **A2, A4, A5, A6, A7** stay Pending; this task's evidence does not touch export reproducibility, `update.json` reliability, the privacy scan, asset licences or data migration.

`git diff -- .context/praxis/specs/public-source-launch/spec.md` shows exactly two changed rows (the `-` lines are the Pending rows; the `+` lines are):

```
+| A3 | Zero-hit sweep plus Plugin Check prefix enforcement proves rename completeness | Assumed (medium confidence) | Refined | Phase 2 (psl-2-7) | A fresh enumeration independent of the inventory (psl-2-1's per-stratum `git ls-files` + `rg -o -i` command) reconciled 1159 distinct forms against psl-2-1's 1141: all 443 departed forms were `row:` forms, 461 arrivals were renamed forms or checker-test row ids, no new residue and no unrenamed residue; `npm run check:prefix` exit 0 (`clean: 0 hits`, 1029 files scanned) and each `--slice psl-2-2` to `psl-2-6` exit 0; the old-slug sweep read 198 hits with 0 uncovered after the F2 allowlist fix ...; the Plugin Check 2.1.0 source read from the installed copy (`Prefix_Scanner.php:551,530,488,503-505,742-761`; `Prefixing_Check.php:110-111`); a planted control (`psl_planted_control_v2` ..., `zzplant_starter_probe_v2` ...) reported in A, A_repo, V and V_repo; the real run (`release:free` then `plugin-check.sh`, exit 0) gave no prefix finding in A/A_repo and one accepted harness artefact in V/V_repo (`InvalidPrefixPassed` "sekeditor/theme", `includes/AdminPages.php:1`). | Refined: for PHP globals, the fresh reconciliation (no residue), the zero-hit sweep (exit 0) and enforced Plugin Check prefixes ... together prove the rename complete. Limits: (1) ... (2) ... (3) ... |
+| A8 | The docs-links contract stays byte-stable through the rename | Assumed (medium confidence) | Confirmed | Phase 2 (psl-2-3, psl-2-7) | psl-2-3 ran `npm run check:docs-links` after renaming `SEKEDITOR_DOCS_BASE_URL` and the exporter regex: `docs-links.json is up to date`, exit 0; psl-2-7 re-ran it today with the same line and exit 0, `git -C docs-site status --porcelain` empty, and `git -C docs-site log -- src/lib/plugin-links/docs-links.json` shows only `988b048` ([gl-3-4], 2026-10-15), so no commit touched the JSON during Phase 2 (`1c85efb0` to `b23b4f9f`, 2026-11-25). | Confirmed: the exporter's renamed constant and regex regenerate the committed `docs-links.json` byte-for-byte (exit 0 at psl-2-3 and psl-2-7), and the JSON was never edited during the rename. |
```

(Ellipses are mine for the handoff; the full cells are in `spec.md` rows 94 and 99.)

## What the task did

- **Assessment.** The assessment evaluator (`counted_evaluation: false`, iteration 1) returned `iterate` with F1 (Medium) and F2 (Low). The rename was complete and every gate was green; the findings were one first-party Plugin Check item and one allowlist gap.
- **Generator rounds: 2.**
  - Iteration 1 fixed F2 (allowlist rules, twelve `reconciliation.md` lines, D1) and escalated F1 with `decision: needed`.
  - The maker chose option (a) in `decision-1.md`.
  - Iteration 2 applied it as the `scripts/plugin-check.sh:34-46` harness note and ran the full gate list.
- **Verification.** The counted verification evaluator (iteration 2) returned `pass`.
- **Fresh enumeration and reconciliation.** 1159 forms now against 1141 at psl-2-1; 443 departed, all `row:`; 461 arrived (460 from iteration 1 plus the prose form `sekeditor/theme` in the harness note); no new and no unrenamed residue.
- **Zero-hit sweep.** `npm run check:prefix` exit 0 (1029 files scanned, 31 binary skipped); every slice psl-2-2 to psl-2-6 exit 0; old-slug sweep 198 hits and 0 uncovered; root-namespace probe 0 hits with a control of 44.
- **Plugin Check scanner reading, planted control and real run.** See session-014. Planted control reported in A, A_repo, V and V_repo; the real run's first-party PrefixAllGlobals items are 0 in A, A_repo, K and K_repo and exactly the accepted item in V and V_repo; the gate has 0 plugin_repo errors.
- **Full suites.** `make test` free 872 tests (1 existing skip) and premium 342 tests; Vitest 135 files and 2468 tests; Pro Vitest 17 files and 163 tests; check-pot, check-schema, both lint:config gates, check:free-source, check:docs-links, release:free and release:pro exit 0. Builds and Playwright not re-run in iteration 2 (no reachable file changed); iteration 1 ran them green.
- **Cross-plugin checks.** Both plugins active at 1.0.0; the three `version_compare` predicates; the hook fires and Pro listeners; `sekeditor/v1` and `sekeditorp/v1`; Pro's dequeues of free's renamed handles; three agent-browser checkpoints (iteration 1).

## Docs-site starting inventory for psl-5-1

`npm run check:prefix -- --include-docs` exit 1: `FAILED: 73 hits in 16 files (1149 files scanned, 64 binary skipped)`. Slices: psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0. Files under `docs-site/` (hits): `defining-sections/render-pipeline.mdx` 17, `render-sections-template-tag.mdx` 13, `getting-started/your-first-section.mdx` 9, `core-concepts/handles-and-blade.mdx` 8, `getting-started/demo-sections.mdx` 6, `src/assets/screenshots/RECIPE.md` 4, `schema-evolution/mass-migration.mdx` 3, `core-concepts/config-as-source-of-truth.mdx` 3, `getting-started/install.mdx` 2, `core-concepts/reconciliation.mdx` 2, and 1 each in `schema-evolution/reconciliation-in-depth.mdx`, `defining-sections/config-and-yaml.mdx`, `core-concepts/sections-and-fields.mdx`, `core-concepts/global-sections.mdx`, `src/assets/screenshots/manifest.yaml:551`, `astro.config.mjs:86`.

## Coordination notes

Register sweep run: `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md` (34 KB across sessions 002 to 013, read per file with the anchored open form). Inbound sweep `rg -n -F '→ psl-2-7]' progress spec.md`: **0 hits**, so no note addressed to psl-2-7 existed to close and none was flipped (`rg -n '^COORDINATION-NOTE \(closed: psl-2-7' progress` would return 0).

Dispositions as found:

- `[psl-2-2 → psl-2-3]` and `[psl-2-2 → psl-2-4]` at `session-009.md:70,72`: left as found (owners already passed, as session 13 left them).
- The older session-006, 007, 010 and 012 copies: stay as the older copies of the originals.
- The eight open notes in session-013 (lines 90 to 106): all re-carried below.

Tokens emitted in session-014 (one fresh, eight re-carried, bodies verbatim):

```
COORDINATION-NOTE (open): [psl-2-7 → psl-5-1] docs-site (16 files, 73 hits) — `npm run check:prefix -- --include-docs` exits 1 with `FAILED: 73 hits in 16 files` (psl-2-2 1, psl-2-3 49, psl-2-4 18, psl-2-5 5, psl-2-6 0), all old-form names in docs-site pages for psl-5-1 to rename: <file list above> (deferred: the Phase 2 sweep domain excludes docs-site, a nested repo that psl-5-1 owns)
COORDINATION-NOTE (open): [psl-1-6, re-carried → psl-4-2] playwright.config.ts, tests/e2e/shared/global-setup.ts — ...
COORDINATION-NOTE (open): [psl-1-6, re-carried → psl-4-1] Makefile, docker/premium-site/ — ...
COORDINATION-NOTE (open): [psl-1-review, re-carried → psl-5-1] docs-site/src/lib/field-reference/section.schema.json — ...
COORDINATION-NOTE (open): [psl-2-3, re-carried → psl-5-1] `docs-site/.../demo-sections.mdx` pins the old `PAGE_PHP_REPLACEMENT` text ...
COORDINATION-NOTE (open): [psl-2-5 → psl-5-1] docs-site/src/assets/screenshots/RECIPE.md:166 ...
COORDINATION-NOTE (open): [psl-2-6 → psl-2-review] .context/praxis/templates/ and .frameworks/ (20 lines in 10 files ...) and five pre-brand diagrams ...
COORDINATION-NOTE (open): [psl-2-3, re-carried → psl-2-review] .context/praxis/lessons/wp-cross-plugin-hook-contract.md ...
COORDINATION-NOTE (open): [psl-2-6 → psl-2-review] .context/praxis/config/commands.json:173 ...
```

(Bodies abbreviated here for the handoff; the full literal tokens are in `session-014.md:104-122`.) The `[psl-2-6 → psl-2-review]` template-residue note is re-carried as requested.

Self-grep: `rg -n '^COORDINATION-NOTE \(open\)' progress/session-014.md` returns 9 lines (104, 108, 110, 112, 114, 116, 118, 120, 122), equal to the carried set (1 fresh + 8 re-carried).

`review-addressed, no token:` the F1 forward risk (the other `/`+`_` free hooks yield scanner candidates below the threshold today) is pure commentary, covered by the harness note's "any other first-party PrefixAllGlobals item is real".

## Lessons applied (task `lessons` array)

- `enumerate-then-reconcile-for-completeness-contracts`: evaluator-result-2 Phase 1 (1159 vs 1141, 443 all `row:`); generator-result-1 F2 sweep (38 occurrences, 0 uncovered, 27 uncovered as the HEAD-rules control).
- `verify-framework-specifics-against-installed-source`: evaluator-result-2 Phase 3 and generator-result-2 F1 re-read `Prefix_Scanner.php:551,530,488,503-505,673,681,742-761` and `Prefixing_Check.php:110-111` from plugin-check 2.1.0.
- `scanner-default-ignores-hide-first-party-code`: harness note `scripts/plugin-check.sh:34-46` and A3 limit 2 separate pass V (vendor ignore lifted, shows the item) from A and A_repo (stock, clean).
- `flip-avl-row-at-validating-phase-not-closure`: A3 and A8 flipped here (`spec.md:94` and `:99`).
- `test-failures-never-out-of-scope`: every gate green at iteration 2; F1 decided by the maker, F2 fixed.

## Diagrams

None (the task's `diagrams` array is empty; Step 5 skipped).

## Process reflection

`/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-7/handoffs/process-reflection-documentation.md`
