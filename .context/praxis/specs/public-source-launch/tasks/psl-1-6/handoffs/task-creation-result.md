# Task Creation Result: psl-1-6

## Task overview

psl-1-6 proves the spec's free-only criterion: in a scratch copy with `pro/` and the Pro plugin deleted, the free build, type-check, lint and tests pass, and the free bundle holds no Pro identifiers. It makes the remaining root tooling tolerate an absent Pro with one logged skip line each (plan decision P3): Playwright's premium projects and global setup, `export-docs-links`, `lint:config:field-types`, and any leftover item from research §5. It adds `check:free-source`, a source-level guard for free `src/`, and assembles the evidence the documentation step uses to flip assumption A1 to a terminal status.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` (test infrastructure, the Makefile, scripts and a small Node checker), using its self-run exception for the scratch proof and the new gate. The checker's design borrows the checker family's 0/1/2 exit-code convention and the scratch-tree test helpers in `scripts/check-package.test.ts`. The evaluator adapts `evaluator/prompt.md`. It re-runs the scratch proof with a free-dist token sweep and a Pro-dist positive control, plants checker mutants literal-safely in scratch (lesson `one-mutant-per-asserted-attribute`), audits each exclusion, runs the Playwright-Dispatch Variant sequentially into `test-results/` subdirectories, and checks the orphan toast and the single `vendor-react` chunk for A1. Documentation uses `documentation/standard.md` on sonnet because it flips A1 and may emit a note.

## Validations rationale

The array becomes `[type-check, lint, test, test-pro, php-test, check-free-source, check-docs-links, lint-config-field-types, browser]` (maker-approved at task creation). `lint-config-field-types` was added because the task changes that script. `check-free-source` is created by this task and `test-pro` by psl-1-5; both exist by the time this evaluator runs. `php-test` confirms the Pro suite still runs by default with Pro present (lesson `premium-suite-default-test`). `browser` covers the Playwright projects and the A1 toast check.

## Prompt design choices

The live tree showed that part of the plan's work already exists. The Makefile `test` target skips the Pro suite when its directory is absent, `make-pot` and `check-pot` skip Pro when its `composer.json` is absent, `ConfigTransformerTest`'s Pro glob already falls back to `?: []`, and `TIER_A_IDENTIFIERS` is already exported. The prompt asks for these to be confirmed and recorded rather than re-implemented. Whether Playwright's globalSetup can see the `--project` selection could not be verified at authoring, so the generator reads the installed 1.59.1 source and falls back to keying on Pro's presence. The checker's token list follows the maker's decision: import Tier A unchanged and exclude generic words explicitly, each with a reason and measured evidence (`orphaned` matched 18 free files at authoring). The scratch proof adds an `export-docs-links --check` run that must exit 0 (see Revisions after review).

## Concerns and risks

Copying the repo for the scratch proof is heavy even without `node_modules`. The prompt prescribes `rsync` with a `node_modules` exclusion and a symlink, plus a `realpath` assertion that the scratch is outside the repo. Root `npm test` may read the nested `docs-site/` checkout (the root-suite-coupling facet of lesson `nested-repo-extraction-inheritance-breaks`), so in a fresh export without `docs-site/` it needs a logged skip or a documented requirement. The scratch copy includes `docs-site/`, so the proof does not exercise that case; Phase 4's export owns it. A1 may honestly end `Refined` if a browser check caught something the suites missed, and the prompt says so.

## Revisions after review

Round 1 reversed one premise: Pro makes no `fieldTypeAnchor` calls, so `export-docs-links --check` must exit 0 with Pro absent, and no docs-links note is expected. It also added the Pro script tests' logged skip, deletion of `docker/premium-site/` in the scratch copy, forced `tsc -b` runs because the symlinked `node_modules` shares build info, a free-only-stack Playwright run (or, if global setup cannot skip the premium site, a recorded gap routed by note to psl-4-2's task creation, since no Phase 4 task runs Playwright today), the Playwright lifecycle template, and two cited lessons to the `lessons` array.

Review rounds: `task-creation-review-1.md` (full, REQUEST_CHANGES: 9 H, 11 M, 10 L), `task-creation-review-2.md` (delta, REQUEST_CHANGES: 2 H, 2 L), `task-creation-review-3.md` (delta, APPROVE: 3 L, fixed at the maker's request), `task-creation-review-4.md` (Lows-only, APPROVE: 3 L carried as reviewer notes in psl-1-6 and psl-1-review).
