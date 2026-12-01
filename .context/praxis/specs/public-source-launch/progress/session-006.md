## Session 6 - 2026-11-24T19:18:38Z DEVIATION SESSION

### Task: psl-1-6 - Free toolchain tolerates an absent Pro (e2e setup, Playwright projects, Makefile, export-docs-links, lint:config), scratch-copy free-only proof, check:free-source gate; flip A1
**Status**: passed
**Complexity**: 4hr -> actual: as estimated (one generator iteration, evaluator verdict pass at iteration 1, no counted iterate)

Format followed: the deviation template (`documentation/deviation.md`). The runtime switch read the Deviations section of the one generator handoff (`generator-result-1.md`), which lists D1, so the mechanical rule sent this step to the deviation format.

### What was done

A free-only checkout (no `pro/`, no Pro plugin, no `docker/premium-site/`) now builds, type-checks, lints and tests, and a new source guard, `npm run check:free-source`, keeps Pro identifiers out of free's source. Root config keeps its Pro references (P3), and each Pro-dependent step that cannot run logs one skip line instead of failing or passing silently.

**Absence-tolerance table, summarised.** Four paths already tolerated Pro's absence or were fixed by psl-1-5 and needed no change: the `build` script (free into the free `dist/`), `tsc -b`, the Vitest include set (neutral fixtures, `pro/**` excluded), and the Pro packagers (Pro scripts, outside the free toolchain). Two Makefile paths already tolerated it and were confirmed unchanged: `make test` (guarded by `if [ -d "../section-editor-kit-pro/tests" ]`, existing skip line `[make test] Premium test directory not found — skipping premium suite.`) and `make-pot`/`check-pot` (skip when the Pro `composer.json` is absent). `ConfigTransformerTest::test_field_form_handles_match_the_field_type_forms` already used a `?: []` Pro glob and needs no Pro handle (`make test SITE=free` with Pro masked: 872 tests, 8280 assertions). The paths that changed, each with its one skip line:

- `scripts/export-docs-links.mjs` gained an optional Pro scan root (`OPTIONAL_SCAN_ROOTS_REL`), `collectContract(root, onSkip)` and JSDoc types; the free root stays required, and `docs-site/` stays a documented requirement (exit 2 without it). Skip line: `[export-docs-links] site/web/app/plugins/section-editor-kit-pro/includes not found: skipping the Pro call-site scan (a free-only checkout has no Pro plugin)`. Output is byte-identical with Pro present.
- `package.json` `lint:config:field-types` gained a shell guard, `[lint:config:field-types] skipped Pro: site/web/app/plugins/section-editor-kit-pro/configs/field-types not found (free-only checkout)`.
- `playwright.config.ts` resolves the premium baseURL lazily and defines the `setup-premium` and `spot-check-premium` projects only when Pro is present, with `[playwright.config] Pro plugin not found: the setup-premium and spot-check-premium projects are not defined.`
- `tests/e2e/shared/global-setup.ts` and `global-teardown.ts` skip the premium site check and the premium PHP-FPM recreate when Pro is absent, with `[globalSetup] Pro plugin not found: skipping the premium site check and the premium PHP-FPM recreate.`
- `scripts/package-pro.test.ts` skips the existence check for the two Pro-tree entries (`[package-pro.test] Pro plugin not found: ...`) and keeps a new always-run no-glob case; `scripts/export-docs-links.test.ts` uses `it.skipIf` with logged reasons for the Pro-tree case and the two `docs-site/` cases and gained six cases pinning the optional-root behaviour.
- `tests/fixtures/migrations/parity-cases.json` had `_meta.php_consumer` reworded so it names the Pro test as a reference rather than an import (the key is kept; nothing reads it).

Known noise: in a Pro-absent Vitest run the CLI skip line prints four times, because four cases call `run()` in-process against the real root. The CLI proper prints it once.

**Playwright mechanism (verified against installed 1.59.1).** `globalSetup` cannot see the `--project` selection: `runner/tasks.js` passes `config2.config` (the public config, which has no project filter field), and the selection lives on the internal config as `cliProjectFilter`. The setup therefore keys on Pro's presence through `isProPluginPresent()` in `tests/e2e/shared/site-config.ts`, which tests for the plugin's main file (`section-editor-kit-pro.php`), not the directory, because a deleted Pro tree can leave gitignored `vendor/` and `dist/` that keep the directory alive. With Pro present both sites are still required. Every new early branch sits before the mu-plugin copy, so a skip or a throw leaves no half-mounted state, and the existing try/catch rollback is untouched; the evaluator read the whole file and confirmed no new path leaves a mount behind.

**`check:free-source` (`scripts/check-free-source.mjs`).** Scope is `src/` (tests included), `vite.config.ts`, `vite-plugins/`, `build-profiles/`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` and any further root `tsconfig*.json`, never `pro/` (277 files today). Tokens come from two sources: `TIER_A_IDENTIFIERS` imported from `scripts/check-package.mjs` (whole-identifier match, as the packager does) and `ADDED_TOKENS` (case-sensitive substrings: the saved-wrapper handle, the global-section, mass-migration, section-usage, sections-list name families, `@pro/`, the Pro plugin folder name, `upsell`, `isPremiumActive`, `GreyedOut`), which also cover the seven moved module stems from psl-1-5. The one exclusion is `orphaned`: 22 whole-identifier hits across 14 free files, every one the ordinary word in free's reconciliation and `lostValues` code, none naming a Pro module (the evaluator re-counted with `rg -n -w -F orphaned src`); every other Tier A word had zero hits and stays checked. Comments are blanked before matching (`//`, block, CSS block and YAML `#`, with string and escape tracking), so the two comments naming the Pro `Runner.php` path pass, while a trailing comment after code that holds a token is still reported. The added tokens are assembled from parts and a test scans the checker's own text whole. Exit codes: 0 clean (`clean: 277 files scanned, 0 hits`), 1 any hit (`file:line: token` lines then a `FAILED` count line), 2 could not run (missing root, unreadable file, bad argument). `--root <dir>` scans another tree. It is wired as `package.json` `check:free-source` and `.context/praxis/config/commands.json` token `check-free-source` plus `notes.check-free-source` and `notes.free-only-checkout`. Its 33 tests all pass, and 20 mutants (one per rule or exit code) each fail their own test, plus one on the docs-links optional-root skip that failed three cases.

**Scratch proof.** The generator copied the final tree with `rsync -a --exclude node_modules`, symlinked the root `node_modules`, deleted `pro/`, the Pro plugin, `docker/premium-site/` and the free `dist/`, and ran the commands below (all exit 0, one skip line per Pro-dependent step). The evaluator re-ran the whole proof in its own scratch copy with the same results. The copy still holds gitignored inputs a fresh clone will not (free `vendor/`, `docs-site/`, generated playground files), so this proof is narrower than a fresh clone, which psl-4-2 closes.

| Command in the scratch copy | Exit | Result |
|---|---|---|
| `npx tsc -b --force && npx vite build` | 0 | free `dist/` rebuilt (`main-DlaXrt3o.js`, one `vendor-react` chunk for free) |
| `npx tsc -b --force --noEmit` | 0 | |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | 133 files, 2395 passed, 1 skipped, skip lines from `package-pro.test` and `export-docs-links.test` |
| `npm run check:free-source` | 0 | 277 files, 0 hits |
| `npm run lint:config:field-types` | 0 | 38 files, one skip line |
| `npx playwright test --list --project=spot-check-free` | 0 | 27 tests in 9 files, no premium project |
| `node scripts/export-docs-links.mjs --check` | 0 | one skip line, "is up to date" |

The dist sweep (91 tokens from `CHECKED_TIER_A`, `ADDED_TOKENS` and the move-table stems, `rg -uu -g '!*.map' -c -F -f`) over the copy's free `dist/` printed nothing (exit 1), and the same token file over the real Pro dist hit in five or more files, so the sweep can see what it should. The real tree's `git status --porcelain` was identical before and after.

**Gates, real tree, sequential.** `type-check`, `lint`, `test` (133 files, 2396 tests), `test:pro` (17 files, 163 tests), `check:free-source`, `lint:config:field-types` (38 plus 1 Pro file, no skip line), `check:docs-links`, `build:free` and `build:premium` all exit 0. `make test` exits 0 with Pro present: free 872 tests, 8280 assertions, 1 pre-existing skip; Pro `OK (342 tests, 1736 assertions)`, no premium skip line (lesson `premium-suite-default-test`). Playwright ran one process at a time: `spot-check-free` exit 0 with 25 passed and 2 designed `premium-only (skip)` cases, `spot-check-premium` exit 0 with 33 passed, and the evaluator re-ran both with the same counts. The free-only-stack run (`make down SITE=premium`, then `--project=spot-check-free`) exited 1 in `globalSetup` with `Premium Docker site is not accessible ... HTTP 404`: with Pro present both sites are required by design, and the selection is invisible to the setup. That run is **unproven in Phase 1** and routed by note below.

**A1 browser evidence.** On the premium site (theme switched `starterkit` to `sage` and restored), the generator and the evaluator each created a global section, used it on a draft page, deleted the global, and reloaded the editor: the card reads "This global section was deleted.", which proves Pro's orphan effect ran and rendered inside free's tree. With `window.fetch` forced to reject for `global-sections` URLs, opening the modal's Global Sections tab (Pro's `GlobalSectionsTab`, which calls `toast.error`) rendered "Couldn't load global sections" in the page's single `[data-sonner-toaster]`, which is free's `<Toaster/>`. Pro's manifest holds 42 entries and exactly one vendor-react chunk, re-read by both steps. Screenshots `a1-0{1..4}-*.png` (generator) and `eval-0{1..4}-*.png` (evaluator) are under `tasks/psl-1-6/handoffs/screenshots/`.

### Deviations from Plan

**Expected approach:**
The task prompt's A1 check called for "the orphan-reconciliation toast", a sonner toast raised from a Pro-registered effect and rendered by free's `<Toaster/>`.

**Reality required:**
D1: the live code raises no such toast. `useGlobalSectionOrphanReconciliation` calls `updateField(..., { orphaned: true })` and the card then reads "This global section was deleted." The generator ran the prompt's flow (create, use, delete, reload) to prove the Pro effect runs and renders in free's tree, and proved the "Pro toast reaches free's Toaster" half with Pro's own `toast.error` in `GlobalSectionsTab` under a forced fetch failure. The evaluator independently confirmed with `rg -i toast pro/src` that only `GlobalSectionsTab.tsx` raises a toast.

**Why the deviation:**
- The same fact was already recorded as psl-1-4's D2 (the orphan effect raises no toast, accepted by the evaluator as advisory A2), and the task prompt carried the stale assumption forward. No behaviour was added: a new toast would be new user-facing behaviour outside this task.

**What assumption was wrong:**
That a Pro-registered effect raises a toast. None does today, so the effect path into free's `<Toaster/>` is covered only by psl-1-4's probe effect in `src/editor/editorEffects.test.tsx`, plus this task's tab toast.

**What this teaches us:**
- A task prompt that restates an earlier task's deviation as a fact should be checked against the deviation record at task creation. The deviation was budget-counted at psl-1-4 and counted again here.

**Impact on remaining tasks:**
None for the pipeline. The A1 row's `Outcome` states the limit, so the phase review reads it as recorded.

Flags copied from the generator handoff: `pre_approved: false`, `budget_counted: true`. The evaluator raised no finding against D1.

In-scope fixes (not deviations): a JSDoc type for `collectContract` in `export-docs-links.mjs` (the inferred `onSkip` type broke the new test's type-check), and two prose mentions in the checker that its own self-containment test caught.

### Disposition Shifts

**Reinforced patterns:**
- Reading the installed Playwright source (`tasks.js`, `common/config.js`) settled the `--project` visibility question that would otherwise have shaped a wrong gating design (lesson `verify-framework-specifics-against-installed-source`).
- Keying the setup on the plugin's main file rather than its directory avoided a false "Pro present" from leftover gitignored `vendor/` and `dist/`.

**Challenged patterns:**
- "A skip line is enough evidence that the free-only path works" does not hold for Playwright: the e2e path can only be proven on a stack without the premium site, which no Phase 1 task owns.

**New patterns emerged:**
- A source guard measures its own exclusion table: every token ran over the real tree and every hit was read before `orphaned` was excluded, so the exclusion list carries evidence rather than guesses.

### Validations
- Type-check: PASS (`npm run type-check` exit 0)
- Lint: PASS (`npm run lint` exit 0)
- Tests: PASS (free 133 files, 2396 tests; Pro 17 files, 163 tests; PHP free 872 tests / 8280 assertions / 1 pre-existing skip; Pro PHP 342 tests / 1736 assertions)
- Build: PASS (`build:free` and `build:premium` exit 0)
- check-free-source: PASS (277 files, 0 hits); check-docs-links PASS; lint-config-field-types PASS
- Browser and Playwright: PASS (free 25 passed plus 2 designed skips, premium 33 passed, A1 browser flow in both the generator and evaluator runs)

Evaluator verdict: pass at iteration 1, no counted iterate, so `failure_count` stays 0. Minor observations (not findings): the repeated in-process skip line, the unowned free-only-stack e2e run, and the checker's substring tokens leaving a future Pro module with no matching token uncovered.

### Assumption Log audit

The audited log is this spec's own (`public-source-launch`), rows A1 to A8. Command and result (`rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md`):

```
88:### Assumption Validation Log
```

A1 ("Option A keeps one React/context instance; Pro's suites catch split regressions") was flipped from `Pending` to `Confirmed` at this validating phase, with `Validated When` set to `Phase 1 (psl-1-5, psl-1-6)`. The generator proposed `Confirmed`, and the evaluator's evidence supports it: no browser or suite check found a regression the Pro suites missed, and the two limits (no Pro effect raises a toast; the free-only-stack Playwright run is unproven) are named in the `Outcome` cell rather than hidden, so `Refined` was not needed. `git diff --stat -- spec.md` shows one line changed (1 insertion, 1 deletion), the A1 row. A2 to A8 stay `Pending` as found: they belong to Phases 2 to 6 (A2 and A6 to psl-4-2, A5 to psl-4-4, A3 to Phase 2, A4 to Phase 3, A7 and A8 to later phases), and this task exercises none of them.

### Coordination Notes

Disposition of the notes found by `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md` before this session: nine lines. Three were closed as found (session-001:95, session-002:64, session-004:142), left untouched. Six were open: session-004:146 and session-005:123 (the original and the re-carry of the same psl-1-4 diagrams note, addressed to psl-1-review), session-005:124 (psl-1-5 diagrams, psl-1-review), session-005:125 (`[psl-1-5 → psl-1-6]`), session-005:126 (D1 schema, psl-1-review) and session-005:127 (evaluator template, psl-1-review).

The inbound sweep `rg -n -F '→ psl-1-6]' progress spec.md` returned one hit, session-005:125, closed in place this session (flipped to `(closed: psl-1-6, from psl-1-5)`, body verbatim). Evidence per named place, re-read against the landed state: `vite.config.ts:49-51` keeps `'pro/**'` in `test.exclude` with its comment, and `check:free-source` scans `vite.config.ts` without a hit because neither `pro/` nor `pro/**` is a token (the checker's tokens name `@pro/` and the Pro plugin folder, and the scratch proof's `check:free-source` exited 0); `tsconfig.node.json:26` keeps `pro/vite.config.ts` in `include`, and the scratch proof's `npx tsc -b --force --noEmit` exited 0 with `pro/` deleted (so `tsc` ignores the missing include, as the note probed); `eslint .` linting `pro/**` is harmless without the tree, and the scratch proof's `npm run lint` exited 0; `scripts/package-pro.mjs` is a Pro script and stays outside the free toolchain, while its test `scripts/package-pro.test.ts` was made absence-tolerant here (the scratch Vitest run, exit 0). All four named items are true as landed, so the note closes in full. The closure count with the state-prefix form `rg -n '^COORDINATION-NOTE \(closed: psl-1-6' progress` is 1, equal to the one copy flipped, and the anchored per-owner sweep for `→ psl-1-6]` shows zero `(open)` copies.

No docs-links note is carried: `check:docs-links` exits 0 with Pro present and `export-docs-links --check` exits 0 with Pro absent. The free-only-stack Playwright run is recorded as unproven in Phase 1, so the first token below is addressed to psl-4-2, whose plan carries no Playwright run. The other open notes, all addressed to a later owner, are re-carried with origin tag and body reproduced verbatim (the origin sessions' text, with the named files confirmed to exist and carry the drift: the diagram changelogs say the render was not run, `src/types/index.ts` and the schemas show D1, and `.context/praxis/templates/evaluator` holds the stale build note). The session-004:146 and session-005:123 pair stays one carried note.

COORDINATION-NOTE (closed: psl-4-2; re-addressed to psl-4-3): [psl-1-6 → psl-4-2] playwright.config.ts, tests/e2e/shared/global-setup.ts — the free-only-stack Playwright run is unproven: with Pro present, `--project=spot-check-free` still fails in `globalSetup` (`Premium Docker site is not accessible ... HTTP 404`) once the premium stack is down, because the setup keys on Pro's presence and cannot see the project selection (Playwright 1.59.1); only `playwright test --list --project=spot-check-free` was proven in a Pro-absent scratch copy (27 tests, no premium project). Task creation for psl-4-2 should add a `spot-check-free` Playwright run on a free-only stack (a clone with no Pro plugin and no `docker/premium-site/`, run with `SITE=free`, since the Makefile default is `SITE ?= premium`), a scope its plan does not carry today (deferred: psl-4-2's gate is a clone, `npm ci`, the free build and a `dist/` byte-compare with no Playwright run, and psl-1-6 cannot prove a stack the export has not produced) — re-addressed to psl-4-3 at session-030 by the maker task-creation decision (2026-11-27); see the open token [psl-1-6, re-addressed → psl-4-3] in session-030.md.
COORDINATION-NOTE (closed: psl-1-review, from psl-1-4): [psl-1-4, re-carried → psl-1-review] .context/praxis/diagrams/architecture/overall-architecture.md, reconciliation-flow.md, field-type-addition-surface.md — four diagrams were edited directly and the Mermaid render was not run (deferred: the auto-mode classifier denies the mermaid-cli runner to dispatched steps); the maker runs `npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg` for each and reports the exit codes
COORDINATION-NOTE (closed: psl-1-review, from psl-1-5): [psl-1-5 → psl-1-review] .context/praxis/diagrams/architecture/overall-architecture.md, field-type-addition-surface.md, release-pipeline.md — three Mermaid diagrams were edited directly (island entry paths, Pro entry, shared build, P_BUILD and P_SNAPSTART labels) and the render was not run (deferred: the auto-mode classifier denies the mermaid-cli runner to dispatched steps); the maker runs `npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg` for each and reports the exit codes; field-type-coverage.md has no Mermaid fence
COORDINATION-NOTE (closed: psl-1-review, from psl-1-5): [psl-1-5 → psl-1-review] site/web/app/plugins/section-editor-kit/schemas/*.schema.json and docs-site/src/lib/field-reference/section.schema.json — D1: free's shipped schemas no longer describe `type: global-section`, so Pro-authored theme YAML using it fails VS Code and `sek` CLI validation, and the docs-site copied field-reference schema still lists the type (deferred: choosing between a Pro-side schema extension and accepting the loss is a decision outside this refactor, and docs-site is a nested repo this task did not touch) — closed by psl-1-review M1: the free-schema loss is accepted with no Pro-side schema extension (the maker's decision, human-decision-result-1.md), free's schemas stay without `global-section` as D4 requires, and the docs-site copy refresh plus `npm run generate:field-reference` is now a psl-5-1 bullet in project-plan.md, which the review's documentation step carries as a note to psl-5-1
COORDINATION-NOTE (closed: psl-1-review, from psl-1-5): [psl-1-5 → psl-1-review] .context/praxis/templates/evaluator — the evaluator template's note that "npm run build only rebuilds premium" is now false: a bare `npm run build` is the free build (commands.json notes.build-profiles says so) (deferred: praxis templates are outside this task's edit scope) — closed by psl-1-review Section 3 Rec 1: `templates/evaluator/prompt.md` § Bundle Freshness Check now says `npm run build` is the free build and `build:premium` writes Pro's dist, with both builds required before a browser scenario on a free diff; the Build Invariants and Deletion-Completeness sweeps now use `rg -uu` over the `section-editor-kit` and `section-editor-kit-pro` dist paths, plus a Pro-export leak line with the Pro dist as positive control
COORDINATION-NOTE (open): [psl-1-6 → psl-4-1] Makefile, docker/premium-site/ — the export must not carry `docker/premium-site/` (D12), and the Makefile default `SITE ?= premium` means every target (`make up`, `make check-pot`, `npm run check:pot`) then needs `SITE=free` or fails loudly in a free-only checkout; `docs-site/` is required by `check:docs-links` (exit 2 without it) and its two Vitest cases skip with a logged reason (deferred: the export manifest and the Makefile default belong to the Phase 4 export, outside this toolchain task)

### Lessons Applied

`playwright-globalsetup-failure-skips-globalteardown` — every new early branch in `global-setup.ts` (the skip log and the premium site check) sits before the mu-plugin copy, and the existing try/catch rollback is unchanged; the free-only-stack run threw in setup and left `site/web/app/mu-plugins/` clean, and the evaluator read the whole file to confirm.

`playwright-concurrent-dispatch-shared-docker-race` — the free, premium and free-only runs ran one after another, each to completion, with no second Playwright or packaging process; the evaluator did the same and did not repeat the free-only run because it would stop the shared premium stack.

`premium-suite-default-test` — `make test` ran with Pro present and printed no skip line (Pro: 342 tests); `make test SITE=free` shows the skip path separately, and the Makefile was left unchanged because it already tolerates absence.

`nested-repo-extraction-inheritance-breaks` — `export-docs-links` and root `npm test` read the nested `docs-site/`: `check:docs-links` stays loud (exit 2) without it, the two cases that read it skip with a logged reason, and the requirement is recorded in `commands.json` `notes.free-only-checkout`.

`detector-must-not-contain-its-own-token` — the checker's added tokens are assembled from parts, and a test scans its own text whole; that test caught two prose mentions in the first draft (the evaluator's `rg -n -F -f tokens scripts/check-free-source.mjs` found none).

`flip-avl-row-at-validating-phase-not-closure` — A1 was flipped at this validating phase (the split-evidence-across-tasks facet), and `git diff -- spec.md` shows the changed row.

`test-failures-never-out-of-scope` — the first scratch probe showed one red test (`package-pro.test.ts`) and a `tsc -b` error in the new test; both were fixed in this task, and every gate finished green.

`verify-framework-specifics-against-installed-source` — whether `globalSetup` sees `--project` was settled by reading `node_modules/playwright/lib/runner/tasks.js` and `common/config.js` (1.59.1), and the evaluator re-read the same lines.

`one-mutant-per-asserted-attribute` — 20 mutants for the checker, one per rule or exit code, each failing its own test, plus one on the docs-links skip; the evaluator reproduced the block-comment mutant (7 failures).

### Diagrams

The task's `diagrams` array is empty, so no diagram was evaluated.

### Next action
- psl-1-review follows psl-1-6 (it depends on every Phase 1 task). It takes the diagram renders, D1's schema decision (psl-1-5), the evaluator-template note, and reads A1 at `Confirmed`.
- psl-4-1 and psl-4-2 carry the export and free-only-stack notes above.

---
