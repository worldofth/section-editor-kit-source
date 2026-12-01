# Task-creation review, round 2 (delta): Phase 4 of public-source-launch

Reviewer: phase-review agent (read-only). Date: 2026-11-27. HEAD `95cf3f62`. The working tree differs from HEAD by ` M tasks/index.yaml` and the untracked Phase 4 task folders.

- **Scope:** the changed hunks in `r2.diff`, against `task-creation-review-1.md`.
- **Paths:** the spec root is `.context/praxis/specs/public-source-launch/`. Unless shown otherwise, prompt paths are relative to `tasks/` under it.
- **Line numbers:** taken from the current files.
- **Write discipline:** nothing was written anywhere. `.env` and `site/.env` were not read.

**Verdict in brief: REQUEST_CHANGES.**
- 2 High open:
  - H7 is only half applied.
  - R2-H1 is new: psl-4-1's free-only clone check cannot pass as written.
- 2 Medium open: R2-M1 and R2-M2.
- 7 Low.

The maker decisions for H8 and H11 option (a) are applied consistently across all five folders. The defects are in how H11 is *proven*, not in the decision.

---

## A. Prior-finding verification

| Id | Status | Evidence (current file:line) |
|---|---|---|
| H1 | RESOLVED | `release-source` no longer joins `DOMAIN_ROOTS` in psl-4-1: psl-4-1 generator:27 and :118, evaluator:18, manifest decision (2). psl-4-2 adds it at generator:99-101. Boundaries are at :140 and the staging list at documentation:27. psl-4-3 generator:105 now says "psl-4-2 added the root". |
| H2 | RESOLVED | psl-4-1 evaluator:31 uses the heading, route-link and command search plus the diff. Probe: `sed '39,44d' .frameworks/README.md \| rg … ` exits 1. |
| H3 | RESOLVED | psl-4-2 generator:58 ("about 1,070 PNGs (1,187 tracked … 115 …)"), manifest:11 and task-creation-result:32. Re-probed: 1,144 + 33 + 10 − 115 = 1,072. |
| H4 | RESOLVED | psl-4-2 documentation:23 now reads `session-006.md:111` (re-probed). |
| H5 | RESOLVED | psl-4-3 evaluator:13 and generator:105 use the in-process sweep over the three deliverables and drop the "scanned set includes" clause. |
| H6 | RESOLVED | psl-4-4 evaluator:28 uses `cut -d: -f1,2`. Re-run prints `4:noreply_email`, `5:signing_key_public_path`, `12:git_user_name`. |
| H7 | **UNRESOLVED** (partly applied) | The trap is fixed at psl-4-3 generator:89 and evaluator:43. But **psl-4-3 maker-review:28**, the place round 1 named first, still says `curl -sS … "https://$(jq …)/"` "(if TLS fails, `browser-testing.dev-site-tls` has the workaround)". Re-probed: exit 60, `000`, `notAfter=Oct 13 07:47:06 2026 GMT`; `curl -k` gives 200. psl-4-3 manifest:18 and task-creation-result.md claim "H7 curl -k for the dev site", which is not true of the gate prompt. |
| H8 | RESOLVED | Applied consistently: psl-4-1 generator:50 and evaluator:62; psl-4-2 generator:56 and :110, evaluator:76; psl-4-review review:41. The class probe matches `@users.noreply.github.com` (exit 0; value never printed). |
| H9 | RESOLVED | psl-4-1 generator:65 (exclude `.gitkeep`) and :124 (Step 5.2 `ls-files -ci` per repo); psl-4-1 evaluator:33 (2e2). |
| H10 | RESOLVED | psl-4-2 generator:88, :113 and :124; psl-4-2 evaluator:76; psl-4-1 generator:79; psl-4-3 generator:61 (Block A) and :64 (Block D); psl-4-4 generator:27, evaluator:13 and execute:27. A stale phrase remains (R2-L1). |
| H11 | **REGRESSED** | The decision (option (a)) is written in: psl-4-1 generator:28 and :118; psl-4-2 generator:99-101 and :126; psl-4-3 generator:39; psl-4-review:41. But the proof it adds can never go green: psl-4-1 generator:129 (Step 5.7) and evaluator:35 (2e3). See R2-H1. |
| M1 | RESOLVED | psl-4-1 generator:128 and evaluator:18; psl-4-2 generator:125 and evaluator:16. The one-liner works (part B). |
| M2 | RESOLVED | psl-4-2 generator:75 commits the stage in place. Consistent with psl-4-2 evaluator:31 and psl-4-3 generator:82 / maker-review:26. |
| M3 | RESOLVED | psl-4-2 generator:61 (mode), :109 (tests) and evaluator:64 (mutant 12b). Consumers: psl-4-3 generator:22 and :66; psl-4-4 verify:9 and :64; psl-4-review:61. |
| M4 | **REGRESSED** (partly) | Traefik, `shared_composer_cache` and the proxy are correct. But `WP_BASE_URL_FREE` was adopted as a host prerequisite and a "stated limit", which is false. Round 1's own M4 premise was wrong here. See R2-M2. |
| M5 | RESOLVED | psl-4-review review:59. |
| M6 | RESOLVED | psl-4-2 generator:57. |
| L1 | RESOLVED | Titles match in `tasks/index.yaml` and `psl-4-3/index.yaml:2`; `requires_human_review: true` at `tasks/index.yaml:559`. |
| L2 | RESOLVED | psl-4-1 generator:33 (§10 exists at inventory:231) and :67 (`database-config-mode/`, 1 tracked file). |
| L3 | RESOLVED | psl-4-3 generator header list (least-sure sentences); maker-review:16 merges both lists; recorded in manifest:18. |
| L4 | RESOLVED | psl-4-2 generator:68. |
| L5 | RESOLVED | psl-4-2 generator:71 and evaluator:31. |
| L6 | RESOLVED | psl-4-2 generator:57 (no test for it; R2-L5). |
| L7 | RESOLVED | psl-4-2 generator:58. |
| L8 | RESOLVED | psl-4-4 evaluator:9 and verify:9; generator:20 also. |
| L9 | RESOLVED | psl-4-3 maker-review:26. |
| L10 | RESOLVED | psl-4-3 generator:91, evaluator:43 and maker-review:24. A small contradiction remains (R2-L3). |
| L11 | RESOLVED | psl-4-3 generator:34. |

---

## B. Delta live-tree fact check (facts asserted by changed hunks)

**38 rows: 34 TRUE, 3 FALSE, 1 UNVERIFIABLE.**

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | psl-4-1 | generator:27 | The sweep builds its domain from `git ls-files` and exits 2 on a root with no tracked file (`check-prefix-sweep.mjs:19-22`, `:351-354`) | read 19-21 and 351-354 | TRUE |
| 2 | psl-4-1 | generator:28 | Real-tree test at `check-prefix-sweep.test.ts:432-435` asserts never 2 | `rg -n 'real tree runs to a verdict'` → :432; read 432-435 | TRUE |
| 3 | psl-4-1 | generator:28 | Anchor test at `:505-521` reads anchor files | `rg -n` → `it(` at :506, `readFileSync(join(REPO_ROOT, file))` at :521; the test ends at :530 | TRUE (range approximate; "at task creation") |
| 4 | psl-4-1 | generator:28 | Anchors sit under `operations/`, `tests/e2e/premium/`, `pro/src/`, the Pro plugin, and one in the root `README.md` | `rg -n 'example:' scripts/prefix-rename/allowlist.yaml` | TRUE (README anchor at allowlist:64, rule `sekattr`, pattern `\$sekAttr\b`) |
| 5 | psl-4-1 | generator:28 | The README anchor can move to an included file holding a match for the same rule | `rg -n -F 'sekAttr'` → `src/preview/preview.ts:10` (`` `{!! $sekAttr !!}` marker ``, one line), `src/preview/preview.test.ts:1092`, the starterkit-classic blocks | TRUE |
| 6 | psl-4-1 | generator:28 | `scripts/if-pro.mjs` and `notes["free-only-checkout"]` are the P3 precedent, keyed on the Pro plugin main file | `jq -r '.notes["free-only-checkout"]'` | TRUE (key `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php`, which exists) |
| 7 | psl-4-1 | evaluator:18 | The monorepo has the Pro plugin, so no skip line prints | `ls site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` | TRUE |
| 8 | psl-4-1/2/3 | psl-4-1 gen:128, eval:18; psl-4-2 gen:125, eval:16; psl-4-3 gen:105, eval:13 | `loadContract` and `findLineHits` are exported; `loadContract()` returns `{rows, rules}`; `findLineHits(line, rows, rules)` | `rg -n '^export' scripts/check-prefix-sweep.mjs` (:261, :304); read 261-265 | TRUE |
| 9 | same | same | The `node -e` one-liner works as copied from the markdown (single-quoted, so `"\n"` reaches JS as an escape) | ran the exact text extracted with `rg -o` over `operations/README.md`, `psl-4-1/generator/prompt.md`, `README.md`, `scripts/if-pro.mjs` → each `0 hits`, exit 0; positive control: `findLineHits("x "+row.old+" y")` → 1 hit (199 rows, 28 rules) | TRUE |
| 10 | psl-4-1 | generator:65, :124; evaluator:33 | `ls-files -ci` with `core.excludesFile=/dev/null`: one in the monorepo, none in either site | the three commands | TRUE (`site/web/app/themes/.gitkeep`; docs-site 0; marketing-site 0; `check-ignore -v` → `site/.gitignore:7:web/app/themes/*`) |
| 11 | psl-4-1 | generator:65 | Root ignore rules also apply to nested-site files in the export (implicit in "find every such path") | `git -C <site> ls-files \| git -C <site> -c core.excludesFile=<(root .gitignore minus the two site rules) check-ignore --no-index --stdin` | TRUE (0 extra hits in either site today) |
| 12 | psl-4-1 | generator:129; evaluator:35 | Step 5.7 / 2e3: `check:prefix` exits 0 and the suite passes in a throwaway repo made from the kept stage | Staging is index-only (generator:77; evaluator 2d proves it), so the stage holds the HEAD versions of `check-prefix-sweep.mjs`, its test and `allowlist.yaml`, without this task's tolerance, moved anchor or skip guards. The stage also has no `README.md` (derived source untracked: generator:123, evaluator:31), and `README.md` is a `DOMAIN_ROOTS` entry (`check-prefix-sweep.mjs:96-133`) outside the optional list. | **FALSE** (exit 2: "domain root(s) with no tracked file: …, README.md". Even with the tolerance present, `README.md` is not optional; the real-tree and anchor tests fail too) |
| 13 | psl-4-1 | generator:50 | `git config user.email` is a `users.noreply.github.com` address | `git config user.email \| rg -q '@users\.noreply\.github\.com$'` → exit 0 (not printed) | TRUE |
| 14 | psl-4-2 | generator:58 | About 1,070 included PNGs; 1,187 tracked; 115 in excluded spec folders | per-repo `rg -ic '\.png$'` (1144/33/10); excluded-path counts (115, all under the three archive spec folders; 0 under pro, operations, Pro plugin, premium e2e) | TRUE |
| 15 | psl-4-2 | generator:58 | `listZipFiles` precedent in `assemble-release-mirror.mjs` | `rg -n listZipFiles` → :240 (export), :114 (`unzip -Z1`) | TRUE |
| 16 | psl-4-2 | generator:68 | `npm-debug.log.1` and `.vscode/x.json` are ignored in the monorepo | `git -c core.excludesFile=/dev/null check-ignore -q --no-index` → 0, 0 (`.gitignore:4`, `:16`) | TRUE |
| 17 | psl-4-2 | evaluator:31 | `yarn-error.log` and `pnpm-debug.log.1` are ignored | same → 0, 0 (`.gitignore:6`, `:7`) | TRUE |
| 18 | psl-4-2 | generator:71 | This host's global ignore is `**/.claude/settings.local.json` | `cat ~/.config/git/ignore`; neutralised probe → 1 | TRUE (no tracked file matches it) |
| 19 | psl-4-2 | generator:75 | `treeHash` skips `.git/`, so committing the stage in place leaves `tree:` unchanged | `assemble-release-mirror.mjs:224-225` (`walk(dir, ['.git'])`) | TRUE |
| 20 | psl-4-2 | generator:88 | `git diff --cached --quiet` is non-zero only when the index differs from HEAD | run now → exit 0 while `status --untracked-files=no` shows ` M tasks/index.yaml` | TRUE |
| 21 | psl-4-2 | generator:88 | work-next appends to the task's tracked `handoffs/index.yaml` after every step (`work-next/SKILL.md:156`) | `rg -n` → :156 "Append an entry to the handoff index"; psl-3-6's `handoffs/index.yaml` is tracked and was added in the `[ce]` commit `48a1c937` | TRUE |
| 22 | psl-4-2 | generator:101 | The export excludes `release-source/` (P5) | psl-4-1 generator:62 lists `release-source/**` as excluded | TRUE |
| 23 | psl-4-2 | generator:124 | During the generator, the task's edits are working-tree changes with no staged bytes | orchestrator stages only at commit (`work-next/SKILL.md:289`); `git add -N` applies only to plugin and theme trees (:81), not used here | TRUE (mechanism) |
| 24 | psl-4-2 | generator:126 | The kept clone shows psl-4-1's skip line for the absent Pro and operations roots | the clone is built from index bytes, i.e. psl-4-1's committed sweep | TRUE (but it does not exercise psl-4-2's own `release-source` edit; R2-M1) |
| 25 | psl-4-2 | generator:61 | `--privacy-scan` conflicts with no existing name | `rg -n --hidden -F 'privacy-scan'` outside the psl-4 folders → none; `commands.json` validation keys lack `export-source` | TRUE |
| 26 | psl-4-3 | generator:39 | `docker-compose.yml:98-108` holds the external `traefik` network and `shared_composer_cache` volume | read 96-110 | TRUE (`composer_cache: external: true, name: shared_composer_cache`; `traefik: external: true`) |
| 27 | psl-4-3 | generator:39 | `docker/README.md:24-30`: Traefik network required, Traefik routes HTTPS | read 24-30 | TRUE |
| 28 | psl-4-3 | generator:39, :52, :91; evaluator:30, :43; maker-review:24 | "the e2e suite reads `WP_BASE_URL_FREE` (`site-config.ts:11`)", a host prerequisite that "exists on the maker's host" | read `site-config.ts:7-13`: (1) `WP_BASE_URL_FREE` **if set**; (2) otherwise `WP_HOME` from `docker/free-site/.env`; (3) throw. `[ -n "${WP_BASE_URL_FREE+x}" ]` → unset in this shell | **FALSE** (it is an optional override; the default comes from `docker/free-site/.env`, which the README already has the reader create; it is not set on this host) |
| 29 | psl-4-3 | generator:91 | Compose bind-mounts `./nginx/worktrees/` (line 11), untracked, and Docker creates it root-owned | `sed -n 11p`; `git ls-files docker/free-site` (absent); `ls -ld` → root | TRUE |
| 30 | psl-4-3 | maker-review:31; generator:91 | Both root-owned directories are "left" after the clone is deleted | The in-clone one sits in `docker/free-site/nginx/` (user-owned, 755) and is empty, so `rm -rf <clone>` removes it | FALSE (minor; R2-L3) |
| 31 | psl-4-3 | generator:89; evaluator:43 | Free dev-site certificate expired 2026-10-13; `curl -k` → 200; Makefile `isAccessible` uses `-sk` | `openssl x509 -enddate` → `Oct 13 07:47:06 2026 GMT`; `curl -k` → 200; plain → 000 / exit 60; `Makefile:93` `curl -sk` | TRUE |
| 32 | psl-4-3 | generator:34 | `rg … \| cut -d: -f1,2` prints key names only | run → `4:noreply_email`, `5:signing_key_public_path` | TRUE |
| 33 | psl-4-3 | index.yaml:2; `tasks/index.yaml:550,559` | Titles identical; `requires_human_review: true` | read | TRUE |
| 34 | psl-4-4 | generator:27; execute:27 | The task's `handoffs/index.yaml` is tracked from the task-creation commit | precedent: psl-3-6's is tracked, added in `48a1c937 [ce]`; psl-4-4's exists untracked now, for the same `[ce]` commit | TRUE (by precedent; future commit) |
| 35 | psl-4-review | review:59 | A worktree lacks the gitignored nested repos | `.gitignore:55-56` (`/docs-site/`, `/marketing-site/`) | TRUE |
| 36 | all | edited YAML | Every edited manifest and index parses | `python3 -c 'import yaml; yaml.safe_load(open(f))'` over `tasks/index.yaml`, five `index.yaml`, five `manifest.yaml`, five `handoffs/index.yaml` | TRUE (16/16 ok) |
| 37 | psl-4-1 | generator:28 | `reconciliation.md` does not depend on allowlist examples, so moving the README anchor needs no regeneration | `rg -n example scripts/prefix-rename/reconcile.mjs` (no use of `rule.example`) | TRUE |
| 38 | psl-4-2 | documentation:23 | The original spot-check-free token is at `session-006.md:111` | `sed -n 111p` | TRUE |

The single UNVERIFIABLE item is not a row of its own: whether psl-4-1 will pin the optional-roots list in a test. That is a future authoring choice, and R2-M1 covers it.

---

## C. Re-probe of adopted round-1 fix text

| Finding | Round-1 mark | Adopted at | Re-probe now / runtime check in the prompt |
|---|---|---|---|
| H1 | PROPOSED-PROBED | psl-4-1 gen:27; psl-4-2 gen:99-101 | Consistent (row 1) |
| H2 | PROPOSED-PROBED | psl-4-1 eval:31 | Re-probed: exit 1 after removing 39-44 |
| H3 | PROPOSED-PROBED | psl-4-2 gen:58 | Row 14 |
| H4 | PROPOSED-PROBED | psl-4-2 doc:23 | Row 38 |
| H5 | PROPOSED-PROBED | psl-4-3 gen:105, eval:13 | Row 9 |
| H6 | PROPOSED-PROBED | psl-4-4 eval:28 | Re-run |
| H7 | PROPOSED-PROBED | psl-4-3 gen:89, eval:43 (**not** maker-review:28) | Row 31; partly applied |
| H8 | PROPOSED-PROBED | psl-4-1 gen:50; psl-4-2 gen:56 | Row 13 |
| H9 | PROPOSED-PROBED | psl-4-1 gen:65, :124; eval:33 | Row 10 |
| H10 | PROPOSED-PROBED | psl-4-2 gen:88; psl-4-3 Block A; psl-4-4 | Rows 20, 21 |
| H11 (tolerance) | **PROPOSED-UNPROBED** | psl-4-1 gen:28, :129; eval:35 | The prompt carries runtime checks: unit tests in scratch repos with and without the Pro plugin, and the clone check (Step 5.7 / 2e3). **The clone check cannot pass as specified** (row 12), so the runtime check is defective (R2-H1). Static parts probed TRUE: the README anchor's rule has an included match (row 5); the presence key file exists (row 6). |
| M1 | PROPOSED-PROBED | psl-4-1 gen:128; psl-4-2 gen:125 | Row 9 |
| M2 | **PROPOSED-UNPROBED** | psl-4-2 gen:75 | Probed now: `treeHash` skips `.git` (row 19). Runtime: the publish-mode tests assert the working copy's `.git/` is untouched (gen:113); the evaluator's 2c uses the stage as a repo. Flagged by a runtime check. OK. |
| M3 | **PROPOSED-UNPROBED** | psl-4-2 gen:61 | Probed now: no name conflict (row 25). Runtime: tests at gen:109, mutant 12b at eval:64; verify:64 routes exit 2. OK. |
| M4 | PROPOSED-PROBED | psl-4-3 gen:39, :52, :91; eval:30, :43; maker-review:24 | **Re-probe contradicts round 1** for `WP_BASE_URL_FREE` (row 28). Round 1's probe read line 11 alone. R2-M2. |
| M5 | PROPOSED-PROBED | psl-4-review:59 | Row 35 |
| M6 | **PROPOSED-UNPROBED** | psl-4-2 gen:57 | Cannot probe (`site/.env` may not be read). Runtime check present: an unlisted key stops with `decision: needed`. OK. |
| L1-L5, L7-L11 | PROPOSED-PROBED | per section A | Re-probed where facts changed (rows 16-18, 31-33) |
| L6 | **PROPOSED-UNPROBED** | psl-4-2 gen:57 | Cannot probe (`.env`). Runtime: the fail-closed message on the real run. There is no unit test for the new attribute (R2-L5). Flagged by a runtime check. OK. |

**Result:** no unprobed adoption is left unflagged, so there is no Medium under the "unflagged" rule. Two adoptions carry wrong content and are raised below on their own:
- H11: the runtime check cannot pass (R2-H1).
- M4: its round-1 probe was wrong (R2-M2).

---

## D. New findings (changed hunks only)

### High

**R2-H1 (psl-4-1's free-only clone check cannot pass, because the stage holds index bytes and has no `README.md`).**
- **Where:**
  - psl-4-1 generator:129 (Step 5.7) and :158 (`free_only_clone:`);
  - psl-4-1 evaluator:35 (2e3) and :85;
  - psl-4-1 documentation:12 ("both suites green in a clone").
- **Problem 1: the stage carries none of this task's sweep changes.** The kept stage is copied from the index (generator:77), so it holds the committed versions of everything this task edits:
  - `scripts/check-prefix-sweep.mjs`, its test and `scripts/prefix-rename/allowlist.yaml`: no optional-roots constant, no skip and no moved anchor;
  - any skip guard Step 5.7 adds to another test (Step 5.7 can never observe its own fix).
- **Problem 2: `README.md` is missing.** The stage has no `README.md`, because its derived source `release-source/README.md` is untracked in this task: the expected warning at generator:123 and evaluator:31. But `README.md` is a `DOMAIN_ROOTS` entry (`check-prefix-sweep.mjs:96-133`) and not in the optional list.
- **Effect:** `npm run check:prefix` in the throwaway repo exits 2 ("no tracked file: pro, site/…-pro, operations, README.md"), even after the tolerance lands. The real-tree test (`:432`) and the anchor test (`:521` reads `README.md`) fail. The generator would loop, or "fix" it outside its rules.
- **Fix:** pick one and state it in generator Step 5.7, evaluator 2e3 and the headers.
  - **(a) Overlay the uncommitted changes in the throwaway repo.** Before `git -C <stage> add -A`, `cp` into the stage the working-tree bytes of every path `git diff --name-only` lists in the monorepo that the manifest classifies `include`. Expected: `scripts/check-prefix-sweep.mjs`, its test, `scripts/prefix-rename/allowlist.yaml`, `package.json`, `.context/praxis/config/commands.json` and any skip-guarded test. Then write `README.md` from the working-tree `release-source/README.md`, as the transform will once it is committed. List the overlaid paths in the handoff and the evaluator's record, and say the overlay exists only in the throwaway repo. The index-only proof (2d) still runs on the stage before the overlay.
  - **(b) Move the clone proof to psl-4-2.** psl-4-1 proves the tolerance with its scratch-repo unit tests only, and 2e3 keeps only its code-reading half. psl-4-2 Step 5b (generator:126) becomes the first clone proof, because by then psl-4-1's commit carries the tolerance and the placeholder `README.md`. For this, psl-4-2's boundaries (generator:140) must also allow fixing a defect in psl-4-1's tolerance in `check-prefix-sweep.mjs` and its test.
  - (a) keeps the proof in the task that writes the code and is recommended.

### Medium

**R2-M1 (psl-4-2's own sweep edit is neither proven in its clone nor editable in its test).**
- **Where:** psl-4-2 generator:99-101, :126, :140; documentation:27; evaluator:16-17; psl-4-3 generator:39.
- **Problem 1: the clone runs psl-4-1's sweep, not psl-4-2's.** Step 5b runs the suites in `clone_dir`, which is built from index bytes: psl-4-1's committed sweep, without psl-4-2's uncommitted `release-source` addition to `DOMAIN_ROOTS` and the optional list. The first run of psl-4-2's change in a free-only tree is psl-4-3's clean-clone run (generator:82). psl-4-3's boundaries cannot fix `scripts/`, so a slip (for example, adding the root but not the optional entry, which gives exit 2 in every clone) would stop psl-4-3 with `decision: needed`. psl-4-3 generator:39 says "psl-4-2 proved it in its kept clone", which overstates what Step 5b proves.
- **Problem 2: the test file is outside the boundaries.** psl-4-1 is told to "test each behaviour", and its evaluator asserts "the optional roots are exactly …". A test pinning the optional list is likely, but psl-4-2's boundaries allow `check-prefix-sweep.test.ts` edits only as "a logged skip guard".
- **Fix:**
  - Add `scripts/check-prefix-sweep.test.ts` (the `DOMAIN_ROOTS` and optional-roots expectations, plus new cases) to psl-4-2's boundaries and to documentation:27's staging list.
  - Require two scratch-repo tests in psl-4-2 Step 7: with the Pro plugin absent and `release-source/` absent, the root is skipped and named in the skip line; with the Pro plugin present and `release-source/` absent, exit 2.
  - Either overlay psl-4-2's working-tree `check-prefix-sweep.mjs` and test into a copy of `clone_dir` for Step 5b and evaluator 2b (as in R2-H1 (a)), or say plainly that 5b proves psl-4-1's committed sweep only.
  - Reword psl-4-3 generator:39 to match.

**R2-M2 (`WP_BASE_URL_FREE` is presented as a host prerequisite; it is an optional override).**
- **Where:** psl-4-3 generator:39, :52, :91; evaluator:30 (Phase C requires the README to name it as a prerequisite) and :43; maker-review:24.
- **Problem:** `tests/e2e/shared/site-config.ts:7-13` resolves the free base URL in this order:
  1. `WP_BASE_URL_FREE` if set;
  2. otherwise `WP_HOME` from `docker/free-site/.env`, which the README already has the reader create;
  3. otherwise it throws.

  It is unset on this host. So the public README would carry a false instruction. The gate announcement and `free-stack.sh`'s "second stated limit" would also claim the maker's host provides it, which is false: the run uses the copied `docker/free-site/.env`. This came from round 1's own M4 text, which read line 11 alone.
- **Fix:**
  - In all six places, describe `WP_BASE_URL_FREE` as an optional override, with the default taken from `WP_HOME` in `docker/free-site/.env` (`site-config.ts:11-12`).
  - Drop it from the host-prerequisites list, the second stated limit and the announcement.
  - Change evaluator:30's Phase C clause to "the README names the Traefik network, the `shared_composer_cache` volume and the HTTPS proxy as prerequisites, and describes `WP_BASE_URL_FREE`, if at all, as optional".

### Low

**R2-L1 (stale "dirty-tree refusal").**
- **Where:** psl-4-1 generator:161 (the `For psl-4-2:` list).
- **Problem:** it still says "the publish mode's dirty-tree refusal", against the H10 rule in generator:79 and psl-4-2 generator:88.
- **Fix:** "the publish mode's refusal of staged-but-uncommitted bytes and untracked derived sources, with a warning on working-tree-only changes".

**R2-L2 (step order and a duplicate label in psl-4-2's evaluator).**
- **Where:** psl-4-2 evaluator:17.
- **Problem:** Phase 1 step "2b" uses "step 3's `clone_dir:`" before step 3 runs. Phase 2 also has a "2b" (`:24`).
- **Fix:** renumber it as step 4, after the dry run, and give it a distinct label.

**R2-L3 ("leave both root-owned directories" cannot hold for the in-clone one).**
- **Where:** psl-4-3 maker-review:31 ("leaving the two root-owned worktrees directories"); generator:91 ("leave both").
- **Problem:** `docker/free-site/nginx/worktrees/` lies inside the clone. Its parent is user-owned and it is empty, so deleting the clone removes it. If it were non-empty, the deletion would fail.
- **Fix:** "the in-clone directory goes with the clone (if `rm` fails with EACCES, record it and leave it); `wp-component-editor-worktrees` beside the clone is left and recorded".

**R2-L4 (where the noreply guard reads `user.email`).**
- **Where:** psl-4-2 generator:56.
- **Problem:** the read location is unspecified. In the same script, the stage gets a LOCAL throwaway identity (`rehearsal@example.invalid`, generator:75). A read through `git -C <stage>` after that would fail closed falsely.
- **Fix:** "read with `git -C REPO_ROOT config user.email` (package-free's `git()`), before staging".

**R2-L5 (a new fail-closed attribute without a mutant).**
- **Where:** psl-4-2 generator:57 vs the Step 7 privacy list.
- **Problem:** `FREEMIUS_PRO_SECRET_KEY` absent or empty is a new fail-closed rule with no test. The lesson `one-mutant-per-asserted-attribute` applies.
- **Fix:** add "`FREEMIUS_PRO_SECRET_KEY` absent; empty" to the fail-closed cases.

**R2-L6 (the anchor test must not import excluded code).**
- **Where:** psl-4-1 generator:28 ("Enumerate the anchors with the manifest's classifier").
- **Problem:** `scripts/export-source.*` is excluded from the export. A test that imports the classifier to decide which anchors to skip would itself fail in a clone.
- **Fix:** add "use the classifier at authoring time only; the test decides a skip from the anchor file's absence (and the Pro plugin's absence), never by importing `export-source`".

**R2-L7 (warning names differ between tasks).**
- **Where:** psl-4-4 generator:27 and evaluator:13.
- **Problem:** both expect "the working-tree WARNING" from the **dry run**. psl-4-1 defines the dry run's line as the dirty-tree `WARNING: … not from a clean commit` (generator:79). Only psl-4-2's publish mode has a "working-tree WARNING". An evaluator matching literally could misjudge.
- **Fix:** name it "the dirty-tree WARNING naming only `handoffs/index.yaml`", or have psl-4-2 rename the dry-run line to match and say so.

### Cross-task consistency checks requested (no further finding)

- **Dry-run warning, publish rule, Block A and execute** are consistent after H10:
  - psl-4-1 gen:79;
  - psl-4-2 gen:88 and eval:76;
  - psl-4-3 Blocks A and D (gen:61, :64);
  - psl-4-4 gen:27, eval:13 and execute:27.
- **`release-source` optional-root timing** is sound:
  - not a root in psl-4-1;
  - root plus optional in psl-4-2, where `release-source/README.md` is tracked from psl-4-1's commit;
  - skipped in clones;
  - strict in the monorepo, where the Pro plugin is present, and satisfied there.
- **The stage as a git repo in both tasks.** psl-4-1's manual `git init` (5.7) applies to psl-4-1's script, which does not init. psl-4-2's script commits in place. They are different runs and do not conflict. psl-4-1's check does not fail on `release-source` (not yet a root); it fails on `README.md` and the index-only bytes (R2-H1).
- **Tolerance keyed on the Pro plugin main file.** In the monorepo the file exists, so the sweep stays strict and evaluator:18's "no skip line" holds.
- **Header-line names** are consistent:
  - psl-4-1: `free_only_clone` in both prompts; `new_files_sweep`, `tracked_ignored` in the generator;
  - psl-4-2: `clone_suites` in both prompts; `publish_mode_refusal`, `new_files_sweep` in the generator;
  - psl-4-3: `worktrees_dirs`.
  - No stale `worktrees_dir` or `publish_mode_dirty_refusal` remains.
- **YAML** is valid (row 36).

---

## E. Fact rows for every new finding's fix text

| Finding | Fix text | Probe | Mark |
|---|---|---|---|
| R2-H1 (a) | Overlay the working-tree bytes of the included paths from `git diff --name-only`, plus `README.md` from `release-source/README.md`, into the throwaway repo before `add -A` | Index-only staging (gen:77); `README.md` in `DOMAIN_ROOTS` (`:96-133`); missing-root rule (`:353-354`); the README transform copies `release-source/README.md` (gen item 2c) | PROPOSED-PROBED (TRUE: the cause and mechanism). PROPOSED-UNPROBED (needs psl-4-1's run to show both suites green on the overlaid tree) |
| R2-H1 (b) | Move the clone proof to psl-4-2 Step 5b; widen psl-4-2's boundaries | psl-4-2's clone carries psl-4-1's committed sweep and placeholder `README.md` (index-only staging after psl-4-1's commit) | PROPOSED-PROBED (TRUE: mechanism) |
| R2-M1 | Add `check-prefix-sweep.test.ts` to psl-4-2's boundaries and staging; two scratch-repo tests; an overlay or a stated limit for 5b; reword psl-4-3 gen:39 | Row 24; `runCheck({root})` accepts a root (`:373`), so scratch-repo tests are feasible | PROPOSED-PROBED (TRUE) |
| R2-M2 | Describe `WP_BASE_URL_FREE` as optional, defaulting to `WP_HOME` from `docker/free-site/.env`; drop it from the prerequisites and the limit | `site-config.ts:7-13`; unset in this shell | PROPOSED-PROBED (TRUE) |
| R2-L1 | Replace "dirty-tree refusal" with the H10 wording | psl-4-2 gen:88 text | PROPOSED-PROBED (TRUE) |
| R2-L2 | Renumber eval step 2b after step 3 | psl-4-2 evaluator:16-18, :24 | PROPOSED-PROBED (TRUE) |
| R2-L3 | The in-clone directory is deleted with the clone; the sibling one is left | `stat` of `docker/free-site/nginx` → `tom 755`; the monorepo's `nginx/worktrees` lists empty | PROPOSED-PROBED (TRUE). Whether Docker leaves it empty inside the clone is PROPOSED-UNPROBED (needs the gate run; the fix text covers both cases) |
| R2-L4 | Read `user.email` via `git -C REPO_ROOT` before staging | package-free `git()` uses `-C REPO_ROOT` (round-1 row 6); throwaway identity at psl-4-2 gen:75 | PROPOSED-PROBED (TRUE) |
| R2-L5 | Add the `FREEMIUS_PRO_SECRET_KEY` absent and empty mutants | psl-4-2 gen:57 vs the Step 7 list (`:108`) | PROPOSED-PROBED (TRUE) |
| R2-L6 | The anchor test keys its skip on absence, never imports `export-source` | `export-source*` excluded (psl-4-1 gen:62) | PROPOSED-PROBED (TRUE) |
| R2-L7 | Rename the expected dry-run warning, or align psl-4-2's line name | psl-4-1 gen:79 (dry-run line text) vs psl-4-2 gen:88 | PROPOSED-PROBED (TRUE) |
| H7 (carried) | maker-review:28: `curl -k -sS -o /dev/null -w '%{http_code}\n' "https://$(jq -r '.wordpress.free.domain' .context/praxis/config/commands.json)/"` and name the expired certificate; correct psl-4-3 manifest:18 and task-creation-result.md | Row 31 (`-k` → 200; plain → 000) | PROPOSED-PROBED (TRUE) |

---

## F. Open counts and recommendation

| Severity | New | Carried | Total open |
|---|---|---|---|
| High | 1 (R2-H1) | 1 UNRESOLVED (H7) | **2** |
| Medium | 2 (R2-M1, R2-M2) | 0 | **2** |
| Low | 7 (R2-L1 to R2-L7) | 0 | **7** |

H11 is REGRESSED and counted once, as R2-H1. M4 is REGRESSED and counted once, as R2-M2.

**Recommendation: REQUEST_CHANGES.** All four are prompt-text edits; none needs a new maker decision.
- **H7:** a one-line edit at psl-4-3 maker-review:28, plus correcting the manifest and result claims.
- **R2-H1:** pick (a) or (b) in psl-4-1 Step 5.7 and evaluator 2e3. (a) is recommended.
- **R2-M1:** widen psl-4-2's test boundary and add the two scratch-repo cases.
- **R2-M2:** reword the `WP_BASE_URL_FREE` mentions in psl-4-3.

Once these four are applied, the remaining Lows can stand as reviewer notes.
