# Task Creation Result — pds-1-1

## Task overview

pds-1-1 opens Phase 1 (Compliance cleanup) by installing Plugin Check as a Bedrock `require-dev` dependency, activating it on the free site, and writing `pcp-baseline.md`. That file is a frozen, dispositioned inventory of every finding Plugin Check reports against the free plugin's dev tree. The phase's sweep (pds-1-4) consumes it row by row, and Phase 5 re-runs the same tool against the packaged artifact, so the inventory's reproducibility and routing matter more than the small composer change.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` in its Mode-B shape: an empty `context[]` plus an annotated runtime-read list of canonical files (`site/composer.json`, `Makefile`, the free compose file, `commands.json`). Its Bedrock-composer and Docker-preflight guidance applies directly. The evaluator adapts `evaluator/php-evaluator.md`, keeps its Docker preflight and verdict structure, strips the browser phase, and adds a bespoke reproduction phase. The documentation step uses `documentation/standard.md`.

## Validations rationale

`[php-test]`, confirmed in `commands.json` as `make test`. The composer change touches the shared Bedrock tree that both PHPUnit suites boot against, so both suites must stay green. The report's own correctness has no `commands.json` token (the `plugin-check` token arrives in pds-5-1), so the evaluator runs it as a bespoke phase: an exact pin, no tracked plugin payload, activation, and a verbatim re-run of every recorded command line with a count comparison.

## Prompt design choices

The prompt corrects one plan error that would otherwise have cost an iteration. The plan's `make composer CMD='…'` form does not exist. The Makefile's `composer` target forwards make goal words, so `--dev` and `-a` would be parsed by make itself. The prompt therefore prescribes direct `docker compose exec` calls. It requires reading `wp plugin check --help` from the installed version before any run (lesson `verify-framework-specifics-against-installed-source`), because the plan's flag spellings are hypotheses. The report format is pinned tightly: stable row IDs (so pds-1-4's sweep table can reference them), exact command lines, per-category counts, and a closed disposition set. The set was extended, with the maker's approval, by `strip:pds-3-1` and `readme:pds-4-2`, so that non-shipping files and readme findings are routed to their real owners instead of being forced into `out-of-scope`. Two notes the downstream tasks depend on are made mandatory: the sek-core coverage gap (excluding `vendor` also excludes the symlinked sek-core) and the actual severity of the prefixing findings (which gates pds-1-4's conditional bootstrap-global rename).

## Concerns and risks

Plugin Check's output on a dev tree is noisy (dev `vendor/`, `.map` files, hidden files), so the report may be long. The row-grouping rule (one row per check code per file) keeps it tractable. Activating Plugin Check on the free site adds a Tools submenu; this could in principle affect a free-site Playwright assertion in Phase 2, and the Phase 1 review is asked to note it. The php-evaluator template's baseline-pass exception contradicts `test-failures-never-out-of-scope`, so the evaluator prompt overrides it explicitly. The same override recurs across every Phase 1 evaluator, which makes it a template-fix candidate for the phase review.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The phase review found that a plugin_repo ERROR on theme-facing function prefixing had no valid route: it could not be out-of-scope, pds-1-4 may not rename it, and pds-1-4's evaluator would fail any surviving row. The disposition set therefore gains `escalate:human` (generator, evaluator and documentation), and escalations are carried to the human by a `[pds-1-1 → human decision]` coordination note. The report header now records the free `dist/assets/main-*.js` filename the run saw, because pds-1-2 rebuilds `dist/` afterwards and later re-runs must be able to explain dist-driven count differences. The prompt also carves out `general.md`'s "route composer through make composer" instruction, which contradicted Part 1. The documentation note no longer claims that pds-1-2/1-3 read the baseline without being told to; they now do (see their revisions).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Second re-review fix: warning-level prefixing findings are now dispositioned `out-of-scope` with an explicit reason, rather than routed to pds-1-4. That closes a sibling of the escalation loop, in which a WARNING row routed to pds-1-4 would be `skip`ped by the generator and rejected by the evaluator. pds-1-2 and pds-1-3 now depend on this task, because their Step 0 reads the baseline.
