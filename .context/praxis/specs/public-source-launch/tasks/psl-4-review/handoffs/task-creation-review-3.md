# Task-creation review, round 3 (delta): Phase 4 of public-source-launch

Reviewer: phase-review agent (read-only). Date: 2026-11-27. HEAD `95cf3f62`. The working tree differs from HEAD by ` M tasks/index.yaml` and the untracked Phase 4 task folders.

- **Scope:** the changed hunks in `r3.diff`, checked against `task-creation-review-2.md`.
- **Paths:** the spec root is `.context/praxis/specs/public-source-launch/`. Prompt paths are relative to `tasks/` under it unless shown otherwise.
- **Line numbers:** taken from the current files.
- **Write discipline:** nothing was written anywhere, and neither `.env` nor `site/.env` was read. The only network calls were the two read-only `curl` probes of the free dev site.

**Verdict in brief: APPROVE.**
- No High or Medium finding is open.
- All 11 round-2 findings are RESOLVED (H7 carried, R2-H1, R2-M1, R2-M2, R2-L1 to R2-L7). None regressed.
- There are 5 new Lows (R3-L1 to R3-L5). They are about wording, guards and test strictness, and none stops a pipeline. Under the rule they become reviewer notes, but each one takes a single sentence to fix.

---

## A. Prior-finding verification

| Id | Status | Evidence (current file:line) |
|---|---|---|
| H7 (carried) | RESOLVED | psl-4-3 maker-review:28 now has `curl -k -sS -o /dev/null -w '%{http_code}\n' "https://$(jq -r '.wordpress.free.domain' …)/"`. It explains `-k` (the certificate expired 2026-10-13; the Makefile's `isAccessible` uses `-sk`) and expects `200`. The `browser-testing.dev-site-tls` pointer is gone. The psl-4-3 manifest:18-19 and task-creation-result:51-53 claims are now true of every prompt. `rg -n 'curl '` over psl-4-3 shows every dev-site probe using `-k` (generator:89, evaluator:43, maker-review:28). The remaining plain `curl -sS` calls target public URLs (generator:104, evaluator:30) and psl-4-4 verify's GitHub API calls. Re-probed: row 25. |
| R2-H1 | RESOLVED (option a) | The overlay is in psl-4-1 generator:129 (Step 5.7), evaluator:35 (2e3, run after 2d) and documentation:12. The headers carry `overlaid paths n` (generator:158, evaluator:85). The overlay is coherent (rows 1-14). One bookkeeping nit remains (R3-L1). |
| R2-M1 | RESOLVED | The test file is now inside the boundaries (psl-4-2 generator:142) and in the staging list (documentation:27). The two scratch-repo cases are at generator:109. Step 5b overlays a `cp -a` copy (generator:128), and evaluator step 4 does the same (evaluator:18). psl-4-3 generator:39 is reworded ("psl-4-2 ran both suites in a copy of its kept clone with its own `release-source` sweep edit overlaid … Your clean-clone run below is the first run of the committed tree as a whole"). Small gaps: R3-L2, R3-L3, R3-L4. |
| R2-M2 | RESOLVED | psl-4-3 generator:39, :52 and :91, evaluator:30 and :43, and maker-review:24 all fixed. `WP_BASE_URL_FREE` now appears only as an optional override, at generator:39 and :52 and evaluator:30. `rg -n WP_BASE_URL_FREE` over psl-4-3, psl-4-4 and psl-4-review finds nothing else outside the manifest and result records. Row 24. |
| R2-L1 | RESOLVED | psl-4-1 generator:161 now has the H10 wording ("refusal of staged-but-uncommitted bytes and untracked derived sources, with a warning on working-tree-only changes"). |
| R2-L2 | RESOLVED | psl-4-2 evaluator Phase 1 runs 1 → 2 → 3 (dry run) → 4 (clone suites, :18). Phase 2's `2b` (:24) is the only `2b` left. No other reference to the old Phase 1 "2b" remains (`rg -n '2b'`). |
| R2-L3 | RESOLVED | psl-4-3 generator:91 says the in-clone directory goes with the clone, with an EACCES fallback, and the sibling is left. maker-review:24 (announcement) and :31 (cleanup) match. Evaluator:43 still requires the header to *name* both directories, which is consistent. |
| R2-L4 | RESOLVED | psl-4-2 generator:56 reads with `git -C REPO_ROOT config user.email` (package-free's `git()`), before staging and before the throwaway identity is set. `package-free.mjs:226` defines `REPO_ROOT`. |
| R2-L5 | RESOLVED | psl-4-2 generator:110 adds the "`FREEMIUS_PRO_SECRET_KEY` absent; empty" cases. |
| R2-L6 | RESOLVED | psl-4-1 generator:28: "Enumerate the anchors with the manifest's classifier at authoring time only; the test itself decides a skip from the anchor file's absence … never by importing `export-source`". |
| R2-L7 | RESOLVED | psl-4-4 generator:27 and evaluator:15 now say "the dry run's dirty-tree `WARNING: … not from a clean commit` line naming only … `handoffs/index.yaml`". That matches psl-4-1 generator:79 word for word. Row 29. |

---

## B. Delta live-tree fact check (facts asserted by changed hunks)

**31 rows: 27 TRUE; 2 FALSE, both minor (R3-L1, R3-L5); 2 partly TRUE because a guard is missing (R3-L2).**

| # | Task | file:line | Fact | Check command | Result |
|---|---|---|---|---|---|
| 1 | psl-4-1 | gen:129 | The stage holds index bytes, so it lacks this task's uncommitted edits | gen:77 (copy from the index; `checkout-index`); evaluator 2d (:29) proves it | TRUE |
| 2 | psl-4-1 | gen:129 | `README.md` is a `DOMAIN_ROOTS` entry and is not in the optional list | `rg -n "'README.md'" scripts/check-prefix-sweep.mjs` → :125, inside `DOMAIN_ROOTS` (:96-133); optional list is `pro`, the Pro plugin and `operations` (gen:28) | TRUE |
| 3 | psl-4-1 | gen:129; eval:35 | `git diff --name-only` with no `--cached` lists working-tree changes against the index, which is exactly what the index-built stage lacks | `git diff --name-only` → `.context/praxis/specs/public-source-launch/tasks/index.yaml`; `git diff --cached --name-only` → empty | TRUE. Paths print relative to the top level, matching the stage layout. |
| 4 | psl-4-1 | gen:129 | The expected overlay paths are `include`-classified | `scripts/` is included apart from the named Pro and export files (gen:59, :63); `scripts/prefix-rename/**` is included (gen:67); inventory:142 has `commands.json` INCLUDE; inventory:166 has `package.json` as DECISION, kept by P3 | TRUE. The manifest does not exist yet; the prompt carries a runtime check (the classifier through `node -e`). |
| 5 | psl-4-1 | gen:129 | No untracked file the suites need is missing from the overlay | The new files are `scripts/export-source.*` and `release-source/**` (both excluded, gen:63; README handled separately) plus `handoffs/`. Boundaries (:134) allow no new helper or fixture. | TRUE |
| 6 | psl-4-1 | gen:129 (expected list); eval:35 ("compare your overlaid list with the generator's") | The expected list is complete, and the generator's and evaluator's lists match | `work-next/SKILL.md:155` appends to the task's tracked `handoffs/index.yaml` after the generator step. The evaluator's `git diff --name-only` therefore also lists `tasks/psl-4-1/handoffs/index.yaml` (included: P7 spec records). The generator's, run as the first step, does not. | **FALSE** (a spurious difference; inert for both suites; R3-L1) |
| 7 | psl-4-1 | gen:129 | The `package.json` overlay does not change build or test behaviour | The only test that reads root `package.json` scripts is `if-pro.test.ts:142-163`, which checks the guarded scripts and "no other script names the guard". `export:source` names neither. `npm ci` checks dependencies against the lock, and scripts are not dependencies. | TRUE (inert) |
| 8 | psl-4-1 | gen:129 | The `commands.json` overlay does not change test behaviour | `rg -l 'commands\.json'` over scripts, src, tests, packages, cli, vite-plugins and the configs → only `vite.config.ts:46`, a comment | TRUE (inert) |
| 9 | psl-4-1 | gen:129 | Writing `README.md` from the working-tree `release-source/README.md` matches "the transform … once it is committed" | gen:89 (the README transform copies `release-source/README.md` from the index) | TRUE |
| 10 | psl-4-1 | gen:28, :129 | The root-README anchor must move, because the overlaid placeholder cannot hold it | `scripts/prefix-rename/allowlist.yaml:64` `example: 'README.md :: \`{!! $sekAttr !!}\`…'` | TRUE |
| 11 | psl-4-1 | gen:129 (implicit) | Every non-optional `DOMAIN_ROOTS` entry keeps a tracked, included file in the free-only stage | `git ls-files -- <root> \| wc -l` per root: all ≥1 (for example `build-profiles` 1 = `free.yaml`; `release-mirror` 4; `wporg-assets` 14); none is in gen:55-65's exclusion list | TRUE |
| 12 | psl-4-1 | gen:129 | The clone's vitest run excludes the task's excluded tests and nothing in `.context/` | `vite.config.ts:37` include `**/*.{test,spec}.{ts,tsx}`; `git ls-files '.context/**/*.test.ts' …` → 0 | TRUE |
| 13 | psl-4-1 | eval:35 | The overlay runs after 2d's index-only proof | 2d (:29, `cmp` of `package.json` against the index) precedes 2e3 (:35) | TRUE |
| 14 | psl-4-1 | gen:129 | The stage commit is "under the fenced rehearsal exception" | lesson `agent-git-discipline.md:28` (mktemp outside the repo, `git -C`, `--show-toplevel`); gen:77 (`mkdtemp` under `os.tmpdir()`, `assertOutsideRepo`); but psl-4-1 Boundaries :136: "Write-capable git runs only inside test scratch repos under `mkdtemp`" | Partly TRUE. Step 5.7 meets the lesson but contradicts the boundary text (R3-L2). |
| 15 | psl-4-2 | gen:128 | `clone_dir` is built from index bytes, so it runs psl-4-1's committed sweep | gen:75-76 (stage committed, then cloned); psl-4-1 gen:77 | TRUE |
| 16 | psl-4-2 | gen:128; eval:18 | `cp -a` of `clone_dir` and a commit in the copy fit the fenced exception | `clone_dir` is a `mkdtemp` outside the repo (gen:76). eval:18 says "under the fenced exception". gen:128 names none of the guards, and Boundaries :144 allow write-capable git only "in tests and inside the script's own scratch stages". | Partly TRUE (R3-L2) |
| 17 | psl-4-2 | gen:128 | "Commit … with the throwaway identity" works in the copy as written | A `git clone` does not inherit the source repo's local `.git/config`, so the stage's LOCAL `user.*` and `commit.gpgsign` (gen:75) are absent in `clone_dir` and its copy. On this host, `git config --global --get commit.gpgsign` is unset, so a commit would fall back to the global identity, not fail. | TRUE that the identity must be set again in the copy (R3-L2) |
| 18 | psl-4-2 | gen:128; eval:18 | In the copy, the skip line names `release-source` with the Pro and operations roots | The export excludes `release-source/**` (psl-4-1 gen:63) and the Pro plugin (gen:59) | TRUE |
| 19 | psl-4-2 | eval:18 vs :27 | The overlay leaves `clone_dir` itself untouched for Phase 2's `dist/` diff | The overlay goes into a `cp -a` copy; 2b reads `clone_dir` | TRUE |
| 20 | psl-4-2 | gen:109 | The scratch-repo cases can be written through `runCheck({ root })` | `check-prefix-sweep.mjs:373` `runCheck({ root = REPO_ROOT, slices, includeDocs })` → `loadContract(root)` and `listDomainFiles(root)`; the test helper `makeTree` (`check-prefix-sweep.test.ts:108-120`) builds every root but takes a single `skipRoot` | TRUE. Case 1 needs two roots absent (the Pro plugin and `release-source`), so `makeTree` needs a list. psl-4-1's own free-only tests need the same change, which is a likely but future edit (R3-L3). |
| 21 | psl-4-2 | gen:109 | The exit-2 case proves `release-source` is strict | Existing precedent `check-prefix-sweep.test.ts:384-386` asserts the message `domain root(s) with no tracked file: operations`, not just the code. The new case says only "exit 2". | TRUE as written, but weak (R3-L3) |
| 22 | psl-4-2 | gen:56 | package-free's `git()` reads through `REPO_ROOT` | `package-free.mjs:226` `REPO_ROOT`; round-2 row 6 | TRUE |
| 23 | psl-4-2 | gen:142; doc:27 | The test file is in the boundaries and the staging list | read | TRUE |
| 24 | psl-4-3 | gen:39, :52; eval:30 | Base URL resolution: `WP_BASE_URL_FREE` if set, else `WP_HOME` from `docker/free-site/.env`, else throw; unset on the maker's host | `site-config.ts:7-13` (doc), :57 (`docker/free-site/.env`), :62 (`WP_BASE_URL_FREE`), :115-119 (`WP_HOME`, throw); `[ -n "${WP_BASE_URL_FREE+x}" ]` → unset | TRUE |
| 25 | psl-4-3 | maker-review:28; gen:89; eval:43 | Plain `curl` to `https://free.sek.dev.tom-hopkins.com/` fails; `curl -k` gives 200; the Makefile uses `-sk` | plain → `curl: (60) … certificate has expired`, `000`, exit 60; `-k` → `200`, exit 0; `jq -r '.wordpress.free.domain'` → `free.sek.dev.tom-hopkins.com`; `Makefile:93` `curl -sk` | TRUE |
| 26 | psl-4-3 | gen:39 | psl-4-3's clean-clone run is the first run of the committed tree as a whole | psl-4-3 gen:81 (dry run from the index after psl-4-2's commit) | TRUE |
| 27 | psl-4-3 | gen:39 | The sweep's skip line names "the absent Pro and operations roots" | After psl-4-2, the optional list and the free-only clone also include `release-source` (psl-4-2 gen:101, :128) | **FALSE** (stale; R3-L5) |
| 28 | psl-4-3 | gen:91; maker-review:24, :31 | The in-clone `nginx/worktrees/` sits under a user-owned parent and goes with the clone | `ls -ld docker/free-site/nginx` → tom, 755; `…/worktrees` → root; `git ls-files docker/free-site/nginx` → only `default.conf`, `nginx.conf` | TRUE |
| 29 | psl-4-4 | gen:27; eval:15 | The dry run's line is `WARNING: … not from a clean commit` naming the dirty paths, and only `handoffs/index.yaml` is dirty during psl-4-4's generator and evaluator | psl-4-1 gen:79 text; `work-next/SKILL.md:155` (handoff index append); :211 and :225 (only the documentation step writes `tasks/index.yaml`) | TRUE |
| 30 | all | edited YAML | Every manifest and index parses | `python3 -c 'import yaml…'` over `tasks/index.yaml`, five `index.yaml`, five `manifest.yaml`, five `handoffs/index.yaml` | TRUE (16/16) |
| 31 | psl-4-1/2/3/4 | manifests; task-creation-result.md | The round-2 records describe the prompt edits | Compared each manifest's round-2 line and result paragraph with the hunks | TRUE |

**Answers to the specific questions in brief B:**
- **Overlay coherence:** yes (rows 3-13). The overlay replaces exactly the index-vs-working-tree delta of the included paths, plus the derived `README.md`. The untracked `scripts/export-source.*` are excluded, so they are correctly not overlaid. No new included file the suites need exists only uncommitted.
- **Excluded tests:** the only test the task adds that lives in an excluded file is `scripts/export-source.test.ts`. It is correctly absent from the clone and runs in the monorepo (Step 5.6, evaluator Phase 1).
- **The `package.json` and `commands.json` overlay:** it changes nothing in build or test behaviour (rows 7-8). Its effect is that the clone matches the post-commit tree.
- **`cp -a` plus a commit in the copy:** consistent with the fence in substance, because `clone_dir` is a `mkdtemp` outside the repo. The generator text omits the guards, and both tasks' boundary sentences are narrower than the steps (R3-L2).

---

## C. Re-probe of adopted round-2 fix text

| Finding | Round-2 mark | Adopted at | Re-probe now / runtime check in the prompt |
|---|---|---|---|
| H7 | PROPOSED-PROBED | psl-4-3 maker-review:28; manifest:18-19; result:51-53 | Re-probed (row 25): TRUE |
| R2-H1 (a) | PROPOSED-PROBED (mechanism, TRUE) and **PROPOSED-UNPROBED** (needs psl-4-1's run to show both suites green) | psl-4-1 gen:129, :158; eval:35, :85; doc:12 | **Runtime check present:** Step 5.7 requires `check:prefix` exit 0 with the skip line and `test` exit 0; 2e3 repeats it independently and calls a red test a finding. Probed statically now (rows 2-13): no non-optional root goes missing; the overlaid `package.json` and `commands.json` are inert; there is no excluded-test dependency; the README rule holds. Flagged, so OK. |
| R2-H1 (b) | not adopted | n/a | n/a |
| R2-M1 | PROPOSED-PROBED | psl-4-2 gen:109, :128, :142; doc:27; eval:18; psl-4-3 gen:39 | Re-probed: rows 15-21, 23, 26. `runCheck({root})` is TRUE. The two-root absence needs a list-valued `makeTree` skip (row 20, UNVERIFIABLE until psl-4-1 writes its tests; covered by R3-L3's fix). |
| R2-M2 | PROPOSED-PROBED | psl-4-3 gen:39, :52, :91; eval:30, :43; maker-review:24 | Re-probed (row 24): TRUE |
| R2-L1 | PROPOSED-PROBED | psl-4-1 gen:161 | Text matches psl-4-2 gen:88: TRUE |
| R2-L2 | PROPOSED-PROBED | psl-4-2 eval:17-18 | Read: TRUE |
| R2-L3 | PROPOSED-PROBED, with whether Docker leaves the directory empty in the clone **PROPOSED-UNPROBED** | psl-4-3 gen:91; maker-review:24, :31 | Row 28 TRUE. The unprobed half has a runtime clause ("if `rm` fails with EACCES, record it and leave it"). Flagged, so OK. |
| R2-L4 | PROPOSED-PROBED | psl-4-2 gen:56 | Row 22: TRUE |
| R2-L5 | PROPOSED-PROBED | psl-4-2 gen:110 | Read: TRUE |
| R2-L6 | PROPOSED-PROBED | psl-4-1 gen:28 | `export-source*` excluded (gen:63): TRUE |
| R2-L7 | PROPOSED-PROBED | psl-4-4 gen:27; eval:15 | Row 29: TRUE |

**Result:** every unprobed adoption carries a runtime check, so there is no Medium under the "unflagged" rule.

---

## D. New findings (changed hunks only)

### High

None.

### Medium

None.

### Low

**R3-L1 (the generator's and evaluator's overlay lists will differ by a bookkeeping path).**
- **Where:** psl-4-1 generator:129 (the "expected:" list) and evaluator:35 ("compare your overlaid list with the generator's").
- **Problem:** `git diff --name-only` lists every modified tracked path, and the spec's own records are `include`-classified (P7). The generator runs as the task's first step, so its list holds only the task's edits. Before the evaluator runs, work-next appends to the tracked `tasks/psl-4-1/handoffs/index.yaml` (`work-next/SKILL.md:155`). So the evaluator's list has one more path. The evaluator could raise that as a finding. The extra path is inert:
  - it sits under `.context/`, which is in the sweep's `EXCLUDED_PATHS` (`check-prefix-sweep.mjs:136`);
  - it is not a test file;
  - `.context/` holds no `*.test.ts`.
- **Fix:**
  - In generator:129's expected list, add "and any tracked bookkeeping under `.context/praxis/specs/public-source-launch/` (this task's `handoffs/index.yaml`, the spec's `tasks/index.yaml`), inert for both suites".
  - At evaluator:35, add "a difference limited to those bookkeeping paths is expected, not a finding".

**R3-L2 (the fenced-exception guards and boundaries for the overlay commits).**
- **Where:**
  - psl-4-2 generator:128 (Step 5b) and Boundaries :144;
  - psl-4-1 Boundaries :136 against generator:129 (Step 5.7).
- **Problem 1: Step 5b leaves out the fence's guards.** It says "commit the overlay in that copy with the throwaway identity", but:
  - it names none of the guards the lesson requires (`agent-git-discipline.md:28`: a `mktemp -d` path asserted outside the repo with `realpath`, `git -C` on every call, `--show-toplevel` asserted equal to the path before `add`/`commit`);
  - `cp -a <clone_dir> "$T"` into an existing `mktemp -d` nests the copy as `$T/<basename>`, so the assertion must target the real top level;
  - a `git clone` does not carry the stage's LOCAL `user.*`/`commit.gpgsign` (gen:75), so "the throwaway identity" must be set again in the copy.
  - The evaluator (:18) says "under the fenced exception"; the generator does not.
- **Problem 2: both tasks' boundary sentences are narrower than their own steps.**
  - psl-4-2 :144 allows write-capable git only "in tests and inside the script's own scratch stages". The 5b copy is neither.
  - psl-4-1 :136 allows it only "inside test scratch repos under `mkdtemp`", yet Step 5.7 runs `init`/`add`/`commit` in the script's kept stage.
  - A literal-minded generator could refuse, or an evaluator could flag a breach.
- **Fix:**
  - In psl-4-2 generator:128, after "`cp -a` to a new scratch path", add: "under the fenced exception: `mktemp -d` asserted outside the repo with `realpath`, `git -C <copy>` on every call, `--show-toplevel` asserted equal to the copy's `realpath`, a LOCAL throwaway `user.name`/`user.email` and `commit.gpgsign false` set in the copy (a clone does not inherit the stage's local config)".
  - Extend psl-4-2 :144 with "and the Step 5b copy of `clone_dir`".
  - Extend psl-4-1 :136 with "and, in Step 5.7, the kept stage under the fenced rehearsal exception".

**R3-L3 (the new `release-source` exit-2 case can pass for the wrong reason).**
- **Where:** psl-4-2 generator:109.
- **Problem:** "with the Pro plugin present and `release-source/` absent, exit 2" asserts the code only. Any other missing root also gives exit 2. `makeTree` plants every `DOMAIN_ROOTS` entry and takes one `skipRoot` (`check-prefix-sweep.test.ts:108-120`), so a helper change made for case 1 (two roots absent) could leave another root out unnoticed. The file's own precedent (:384-386) asserts the message naming the root. Lesson: `one-mutant-per-asserted-attribute`.
- **Fix:**
  - Change the case to: "exit 2 and the last line contains `domain root(s) with no tracked file: release-source` (that root only)".
  - Add to the boundary (:142): "widening `makeTree`'s `skipRoot` to a list if psl-4-1 has not".

**R3-L4 (the `clone_suites` header lines omit what Step 5b and evaluator step 4 record).**
- **Where:** psl-4-2 generator:168 and evaluator:99.
- **Problem:**
  - Step 5b says "List the overlaid paths", and psl-4-1's equivalent header carries `overlaid paths n` (gen:158, eval:85).
  - psl-4-2's generator header has no count.
  - The evaluator's header has neither the count nor the skip line, which its step 4 requires ("the one skip line naming `release-source` …").
- **Fix:** in both, use `clone_suites: <overlaid paths n; test exit and totals; check:prefix exit and skip line>`.

**R3-L5 (stale skip-line description in psl-4-3).**
- **Where:** psl-4-3 generator:39 ("the prefix sweep skips the absent Pro and operations roots with one logged line").
- **Problem:** after psl-4-2, the free-only skip line also names `release-source` (psl-4-2 gen:101, :128). The same sentence tells the generator to read the records for the exact line, so the risk is small. Still, a README sentence modelled on this parenthesis would be wrong.
- **Fix:** change it to "skips the absent Pro, operations and `release-source` roots with one logged line".

### Cross-task consistency checks requested (no further finding)

- **psl-4-1 overlay vs evaluator 2e3 vs headers:** the same overlay rule, the same README rule, and the same position (after the index-only proof). Both headers carry `overlaid paths n`. Only the bookkeeping-path difference (R3-L1) remains.
- **psl-4-2 Step 5b vs evaluator step 4 numbering and `clone_suites`:**
  - Step 4 follows the step 3 dry run that prints `clone_dir:`, and refers to "the generator's Step 5b list".
  - Phase 2's `2b` is now unique.
  - `clone_suites` exists in both prompts with differing fields (R3-L4).
  - No stale `2b` reference remains.
- **psl-4-3 wording vs psl-4-2's actual 5b:** consistent ("a copy of its kept clone with its own `release-source` sweep edit overlaid"; psl-4-3's run is "the first run of the committed tree as a whole"). Only the skip-line parenthesis is stale (R3-L5).
- **psl-4-4 warning text vs psl-4-1's dry-run text:** identical (`WARNING: … not from a clean commit`). "Naming only `handoffs/index.yaml`" holds, because only the documentation step writes `tasks/index.yaml` (row 29).
- **YAML:** 16/16 parse (row 30).
- **H7, M4 and R2-M2 leftovers:** no `WP_BASE_URL_FREE` prerequisite or plain-`curl` dev-site probe remains in psl-4-3, psl-4-4 or psl-4-review.

---

## E. Fact rows for every new finding's fix text

| Finding | Fix text | Probe | Mark |
|---|---|---|---|
| R3-L1 | Name the bookkeeping paths as expected and inert; the evaluator treats a difference limited to them as expected | `work-next/SKILL.md:155` (append after each step); `EXCLUDED_PATHS = ['scripts/prefix-rename/', '.context/']` (`check-prefix-sweep.mjs:136`); `git ls-files '.context/**/*.test.ts'` → 0; vitest include `vite.config.ts:37` | PROPOSED-PROBED (TRUE) |
| R3-L2 (guards) | `mktemp -d` plus `realpath` outside the repo, `git -C`, `--show-toplevel` equal to the copy's `realpath`, a LOCAL identity and `commit.gpgsign false` set in the copy | `agent-git-discipline.md:28` (the guard list); psl-4-2 gen:75 (identity set only in the stage); git does not copy the source's local config on `clone` (documented behaviour); `git config --global --get commit.gpgsign` → unset here | PROPOSED-PROBED (TRUE). Whether `cp -a` nests under `$T` depends on how the generator calls it, and the `--show-toplevel` assertion catches either form. |
| R3-L2 (boundaries) | Extend psl-4-2 :144 and psl-4-1 :136 to admit the 5b copy and the 5.7 stage | Read :136 and :144 against gen:129 and gen:128 | PROPOSED-PROBED (TRUE) |
| R3-L3 | Assert the message names `release-source` only; allow widening `makeTree`'s `skipRoot` to a list | `check-prefix-sweep.mjs:353-354` (the message text `domain root(s) with no tracked file: <list>`); `check-prefix-sweep.test.ts:112-118` (single `skipRoot`), :384-386 (precedent asserting the message) | PROPOSED-PROBED (TRUE). Whether psl-4-1 already widened the helper is PROPOSED-UNPROBED (needs psl-4-1's committed test; the fix allows either case). |
| R3-L4 | `clone_suites: <overlaid paths n; test exit and totals; check:prefix exit and skip line>` in both psl-4-2 prompts | psl-4-2 gen:168, eval:99 vs psl-4-1 gen:158, eval:85; gen:128 ("List the overlaid paths"); eval:18 (skip line required) | PROPOSED-PROBED (TRUE) |
| R3-L5 | "skips the absent Pro, operations and `release-source` roots" | psl-4-2 gen:101 (`release-source` joins the optional list), gen:128 (the skip line names it); psl-4-1 gen:63 (`release-source/**` excluded) | PROPOSED-PROBED (TRUE) |

---

## F. Open counts and recommendation

| Severity | New | Carried | Total open |
|---|---|---|---|
| High | 0 | 0 (H7 RESOLVED; R2-H1 RESOLVED) | **0** |
| Medium | 0 | 0 (R2-M1 and R2-M2 RESOLVED) | **0** |
| Low | 5 (R3-L1 to R3-L5) | 0 (R2-L1 to R2-L7 RESOLVED) | **5** |

**Recommendation: APPROVE.** No High or Medium remains open.

The five Lows become reviewer notes for psl-4-1, psl-4-2 and psl-4-3. Each is a one-sentence prompt edit, and R3-L2 and R3-L3 are worth applying before dispatch:
- **R3-L2** keeps the overlay commits inside the fence's literal wording.
- **R3-L3** stops the new exit-2 test from passing for the wrong reason.
