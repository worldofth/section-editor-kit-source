# Code Review: plugin-directory-submission - Phase 998: Closure fix

## Summary

Phase 998 has one implementation task, pds-998-1 (commit `3db284bf`). It fixes pds-review-full H1: Tailwind v4's automatic source detection had made the shipped free and premium admin CSS, and so the free ZIP sha256, depend on `.context/` praxis prose and on the `.ignore`-re-included `docs-site` and `marketing-site` repos.

The fix is sound and the evidence holds when re-derived independently.

- `src/index.css` now carries `@tailwind utilities source(none);` and one top-level `@source "../src";`, and the five `@source not` lines are gone.
- My own extractor (a lightningcss AST visitor, independent of the generator's character walker and the evaluator's css-tree walk) gives 1,216 selectors before and 621 after, with 595 removed and **0 added**. Free and premium are byte-identical before and after. The 8 removals beyond the generator's 587 are all probe strings and one bare token that pds-998-1's own handoffs wrote into `.context`.
- Every removed class that appears in a product path is in the generator's classification table with a sound decision. No used class was lost.
- `HEAD` is `3db284bf`, so the product diff since pds-998-1 is empty. The closure re-proof's free ZIP sha256 is `2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`, equal to pds-998-1's S0 and E0. Since S0 was measured, 8 class-shaped strings entered tracked `.context` files, and the old configuration ships all 8. So the equal sha is a determinism proof observed at HEAD.

All twelve closure re-proof steps (Appendix A) are green, with the expected figures. The browser spot-check ran in this subagent (Appendix B, not `PENDING-MAIN-THREAD`), and both screens pass their own criteria.

Three numbered findings:

- **M1.** The root `.gitignore` and `.ignore` are still Tailwind inputs after the pin, because they filter the `@source "../src"` walk (proven with a probe), but they are not in `SOURCE_STATUS_PATHS`.
- **M2.** The planned finding: pds-final's prompts lack the phases-table every-row rule.
- **L1.** The residual "a new untracked root config file is not watchable" rests on a false premise: git pathspecs need not exist.

M1 and L1 edit `scripts/package-free.mjs`, so they trigger the review-fix's option-(a) full closure re-proof. The shipped bytes should not change.

## Changes Overview

Phase scope: `1fd20e9d` `[ce]` (task folders, `.context` only), `09a758c2` (out-of-pipeline, below) and `3db284bf` `[pds-998-1]`.

| File | Changes | Assessment |
|------|---------|------------|
| `src/index.css` | +13/-6 | PASS (allow-list correct and complete; see M1 for the ignore files that still filter it) |
| `vite.config.ts` | +6/-0 | PASS (`envDir: command === 'build' ? false : undefined`; Vitest runs Vite's `createServer`, so `serve`, and is unaffected) |
| `scripts/package-free.mjs` | +67/-7 | WARN (guard and export correct; `SOURCE_STATUS_PATHS` misses the root `.gitignore`/`.ignore`, M1, and the discoverable-config pathspecs, L1) |
| `scripts/check-package.mjs` | +25/-10 | PASS (within the sanctioned boundary: import, `env-guard` error result, header clause; the existing `build:free` call moved into an `else`) |
| `scripts/package-free.test.ts` | +157 (new) | PASS (11 cheap locks, no build, no `dist/`/`build/` access) |
| `.context/praxis/config/commands.json` | +2/-2 | PASS (`notes.package-free`, `notes.check-package` agree with the code) |
| `.context/praxis/diagrams/architecture/release-pipeline.md` | +12/-8 | WARN (accurate to the code; its residual sentence changes with M1/L1) |
| `progress/session-033.md` | +1/-1 | PASS (H1 token flipped to `(closed: pds-998-1)`, body verbatim plus a resolution clause) |
| `progress/session-034.md`, indexes, handoffs | +n | PASS |

**Out-of-pipeline-commit sweep.**
- Monorepo, `git log --oneline 1fd20e9d~1..HEAD | rg -v '\[pds-'`: printed `1fd20e9d` `[ce]` (praxis task-folder chore; `git diff --stat 1fd20e9d~1 1fd20e9d -- . ':!.context'` is empty) and **`09a758c2` "remove old .env"**. I read the latter with `git show --stat`: it deletes the tracked, 0-byte `.env.example` and nothing else. Vite reads `.env`, `.env.local`, `.env.[mode]` and `.env.[mode].local`, never `.env.example`, and the file was outside the plugin tree, so it changes no build input or artifact. Reviewed; no finding. The root `.env` that task creation saw (fact 2 of `task-creation-review-1.md`) is absent at review (`test -e .env` returns 1). It was never read, printed or copied.
- `git -C docs-site log --since=2026-10-13 --oneline | rg -v '\[pds-'` and the same for `marketing-site`: empty (exit 1).

## Validation Results

All figures are from Appendix A, run at HEAD `3db284bf3a63a06e6676da56c6ba22fdeef0665b` strictly sequentially, with exit codes read from logfiles.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Tests | PASS | Vitest 138 files / 2,283 tests (137/2,272 plus pds-998-1's 11); PHPUnit free 853 (1 skipped, named), premium 317 |
| Build | PASS | `build:free` and `build:premium` exit 0, both `main-CPn6DZXP.css` |
| Release gates | PASS | `package:free` 0 (sha above); `check:package --allow-placeholder-urls` 0; no-flag 1 with `placeholder-urls` only (owned by go-live gl-1-2); `make plugin-check` 0 with teardown verified in-container; `check-pot` 0; `check:wporg-assets` 0 |
| Browser | PASS | Playwright free 25 passed + 2 skipped, premium 33 passed; agent-browser spot-check both screens pass (Appendix B) |
| Docs | PASS | 34 pages; 3 files / 101 tests; 0 type errors; 43 fragments; `docs-site` clean |

## What's Good

- **An allow-list, not a longer deny-list.** One `@source "../src"` and nothing "to be safe". The comment states the rule for adding a path ("never widen the scan to a parent directory"), which is the discipline that would have prevented H1.
- **Installed-source grounding.** I confirmed the generator's citations against Tailwind 4.1.18 myself:
  - `lib.js`: `if(z.startsWith("source(")){let I=z.slice(7,-1);if(I==="none"){S=I;continue}`, with no nesting check on `@tailwind`, while `@source` throws "`@source` cannot be nested." when `N.parent!==null`;
  - `@tailwindcss/vite`: `this.compiler.root==="none"?[]:…[{base:this.base,pattern:"**/*"…}]`.
- **Both env routes closed.** The guards are fail-closed and key-only, with one exported function and no copy: `check-package.mjs` imports `viteEnvKeys`, and the test asserts there is no `startsWith('VITE_')` duplicate. The necessity control (an unguarded `VITE_*` build ships the value) proves the guard is required rather than decorative.
- **Layered independent proof.** The generator, the evaluator and this review each used a different selector extractor and fresh probes, and all three agree on 621 after and 0 added. The evaluator's negative control (its probe compiled into the old config's CSS) made the equal shas meaningful.
- **Cheap, non-vacuous tests.** The generator's mutation self-check failed the lock when the directive reverted. The `.context`/nested-repo check resolves each `@source` path and bans the four prose trees.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially (C1, H1, M1, L1, etc.). Every numbered finding, at every severity, is a change review-fix makes by default; items that need no change go under Observations (no action).

### Critical (C)

None.

### High (H)

None. No used class was lost, the sha did not move with an empty product diff, release builds read no `.env*` file, every Appendix A gate is green, both Appendix B screens pass, and the H1 closure token carries evidence.

### Medium (M)

**M1. The root `.gitignore` and `.ignore` are still Tailwind build inputs after the pin, but `SOURCE_STATUS_PATHS` does not watch them** (`scripts/package-free.mjs:220-234`).

Tailwind's scanner honours ignore files inside an explicit `@source` walk, so the root `.gitignore` and `.ignore` decide which files under `src/` feed the shipped CSS. Proof, with a run-time probe `mr-[2219167162px]` (first `rg -uu -F -l -- 2219167162 .` gave exit 1):

| Run | Edit | Probe in built `main-*.css`? |
|---|---|---|
| Control | untracked `src/__rv-probe.txt` holding the probe; `npm run build:free` | **yes** (`main-Descl6pz.css:1`) |
| `.ignore` | the same file, plus `/src/__rv-probe.txt` appended to the root `.ignore` | **no**; CSS back to `main-CPn6DZXP.css` |
| `.gitignore` | the same file, plus the same line appended to the root `.gitignore` (with `.ignore` restored) | **no** |

Each ignore file was restored from a byte copy (`cmp` 0, `git diff --quiet` 0), the probe file was deleted (`test -e` returns 1), and `git status --porcelain` was empty afterwards.

So an uncommitted edit to either root file can change the shipped CSS without the not-from-a-commit WARNING. An example is an unanchored pattern that matches a tracked `src/` file: Tailwind skips it, while git still tracks it. `check:package`'s freshness rule rebuilds from the same tree and agrees. The root `.ignore` is the very file whose re-includes caused H1.

The generator prompt asserted the opposite (`tasks/pds-998-1/generator/prompt.md:42`: "once the scan is pinned Tailwind no longer depends on it"), and nobody probed it. The register residual at `session-034.md:67` item (2) states the Tailwind side inverted: a gitignored file under `src/` is *excluded* from the scan, and the input is the ignore file itself.

A committed change to either file still shows in `git diff -- . ':!.context'`, so the sha contract at commits holds. That is why this is Medium rather than High.

*Fix* (lesson `refactors-replace`: one list, every mirror in step):
- add `.gitignore` and `.ignore` to `SOURCE_STATUS_PATHS`, with a doc-comment reason ("Tailwind's scanner applies them to the `@source` walk");
- restate the list in the header Isolation paragraph (`package-free.mjs:97-114`);
- add one sentence to the `src/index.css` source comment (the root ignore files still filter the walk and are snapshotted);
- update `notes.package-free` in `commands.json`;
- extend the 13-path list in `scripts/package-free.test.ts`;
- update `release-pipeline.md`'s `SNAPSTART` node, its "Fail closed" key point, and the residual sentence in the "build reads only release inputs" key point.

This edits build source, so the review-fix runs the option-(a) full closure re-proof. Comments do not reach the built CSS (`rg -uu -F 'explicit allow-list'` over `FREE/dist/assets` gives exit 1), so the sha should stay `2d40bc27…1552`, and that is itself the check.

**M2. pds-final's prompts lack the phases-table every-row rule (planned; Appendix C).**
- `tasks/pds-final/generator/prompt.md` § Step 1 only *reads* `spec.md` § Implementation Phases, which it says "may not have been maintained". It never sets a row.
- `tasks/pds-final/evaluator/prompt.md` has no check that no row reads `pending`.
- `spec.md:70-74` still reads `pending` for Phases 1-5.
- pds-final was authored before the rule in `.frameworks/praxis/routes/create-next-tasks/SKILL.md` § Step 3a ("Spec completion task") existed. Without it, the spec closes with five stale `pending` rows beside the `998 … complete` row this review's documentation step adds.

*Fix*:
- add to the generator prompt an instruction to set every row's Status to `complete` or `superseded (<successor>)`: rows 1-5 `complete`, row 6 `superseded (go-live)`, row 998 `complete`;
- add to the evaluator prompt a check that no row reads `pending`;
- add a line to `tasks/pds-final/handoffs/task-creation-result.md` recording the amendment and its origin.

This is the **planned** remediation for an anticipated finding, and its expected REQUEST_CHANGES is by design. It is a `.context`-only prompt amendment. Review-fix verifies it with one `package:free` sha check, and pds-final's own evaluator verifies it later, so **no re-review is owed**.

### Low (L)

**L1. A discoverable-but-absent root config file can be watched; the recorded residual's premise is false** (`scripts/package-free.mjs` `SOURCE_STATUS_PATHS`; `session-034.md:67` item (1); `generator-result-1.md:125` "not watchable as paths that do not exist").
- A git pathspec need not exist. `git status --porcelain -- vite.config.js 'postcss.config.*' '.postcssrc*'` exits 0 today with no output.
- A new untracked root file matching such a glob is reported: `touch zz-rv-probe.cfg; git status --porcelain -- 'zz-rv-probe.*'` printed `?? zz-rv-probe.cfg`, and the file was removed afterwards.
- Vite 7.3.6 loads the first of `DEFAULT_CONFIG_FILES` (`node_modules/vite/dist/node/chunks/logger.js:152-159`: `vite.config.js`, `.mjs`, `.ts`, `.cjs`, `.mts`, `.cts`), so a stray `vite.config.js` would replace the build config. Vite also discovers PostCSS config through `postcss-load-config` (`config.js:7579-7845`).

*Fix*:
- add the pathspecs `vite.config.*` (it subsumes the existing `vite.config.ts`, so replace that entry or keep both), `postcss.config.*` and `.postcssrc*` to the snapshot list;
- split the Vitest "names only paths that exist" case so glob pathspecs are exempt (for example a separate frozen `DISCOVERABLE_CONFIG_PATHSPECS` concatenated into the `git status` call, with its own lock);
- update the doc comment, `notes.package-free` and the diagram residual sentence.

This lands with M1 under the same re-proof.

### Observations (no action)

- **Register token `[pds-998-1 → pds-998-review]` (`session-034.md:67`) is addressed to this review.** Disposition (b), routed as findings:
  - item (1) is L1;
  - item (2)'s Tailwind half is M1 (inverted as written);
  - item (2)'s module-graph half (a gitignored file that tracked code imports) is accepted as a documented residual. None exists: `git status --porcelain --ignored -- src public vite-plugins build-profiles packages` is empty;
  - the re-baseline is done (Appendix A);
  - the class-(b) prose imprecision (evaluator O1) is confirmed, but handoffs are frozen records, so nothing changes.

  The review-fix that lands M1/L1 flips the token to `(closed: phase-998-review)` with the body verbatim. If the human opts M1/L1 out, review-fix still flips it, with the clause naming the maker's acceptance of the residuals.
- **Natural determinism experiment.** pds-998-1 measured S0 (`2d40bc27…1552`) before its handoffs existed. Those handoffs, now committed in tracked `.context`, hold seven probe utilities and a bare `not-sr-only`. My "before" (old `src/index.css`) build ships all 8 (`removed.txt` lines 222-458). The HEAD sha still equals S0.
- **Class (b)/(c) cross-check.** My product-path substring sweep hit exactly 50 removed classes, `comm -3` empty against the generator's 49 (b) + 1 (c). The token-boundary pass left 11:
  - 10 in CSS files, comments or a CSS value. Tailwind does not scan CSS files, and `ColorField.tsx`'s `drop-shadow(…)` is in `src`, which is scanned in both builds and still yields no class;
  - `running`, which occurs only in English prose in PHP comments (`PRO/includes/Bootstrap.php:38`, `RestController.php:2053`, `section-editor-kit-pro.php:60`).

  The out-of-`src` substring hits `border-l` (`admin-chrome.css` `border-left-color`), `resize` ("resizes", `RestController.php:1728`) and `isolate` (PHP tests) are not class uses.
- **The free dev site's TLS certificate expired today.** `openssl x509 -dates` reads `notAfter=Oct 13 07:47:06 2026 GMT`, issuer Let's Encrypt. agent-browser refused with `ERR_CERT_DATE_INVALID` until `--ignore-https-errors` was passed. Playwright and `make isAccessible` were unaffected. This is an environment matter for the maker (renew the cert) and no spec change is needed.
- **The premium Playwright log printed `[SEK Preview] Update failed: Fragment request failed: 403`** under a passing test. pds-4-1 attributed it (`tasks/pds-4-1/handoffs/generator-result-1.md:174`) to a debounced preview POST racing the test post's teardown. It is intermittent, and the run was 33/33.
- **Test files under `src/` are Tailwind inputs** (for example `vi.isolateModules` in a test file). They are tracked, inside `src`, and covered by the snapshot, so they are deterministic and need no change.

### Process Observations

#### Common Friction Points

- **zsh `=====` separator (shell hazard 1).** The pds-998-1 evaluator hit it on its first Bash call, and so did this review, while reading `shell-hazards.md` itself. Both recovered in one call. The hazard is now documented in one place; the recurrence is a reading-order issue (the file was read in the same call that used the separator), not a gap in the documentation.
- **Selector-diff mechanics.** The generator's first `comm` without `LC_ALL=C` printed a bogus 530-row "added" list. Both the generator and the evaluator needed an extra pass to tell substring hits from token hits, and the evaluator needed one more for Tailwind v4's `!` important suffix (`border-2!` compiles to `.border-2\!`).
- **`rg` flags after `--`.** The evaluator hit this twice: `-g` globs placed after `--` became paths, exit 2.
- **TLS on the dev sites.** The evaluator's `curl -s` returned 000 and this review's agent-browser returned `ERR_CERT_DATE_INVALID`. The fixes were `curl -sk` and `--ignore-https-errors`.

#### Effective Patterns

- **Independent extractors at every layer.** These were the generator's character walker plus postcss, the evaluator's css-tree and this review's lightningcss. Each layer re-derived the same sets, so an extractor bug could not hide.
- **Run-time-invented probes, each with a positive control.** This was the task-creation correction to the template's H1-string example, and it worked at every layer.
- **The evaluator's Phase 0 diagnostic swap.** It swapped one file, restored it with `cmp`, and diffed the status, which produced a negative control on the old configuration. This review reused the shape for focus area 2.

#### Prompt Improvement Recommendations

- `generator/node-build-script.md`: probe discipline, the process-environment route, ignore files as inputs, and the selector-diff mechanics (Section 3 Recommendation 1; evidence from the generator and evaluator reflections).
- `evaluator/prompt.md`: name the Phase 0 diagnostic swap (Section 3 Recommendation 2).
- `shared/shell-hazards.md`: `rg` flags precede `--` (Section 3 Recommendation 3; evaluator reflection, friction 2).

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

**pds-998-1** prescribed 7 lessons; `lessons_applied` lists all 7, and `session-034.md` § Lessons Applied narrates each.

- `build-input-set-is-what-the-toolchain-reads`: **confirmed, with one gap.** The enumeration table (`generator-result-1.md:104-128`) covers the module graph, tsconfck, `DEFAULT_CONFIG_FILES`, `.env*` and the process environment. It missed the scanner's own ignore files as inputs (M1), and it judged absent config files unwatchable without probing git (L1).
- `refactors-replace`: **confirmed.** All five `@source not` lines are gone, and a test locks their absence.
- `test-failures-never-out-of-scope`: **confirmed.** Baseline and post-change gates are all green, and the 10 `wp_is_block_theme` notices are attributed.
- `playwright-concurrent-dispatch-shared-docker-race`: **confirmed.** Heavy commands ran sequentially in both handoffs.
- `agent-git-discipline`: **confirmed.** No state-changing git command was run; the commit is the orchestrator's.
- `host-vs-container-path-discipline`: **confirmed.** Teardown was verified through the compose services.
- `verify-framework-specifics-against-installed-source`: **applied as prescribed.** Every Tailwind and Vite claim quotes installed source and is confirmed empirically; I re-read the Tailwind and Vite-plugin lines myself (What's Good). The two unprobed claims (L1's git premise, and the generator prompt's "Tailwind no longer depends on `.ignore`") are about git and about what a scanner does *not* read. They fall under the build-input lesson's proof rule more than this lesson's.

**pds-998-review** (this task) prescribed 4 lessons:

- `build-input-set-is-what-the-toolchain-reads` was applied: it was the probe method behind M1.
- `test-failures-never-out-of-scope`: every Appendix A gate is green, and the skip and the notices are named.
- `playwright-concurrent-dispatch-shared-docker-race`: free ran first, and premium started only after it exited.
- `host-vs-container-path-discipline`: teardown was checked via `docker compose … exec -T php-cli` and `mysql`.

### Suggested Actions

1. **Sharpen `build-input-set-is-what-the-toolchain-reads`. Keep weight 4.** Add three facets to the detail file's "When it applies", and condense them into the summary:
   - **(a) The environment facet.** Gitignored `.env*` files and `VITE_*` process-environment variables are build inputs no git snapshot can see. `envDir: false` closes only the file route: installed Vite 7.3.6 `loadEnv` copies `VITE_*` keys from `process.env` whatever `envDir` is. So also add a fail-closed guard that names keys only (pds-998-1).
   - **(b) The ignore-file facet.** Pinning with `source(none)` does not take the scanner's ignore files out of the input set: the root `.gitignore`/`.ignore` still filter the `@source` walk, so they belong in the snapshot (pds-998-review M1, three-build probe).
   - **(c) The absent-path facet.** A git pathspec need not exist, so a config name the toolchain would discover (`vite.config.*`, `postcss.config.*`) can be watched before it exists (L1).

   Record pds-998-1 under Validation as the second, successful application. The weight stays 4: the lesson is already core, its first fix task applied it well, and weight 5 is reserved for rules that keep regressing. The gap it showed (an unprobed negative claim) is a precision issue, not a recurrence.
2. **`verify-framework-specifics-against-installed-source`: no change.** It was applied as prescribed. The one adjacent miss is better carried by facet (b) above, whose proof rule ("a claim that the scanner does *not* read X needs a negative probe") is where the evidence lives.
3. **No new lessons.** Every pattern observed here is a facet of an existing lesson.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**pds-998-1**
- **Prompt effectiveness.** High. Every required outcome in `tasks/pds-998-1.md` and the maker's `.env` item landed, and the generator's acceptance mapping is accurate.
- **Prompt issues.**
  - `generator/prompt.md:42` states as fact that "once the scan is pinned Tailwind no longer depends on [`.ignore`]". M1's probe shows otherwise. The claim is absent from round 1's live-tree fact table (fact 22 checks only the re-include lines), so per the base template's Task Design item 5 it is a finding against the review loop: a negative tool-behaviour claim entered a prompt unprobed. Recommendation 4 addresses it.
  - Fact 39 (about 1,314 selectors) was marked UNVERIFIABLE, which was correct. Execution found 1,208, and the generator handled the difference cleanly.
  - Fact 2 (the root `.env` holds `VITE_GOOGLE_MAPS_KEY`) was TRUE at authoring and changed before dispatch through the maker's own `09a758c2`. That was an environment change, not a loop miss.
- **Template catalogue usage.** `node-build-script.md` § Enumerate the Build's Real Input Set fitted the task. Its own probe example was the H1 string, which task creation corrected (manifest customisation 2).
- **Validations accuracy.** Correct and complete. The evaluator ran all ten validations plus its own Phase 0.
- **Prompt-review rounds.** Three rounds, conforming to Steps R1-R3:
  - round 1 carried a live-tree fact table (59+ rows) and returned REQUEST_CHANGES;
  - round 2 was a delta re-review (N1-N11);
  - round 3 was APPROVE with 4 Lows delivered as notes.

**pds-998-review** (this task). The prompt was effective.
- The mandatory order of work (the "before" build first, then the `main-*.css` name check after step 8) made stale CSS impossible to miss. Step 8's free and premium `main-CPn6DZXP.css` equal the focus-area-2 "after" name.
- The per-screen Appendix B criteria were exactly right: the starter screen loads only `admin-chrome.css`, and the config editor loads `main-*.css`.
- The prompt's 6-line Appendix C expectation did not foresee pds-998-1's new token (7 lines found). The prompt's "any extra open token from pds-998-1 must be dispositioned" covered it.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-998-1 | templates/base/standard-pipeline.yaml | 5 customisations | Generator centred on node-build-script.md § Enumerate the Build's Real Input Set, with its probe example corrected; maker `.env` decision; opus model; evaluator Phase 0 diagnostic swap, own extractor and probes |
| pds-998-review | templates/base/review-pipeline.yaml | 10 customisations | phase-review.md with the spine kept plus three appendices (closure re-proof re-run, browser spot-check with main-thread fallback, register and closure hand-off); review-fix option (a) only; two post-review revision rounds |

### Pattern Observations

- **Customisation candidates.** The one-file diagnostic swap with a `cmp`-proven restore was used twice: pds-998-1's evaluator Phase 0, and this review's focus area 2, which the prompt prescribed in the same shape. It produces a negative control for any determinism or input-set fix. Recommendation 2 names it in the evaluator template.
- **Context removal candidates.** None observed.
- **Optional step candidates.** None. Both tasks used every step.
- **Handoff format candidates.** None. The determinism tables (S0/S1/S2, E0-E3) were easy to reconcile across layers.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `.context/praxis/templates/generator/node-build-script.md` § `## Enumerate the Build's Real Input Set`
- **Change**:
  - (i) In the "Prove it in the handoff" bullet (b), replace the example probe "a utility-shaped string such as `focus:not-sr-only`" with: invent the probe at run time (an arbitrary-value utility with a random number); confirm with `rg -uu -F -l` that it appears nowhere in the repo or the nested repos; first place it in an untracked file inside a scanned path as a positive control that must appear in the built CSS; never reuse a probe from a prompt, handoff, lesson or template.
  - (ii) In "List what each tool scans", name `VITE_*` (`envPrefix`) process-environment variables beside the `.env*` files it already names, with the closure pattern `envDir: false` plus a fail-closed key-only guard.
  - (iii) Add that pinning with `source(none)` does not remove the scanner's ignore files from the input set. The root `.gitignore`/`.ignore` filter the `@source` walk, so they belong in the snapshot. Also say that a git pathspec need not exist, so discoverable config names can be watched before they exist.
  - (iv) In bullet (a), state the selector-diff mechanics: token-boundary refinement after a substring sweep; Tailwind v4's `!` suffix compiles to `\!`; CSS files are not scanned even inside an `@source` tree; `LC_ALL=C` on both `sort` and `comm`.
- **Evidence**:
  - pds-998-1 manifest customisation 2 (the template example is the H1 string);
  - the generator reflection (`comm` locale; the class-(b) boundary pass);
  - the evaluator reflection (the `!` suffix);
  - pds-998-review M1 and L1.
- **Rationale**: Each item cost a pds-998 agent a pass or left a gap. Item (i) prevents a probe that the scan already contains from producing a meaningless "equal sha".

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § `### Build Invariants`
- **Change**: Add a sub-paragraph, "Negative control for determinism and input-set fixes (diagnostic swap)":
  - save the fixed file to a scratch directory outside the repo, record `git status --porcelain`;
  - restore the file's pre-fix version from the parent commit and plant a fresh probe in the out-of-input-set path;
  - build and show the probe ships (the old configuration did read that path);
  - restore the file with a `cmp` proof and an identical status diff, then rebuild before any other gate.

  Only then do equal shas under the fix count as evidence.
- **Evidence**: pds-998-1 evaluator Phase 0 (`evaluator-result-1.md:23-36`); pds-998-review focus area 2 used the same shape and its "before" set confirmed the probes.
- **Rationale**: Without a negative control, an equal sha cannot tell "the fix works" from "the probe was never a candidate".

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/shared/shell-hazards.md` § `## The hazards`
- **Change**: Add hazard 8: "Put every `rg` flag, including `-g` globs, before `--`. After `--`, every word is a pattern or a path, so `rg -F -- PATTERN . -g '!x'` searches a path named `-g` and exits 2." The origin is the pds-998-1 evaluator, twice.
- **Evidence**: `tasks/pds-998-1/handoffs/process-reflection-evaluator.md` friction 2 (count 2).
- **Rationale**: `rg` is used in every step, so the hazard belongs in the shared file rather than one template.

**Recommendation 4** (priority: medium)
- **Template**: `.frameworks/praxis/routes/create-next-tasks/SKILL.md` § `### Step R1 — Spawn Review Subagent` (the live-tree fact table requirement)
- **Change**: Require the round-1 fact table to include every **negative** tool-behaviour claim a prompt makes ("X no longer reads Y", "Z cannot be watched"), each with a probe command, not only the positive facts.
- **Evidence**: `tasks/pds-998-1/generator/prompt.md:42` ("once the scan is pinned Tailwind no longer depends on [`.ignore`]") was never in `task-creation-review-1.md`'s table and is false (M1). The generator's "not watchable as paths that do not exist" was a negative claim of the same kind (L1).
- **Rationale**: Negative claims are the ones that silently shrink a review's or generator's search space. A one-line probe in the fact table catches them before dispatch.

---

## Phase 998-Specific Analyses

### Focus-area results (Section 1 support)

1. **The pin is an allow-list and it is complete.**
   - `src/index.css:7` reads `@tailwind utilities source(none);`, nested in `.sek-editor, .sek-admin`; `:23` reads `@source "../src";` at top level; there is no `@source not` and no `@source inline(…)`.
   - The `source(none)` semantics were confirmed against installed Tailwind 4.1.18 `lib.js` and `@tailwindcss/vite` 4.1.18 (What's Good).
   - No deny-list fallback was used.
   - Completeness against the shipped selectors holds (focus area 2). The ignore-file filter on that walk is M1.
2. **Nothing used was lost.**
   - Order of work: I built the "before" first. `src/index.css` was saved to the scratch directory, and the parent of `3db284bf` was restored (`git log --oneline -- src/index.css`). Both builds exited 0 and gave `main-BFnzhSX2.css`, 181,554 B, free and premium byte-identical. I then restored the file: `cmp` 0, equal to `HEAD:src/index.css`, `git status --porcelain` identical (empty). The "after" builds exited 0 and gave `main-CPn6DZXP.css`, 104,059 B, byte-identical.
   - My extractor (lightningcss visitor; `LC_ALL=C sort -u`, `comm`) gives 1,216 → 621, with 595 removed and **0 added**.
   - Sweep paths: `src`, both plugins' `includes/`, `PRO/admin`, both main PHP files, `FREE/starter`, `FREE/demo-content`, both `configs/`, `packages/sek-core/src`, `public`, plus `FREE/assets`, `PRO/assets` and `FREE/schemas`. The script exits 2 on a missing path or an rg error, and exited 0.
   - Controls: `flex-col` hit 16 files (14 at a boundary); an invented `mt-[999999999px]` hit 0.
   - Product hits: 50 classes, exactly the generator's (b) + (c) set. All are soundly classified (Observations).
3. **The snapshot covers the real input set.**
   - `vite-plugins` and every *tracked* module-graph input are listed.
   - The tsconfig decisions hold against Vite 7.3.6, per the evaluator's `config.js:6071/6086/5343` citations. `tsconfig.json`'s `files: []` resolves to `tsconfig.app.json` for `src/`.
   - The header comment, the doc comment and `notes.package-free` agree on the 13 paths. `check-package.mjs:6-13` and `notes.check-package` name the env-guard exit 2.
   - **Missing:** the root `.gitignore`/`.ignore` (M1) and the discoverable-config pathspecs (L1).
4. **`.env` isolation.**
   - `envDir` applies to `command === 'build'` only. Vitest calls Vite's `createServer` (`node_modules/vitest/dist/chunks/cli-api.*.js`), so it runs in serve mode, unaffected.
   - Both guards were verified in the generator's and the evaluator's probes, with a different key each time: `package:free` exits 1 before the snapshot and the build (manifest and ZIP mtimes unchanged), and `check:package` exits 2 with `ERROR env-guard`, no freshness line and an unchanged manifest mtime.
   - There is one pure exported `viteEnvKeys`, imported by the checker, never copied, and tested with explicit env objects.
   - The `check-package.mjs` diff is within the sanctioned boundary.
   - The shell carried no `VITE_*` key at review (`env | rg -o '^VITE_…'` exit 1). No `.env` exists, and none was read.
5. **The tests lock the contract cheaply.**
   - They read `src/index.css` and the two script sources only, with no build and no `build/` or `dist/` access.
   - They fail if automatic detection returns (the `source(none)` regex and the bare-directive check), if `vite-plugins` leaves the list, or if an `@source` resolves under `.context`, `.frameworks`, `docs-site` or `marketing-site`.
6. **Determinism.**
   - `git log --oneline --grep '^\[pds-998-1\]'` returns only `3db284bf`. `git diff --stat 3db284bf..HEAD -- . ':!.context'` is empty, and so is `git diff --stat 3db284bf..HEAD -- .context/praxis/specs/plugin-directory-submission` (HEAD is `3db284bf`).
   - Appendix A's sha `2d40bc27…1552` **equals** S0 (`generator-result-1.md:215`) and E0 (`evaluator-result-1.md:51`). H1 is fixed at HEAD.
7. **The H1 register token.** `session-033.md:125` reads `COORDINATION-NOTE (closed: pds-998-1):`. Its body is verbatim (`git diff 66d1b357 3db284bf` shows only the state token and an appended "— resolved: …" clause). The evidence in the evaluator handoff supports the close. M1 is a narrower residual of the snapshot, not a re-opening of H1, whose defect (prose and nested repos as inputs) is fixed and proven.

### Appendix A — Closure re-proof at HEAD (re-run)

Preamble go-live drift check: `git log --oneline 31a93f9d..HEAD | rg '\[gl-'` gave exit 1 (nothing), and `git -C docs-site log --oneline | rg '\[gl-'` gave exit 1 (nothing). The expected values hold.

HEAD: `3db284bf3a63a06e6676da56c6ba22fdeef0665b`. Every step ran strictly sequentially, and every exit code was read from a logfile command in the scratch directory `/tmp/claude-1000/-data-projects-wp-component-editor/927b7bf8-d5f2-491c-876e-d9f033c5605a/scratchpad/pds-998-review/`.

| Step | Command | Exit | Key output | Expected | Verdict |
|---|---|---|---|---|---|
| 1 | `make up SITE=free`; `make up SITE=premium`; then separately `make isAccessible SITE=free`, `make isAccessible SITE=premium` | 0, 0, 0, 0 | `OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`; `OK: https://sek.dev.tom-hopkins.com returned HTTP 200` (no retry needed) | 0; both 200 | PASS |
| 2 | `npm run package:free` | 0 | `tree: 411 files, 474 zip entries`; `sha256 2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552` (`sha256sum build/section-editor-kit.zip` agrees); `Version: 1.2.0`; `php -l: 31/31`; `release-input git status unchanged by packaging`; no not-from-a-commit WARNING (clean tree) | 0; 411; 1.2.0; sha = S0 (product diff empty) | PASS (= S0 = E0) |
| 3 | `npm run check:package -- --allow-placeholder-urls` | 0 | PASS for main-file, no-source-maps, no-dev-cruft, no-symlinks, vendor-no-dev, premium-denylist, source-parity, freshness; `BYPASSED placeholder-urls` with one hit, `section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');`; last line `OK (placeholder-urls BYPASSED, not releasable)` | 0; BYPASSED exactly `:31` | PASS |
| 4 | `npm run check:package` | 1 | `FAIL placeholder-urls`, every other rule PASS; `FAILED rules: placeholder-urls` | 1; placeholder-urls only (go-live gl-1-2) | PASS |
| 5 | `make plugin-check` | 0 | WP pinned 7.1.2, latest offer 7.1.3, Tested up to 7.1, Plugin Check 2.1.0; A/A_repo 0/0; V/V_repo 477 + 82 = 559; K/K_repo 3; `gate: plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0 third_party_vendor_items=490 (V) / 490 (V_repo)`; 22 `SMOKE PASS` + `SMOKE DONE`; last line `[plugin-check] exit=0 PASS …teardown complete` | as table | PASS |
| 5t | teardown via `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli …` and `… exec -T mysql …` | 0, 0 | `pcp-wp=1`, `stub=1`, `tmp=0`; no `wordpress_pcp` row, no `pcp_harness` row, `COUNT(*)` = 5 | 1/1/0; rows absent; non-zero | PASS |
| 6 | `make test` | 0 | Free `Tests: 853, Assertions: 8258, Skipped: 1.`; premium `OK (317 tests, 1659 assertions)`. The skip is named by a separate `vendor/bin/phpunit -v` in the free php-cli container: `SEK\Tests\AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current` ("WPSEO_VERSION is 20.0 (<24.6) from a prior test…"). Exactly 10 Notice/Deprecated/Warning lines, all `PHP Notice: Function wp_is_block_theme was called incorrectly`: log lines 12-16 just before the free suite's `Installing...` (line 17), and 44-48 before the premium suite's (line 49). That is WordPress core `_doing_it_wrong` at test-library bootstrap, attributed. | 853/1 skip named; 317; 10 notices | PASS |
| 7 | `make check-pot` | 0 | both `.pot` files "up to date" | 0 | PASS |
| 8 | `npm run type-check`; `npm run lint`; `npm run test -- --run`; `npm run build:free`; `npm run build:premium` | 0, 0, 0, 0, 0 | Vitest `Test Files 138 passed (138)`, `Tests 2283 passed (2283)` (137/2,272 + pds-998-1's 11, per its evaluator). After step 8, `FREE/dist/assets/main-CPn6DZXP.css` and `PRO/dist/assets/main-CPn6DZXP.css` equal the focus-area-2 "after" name. | 0 all; 138/2,283 | PASS |
| 9 | `npm run check:wporg-assets` | 0 | `[build-wporg-assets] fresh: 4 PNG(s) match a fresh render byte for byte.` | 0; 4 PNGs | PASS |
| 10 | `npx playwright test --project=spot-check-free --output=test-results/pds-998-review/free`; after it exited, `npx playwright test --project=spot-check-premium --output=test-results/pds-998-review/premium`; then `rm -rf test-results/pds-998-review` | 0, 0 | free `25 passed (27.4s)`, `2 skipped`; premium `33 passed (43.1s)` (one known console 403, see Observations); the directory was removed (`test -e` returns 1) | 0; 25 + 2; 33 | PASS |
| 11 | `cd docs-site && npm run build`, `npm test`, `npm run type-check`, `npm run check:field-reference` | 0, 0, 0, 0 | `34 page(s) built`; `Test Files 3 passed (3)`, `Tests 101 passed (101)`; `Result (14 files): 0 errors`; `Field-type reference fragments are up to date (43 fragment(s)).`; `git -C docs-site status --porcelain` empty | 0/0/0/0; 34; 3/101; 43; clean | PASS |
| 12 | `git status --porcelain`; `git status --porcelain -- site/web/app/themes/`; `wp theme list --status=active` per site | — | empty (before this report); empty; free `starterkit-classic`, premium `starterkit`; active plugins free `contact-form-7 plugin-check section-editor-kit`, premium `section-editor-kit section-editor-kit-pro`, matching `full-spec-review.md:817`; `marketing-site` clean | empty; empty; themes as stated | PASS |

**Re-baseline.** The spec's **closing release baseline** is free ZIP sha256 **`2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`**, at HEAD **`3db284bf3a63a06e6676da56c6ba22fdeef0665b`** (411 files, 474 entries, Version 1.2.0). It replaces `1a669ee5…0067`, and the difference is explained entirely by pds-998-1's CSS change.

If review-fix lands M1/L1, its option-(a) re-run re-baselines. No shipped byte should change, so that sha is expected to equal this one, and review-fix's value is authoritative if it differs. A difference with no shipped-byte change would itself be a finding.

### Appendix B — Browser spot-check (moved from pds-review-full, sign-off 6)

agent-browser ran in this subagent; the result is **not** `PENDING-MAIN-THREAD`. The page was loaded with `agent-browser --ignore-https-errors open …`, because the free site's certificate expired today (Observations). Login used `browser-testing.wp-login-flow` with the free credentials (`snapshot -i`, `fill @e2`/`@e3`, `click @e7`) and landed on `/wp/wp-admin/`.

Request evidence comes from `performance.getEntriesByType('resource')` (`responseStatus`), because `agent-browser network requests` captured nothing. Console and page errors were cleared before each load (`console --clear`, `errors --clear`). The check was load-only: no saves, no installs, no submissions apart from the login form.

| Screen | Evidence | Criterion | Verdict |
|---|---|---|---|
| 1. `/wp/wp-admin/admin.php?page=sek-starter-install` (direct URL) | `/app/plugins/section-editor-kit/assets/admin-chrome.css?ver=1.2.0` → **200**; no `main-*.css` request and no `.sek-editor` (as expected); the `h1` "Install demo sections" has computed `font-family: Bitter, Georgia, serif`, and `document.fonts.check('16px Bitter')` is true; it rendered the "theme already configured" state ("The theme already has .sek.yml…"), which is acceptable; console holds only `[log] JQMIGRATE…` and a React DevTools `[info]`, with zero errors and zero page errors; no PHP notice in the markup. Screenshot: `/tmp/claude-1000/-data-projects-wp-component-editor/927b7bf8-d5f2-491c-876e-d9f033c5605a/scratchpad/pds-998-review/b1-starter-install.png` | admin-chrome.css 200; Bitter title; 0 console errors; no notice | **PASS** |
| 2. `/wp/wp-admin/admin.php?page=sek-config`, then `snapshot -i` and `click @e74` (the first section's Edit link), giving `…page=sek-config-edit&type=section&path=job-listing.yaml` | `/app/plugins/section-editor-kit/dist/assets/main-CPn6DZXP.css?ver=1.2.0` → **200**, the same name as Appendix A step 8; `main-C0jGlnPK.js` → 200. Utilities apply inside `.sek-editor`: (a) `DIV.flex.items-center.gap-1` has `display: flex` and `gap: 4px` (`--spacing` `.25rem` × 1); (b) `DIV.flex.items-center.justify-between.pb-3.mb-3` has `padding-bottom: 12px`, `margin-bottom: 12px` and `justify-content: space-between`. A control `div` appended to `.sek-editor` and removed again reads `display: block`, `padding-bottom: 0px`, `gap: normal`, `justify-content: normal`. No `.sek-admin` (free build). Zero console errors and zero page errors; no PHP notice. Screenshot: `…/pds-998-review/b2-config-edit.png` (fully styled editor) | main-*.css 200 with the step-8 name; 2 utilities ≠ defaults; 0 errors; no notice | **PASS** |

The browser was closed afterwards, and the monorepo, `docs-site` and `marketing-site` were all clean.

### Appendix C — Register and closure hand-off

The open-note sweep, `rg -n 'COORDINATION-NOTE \(open\)' …/progress …/spec.md`, returned **7** lines, not the prompt's 6. The extra line is pds-998-1's new token, which the prompt anticipated ("any extra open token from pds-998-1 must be dispositioned").

| Line | Kind | Disposition |
|---|---|---|
| `spec.md:184` | citation of marketing-site's live copy (`[ms-6-2, re-carried → plugin-directory-submission]` in `marketing-site/progress/session-028.md`) | not this spec's token; no action |
| `progress/session-011.md:74` | prose mention | not a token |
| `progress/session-015.md:20` | prose mention (table cell) | not a token |
| `progress/session-033.md:122` `[… → go-live]` | closure hand-off | **(c)**: remains open at session-033 for its external owner. go-live's `project-plan.md` (about line 970) flips it by name; about line 749 cites it as an origin. Not copied into a new session. |
| `progress/session-033.md:123` `[… → future wp.org-submission spec]` | closure hand-off | **(c)**: remains open at session-033 for its external owner (that spec's create-spec, or go-live gl-final per `project-plan.md` about line 970). Not copied. |
| `progress/session-033.md:124` `[… → product backlog (follow-up.md)]` | closure hand-off | **(c)**: remains open at session-033 for its external owner, `follow-up.md` § Product backlog. Not copied. |
| `progress/session-034.md:67` `[pds-998-1 → pds-998-review]` | addressed to this review | **(b)**: routed as M1 and L1, with the rest dispositioned under Observations. The review-fix that lands them flips it to `(closed: phase-998-review)`, body verbatim. If the human opts M1/L1 out, review-fix still flips it, with the clause naming the maker's acceptance of the residuals. |

`session-033.md:125` (`[pds-review-full → pds-998-1]`) is closed with evidence (focus area 7). The base template's flip-the-token check is satisfied: this review documents no note as resolved without its flip being routed.

- **`pds-final` dependencies:** `[pds-review-full, pds-998-review]` (`tasks/index.yaml:898`). The only other pending task is `pds-998-review` itself, and no failed or in-progress task exists.
- **AVL terminal-state checkpoint:** no row in `spec.md`'s Assumption Validation Log names Phase 998 as its `Validated When` target. A1-A7 are terminal or closed-with-deferral and unchanged by this phase. No finding.
- **The phases table at closure:** `spec.md:70-74` read `pending` for rows 1-5, row 6 reads `superseded (go-live)`, and there is no Phase 998 row. pds-final's generator prompt only reads the table, and its evaluator prompt has no `pending` check, so this is **M2** (planned route, `.context`-only, no re-review owed).
- **For the documentation step:** `follow-up.md` § Process Notes still describes the browser spot-check as moved into `pds-998-review` (line 117). When the documentation step adds the closing-baseline bullet after the H1 bullet, it can note that the spot-check ran and passed here.

---

## Recommendation: REQUEST_CHANGES (review-fix: 3 items, ~medium; M1 + L1 are one snapshot-list edit set that triggers the option-(a) full closure re-proof, sha expected unchanged; M2 is the planned `.context`-only pds-final prompt amendment)

The fix for pds-review-full H1 is correct, complete for the selector set and proven deterministic at HEAD. No used class was lost, the sha equals S0/E0 with an empty product diff, release builds read no `.env*` file, both env guards are mandatory and fail closed, every Appendix A gate is green, and both Appendix B screens pass.

The REQUEST_CHANGES rests on three numbered items:

- **M1** is a tracked build input missing from the snapshot (the root `.gitignore`/`.ignore`, which the prompt names as REQUEST_CHANGES material). It is proven with a three-build probe, and its fix touches the same list, comments, test and diagram as L1.
- **L1** closes a residual whose premise was false.
- **M2** is the anticipated pds-final prompt amendment, routed as planned. It is `.context`-only, verified by one `package:free` sha check and later by pds-final's evaluator, and owes no re-review.

Because M1/L1 edit `scripts/package-free.mjs` (and the `src/index.css` comment), review-fix must re-run the full closure re-proof under option (a). No shipped byte should change, so its re-baselined sha should equal the one below. Once M1/L1 are fixed, nothing in this review needs a re-review: the change adds snapshot paths and comments, and the option-(a) re-run re-proves the gate set.

### Sign-off points for the human-decision gate

- **Closing release baseline.** Accept free ZIP sha256 **`2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552`** at HEAD **`3db284bf3a63a06e6676da56c6ba22fdeef0665b`** (411 files, 474 entries, Version 1.2.0) as the baseline go-live inherits. If review-fix lands M1/L1, its option-(a) re-run restates the sha (expected identical) and that value is final.
- **The `[pds-998-1 → pds-998-review]` residuals.** Choose between fixing M1 and L1 (recommended: a small list edit with no change to shipped bytes) and accepting them as documented residuals. The module-graph half of residual (2), a gitignored file imported by tracked code, is recommended for acceptance as a residual: none exists, and the snapshot cannot see ignored content without a different mechanism.
- **Readiness for spec closure.** `pds-final` may run next once review-fix lands M2. Its prompts must carry the every-row rule before it runs. If M1/L1 are fixed, the option-(a) re-run must also be green. No other pending task blocks `pds-final`, and no named work before closure is recommended.
- **Environment (information).** The free dev site's Let's Encrypt certificate expired at 2026-10-13 07:47 UTC. Renew it before go-live's browser work. The gates here were unaffected; agent-browser needed `--ignore-https-errors`.
