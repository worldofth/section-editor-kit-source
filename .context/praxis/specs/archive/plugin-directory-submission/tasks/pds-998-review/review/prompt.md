# Review: pds-998-review — Phase 998 (Closure fix): Tailwind source pin, closure re-proof re-run, browser spot-check

You are conducting the single-phase code review of Phase 998 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `998`
- Phase title: Closure fix
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-998-review.md` (or `phase-998-re-review.md` if a prior report exists)
- Working directory for all commands: `/data/projects/wp-component-editor/`

Phase 998 exists because the full-spec review (`pds-review-full`) found **H1**. Tailwind v4's automatic source detection made the shipped free and premium admin CSS, and so the free ZIP's sha256, depend on `.context/` praxis prose and on the `.ignore`-re-included `docs-site/` and `marketing-site/` nested repos. A `.context`-only go-live planning commit (`31a93f9d`) had moved the free ZIP sha with an empty product diff. The maker chose to fix it in this spec (`tasks/pds-review-full/handoffs/human-decision-result-1.md:21`).

The phase has one implementation task:

- **pds-998-1**:
  - pinned `src/index.css` to an explicit source set (`source(none)` on the nested `@tailwind utilities` plus `@source` entries, replacing five `@source not` lines);
  - widened and exported `SOURCE_STATUS_PATHS` in `scripts/package-free.mjs` (at least `vite-plugins`);
  - made release builds ignore local `.env*` files (`envDir: false` for builds in `vite.config.ts`), a maker decision at task creation. It also added mandatory guards against `VITE_*` in the process environment, which installed Vite's `loadEnv` copies whatever `envDir` is: `package:free` refuses before building, and `check:package` imports the same function and exits 2 before its freshness rebuild;
  - added cheap Vitest locks;
  - proved, with a selector-set diff, that nothing used was lost, and, with throwaway probes, that the sha no longer moves on non-source edits.

  Its documentation step updated `architecture/release-pipeline.md` and flipped the `[pds-review-full → pds-998-1]` token.

This review has two further jobs. `pds-final` closes the spec on this review's green, and the closure re-proof's "green at HEAD" lapsed when pds-998-1 changed the shipped CSS. So this review **re-runs the full closure re-proof gate set** and re-baselines the ZIP sha256. It also runs the **browser spot-check** that pds-review-full moved here (sign-off 6, `human-decision-result-1.md:58`).

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. It opens with the shell-hazards reference; read `.context/praxis/templates/shared/shell-hazards.md` before your first Bash call. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`), with `### Observations (no action)` for anything that needs no change.
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including:
  - the out-of-pipeline-commit sweep with prefix `pds`, run over the monorepo and, per repo, over `docs-site` and `marketing-site`;
  - the open coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`), recording each note's disposition as found, never assuming a state;
  - the AVL terminal-state checkpoint.
- The Analysis Dimensions, especially **Build reproducibility** (an unexplained hash change is a finding to root-cause), the Lesson Alignment Verification, the Recommendation Decision rules, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK (review-fix: N items, ~size)`.

Do not re-state the base template's output scaffold here. The sections below ADD Phase-998 focus areas on top of the spine. The three appendices go after Section 3 under one `## Phase 998-Specific Analyses` heading.

Read pds-998-1's task-creation record too: `tasks/pds-998-1/handoffs/task-creation-result.md` and its `task-creation-review-*.md` rounds, plus `tasks/pds-998-1.md` (the review-fix's task context).

This task's prescribed lessons (read each detail file under `.context/praxis/lessons/`):

- `build-input-set-is-what-the-toolchain-reads`, the defect under review;
- `test-failures-never-out-of-scope`: every Appendix A gate must be green, and a red gate is never "pre-existing";
- `playwright-concurrent-dispatch-shared-docker-race`: Appendix A runs the Playwright projects one after the other and never beside another build or package run;
- `host-vs-container-path-discipline`: the plugin-check teardown is checked inside the free containers through compose service names, never with host paths.

**Order of work (mandatory).** Do the focus-area-2 "before" build (a temporary restore of the old `src/index.css`) **first**, before Appendix A step 1. Appendix A step 8 then rebuilds both dists from the restored, fixed file, before the Playwright runs (step 10) and the browser spot-check (Appendix B). After step 8, confirm the `main-*.css` names in `FREE/dist/assets/` and `PRO/dist/assets/` equal the names your focus-area-2 "after" extraction used. `dist/` is gitignored, so `git status` cannot show stale CSS; the names can.

## Phase-998 focus areas (Section 1)

1. **The pin is an allow-list and it is complete.**
   - Read `src/index.css`. The nested `@tailwind utilities` carries `source(none)`, and the `@source` list names product trees only. Each entry beyond `src/`, and each `@source inline(…)`, traces to a classified selector in the generator handoff.
   - No `@source not` line remains unless the handoff justifies it (lesson `refactors-replace`).
   - Confirm the `source(none)` semantics against installed Tailwind 4.1.18 (`node_modules/tailwindcss/dist/lib.js`), not against the handoff's word.
   - A deny-list fallback is acceptable only with recorded evidence that the allow-list could not work.
2. **Nothing used was lost.**
   - Re-derive the before/after selector sets yourself, first in the order of work above:
     - save the current file to a scratch dir outside the repo;
     - build a "before" by temporarily restoring `src/index.css` from the parent of the pds-998-1 commit (`git log --oneline -- src/index.css` shows it);
     - build free and premium, saving both `main-*.css` files;
     - restore the current file, with `cmp` proof and `git status --porcelain` unchanged;
     - rebuild free and premium for the "after" set.

     Use your own extractor.
   - Every removed selector whose class appears in a product path must be in the generator's classification table with a sound decision. The paths: every path in pds-998-1's `@source` list, plus `src/`, both plugins' `includes/`, `PRO/admin/` (if it exists), both main plugin PHP files, `FREE/starter/`, `FREE/demo-content/`, both `configs/`, `packages/sek-core/src/` and `public/`.
   - "Added" must be empty.
   - Any used class that was lost is High: the admin UI's look must not change.
3. **The snapshot covers the real input set.**
   - `SOURCE_STATUS_PATHS` includes `vite-plugins` and every tracked input the build reads. Check the `tsconfig*.json` decisions against the installed Vite 7.3.6 source.
   - The header comment, the list's doc comment and `notes.package-free` in `.context/praxis/config/commands.json` agree. `check-package.mjs`'s exit-code header and `notes.check-package` name the env-guard exit 2.
   - A tracked build input missing from the list is a finding.
4. **`.env` isolation.**
   - `envDir: false` applies to builds only, so dev and Vitest are unaffected.
   - Read the generator's and the evaluator's probe results. Both guards are required, because `VITE_*` in the process environment reaches a build whatever `envDir` is.
     - `package-free.mjs` exports one pure function (for example `viteEnvKeys`), and `packageFree()` throws a `PackageFreeError` naming keys, never values, before building.
     - `check-package.mjs` imports that function (never a copy) and reports an `error` result, exit 2 through `exitCodeFor`, before its freshness rebuild.
     - Both are tested with explicit env objects.
     - The `check-package.mjs` edit stays within its sanctioned boundary: the import, the could-not-run result and the header comment. That edit is in scope by the maker's decision, so do not raise it as scope creep.
   - Never print, copy or edit the real root `.env`, and never quote its value.
5. **The tests lock the contract cheaply**: no build, and no `build/` or `dist/` access. They would fail if automatic detection came back, `vite-plugins` left the list, or an `@source` pointed under `.context`.
6. **Determinism, root-caused rather than routed around.** Your Appendix A re-baseline is itself a check:
   - find the pds-998-1 commit with `git log --oneline --grep '^\[pds-998-1\]'`. If more than one matches (a retry commit), use the newest;
   - run `git diff --stat <that commit>..HEAD -- . ':!.context'`;
   - run the spec-tree read as its own command, per shell hazard 7;
   - if the first is empty, the ZIP sha you get **must equal** the S0 in pds-998-1's newest `generator-result-*.md` and the E0 in its newest `evaluator-result-*.md` (the final passing iteration). A difference with an empty product diff means H1 is not fixed, and is High;
   - if the product diff is not empty, explain the sha change from it.
7. **The H1 register token.** `[pds-review-full → pds-998-1]` (originally `progress/session-033.md:125`) should read `(closed: pds-998-1)` with its body verbatim, if pds-998-1's evidence supports closing. A closure without evidence, or a token still open after a passing fix, is a finding.

## Phase 998-Specific Analyses (appendices after Section 3)

### Appendix A — Closure re-proof at HEAD (re-run)

Read `tasks/pds-review-full/review/prompt.md` § "Closure re-proof at HEAD" (about lines 89-112) and run its preamble and **steps 1-12 verbatim, in the same order and strictly sequentially**:

- Never run two of `package:free`, `check:package`, `make plugin-check` or a Playwright project concurrently.
- Capture every exit code through a logfile in a scratch dir outside the repo plus a `$?` read, never `| tail`.
- Run `make isAccessible` separately after `make up`, retrying once on a startup 404 or 502.
- In step 10, the `--output` dirs are `test-results/pds-998-review/free` and `test-results/pds-998-review/premium`; remove `test-results/pds-998-review` afterwards.

The preamble's go-live drift check (`git log --oneline 31a93f9d..HEAD | rg '\[gl-'` and `git -C docs-site log --oneline | rg '\[gl-'`) should print nothing. If it prints anything, go-live has changed the product, so re-derive the expected values before judging.

**This prompt overrides anything pds-review-full-specific in that section.** Its commands and their order are what you run. Its expected values, its retry and escalation rules (which point at pds-review-full's own report and appendices), its Phase 5 baseline figures and its `test-results/pds-review-full/` paths are replaced by the table and rules here. Step 1's chained `make isAccessible` is run separately after `make up`, as stated above.

Record a table: step, command, exit code, key output, expected, verdict. The expected values were recorded at pds-review-full's review-fix re-run (`reviews/full-spec-review.md` appendix G; `tasks/pds-review-full/handoffs/review-fix-result-1.md`), adjusted for pds-998-1:

| Step | Expected |
|---|---|
| 1 | 0; both sites HTTP 200 |
| 2 | 0; 411 files, Version 1.2.0. The sha differs from `1a669ee5bf4477cde0525d1fb1fee01875fe0562828ee490747c603967750067` because pds-998-1 changed the CSS, and must equal pds-998-1's S0 if the product diff since is empty (focus area 6). The file count changes only if pds-998-1 changed the artifact's file set, which it should not have. |
| 3 | 0; BYPASSED exactly `section-editor-kit.php:31` |
| 4 | 1; `FAILED rules: placeholder-urls` only (owned by go-live gl-1-2) |
| 5 | 0; A/A_repo 0 items, V 559, K 3, gate 0/0/0, third-party 490/490, 22 smoke assertions + DONE. Teardown: `pcp-wp=1 stub=1 tmp=0`; no `wordpress_pcp` or `pcp_harness` row; a non-zero user count. The CSS changed, so treat a figure change outside the gate as information and explain it. |
| 6 | free 853 tests / 1 skipped (`AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current`); premium 317. Attribute every Notice/Deprecated line (10 `wp_is_block_theme` notices were recorded before). |
| 7 | 0 |
| 8 | 0 for all; Vitest 137 files / 2,272 tests at pds-review-full plus pds-998-1's new tests (take the count from its evaluator handoff) |
| 9 | 0; "4 PNG(s) match a fresh render byte for byte" |
| 10 | 0; free 25 passed + 2 skipped; premium 33 passed |
| 11 | 0/0/0/0; 34 pages, 3 files / 101 tests, 43 fragments; `git -C docs-site status --porcelain` empty |
| 12 | `git status --porcelain` empty apart from your report; `git status --porcelain -- site/web/app/themes/` empty; active themes free `starterkit-classic`, premium `starterkit` |

**Re-baseline.** State the new free ZIP sha256 at HEAD, with the HEAD SHA, as the spec's **closing release baseline**. The documentation step records it in `follow-up.md` for go-live. A red gate, or a figure that changed without an explanation, is a numbered finding at the severity its consequence deserves (a red gate is High).

### Appendix B — Browser spot-check (moved from pds-review-full, sign-off 6)

Use agent-browser on the **free** dev site (`wordpress.free` in `.context/praxis/config/commands.json`: `https://free.sek.dev.tom-hopkins.com`). It is load-only: no saves, no installs, no form submissions.

- Log in with `browser-testing.wp-login-flow` and the free credentials.
- Always run `snapshot -i` and click `@ref`s; never pass label text.
- Screenshots use `agent-browser screenshot --full <absolute-path>` (the flag before an **absolute** path) into a scratch dir outside the repo.
- Read `browser-testing.screenshot` in commands.json first.

The two screens load different stylesheets, so each has its own pass criterion. Clear the network log before each load (`--clear`, then reload) so the requests you read belong to that screen.

1. **The starter install screen, by direct URL**: `/wp/wp-admin/admin.php?page=sek-starter-install`. It is a plain PHP page. `section-editor-kit.php` (the `$isStarterInstallScreen` branch, about lines 205-212) gives it only `enqueueAdminChrome()` → `assets/admin-chrome.css`, **not** the Tailwind bundle, so it does not exercise the pds-998-1 change. It is checked because the maker moved it here. It may render a confirmation screen or a "theme already configured" state depending on the active theme's config; either is fine. Pass when:
   - `assets/admin-chrome.css` returned 200;
   - the page title renders in Bitter (the computed `font-family` of the title heading names Bitter);
   - there are zero console errors (`agent-browser console`) and no PHP notice in the page.

   Do not expect `main-*.css` here.
2. **The config editor**: open `/wp/wp-admin/admin.php?page=sek-config`, then follow one section's edit link (`snapshot -i`, `click @ref`) to the `sek-config-edit` screen. This is the screen that matters for pds-998-1: it loads the bundle and renders inside `<div class="sek-editor">` (`AdminPages.php`, about line 465). There is no `.sek-admin` element on the free build; that wrapper exists only in premium admin islands. Pass when:
   - a `dist/assets/main-*.css` request returned 200, and its file name equals the free name from Appendix A step 8;
   - Tailwind utilities apply: pick two descendants of `.sek-editor` carrying utility classes from the rendered DOM (for example a flex or gap class and a padding class), and record that each computed style equals the utility's value rather than the browser default;
   - there are zero console errors and no PHP notice.

Record each screen with its screenshot path and the evidence above.

If agent-browser is denied or unavailable inside this subagent, do not skip it silently. Write the exact command sequence to `tasks/pds-998-review/handoffs/browser-runbook-1.md` as numbered, self-contained blocks, mark Appendix B `PENDING-MAIN-THREAD`, and say so in the Summary. The human-decision step runs those blocks in the main conversation before Decision 1.

### Appendix C — Register and closure hand-off

- The open-note sweep should return exactly **6** lines:
  - `spec.md:184` (a citation of marketing-site's copy, not this spec's token);
  - `progress/session-011.md:74` and `progress/session-015.md:20` (prose mentions);
  - `progress/session-033.md:122-124` (the go-live, future wp.org-submission and product-backlog closure tokens).

  Record the set you find, and disposition each per the base template. The three session-033 tokens are the spec's closure hand-off to owners outside it: go-live's plan flips the go-live and future wp.org-submission tokens at session-033 by name (`.context/praxis/specs/go-live/project-plan.md`, about line 970; about line 749 cites the go-live token as an origin), and the product-backlog token's owner is `follow-up.md` § Product backlog. Disposition each with the base template's option (c), stated in the report ("remains open at session-033 for its external owner"), without copying the token into a new session. None is this spec's to close. Any extra open token from pds-998-1 must be dispositioned.
- `pds-final` depends on `[pds-review-full, pds-998-review]`, and no other pending task blocks it.
- **The phases table at closure.** `spec.md` § Implementation Phases has rows 1-6, with rows 1-5 reading `pending` and row 6 `superseded (go-live)`, and no row for Phase 998 (at authoring time). This spec's documentation step adds a `998 … complete` row on pass. The rule that a spec-completion task sets every row to `complete` or `superseded (<successor>)`, with its evaluator checking that no row still reads `pending`, lives in `.frameworks/praxis/routes/create-next-tasks/SKILL.md` (§ Step 3a, "Spec completion task") and in `create-tasks`. But `tasks/pds-final/` was authored before that rule existed.
  - Read `tasks/pds-final/generator/prompt.md` and `tasks/pds-final/evaluator/prompt.md`.
  - If either lacks its half of the rule (the generator sets every row; the evaluator checks none reads `pending`), raise a **numbered Medium finding**. The spec would otherwise close with stale `pending` rows beside a `complete` 998 row.
  - Route it to review-fix: add the two instructions to those prompts. Rows 1-5 become `complete` (each phase passed its review), row 6 stays `superseded (go-live)` and row 998 becomes `complete`.
  - At authoring time the generator prompt only read the table, which it said "may not have been maintained". So expect this finding unless something has fixed the prompts since. It is the **planned** route: the remediation is a `.context`-only prompt amendment that review-fix verifies with one `package:free` sha check, and pds-final's own evaluator verifies later. It needs no re-review. Say so in the finding, so the expected REQUEST_CHANGES reads as planned, not as a problem.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material:

- a lost used class;
- a sha that moved with an empty product diff;
- a tracked build input missing from the snapshot;
- a release build that still reads `.env*`;
- any red gate in Appendix A;
- a screen that fails its own Appendix B criterion (missing stylesheet, utilities not applied on the config editor, console errors);
- a closure token without evidence.

Add a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation. List these as matters for the human:

- **Closing release baseline.** State the new sha256 and the HEAD it was taken at, for the maker to accept as the baseline go-live inherits.
- **Readiness for spec closure.** Your read of whether `pds-final` may run next.

## Section 2 and Section 3 considerations

Weigh these, recommending only what the evidence supports:

- **Lessons** (Section 2):
  - whether `build-input-set-is-what-the-toolchain-reads` should gain the `.env` facet (gitignored env files are build inputs no `git status` snapshot can see), and whether its weight should move now that it has a fix task applying it;
  - whether `verify-framework-specifics-against-installed-source` was applied as prescribed.
- **Templates** (Section 3):
  - `generator/node-build-script.md` § "Enumerate the Build's Real Input Set" uses the H1 string itself as its example probe. Task creation corrected this in pds-998-1's prompts: invent the probe at run time, and require a positive control in a scanned path. Consider amending the template the same way, and naming `.env*` beside the CSS scanner.
  - Consider whether the evaluator's "Phase 0 diagnostic swap of one file, `cmp`-restored" is worth naming in `evaluator/prompt.md`.

Save the report to the output path above.
