# Delta re-review (round 2): Phase 998 task prompts, `pds-998-1` and `pds-998-review`

Spec: `.context/praxis/specs/plugin-directory-submission` (SPEC). This was a read-only review of the round-1 diff (`scratchpad/r1.diff`) against the current files. No file was modified and no build, test or browser command was run. I printed only `.env.local`'s gitignore status, never the root `.env`.

Abbreviations used below. Line numbers refer to the current files.
- **G / E / D**: `pds-998-1/{generator,evaluator,documentation}/prompt.md`
- **R / HD / RF / RD**: `pds-998-review/review/{prompt,human-decision,review-fix}.md` and `pds-998-review/documentation/prompt.md`
- **M1y / M2y**: the `pds-998-1` and `pds-998-review` `manifest.yaml`
- **TCR1 / TCR2**: the two `handoffs/task-creation-result.md` files

---

## A. Prior-finding verification

| ID | Status | Justification |
|---|---|---|
| H1 | RESOLVED | R:133-146 gives each screen its own pass criterion. The starter screen is checked for `admin-chrome.css` returning 200, a Bitter title and no console errors. The config editor is checked for `main-*.css`, with utilities applying on descendants of `.sek-editor`. HD:6 and HD:23 match. All the supporting code facts check out (B rows 30-35). |
| H2 | RESOLVED | R:159-163 reads pds-final's generator and evaluator prompts and raises a numbered Medium. RF:24 adds the rule. RD:30 now only adds the 998 row. The routing it creates has a side effect, see N3. |
| H3 | RESOLVED | R:52 makes the order mandatory: the "before" build runs before Appendix A step 1. R:62-67 rebuilds the "after" set. R:52 and R:142 check that `main-*.css` names match after step 8. No later Appendix A step rebuilds `dist/` (B row 29). |
| H4 | RESOLVED | G:79 now says "Add a comment above the `@source` block", and states that none exists today. |
| M1 | RESOLVED | G:56 states the `loadEnv` evidence. G:100-103 makes the guard mandatory in both `package:free` and `check:package`. G:143-147 and E:99-103 prove that each guard fires. |
| M2 | RESOLVED | G:141-142 and E:97-98 record `clean-dist.sha` immediately before the probe and compare with `diff`. |
| M3 | RESOLVED | D:46-54 names both copies of the snapshot list (SNAPSTART at about :38, the key point at about :114) and the frontmatter `tasks:` list (:8). |
| M4 | RESOLVED | D:44 and RD:44 forbid writing the literal open-note marker in the session. |
| L1 | RESOLVED | G:77 says `@source` lines stay top-level and cites the `lib.js` "cannot be nested" error. |
| L2 | RESOLVED | G:33 names the `ConfigFormHandler.php` change, the 849→853 test count and the 474 ZIP entries. |
| L3 | RESOLVED | G:54 says `build` = `tsc -b && vite build` and that all three tsconfig files are read on every build. |
| L4 | RESOLVED | E:73 and R:70 add the `@source` list, `PRO/admin/`, both main plugin PHP files and `FREE/demo-content/`. |
| L5 | RESOLVED | R:45-50 names all four prescribed lessons, and each detail file exists. |
| L6 | RESOLVED | R:103 adds an explicit override paragraph. |
| L7 | RESOLVED | R:83 anchors the grep as `--grep '^\[pds-998-1\]'` and takes the newest match. R:86 takes S0/E0 from the newest generator and evaluator results. |
| L8 | RESOLVED | D:46 explains the direct edit by this diagram's precedent (pds-3-2 created it; pds-5-1's documentation result :80 records a direct edit plus mermaid-cli). |
| L9 | RESOLVED | RD:23-28 puts the bullet under `## Process Notes (no successor-spec work owed)`, after the H1 bullet, and says it is not a `G-n` item. |
| L10 | REGRESSED (minor; counted once, as N1) | Keeping the three tokens in place is sound (see below). But the supporting citation overstates what go-live does (RD:43, R:157, M2y:17, TCR2:56). |
| L11 | RESOLVED | E:41-44 adds the Q0 negative control: a `.context/` probe must appear in the old-config build. Minor gaps are in N6. |
| L12 | RESOLVED | D:38-40 requires exactly `(closed: pds-998-1)` and says it wins over the template's `standard.md:209` form. |

**Is the L10 resolution sound? In substance, yes.**
- `phase-review.md:60` treats a re-carry with an "original token at" annotation as superseding the older copy.
- So re-carrying into the pds-998-review session would turn session-033's copies into superseded duplicates. Go-live (`project-plan.md:970`) would then flip a dead copy, and the live copy would stay open forever.
- `follow-up.md:7` already says "Closure tokens live in `progress/session-033.md`".
- Dispositioning the tokens as "remains open at session-033 for its external owner" is exactly the base template's disposition (c) (`phase-review.md:58`: state that it remains open and why).

**The justification is factually off, though.**
- `project-plan.md:749` does not flip anything. It only names "session-033 go-live closure token" as the origin of a release step.
- `:970` flips the future wp.org-submission token, and the go-live token only conditionally.
- No go-live line mentions the product-backlog token. Its owner is `follow-up.md` § Product backlog.

---

## B. Live-tree fact check (changed hunks only)

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 998-1 | G:33 | Review-fix `66d1b357` changed `readme.txt:61` and `ConfigFormHandler.php` (a non-object JSON guard); free PHPUnit went 849→853 | `git show --stat 66d1b357 -- . ':!.context'`; `rg -n '849\|853' …/review-fix-result-1.md` | TRUE (readme 2 +-, ConfigFormHandler +7, test +42; review-fix-result :15, :163) |
| 2 | 998-1 | G:33 | The changes are "in the shipped tree" (tests do not ship) | `unzip -Z1 build/section-editor-kit.zip \| rg -c '^section-editor-kit/tests/'` | TRUE (0 matches) |
| 3 | 998-1 | G:33 | sha `1a669ee5…0067`, 411 files, 474 entries | `sha256sum`; `unzip -Z1 \| wc -l` | TRUE (474; sha prefix matches) |
| 4 | 998-1 | G:54 | `build:free` = `SEK_BUILD_PROFILE=build-profiles/free.yaml npm run build`; `build` = `tsc -b && vite build` | `node -p` on package.json scripts | TRUE |
| 5 | 998-1 | G:54 | `tsc -b` reads all three root tsconfig files | `cat tsconfig.json` (`references` → app, node) | TRUE |
| 6 | 998-1 | G:55 | `check-package.mjs:875` runs `execFileAsync('npm', ['run','build:free'], …)` and inherits the caller's environment | `sed -n 865,885p` | TRUE (no `env` option, so it inherits `process.env`) |
| 7 | 998-1 | G:56, E:99, M1y:10 | Vite 7.3.6 `loadEnv` (~9396-9420) copies `process.env` `VITE_*` keys whatever `envDir` is; `getEnvFilesForMode` returns `[]` for `false` | `sed -n 9385,9425p node_modules/vite/dist/node/chunks/config.js`; vite package.json version | TRUE (:9387-9395, :9396, loop at :9417; version 7.3.6) |
| 8 | 998-1 | G:77 | Installed `lib.js` throws "`@source` cannot be nested" | `rg -o` in `tailwindcss/dist/lib.js` | TRUE (`if(N.parent!==null)throw …`) |
| 9 | 998-1 | G:79 | `index.css` lines 9-11 are two `@import`s and a blank line, with no comment | `sed -n 1,17p src/index.css` | TRUE |
| 10 | 998-1 | G:79 | `tasks/pds-998-1.md` says "update" the comment | `rg -n comment tasks/pds-998-1.md` | TRUE (:29) |
| 11 | 998-1 | G:103, E:132 | Checker shape: an `error` result maps to 2 through `exitCodeFor`, and every computed rule is still printed | `sed -n 1,60p`; `rg -n exitCodeFor\|errorResult` | TRUE (header :7-10; :783-784; :832) |
| 12 | 998-1 | G:103, G:189, E:121 | `notes.check-package` exists in commands.json | `node -p` on `notes` keys | TRUE (`package-free`, `check-package`) |
| 13 | 998-1 | G:103 | The checker already imports from the packager, so a shared import is the established pattern | `sed -n 55,60p scripts/check-package.mjs` | TRUE |
| 14 | 998-1 | G:142, E:98 | `.env.local` is gitignored by `*.local` | `git check-ignore -v .env.local` | TRUE (`.gitignore:13`) |
| 15 | 998-1 | G:144 | A `package:free` guard placed before the build leaves `build/` intact | `rg -n` for packageFree flow | TRUE (build at :707; `rmSync(OUT_TREE)` at :770, after the build) |
| 16 | 998-1 | E:73 | `PRO/admin/`, `FREE/section-editor-kit.php`, `PRO/section-editor-kit-pro.php` and `FREE/demo-content/` exist | `test -e` on each | TRUE (all four) |
| 17 | 998-1 | E:97, G:141 | Earlier gates rebuild `FREE/dist` | package-free.mjs:707; check-package.mjs:875 | TRUE |
| 18 | 998-1 | E:118 | `scripts/check-package.test.ts` exists and already tests `exitCodeFor` | `rg -n exitCodeFor scripts/check-package.test.ts` | TRUE (:34, :590-610) |
| 19 | 998-1 | D:40 | The token body and `tasks/pds-998-1.md` prescribe `(closed: pds-998-1)`; the template variant is `(closed: <id>, from <origin>)` | `sed -n 125p session-033.md`; `rg` in pds-998-1.md; `standard.md:209` | TRUE |
| 20 | 998-1 | D:46 | pds-3-2 created the diagram; frontmatter lists pds-4-3, pds-5-1 and pds-5-2; precedent is a direct edit plus mermaid-cli | `sed -n 1,21p release-pipeline.md`; pds-5-1 doc-result :80 | TRUE |
| 21 | 998-1 | D:47 | SNAPSTART at about :38 carries the quoted path text | `sed -n 38p` | TRUE |
| 22 | 998-1 | D:48 | The "Fail closed at the packager" key point at about :114 lists the bundle paths | `sed -n 114p` | TRUE |
| 23 | 998-1 | D:51 | The diagram has existing exit-2 causes for the checker | `rg -n 'exit 2' release-pipeline.md` | TRUE (ERR node :60) |
| 24 | 998-1 | D:53 | Frontmatter `tasks:` is line 8 | `sed -n 8p` | TRUE |
| 25 | 998-1 | G:56, E:99 | Nothing in the repo sets `VITE_*` for builds (so the guard will not trip normal runs) | `rg 'VITE_'` outside `.context`, dists and node_modules | TRUE (only HistoryContext.tsx:7-8 and a test constant). **But** Vitest copies `.env` `VITE_*` into `process.env` (N4) |
| 26 | review | R:45-50 | The four lesson detail files exist | `test -f .context/praxis/lessons/<id>.md` | TRUE |
| 27 | review | R:83 | `--grep '^\[pds-998-1\]'` matches the commit-subject convention | `git log -3 --format=%s` (`[pds-review-full]: chore - …`) | TRUE |
| 28 | review | R:103 | pds-review-full's closure section has a retry rule pointing at appendix D, Phase 5 baselines, `test-results/pds-review-full/` paths and a chained step 1 | `sed -n 86,114p tasks/pds-review-full/review/prompt.md` | TRUE |
| 29 | review | R:52 | Appendix A step 8 builds free and premium, and no later step rebuilds `dist/` | same | TRUE (step 8; steps 9-12 are wporg assets, Playwright, docs, status) |
| 30 | review | R:135, HD:6 | The starter branch (about 205-212) calls only `enqueueAdminChrome()` → `assets/admin-chrome.css` | `sed -n 195,216p section-editor-kit.php`; `AssetLoader.php:111-121` | TRUE (:207-211; it also loads `assets/fonts/fonts.css`) |
| 31 | review | R:137 | The starter title renders in Bitter | `admin-chrome.css:29-30` (`.wrap > h1`); `AdminPages.php:1265-1271` | TRUE |
| 32 | review | R:141 | The config editor wraps in `<div class="sek-editor">` at about `AdminPages.php:465` | `sed -n 455,470p` | TRUE (:465) |
| 33 | review | R:141, HD:6 | No `.sek-admin` on the free build; only premium islands add it | `rg -n sek-admin src includes`; `vite.config.ts:93-116` | TRUE (all four islands are behind `!isFreeBuild()`) |
| 34 | review | R:142 | The config editor loads `dist/assets/main-*.css` | `AssetLoader.php:15-28` (Vite manifest `src/main.tsx`) | TRUE |
| 35 | review | R:133 | agent-browser can clear the network log | `agent-browser network requests --help` (`--clear`) | TRUE. Whether the listing shows HTTP status is UNVERIFIABLE without a session |
| 36 | review | R:157, RD:43, M2y:17, TCR2:56 | go-live's plan flips the **three** session-033 tokens at session-033 by name, at about lines 749 and 970 | `sed -n 745,752p; 966,973p go-live/project-plan.md`; `rg -n 'closure token\|session-033\|product.backlog'` | **FALSE.** :749 only names the go-live token as an origin and flips nothing. :970 flips the future wp.org-submission token, and the go-live token only conditionally. The product-backlog token appears nowhere in go-live's plan (its owner is `follow-up.md` § Product backlog) |
| 37 | review | R:159 | Phases rows 1-5 read `pending`, row 6 `superseded (go-live)`, and there is no 998 row | `awk -F'\|'` on spec.md :70-75 | TRUE |
| 38 | review | R:159 | `create-next-tasks/SKILL.md` § Step 3a has a "Spec completion task" rule; `create-tasks` has one too | `rg -n` | TRUE (:171 heading, :201 rule; create-tasks :124) |
| 39 | review | R:160, R:163 | pds-final's generator only reads the table ("may not have been maintained"), and its evaluator has no `pending` check | `rg -n -i 'pending\|every row\|maintained'` on both prompts | TRUE (generator :17; nothing in the evaluator) |
| 40 | review | RF:24 | `tasks/pds-final/handoffs/task-creation-result.md` exists | `ls` | TRUE |
| 41 | review | RD:23 | `follow-up.md` has `## Process Notes (no successor-spec work owed)` with a bold "**H1 was fixed in this spec, not deferred.**" bullet | `rg -n '^#\|H1 was fixed' follow-up.md` | TRUE (:110, :112). "That section's style: a bold lead phrase" fits the H1 bullet only; :113-116 are plain bullets |
| 42 | review | RD:29 | The `follow-up.md` header pointer is "Closure tokens live in `progress/session-033.md`" | `sed -n 7p` | TRUE |
| 43 | review | RD:43 | The three closure tokens are at `session-033.md:122-124` | `rg -n 'COORDINATION-NOTE \(open'` | TRUE (the H1 token is at :125) |
| 44 | review | RD:45, R:152 | The expected sweep after the flip is `spec.md:184`, `session-011:74`, `session-015:20`, `session-033:122-124` | same sweep (7 lines today) | TRUE at authoring time. RD's own row insert shifts `spec.md:184` to :185 (N5) |
| 45 | review | M2y:9, M2y:10 | The review covers the mandatory guards for both commands, and the per-screen criteria | compare with R:20, R:77-80 | Per-screen criteria: TRUE. Guard coverage: the manifest's claim is not reflected in R (N2) |

**45 rows: 42 TRUE, 1 FALSE (row 36, four locations), 2 with a caveat (rows 25 and 35) that feed N4 and the UNVERIFIABLE note.**

---

## C. New findings (changed hunks only)

### High

- **N1. (High under the rubric; low consequence) The L10 rationale says go-live flips all three session-033 tokens at lines 749 and 970. It does not.**
  - Locations: RD:43, R:157, M2y:17, TCR2:56.
  - What the plan actually does: `:749` only cites session-033's go-live token as an origin. `:970` flips the future wp.org-submission token, and the go-live token if no earlier go-live task has. Nothing in go-live touches the product-backlog token.
  - The instruction itself (do not re-carry; disposition the tokens as open at session-033) is still right. But the reviewer may "verify" the claim, find it false for the product-backlog token, and raise a spurious finding. A sonnet documentation agent may also write the false claim into the permanent session record.
  - **Fix:** in all four places, replace the clause with: "go-live's plan flips the go-live and future wp.org-submission tokens at session-033 by name (`project-plan.md` about :970; :749 cites the go-live token as an origin). The product-backlog token's owner is `follow-up.md` § Product backlog. None is this spec's to close."

### Medium

- **N2. The review prompt still treats the env guard as optional and as `package:free`-only. The manifest and pds-998-1 now make both guards mandatory.**
  - R:20 still says "possibly with a `package:free` guard".
  - R:79 (focus area 4) still says "If `VITE_*` … still reaches a build, the `package:free` guard exists …".
  - R:75 (focus area 3) checks agreement for `notes.package-free` only.
  - The changed M2y:9 says the review covers "the mandatory VITE_* guards (package:free and check:package)". G:100-103, E:99-103, D:17 and the widened boundaries G:186 and E:118 all rely on that.
  - As a result, nothing in R asks the reviewer to check:
    - the `check-package.mjs` guard (an imported function rather than a copy, exit 2 through `exitCodeFor`, no rebuild);
    - its header comment and `notes.check-package`;
    - that the `check-package.mjs` edit stayed within its narrow boundary.
  - A reviewer could also read the generator's extra `check-package.mjs` edit as out of scope.
  - **Fix:** update R:20, focus area 3 (add `notes.check-package` and the checker header) and focus area 4 to match: both guards are required, named keys only, and the checker exits 2 before its freshness rebuild.

- **N3. The H2 route makes REQUEST_CHANGES certain by design. The prompts do not say this remediation needs no re-review, and the human is not told the Medium is expected.**
  - R:163 tells the reviewer to expect the Medium, and `phase-review.md:233` and HD:28 make APPROVE mean an empty list. So every run goes REQUEST_CHANGES → review-fix.
  - The review-fix template ends with "Recommend Re-Review" (`review-fix.md:179-181`), and `documentation/review.md:191` says a re-review is "usually yes" for REQUEST_CHANGES. Neither RF nor RD says that this `.context`-only amendment of pds-final's prompts needs no `pds-998-re-review`.
  - RF:26 mentions a re-review only for named work. So the review-fix agent may recommend, or the orchestrator may create, a re-review. That would repeat the whole Appendix A closure run for a two-line prompt edit.
  - HD:24 notes "a numbered finding if not", but it does not tell the human that this finding is anticipated and that REQUEST_CHANGES is the planned route.
  - **Fix, either:**
    - (a) state in RF:24, RD:17 and HD:24 that the pds-final prompt amendment is the expected `.context`-only remediation. It is verified by RF's single `package:free` sha check and later by pds-final's own evaluator, needs no re-review, and RD records `passed`.
    - (b) Simpler: amend `tasks/pds-final/{generator,evaluator}/prompt.md` now, during this task-creation round, and reduce Appendix C to verifying the rule is present. APPROVE then stays reachable.

### Low

- **N4. Vitest puts the root `.env`'s `VITE_*` keys into `process.env`, which bears on the new mandatory guard tests** (G:156, E:132).
  - The Vitest code is `node_modules/vitest/dist/chunks/cli-api.B7PN_QUv.js:13138`: `for (const name in envs) process.env[name] ??= envs[name]`. Vitest runs as `serve`, so `envDir: false` does not apply, and the real `.env` holds `VITE_GOOGLE_MAPS_KEY`.
  - Two consequences for tests:
    - A test that asserts `viteEnvKeys(process.env)` is empty, or that exercises a default-argument guard against `process.env`, fails inside Vitest.
    - A test that spawns `package:free` or `check:package` would trip the guard.
  - **Fix:** one sentence in G Step 5: "Guard tests pass an explicit env object, never `process.env` (Vitest injects `.env` `VITE_*` keys into it)."

- **N5. RD's expected sweep hard-codes `spec.md:184`, but RD's own edit moves that line** (RD:45). RD:30-38 inserts a 998 row after spec.md:75. By RD's self-grep, the marketing-site citation sits at `spec.md:185`. **Fix:** say "the marketing-site citation (`spec.md:184` before this step's phases-row insert, :185 after)", or describe it by content.

- **N6. The evaluator's negative control has no failure branch and no safe path** (E:41-44).
  - Nothing says what to do if Q0 does not appear in `before-free.css` (stop and report, or change the probe shape and redo, as G:134 does).
  - "A new scratch file under `.context/`" could land in the gitignored `.context/jobs/subjects/` (`.gitignore:45`), which the scanner skips, giving a false failure.
  - Q0 also enters the evaluator's "before" set as an extra removed selector, which E:71's count comparison should expect.
  - **Fix:** name a path (for example this task's `handoffs/`), add "if it does not fire, change the probe shape and redo; if it still does not, stop and report", and note Q0 in the count explanation.

- **N7. "Exits 2 without rebuilding" has no stated proof** (G:145, E:101). **Fix:** record `stat -c %Y` of `FREE/dist/.vite/manifest.json` before and after the run, or confirm that no `build:free` output appears in the log.

- **N8. RF's scope rules predate the widened fix surface** (RF:22, RF:30, RF:32).
  - RF:30's "runtime or build source" list and RF:32's `.context`-only branch leave a review-fix to `scripts/check-package.mjs` in neither branch.
  - RF:22 re-proves only the `.env.local` route, not the env-variable guards.
  - **Fix:** say that a `check-package.mjs` change re-runs Appendix A steps 3-4 plus the Vitest gate, and that guard fixes re-prove both `VITE_<x>=n npm run package:free` and `… check:package`.

- **N9. Step 2.5 now conflicts with the boundary** (G:95 vs G:191). Step 2.5 still says "if something now mirrors the list, keep it in step". The boundary no longer has the round-0 "(unless it mirrors the list after all, per Step 2.5)" escape; it forbids "any other part of `scripts/check-package.mjs`". No mirror exists today (`rg` confirms), so this is latent. **Fix:** either restore the exception or say "stop and record it".

- **N10. R:157 uses "re-carry" in a sense that clashes with the base template** (R:157). "They are not this spec's to close or re-carry", yet the disposition it asks for is `phase-review.md:58`'s "(c) Re-carry explicitly" (state in the report that it remains open and why). **Fix:** "disposition (c), stated in the report, without copying the token into a new session".

- **N11. HD's REQUEST_CHANGES list still says "an unstyled screen"** (HD:39). That predates the per-screen criteria (R:174 was updated, HD:39 was not), and the starter screen has no Tailwind at all. **Fix:** "a screen that fails its own Appendix B criterion".

### Observations (no action)

- The boundaries are consistent across G:186/191, E:118/121, D:17/51, M1y:15 and TCR1:73. All of them limit the `check-package.mjs` edit to the env-guard import, its could-not-run result and the header comment, plus `notes.check-package`.
- The pds-998-review documentation sweep (RD:45) expects the same six lines as Appendix C (R:152-155). The two are consistent apart from N5.
- Ordering: E Phase 0 deletes Q0 before the `status-before` comparison. The generator's refused `package:free` throws before `build/` is removed (B row 15), so gate 8 still finds its artifact.
- RD:23's "bold lead phrase" style matches the H1 bullet it follows, though the rest of Process Notes uses plain bullets. That is harmless.

---

## D. Overall

**Open findings:**
- Prior, unresolved or regressed: 1 (L10, counted as N1).
- New: High 1 (N1), Medium 2 (N2, N3), Low 8 (N4-N11).
- Totals: **High 1, Medium 2, Low 8.**

**Recommendation: REQUEST_CHANGES.** One High (N1, rubric-driven: a false citation in four places) and two Mediums (N2 the stale guard wording in the review prompt, N3 the certain REQUEST_CHANGES with unclear re-review handling) remain. All are small text edits. All 20 round-1 findings are addressed and 19 resolve cleanly; pds-998-1's prompts are dispatch-ready apart from the Lows.
