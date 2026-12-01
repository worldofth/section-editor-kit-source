# Review Fix Result — pds-998-review (iteration 1)

Scope source: `handoffs/human-decision-result-1.md` (the only decision file) over `handoffs/review-result-1.md` (= `reviews/phase-998-review.md`). The maker's reply was "code fix all / lessons and templates approve", so this review-fix covers M1, M2 and L1, the Decision 2 lesson change, and all four Decision 3 template recommendations. Path: **Inline** (3 findings, one snapshot-list edit set plus a `.context`-only prompt amendment). No task was created and no sub-phase was opened. No state-changing git command was run, and every change below is uncommitted. HEAD is still `3db284bf3a63a06e6676da56c6ba22fdeef0665b`.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| M1: the root `.gitignore` and `.ignore` filter Tailwind's `@source` walk but are not in `SOURCE_STATUS_PATHS` | Medium | Fixed | `scripts/package-free.mjs`: both added to `SOURCE_STATUS_PATHS`, with a doc-comment reason. The header Isolation paragraph was rewritten to restate both lists. `src/index.css` source comment: one sentence added (the root ignore files still filter each source walk, so the snapshot watches them). `commands.json` `notes.package-free` updated. `scripts/package-free.test.ts`: the path list now holds 15 entries. `release-pipeline.md`: `SNAPSTART` node, the "Fail closed" key point, the residual sentence, a changelog entry, and `pds-998-review` added to `tasks`. |
| L1: absent root config files can be watched through git pathspecs | Low | Fixed | Added a new frozen export, `DISCOVERABLE_CONFIG_PATHSPECS = ['vite.config.*', 'postcss.config.*', '.postcssrc*']`, with a doc comment that cites Vite 7.3.6 `DEFAULT_CONFIG_FILES` and the postcss-load-config search places (re-read from installed `node_modules/vite/dist/node/chunks/config.js:7792-7810`). It is joined into the one `git status --porcelain` call and into the WARNING path list. `vite.config.ts` stays in `SOURCE_STATUS_PATHS` as the existing file, so the "every entry exists" lock keeps catching a rename; the glob overlaps it harmlessly. The test's exists case is now "names only paths that exist, never a glob", and the pathspecs are exempt from it. Four new locks: (1) every Vite and PostCSS discovered name matches a pathspec and `src/vite.config.js` does not; (2) the list is frozen and every entry is a glob; (3) the snapshot call joins both lists; (4) in a throwaway `git init` repo under the OS tmpdir, an empty status becomes `?? .postcssrc.json` / `?? vite.config.js`. The test also tracks the doc comment, `notes.package-free` and the diagram residual sentence. |
| M2: pds-final's prompts lack the phases-table every-row rule (planned) | Medium | Fixed (`.context` only) | `tasks/pds-final/generator/prompt.md`: new **Step 4** sets every row of `spec.md` § Implementation Phases to `complete` or `superseded (<successor>)` (rows 1-5 `complete`, row 6 `superseded (go-live)`, row 998 `complete`), changing only Status cells. The old Step 4 (no folder move) is now Step 5. The intro, the Step 1 table note, Boundaries and Output now cover three files. `tasks/pds-final/evaluator/prompt.md`: new **Phase S check 5** runs a python one-liner and expects `[['1','complete'] … ['6','superseded (go-live)'], ['998','complete']]`; any `pending` means `iterate`, and `git diff -U0` may show only Status-cell changes. The scope check now allows `spec.md`. `tasks/pds-final/handoffs/task-creation-result.md` has an "Amendment (pds-998-review review-fix)" section that records the change and its origin. **Consistency edit beyond the listed scope:** `tasks/pds-final/documentation/prompt.md` asserted that `git diff -- spec.md` "must show no change", which the new Step 4 would trip. It now expects only the generator's Status-cell changes, records the table state in the session, and adds one commit-body sentence. `spec.md`'s table itself was not edited; pds-final owns it. I checked the one-liner against today's table: it prints rows 1-5 `pending` and row 6 `superseded (go-live)`. Row 998 is the documentation step's to add. |

### Register token

`progress/session-034.md:67` `[pds-998-1 → pds-998-review]` was flipped from open to `(closed: phase-998-review)`. The body is verbatim, followed by a "— resolved: …" clause, the same shape as the H1 token at `session-033.md:125`. The clause says that M1 and L1 were fixed, the module-graph half of item (2) was accepted by the maker as a documented residual, the re-baseline is done (sha unchanged), and the class-(b) prose note is acknowledged. The open-pattern sweep `rg -n 'COORDINATION-NOTE \(open' progress spec.md` now returns the expected 6 lines: `spec.md:184` (a marketing-site citation), `session-011.md:74` and `session-015.md:20` (prose), and `session-033.md:122-124` (closure hand-offs left for their external owners).

### Determinism and behaviour proofs (beyond the gate set)

- **M1/L1 end to end.** I appended a comment line with a run-time random number to the root `.ignore`, and created the untracked files `vite.config.zz-rf-<n>` and `.postcssrc.zz-rf-<n>`. Neither name is one Vite or postcss-load-config loads, and `rg -uu -F -l` confirmed the number was absent from the repo (exit 1). Then I ran `npm run package:free`: exit 0. The not-from-a-commit WARNING listed ` M .ignore`, `?? .postcssrc.zz-rf-<n>` and `?? vite.config.zz-rf-<n>` beside the expected ` M scripts/package-free.mjs` and ` M src/index.css`. The sha256 was still `2d40bc27…1552`. Restore: `.ignore` from a byte copy (`cmp` 0), both probe files deleted, and `git status --porcelain` identical before and after (`diff` exit 0).
- **Mutation self-check of the new locks.** Each of three mutants of `scripts/package-free.mjs` failed `scripts/package-free.test.ts` (exit 1): dropping `.ignore`, dropping the pathspecs from the status call, and dropping `.postcssrc*`. The original was restored from a copy (`cmp` 0).
- **Env routes** (not changed by this fix; re-proved per the prompt and reviewer note P4, all with a run-time value and never the real `.env`; no root `.env*` file exists):
  - **`.env.local`.** After a plain `npm run build:free` I recorded `sha256sum FREE/dist/assets/*` and wrote `.env.local` with `VITE_HISTORY_LIMIT=<random>`, a key `src/contexts/HistoryContext.tsx` reads. I rebuilt, deleted `.env.local` (`test -e` returns 1) and re-hashed: `diff` exit 0, and the value is absent from dist (`rg -uu -F` exit 1).
  - **`VITE_HISTORY_LIMIT=<n> npm run package:free`** exited 1 with `[package-free] FAILED: VITE_* variables are set in the environment (VITE_HISTORY_LIMIT)…`. The manifest and ZIP mtimes were unchanged, and the value was never printed.
  - **`VITE_HISTORY_LIMIT=<n> npm run check:package -- --allow-placeholder-urls`** exited 2 with `ERROR env-guard`, no freshness line, and last line `COULD NOT RUN: env-guard`. `stat -c %Y …/dist/.vite/manifest.json` was unchanged and the value was never printed.
- **No class lost.** After step 8, free and premium both build `main-CPn6DZXP.css`, byte-identical to each other (`cmp` 0). That is the same content-hashed name as pds-998-1 and the review's Appendix A, so the shipped CSS is byte-identical and the selector set is unchanged (621). The new comment does not reach the CSS: `rg -uu -F 'explicit allow-list'` over `FREE/dist/assets` gives exit 1.
- **Residue.** No probe file or `.env.local` remains, `test-results/pds-998-review-fix` was removed, and `docs-site` and `marketing-site` are clean.

## Deferred Findings

None. The maker chose "fix all", and all three items are fixed.

Accepted residual (sign-off 2, not a finding): the module-graph half of `session-034.md:67` item (2), a gitignored file under a watched path that tracked code imports. None exists. It is now stated in the `SOURCE_STATUS_PATHS` doc comment and in the diagram's residual sentence.

## Lesson Changes Applied

- `build-input-set-is-what-the-toolchain-reads` (weight stays **4**). Three facets were added to "When it applies" in the detail file:
  - (a) environment: `.env*` and `VITE_*` process env, `envDir: false` plus a key-only fail-closed guard;
  - (b) ignore files still filter a pinned `@source` walk, with the negative-probe proof rule;
  - (c) absent paths are watchable via git pathspecs.

  Validation records pds-998-1 as the second, successful application, with the gaps framed as precision, not recurrence. The index summary carries the condensed facets and the origin. `lessons/index.yaml` parses (`total_lessons` 96, unchanged).
- `verify-framework-specifics-against-installed-source`: no change, as approved.
- No new lessons, as approved.

## Template Catalogue Changes Applied

- **Rec 1:** `templates/generator/node-build-script.md` § Enumerate the Build's Real Input Set.
  - (ii) "List what each tool scans" names the `VITE_*` process-environment route and the `envDir: false` plus key-only guard closure.
  - (iii) New bullets: "Pinning does not remove the ignore files" and "Watch discoverable config names before they exist" (glob pathspecs kept in a separate list from existing paths).
  - (i) "Prove it in the handoff" (b) replaces the old `focus:not-sr-only` example, which was the H1 string. The new probe is invented at run time, checked absent with `rg -uu -F -l`, given a positive control first, and never reused.
  - (iv) Bullet (a) carries the selector-diff mechanics: `LC_ALL=C`, the token-boundary pass, `!` → `\!`, and CSS files not scanned.
  - A new (c) requires a negative probe for negative claims.
  - The origin paragraph is extended.
- **Rec 2:** `templates/evaluator/prompt.md` § Build Invariants gains the "Negative control for determinism and input-set fixes (diagnostic swap)" paragraph: save outside the repo, restore the pre-fix version from the parent commit, plant a fresh probe and show it ships, restore with `cmp` and an identical status, and rebuild before other gates.
- **Rec 3:** `templates/shared/shell-hazards.md` gains hazard 8, "Put every `rg` flag, including `-g` globs, before `--`." The claim was verified in scratch: `rg -F -- foo . -g '!x'` exits 2 with `rg: -g: No such file or directory`, and `rg -F -g '!x' -- foo .` exits 0. The origin line names hazard 8's source. For consistency, the parenthetical hazard list in the 10 files that restate it now ends "…, git `:!` pathspec ordering, `rg` flags before `--`)": `documentation/{review,standard,deviation}.md`, `review/{phase-review,review-fix,full-spec-review}.md`, `evaluator/{prompt,php-evaluator}.md`, `generator/general.md` (two places) and `composition-diagram.md`.
- **Rec 4:** `.frameworks/praxis/routes/create-next-tasks/SKILL.md` § Step R1 item 7. The live-tree fact table must include every negative tool-behaviour claim, each with a probe command that would fail if the claim were false. A probe that needs a state-changing run makes the row `UNVERIFIABLE`, and the prompt must then have the generator run it first. The origin cites pds-998-1's two false negative claims (M1, L1).
- **Composition diagram sync** (`templates/composition-diagram.md`):
  - the `generator/node-build-script.md` subsection gains an "As of the pds-998-review update" sentence;
  - the `evaluator/prompt.md` subsection gains a bullet for the diagnostic-swap paragraph;
  - the `shared/shell-hazards.md` subsection now reads "eight numbered hazards" and describes (8);
  - the Template Reference line for shell-hazards gains the new item.

  No template file was added, renamed or removed, so the verification checklist is unchanged: every subsection still points to an existing file. `create-next-tasks/SKILL.md` is a route, not a catalogue template, so it has no catalogue entry.

## Validation

**Option (a): full closure re-proof** (`tasks/pds-review-full/review/prompt.md` § "Closure re-proof at HEAD", steps 1-12). M1 and L1 changed `scripts/package-free.mjs` (build source) and `src/index.css` (a comment only). Every step ran strictly sequentially after all code, lesson and template edits, with exit codes read from logfiles in the session scratchpad (`…/scratchpad/rf/`). The preamble go-live drift check was empty for both repos (`rg` exit 1 twice), so the expected values hold.

| Step | Command | Exit | Key output | Expected | Verdict |
|---|---|---|---|---|---|
| 1 | `make up SITE=free`; `make up SITE=premium`; then `make isAccessible` for each | 0, 0, 0, 0 | `OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`; `OK: https://sek.dev.tom-hopkins.com returned HTTP 200` | 0; both 200 | PASS |
| 2 | `npm run package:free` | 0 | `tree: 411 files, 474 zip entries`; sha256 **`2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`** (`sha256sum build/section-editor-kit.zip` agrees); `Version: 1.2.0`; `php -l: 31/31`; `release-input git status unchanged by packaging`. The not-from-a-commit WARNING listed exactly ` M scripts/package-free.mjs` and ` M src/index.css`, the uncommitted review-fix edits, as designed. | 0; 411; 1.2.0; sha = Appendix A (no shipped byte changed) | PASS (= S0 = E0 = Appendix A) |
| 3 | `npm run check:package -- --allow-placeholder-urls` | 0 | `BYPASSED placeholder-urls`, exactly `section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');`; last line `OK (placeholder-urls BYPASSED, not releasable)` | 0; `:31` only | PASS |
| 4 | `npm run check:package` | 1 | every rule PASS except `FAIL placeholder-urls`; `FAILED rules: placeholder-urls` | 1; placeholder-urls only (go-live gl-1-2) | PASS |
| 5 | `make plugin-check` | 0 | WP 7.1.2 (offer 7.1.3, Tested up to 7.1), Plugin Check 2.1.0; A/A_repo 0/0; V/V_repo 477 + 82 = 559; K/K_repo 3; `gate: plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0 third_party_vendor_items=490 (V) / 490 (V_repo)`; 22 `SMOKE PASS` + `SMOKE DONE`; `[plugin-check] exit=0 PASS … teardown complete` | as Appendix A | PASS |
| 5t | teardown via `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli …` and `… exec -T mysql …` | 0, 0 | `pcp-wp=1`, `stub=1`, `tmp=0`; no `wordpress_pcp` row, no `pcp_harness` row; `COUNT(*)` 5 | 1/1/0; absent; non-zero | PASS |
| 6 | `make test` | 0 | free `Tests: 853, Assertions: 8258, Skipped: 1.`; premium `OK (317 tests, 1659 assertions)`. The skip is named by a separate `vendor/bin/phpunit -v` in the free php-cli container: `SEK\Tests\AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current` ("WPSEO_VERSION is 20.0 (<24.6) from a prior test…"). There are exactly 10 Notice/Deprecated/Warning lines, all `PHP Notice: Function wp_is_block_theme was called incorrectly` at test-library bootstrap before each `Installing...` (WordPress core `_doing_it_wrong`), as in Appendix A. | 853/1 skip named; 317; 10 notices | PASS |
| 7 | `make check-pot` | 0 | both `.pot` files "is up to date" | 0 | PASS |
| 8 | `npm run type-check`; `npm run lint`; `npm run test -- --run`; `npm run build:free`; `npm run build:premium` | 0, 0, 0, 0, 0 | Vitest `Test Files 138 passed (138)`, `Tests 2287 passed (2287)`: 2,283 plus this fix's 4 new locks (`package-free.test.ts` 11 → 15). Free and premium `main-CPn6DZXP.css` are byte-identical (`cmp` 0) and match Appendix A's name. | 0 all; 138 files | PASS |
| 9 | `npm run check:wporg-assets` | 0 | `[build-wporg-assets] fresh: 4 PNG(s) match a fresh render byte for byte.` | 0; 4 | PASS |
| 10 | `npx playwright test --project=spot-check-free --output=test-results/pds-998-review-fix/free`, then after it exited `--project=spot-check-premium --output=test-results/pds-998-review-fix/premium`; then `rm -rf test-results/pds-998-review-fix` | 0, 0 | free `25 passed (28.5s)`, `2 skipped`; premium `33 passed (44.4s)`; the directory was removed (`test -e` returns 1) | 0; 25 + 2; 33 | PASS |
| 11 | `cd docs-site &&` `npm run build`, `npm test`, `npm run type-check`, `npm run check:field-reference` | 0, 0, 0, 0 | `34 page(s) built`; `Test Files 3 passed (3)`, `Tests 101 passed (101)`; `Result (14 files): 0 errors, 0 warnings`; `Field-type reference fragments are up to date (43 fragment(s)).`; `git -C docs-site status --porcelain` empty | as Appendix A | PASS |
| 12 | `git status --porcelain`; `git status --porcelain -- site/web/app/themes/`; active themes and plugins per site | — | Only this review-fix's edits plus the orchestrator's pre-existing review and human-decision files (listed below); themes path empty; free `starterkit-classic` with plugins `contact-form-7 plugin-check section-editor-kit`, premium `starterkit` with `section-editor-kit section-editor-kit-pro`; `marketing-site` clean | as Appendix A | PASS |

**Re-baselined closing release baseline (authoritative; it supersedes Appendix A's per sign-off 1):** free ZIP sha256 **`2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`**, at HEAD **`3db284bf3a63a06e6676da56c6ba22fdeef0665b`** plus this review-fix's uncommitted edits: 411 files, 474 entries, Version 1.2.0. It equals Appendix A, S0 and E0. No shipped byte changed: the edits are a snapshot list, comments and tests, and the CSS name is unchanged. The sha will hold at the orchestrator's commit, because the commit changes only the not-from-a-commit warning state and no shipped input.

**Re-review.** The prompt's rule says to recommend a re-review only if review-fix changed runtime or build source. `scripts/package-free.mjs` is build source, so strictly the rule is triggered. However, the review report (Recommendation: "Once M1/L1 are fixed, nothing in this review needs a re-review … the option-(a) re-run re-proves the gate set") and the maker's sign-off 3 ("no further work named"; pds-final may run once M2 lands and option (a) is green) settle this. The change adds two snapshot paths, one pathspec list and comments, and the full gate set re-ran green with an identical sha. So **no re-review is recommended**, and no `pds-998-re-review` task was created. M2 owes none either (planned and `.context`-only; pds-final's own evaluator now verifies it). If the orchestrator reads the rule strictly, it is a maker call. `pds-final` is unblocked once the documentation step marks pds-998-review passed.

## Files changed (uncommitted)

- Build source and tests: `scripts/package-free.mjs`, `scripts/package-free.test.ts`, `src/index.css` (comment only).
- Config and diagram: `.context/praxis/config/commands.json`, `.context/praxis/diagrams/architecture/release-pipeline.md`.
- Register: `.context/praxis/specs/plugin-directory-submission/progress/session-034.md` (line 67 token flip).
- pds-final: `tasks/pds-final/{generator,evaluator,documentation}/prompt.md`, `tasks/pds-final/handoffs/task-creation-result.md`.
- Lessons: `.context/praxis/lessons/index.yaml`, `.context/praxis/lessons/build-input-set-is-what-the-toolchain-reads.md`.
- Templates: `.context/praxis/templates/{generator/node-build-script.md, evaluator/prompt.md, shared/shell-hazards.md, composition-diagram.md}` plus the hazard-list sync in `documentation/{review,standard,deviation}.md`, `review/{phase-review,review-fix,full-spec-review}.md`, `evaluator/php-evaluator.md`, `generator/general.md`.
- Framework route: `.frameworks/praxis/routes/create-next-tasks/SKILL.md` (tracked in the monorepo).
- This handoff and `handoffs/process-reflection-review-fix.md`.
- Pre-existing, not mine: the orchestrator's `handoffs/index.yaml` modification, `reviews/phase-998-review.md`, and `handoffs/{review-result-1,human-decision-result-1}.md`.

## Notes for the documentation step

- The closing baseline for `follow-up.md` is the sha above. It is unchanged from Appendix A; record it as re-proved by this review-fix's option-(a) run.
- `release-pipeline.md` was already updated here (changelog entry dated 2026-10-13, "pds-998-review review-fix (M1, L1)"). The diagram evaluation can confirm it rather than re-edit it.
- The Phase 998 row the documentation step adds to `spec.md` must read `complete`. pds-final's new evaluator check 5 expects `['998', 'complete']`.
- One unprobed question, outside the approved scope and not a finding: whether Tailwind's scanner also honours `.git/info/exclude` or a global `core.excludesFile`, which no git snapshot can watch. Probing it would mean editing `.git/info/exclude`, which I did not do. It is a candidate for go-live's or a later spec's input-set check.
