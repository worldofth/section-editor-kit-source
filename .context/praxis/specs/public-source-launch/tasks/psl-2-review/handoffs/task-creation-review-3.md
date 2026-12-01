# Task-creation review, round 3 (delta): Phase 2 "Prefix rename" (`public-source-launch`)

**How to read the citations.** Paths are relative to `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/<id>/`. The letter codes are the same as rounds 1 and 2:
- `G` = generator prompt
- `E` = evaluator prompt
- `D` = documentation prompt
- `M` = manifest
- `TCR` = task-creation-result
- `R` = psl-2-review's review prompt
- `FREE` = `site/web/app/plugins/section-editor-kit`

Line numbers are for the current files. Every check was read-only, on 2026-11-25. Scope: the 402-line diff `r2.diff`, plus the files around it where needed.

## Prior-finding verification

| ID | Status | Evidence (file:line) |
|---|---|---|
| R2-H1 | RESOLVED | 2-7 E:47 (read every pass; V is vendor-inclusive; A and A_repo `empty`; 37/7/17/5 split), E:49-55 (first-party rule, per-pass `node -e` with `path_forms`, "an empty pass is not evidence"), E:57 (the plant is read in V and V_repo at minimum), E:58 (real run: first-party in any pass); 2-7 G:31; R:78; 2-7 M:19, TCR:44; review M:20, TCR:45. The probe prints exactly what the prompt says (fact 1). Smaller problems in the new text: R3-M2, R3-L2, R3-L3, R3-L4. |
| R2-H2 | RESOLVED | 2-4 G:29 (`DemoDescriptor.php` entry, `versionOption:` / `pageIdOption:`, lines 82-83 and 109-110); 2-4 G:25-27 keeps only `NOTICE_TRANSIENT_PREFIX` and `sek_starter_edit_page_php` under DemoContentHandler; 2-4 TCR:26, TCR:39; 2-4 M:16-17. The live tree matches (facts 10-11). |
| R2-H3 | RESOLVED | R:94 and review D:29 both say three originals (session-006:111, session-006:116, session-007:148) and two re-carries (session-007:144, :146). Matches the register (fact 12). |
| R2-H4 | REGRESSED | 2-2 E:30. The removed-line flood is gone: it now uses `rg '^\+[^+]'`. But the replacement text says "Any renamed sibling form … prints". That is false when the sibling form sits on a line that also carries the new namespace, and psl-2-2 edits such a line (fact 15). The fix also adds a per-file `numstat` balance check that misfires when psl-2-2 adds mapping rows, which 2-2 E:15 allows (fact 17). Both problems come from round 2's own proposed wording. Tracked as R3-H1 and R3-M1. |
| R2-M1 | RESOLVED | 2-1 G:123 requires the exported constants `DOMAIN_ROOTS` and `EXCLUDED_PATHS`, named in `notes.check-prefix`; 2-1 E:39 checks them. 2-2 E:23, 2-3 E:23, 2-4 E:22, 2-5 E:24 and 2-7 E:28 read `DOMAIN_ROOTS`. The `EXCLUDED_PATHS` half of the contract is read by no evaluator: see R3-H2. |
| R2-M2 | RESOLVED | `':(exclude)scripts/prefix-rename/'` is in 2-1 E:27, 2-1 G:79, 2-2 G:74, 2-2 E:24, 2-3 E:23, 2-4 E:22, 2-5 E:24 and 2-7 E:30-32. The pathspec form works (fact 13), and the 44-line count still holds with it (fact 14). |
| R2-L1 | RESOLVED | 2-6 G:27 ("…matches nothing. Write the result into your handoff…"); 2-6 TCR, M:17 |
| R2-L2 | RESOLVED | 2-5 M:11 ("test-pro per the plan's 'Vitest both builds' (not a widening)"), which matches project-plan.md:290 and R:54; 2-5 TCR, M:16 |
| R2-L3 | RESOLVED | 2-7 E:45 and 2-7 M:10 now give the same range: "108-113, assignments on 110-111". The shared range is off by one, because the function's closing brace is on line 114. That error came from round 2's own text and is tracked as R3-L2. |

**Tally: 8 RESOLVED, 0 UNRESOLVED, 1 REGRESSED (R2-H4, tracked once as R3-H1).**

## Live-tree fact table (changed hunks)

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 2-7 | E:52-55 | The per-pass `node -e` prints A 0, A_repo 0, V 66, V_repo 66, K 0, K_repo 0, plus `path_forms` | the exact command from E:52, run read-only against `build/pcp-report.json` | TRUE (also prints `{"A":"empty","A_repo":"empty","V":"relative","V_repo":"relative","K":"relative","K_repo":"relative"}`) |
| 2 | 2-7, review | E:47; R:78; M:19 | A and A_repo are `empty`. The 66 first-party items split as `includes/` 37, main file 7, `starter/` 17, `vendor/section-editor-kit/` 5. K and K_repo have none. | `node` split of the PrefixAllGlobals items per pass by first path segment | TRUE (V and V_repo are identical; 13 more items are under other `vendor/` paths and are excluded; `pass_counts.A.total = 0`) |
| 3 | 2-7, review | E:47, E:58; G:31; R:78 | Pass V is vendor-inclusive and scans the whole artifact, not only `vendor/` | plugin-check.sh:31-33 (the mu-plugin drops `vendor` from the ignore list), :533-536 (V uses the same `PC_ARGS_A` as A); the first path segments in V | TRUE (V holds `includes/`, `starter/`, `section-editor-kit.php` and `vendor/`) |
| 4 | 2-7 | E:55 | `scripts/plugin-check.sh`'s `$rel` strips the stock plugin root | plugin-check.sh:579-584, :595, :600, :610 | TRUE for A and V (`$stockPlugin`). `$rel` also strips a leading `./`. K is stripped against `$stubRoot`, not the stock plugin root (R3-L3). |
| 5 | 2-7 | E:55 | The `file` paths are relative in V and K | `path_forms`; a count of `./`-prefixed and non-string `file` values | TRUE (0 `./` paths, 0 non-string `file` values, so `i.file.startsWith` cannot throw today) |
| 6 | 2-7 | E:57 | A plant shows up in V and V_repo at minimum, so V_repo (`--categories=plugin_repo`) carries PrefixAllGlobals | `node` count in V_repo | TRUE (66 in V_repo). Whether the plant itself appears is future state; the probe is carried in E:57. |
| 7 | 2-7 | E:49, E:58; G:31 | First-party = not under `vendor/`, or under `vendor/section-editor-kit/` | plugin-check.sh:599-605 (the script's own third-party rule) | TRUE (same rule) |
| 8 | 2-7 | E:45; M:10 | The function spans lines 108-113; the assignments are on 110-111 | `rg -n '' Prefixing_Check.php \| sed -n 106,116p` | IMPRECISE: the assignments on 110-111 are TRUE (that is the part the claim rests on), but the closing brace is on 114, so the function spans 108-114 (R3-L2) |
| 9 | 2-7 | E:55 | For an `empty` pass, "read the script and the pass output" | plugin-check.sh:53 (`HELP="$STOCK/pcp-h"`), :241 (helpers "removed with $STOCK by teardown"), :521 (`.raw`, `.err` and `.rc` written under `$PCP_H`), :706 (only `report.json` is copied out); report keys | NOT AVAILABLE: per-pass raw output and exit codes are torn down, and the report has no per-pass rc (R3-M2) |
| 10 | 2-4 | G:29; M:17 | `DemoDescriptor.php` lines 82-83 and 109-110 hold the four options as `versionOption:` / `pageIdOption:` arguments | `sed -n '80,84p;107,111p' FREE/includes/DemoDescriptor.php` | TRUE (82 `sek_demo_content_version`, 83 `sek_demo_content_page_id`, 109 `sek_starter_demo_version`, 110 `sek_starter_demo_page_id`) |
| 11 | 2-4 | G:25-27; TCR:26 | DemoContentHandler.php holds none of the four options | `rg -n -F -e … FREE/includes/DemoContentHandler.php` | TRUE (rc=1) |
| 12 | review | R:94; D:29; M:20 | Five open tokens: three originals (006:111, 006:116, 007:148) and two re-carries (007:144, 007:146) | `rg -n 'COORDINATION-NOTE \((open\|closed)' progress spec.md`; session-007:138-148 | TRUE (the 007 table lists 006:111 and 006:116 as re-carried; 007:148 `[psl-1-review → psl-5-1]` is new) |
| 13 | 2-1..2-7 | 2-1 E:27, G:79; 2-2 G:74, E:24; 2-3 E:23; 2-4 E:22; 2-5 E:24; 2-7 E:30-32 | `git ls-files -z -- <roots> ':(exclude)scripts/prefix-rename/'` works | `git ls-files -z -- scripts \| tr -cd '\0' \| wc -c` (64) vs `… ':(exclude)scripts/if-pro.mjs'` (63); trailing-slash directory form `':(exclude)scripts/test-fixtures/'` 64→53; `/**` form 64→53 | TRUE |
| 14 | 2-1 | E:27; G:79 | The namespace probe, with the exclusion, returned 44 lines at task creation | `git ls-files -z -- . ':(exclude).context/' ':(exclude)scripts/prefix-rename/' \| xargs -0 rg -n -P 'namespace SEK(Pro)?;' \| wc -l` | TRUE (44: 43 under `site/web`, 1 in `scripts/check-package-pro.test.ts`) |
| 15 | 2-2 | E:30 | `git diff -U0 \| rg '^\+[^+]' \| rg -i 'sek' \| rg -v -F 'SEKEditor'`: "Any renamed sibling form, such as a `SEKEDITOR_…` constant or a `sekeditor_…` function, prints" | Simulated diff: `-MARK_RE='section-editor-kit\|SEK\\\|sek_'` / `+MARK_RE='section-editor-kit\|SEKEditor\\\|sekeditor_'` piped through the command | **FALSE** (prints nothing, rc=1). A sibling form renamed on a line that also carries `SEKEditor` is filtered out. psl-2-2 edits exactly this line (2-2 G:32, G:52: `MARK_RE` keeps psl-2-3's `sek_`), and the smoke PHP lines are similar. See R3-H1. |
| 16 | 2-2 | E:30 | The filter's premises: `^\+[^+]` drops `+++` headers, and `SEKEditor` does not exist in the tree before the rename | string inspection; `git ls-files -z \| xargs -0 rg -l -F SEKEditor \| rg -v '^\.context/'` | TRUE (zero tracked hits outside `.context/`; spec.md:12, :32, :187, :203 give `SEKEditor\` / `SEKEditorPro\`) |
| 17 | 2-2 | E:30 | "each changed file's removed and added line counts match (`git diff --numstat`), since a namespace rename substitutes in place" | free `composer.lock` read (`content-hash` :7, `reference` :205, autoload :213 are single-line values); 2-2 E:15 ("adjusted for any rows this slice added"); `.pot` files are tracked | OVERSTATED: the lock and `.pot` edits are single-line, so they stay balanced. But mapping rows the slice may add (E:15) are pure additions in `scripts/prefix-rename/`, and the unscoped `git diff` also prints their `old:` lines in the Sw5 read (R3-M1). |
| 18 | 2-1 | G:123 ("Every later slice's evaluator reads … its exclusions from `EXCLUDED_PATHS`"); E:39 ("Later evaluators read their independent-sweep roots from these two") | Later evaluators read `EXCLUDED_PATHS` | `rg -n 'EXCLUDED_PATHS' psl-2-*/evaluator/prompt.md psl-2-*/generator/prompt.md` | **FALSE** (only 2-1 G:123 and 2-1 E:39 mention it; all six sweep sites hard-code one `':(exclude)scripts/prefix-rename/'`, and 2-2 E:28 and 2-3 E:24 name only that path as "excluded"). See R3-H2. |
| 19 | 2-2..2-7 | 2-2 E:23; 2-3 E:23; 2-4 E:22; 2-5 E:24; 2-7 E:28 | Each evaluator reads its roots from the exported `DOMAIN_ROOTS` | `rg -n DOMAIN_ROOTS` | TRUE. 2-2 G:74 now says only `<domain roots>`, with no source (R3-L5). Reading a constant by `import()` has no side effect under the repo's main-guard convention (check-package.mjs and check-free-source.mjs end in `import.meta.url === pathToFileURL(process.argv[1]).href`; probe `node -e 'import("./scripts/check-package.mjs").then(m=>console.log(JSON.stringify(m.CLI_RULE_NAMES)))'` printed `["source-parity","freshness"]` only). |
| 20 | 2-1 | G:123; E:39 | `EXCLUDED_PATHS` holds at least `scripts/prefix-rename/` | (future) | UNVERIFIABLE (future state; probe carried in 2-1 E:39) |
| 21 | 2-7, review | G:31; R:78 | The restatements match E:47-58 | read and compare | TRUE |
| 22 | 2-5 | M:11 | test-pro is from the plan, not a widening | project-plan.md:290 ("Vitest both builds") | TRUE |
| 23 | 2-6 | G:27 | The sentence is joined | read | TRUE |
| 24 | all changed | each TCR and M round-2 line | Each TCR and manifest line describes the same change as its prompt hunk | diff read, hunk by hunk | TRUE (2-1, 2-2, 2-3, 2-4, 2-5, 2-6, 2-7 and review all agree) |

**24 facts checked: 18 true, 2 false (15, 18), 1 imprecise (8), 1 overstated (17), 1 not available (9), 1 unverifiable (20).** Under the rule, rows 15 and 18 are High findings. Rows 8, 9 and 17 are written up as Low, Medium and Medium.

## New findings (changed hunks only)

### High

**R3-H1. psl-2-2's Sw5 hides a sibling form renamed on a line that carries the new namespace. This is the regression of R2-H4, and the faulty wording was round 2's own.**
- **Site:** 2-2 E:30. Related: 2-2 M:16, TCR:35.
- **What fails:** `rg -v -F 'SEKEditor'` drops the whole line. So on a line like `plugin-check.sh`'s `MARK_RE='section-editor-kit|SEKEditor\\|sek_'`, renaming psl-2-3's `sek_` to `sekeditor_` prints nothing (probed by simulation, rc=1). The prompt says such a rename "prints, and is a finding". 2-2 G:52 orders the generator to edit exactly this line, and the smoke PHP lines are similar.
- **Mitigation:** E:15's total arithmetic and Sw4's spot checks catch most such renames. They miss a rename inside an allowlisted span, because allowlisted spans are not hits. So the gate is unlikely to pass wrongly; this is High under the false-fact rule.
- **Fix (probed by simulation; it also replaces the `numstat` sentence and closes R3-M1):** replace the Sw5 command and the sentence after it with:

  "Compare removed lines against added lines with the namespace substitution undone:
  ```
  H='^(--- (a/|/dev/null)|\+\+\+ (b/|/dev/null))'; P=(-- . ':(exclude)scripts/prefix-rename/'); diff <(git diff -U0 "${P[@]}" | rg -v "$H" | rg '^-' | cut -c2-) <(git diff -U0 "${P[@]}" | rg -v "$H" | rg '^\+' | cut -c2- | sed -e 's/SEKEditorPro/SEKPro/g' -e 's/SEKEditor/SEK/g')
  ```
  `SEKEditor` has no tracked occurrence before the rename, so reversing it is exact. Every line this prints is a change other than the namespace rename. Read each one. Expected residue is limited to `composer.lock` `reference` / `content-hash` lines and `.pot` lines; anything else, including a sibling form renamed on a namespace line or a line added or removed, is a finding."
- **Simulation result:** the output showed the `sek_` → `sekeditor_` change on the `MARK_RE` line and a pure added line. It stayed aligned on a removed line that begins with `--`.

**R3-H2. psl-2-1 says later evaluators read their exclusions from `EXCLUDED_PATHS`, but none does.**
- **Sites:** 2-1 G:123 and 2-1 E:39 make the claim. The six sweep sites that hard-code the exclusion are 2-2 E:24, 2-3 E:23, 2-4 E:22, 2-5 E:24, 2-7 E:30-32 and 2-2 G:74. The classification lines that name only `scripts/prefix-rename/` as "excluded" are 2-2 E:28 and 2-3 E:24.
- **Impact:** if psl-2-1 puts any second entry in `EXCLUDED_PATHS` (G:123 already names `.context/**` as an excluded class), every slice evaluator reports that entry's files as High "mapping missed a form" findings. That fails safe but costs an iteration. High under the false-fact rule.
- **Fix:** in each of the six sites, replace the literal pathspec with "one `:(exclude)<entry>` per `EXCLUDED_PATHS` entry". Read both constants with:
  ```
  node -e 'import("./scripts/check-prefix-sweep.mjs").then(m=>{for (const p of m.DOMAIN_ROOTS) console.log(p); for (const p of m.EXCLUDED_PATHS) console.log(":(exclude)"+p)})'
  ```
  The import form was probed on `check-package.mjs` (no CLI side effect, thanks to the main guard). The trailing-slash and `/**` exclude forms both work (fact 13). Also change "in an excluded path (`scripts/prefix-rename/`)" to "in an `EXCLUDED_PATHS` entry" at 2-2 E:28 and 2-3 E:24.
  - **Alternative:** narrow 2-1 G:123 and E:39 to "evaluators read `DOMAIN_ROOTS`; `scripts/prefix-rename/` is their only exclusion, so any further `EXCLUDED_PATHS` entry must not overlap `DOMAIN_ROOTS`".

### Medium

**R3-M1. The per-file `numstat` balance check in Sw5 fires on legitimate edits.**
- **Site:** 2-2 E:30 ("confirm that each changed file's removed and added line counts match").
- **Why it misfires:** 2-2 E:15 allows the slice to add mapping rows. Those are pure additions to `scripts/prefix-rename/mapping.yaml` (and probably `reconciliation.md`). The unscoped `git diff` in the first command also prints their `old:` lines, which contain `SEK` but not `SEKEditor`. The lock's changed lines are single-line values (`content-hash` :7, `reference` :205, autoload :213), so the lock stays balanced; the claim fails only for the mapping data.
- **Fix:** adopt R3-H1's replacement. It scopes the diff with `':(exclude)scripts/prefix-rename/'`, and a line imbalance shows up as residue instead of needing a separate `numstat` rule. If the `numstat` sentence is kept, add "except files under `scripts/prefix-rename/` (rows listed in the generator's Deviations)".

**R3-M2. psl-2-7 is told to read "the pass output" for an empty pass, but the harness does not keep it.**
- **Site:** 2-7 E:55 ("read the script and the pass output and say why that pass returned nothing").
- **Why it is not available:** plugin-check.sh:521 writes `<pass>.raw`, `.err` and `.rc` under `$HELP=/tmp/pcp-wp/pcp-h` (:53). Teardown removes them (:241), and only `report.json` is copied out (:706). The report carries `commands` but no per-pass exit code. Also, parse.php (:257) turns both "No errors found" and an unparsable-but-empty run into `[]`.
- **Why the instruction still matters:** today A is empty while V, with the same arguments plus only the vendor filter, holds 37 `includes/` items. The instruction is justified and may surface a Phase 1 harness defect. (V_repo has 0 first-party ERRORs today, so the empty A_repo is not hiding a gated ERROR right now.)
- **Fix (E:55):** "The per-pass raw output and exit code are not kept (plugin-check.sh:521 writes them under `/tmp/pcp-wp`, which teardown removes; only `build/pcp-report.json` survives). Explain an `empty` pass from the script and from `commands.<pass>` in the report. If you cannot, record it as a numbered finding and route a coordination note to have the harness record each pass's exit code. Do not edit `plugin-check.sh` in this task, since that is beyond the rename (rule (e))."

### Low

- **R3-L1.** 2-2 E:30 is missing a full stop: "confirm no sibling-owned form changed Read the added lines…". Make it "…changed. Read…", or let R3-H1's replacement absorb it.
- **R3-L2.** 2-7 E:45 and 2-7 M:10 say "the function spans lines 108-113". The closing brace is on line 114 (`rg -n '' Prefixing_Check.php | sed -n 106,116p`). Use "108-114, with the assignments on 110-111" in both. Round 2 introduced the 113.
- **R3-L3.** 2-7 E:55 says "strip the stock plugin root first, as `$rel` does". For K and K_repo the script strips `$stubRoot` (`/tmp/pcp-sek-core-check/`, plugin-check.sh:610), and `$rel` also strips a leading `./` (:583). Reword: "strip the stock plugin root for A and V and the stub root for K, plus a leading `./`, as `$rel` does (plugin-check.sh:579-584, :610)". An unstripped absolute path counts as first-party, which fails safe, so this is wording only.
- **R3-L4.** 2-7 E:49-55 formatting. The new paragraph, the code fence and the "At task creation it printed…" paragraph start at column 0, between list items 1 and 2. That breaks the ordered list, so steps 2-4 render as a new list. Indent them three spaces. Also, E:47's "At task creation, today's report had" mixes tenses; make it "At task creation, the report had".
- **R3-L5.** 2-2 G:74 changed `<the checker's domain roots>` to `<domain roots>`, which drops the pointer to the source. Write "`<the DOMAIN_ROOTS entries exported by scripts/check-prefix-sweep.mjs>`", with R3-H2's exclusion wording.

## Overall assessment

**Minor issues: close to ready.** All nine round-2 findings were acted on, and eight are fully resolved, with correct live-tree facts:
- the per-pass Plugin Check probe prints exactly the stated counts and `path_forms`;
- pass V is vendor-inclusive (plugin-check.sh:31-33);
- the four options sit at `DemoDescriptor.php:82-83` and `:109-110`;
- the register is three originals and two re-carries;
- the `:(exclude)` pathspec works, and the 44-line count holds with it.

psl-2-7's Plugin Check gate is now pointed at the passes that carry first-party code, so the round-2 gate-correctness risk is closed.

What remains:
- **R3-H1** (the R2-H4 regression) and **R3-H2** are High only under the false-fact rule. Both fail safe or are mostly covered by other checks: E:15's arithmetic and Sw4 for R3-H1; false alarms, not false passes, for R3-H2. Each is a one-paragraph prompt edit with a probed replacement.
- **R3-M1** is absorbed by R3-H1's fix.
- **R3-M2** is a one-sentence clarification.
- The five Lows are wording.

**Open findings (each issue counted once): 2 High (R3-H1, which carries the regressed R2-H4, and R3-H2), 2 Medium (R3-M1, R3-M2), 5 Low (R3-L1 to R3-L5). 0 UNRESOLVED.**
