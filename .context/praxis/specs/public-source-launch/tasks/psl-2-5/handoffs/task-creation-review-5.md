# Task-creation review, round 5 (delta): Phase 2 "Prefix rename" (`public-source-launch`)

**Verdict: APPROVE.** No High or Medium finding is open. All six round-4 findings are resolved and no fact is false. Three new Lows are open, all about wording or records.

**How to read the citations.** Paths are relative to `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/<id>/`. The letter codes are the same as in rounds 1 to 4:
- `G` = generator prompt
- `E` = evaluator prompt
- `D` = documentation prompt
- `M` = manifest
- `TCR` = task-creation-result
- `FREE` = `site/web/app/plugins/section-editor-kit`
- `ST` = `site/web/app/themes/starterkit`
- `REC` = `scripts/prefix-rename/reconciliation.md`
- `CSM` = `scripts/check-prefix-sweep.mjs`
- `PC` = `scripts/plugin-check.sh`

Line numbers are for the current files. Every check was read-only and ran on 2026-11-25 in zsh 5.9.2 at HEAD `7b0dfbfc`. The working tree differs from HEAD only under `.context/`.

**Scope:** the 178-line `r4.diff`. It covers:
- psl-2-2 G and E
- psl-2-3 G and E
- psl-2-5 G and E
- the M and TCR lines for psl-2-2, 2-3, 2-5 and 2-7

The fix text round 4 proposed and the maker accepted is re-checked too. I also searched every psl-2-* prompt for contradictions the R4-M1 change could have created.

## Prior-finding verification

| ID | Status | Evidence (file:line) |
|---|---|---|
| R4-H1 | RESOLVED | 2-2 E:33 is now `P=(-- . ':(exclude)scripts/prefix-rename/' ':(exclude).context/')`. 2-2 E:36 names both excludes as the `EXCLUDED_PATHS` entries. In zsh, `git diff --name-only` on the old pathspec lists 19 files today (all under `.context/`); on the new one it lists 0. The full Sw5 command prints nothing and exits 0 (facts 1-2). 2-2 M:19 and TCR:44 match. |
| R4-H2 | RESOLVED | 2-2 E:36 now says `SEKEditor` occurs only at `CSM:4` and in the mapping's `new:` values. That is true: `mapping.yaml` lines 63, 70, 77, 83, 89, 96, 104 and 424 are all `new:` values, and no mapping row hits `CSM:4` (facts 5-6). The hand-read fallback for `CSM` is present. |
| R4-H3 | RESOLVED | 2-5 G:66 forbids `reconcile.mjs` and gives three hand edits: the line-1123 form line, `allow` 468→467 and `row` 469→470, and a dated sentence. 2-5 E:34 checks exactly that diff. All the facts check (16-19). Residual polish is in R5-L2. |
| R4-M1 | RESOLVED | psl-2-2 now leaves `MARK_RE` alone: G:32 ("psl-2-3's row … leave it"), G:52 and E:58 ("A changed `MARK_RE` is a finding"). E:36's example is now the `SEK_PLUGIN_DIR` smoke line. psl-2-3 G:18, G:29, G:63 and E:45 all say `section-editor-kit\|SEKEditor\\\|sekeditor_` in one edit, which is the row's `new:` value (mapping.yaml:424). No psl-2-* **prompt** still says psl-2-2 changes `MARK_RE` (fact 15). Three older record lines still say so (R5-L1). |
| R4-L1 | RESOLVED | 2-5 G:68 says the lock is already stale (its hash is the `sek/fieldwork` one), records `composer --version`, and allows a `plugin-api-version` change. 2-5 E:34 matches. The facts hold (21-24); the wording is imprecise (R5-L3). |
| R4-L2 | RESOLVED | The 2-7 M:20 round-3 line no longer contains the "'excluded path' classification" clause. M:21 records the fix. |

**Tally: 6 RESOLVED, 0 UNRESOLVED, 0 REGRESSED.**

## Live-tree fact table (changed hunks and accepted fix text)

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 2-2 | E:33 | The Sw5 command with `':(exclude).context/'` runs in zsh | Ran `H=…; P=(…); diff <(…) <(…)` verbatim in zsh 5.9.2 | TRUE (prints nothing today; rc 0) |
| 2 | 2-2 | E:33, E:36 | Excluding `.context/` drops the orchestrator's files and nothing in the domain | `git diff --name-only` with the old P (19, all `.context/`) and the new P (0). `git show --stat 7b0dfbfc` shows the orchestrator touched `psl-2-1/handoffs/index.yaml`, `tasks/index.yaml` and `progress/*`, all under `.context/` | TRUE |
| 3 | 2-2 | E:36 | "The two `:(exclude)` entries are the `EXCLUDED_PATHS` entries" | `CSM:136` `['scripts/prefix-rename/', '.context/']` | TRUE |
| 4 | 2-2 | E:36 | "`.context/` holds the orchestrator's handoff index and the praxis records, outside the rename domain" | `EXCLUDED_PATHS`; `REC:88` ("`.context/` \| excluded by rule"); `listDomainFiles()` (1060 files, none under `.context/`) | TRUE |
| 5 | 2-2 | E:36 | The only tracked `SEKEditor` occurrences outside `.context/` are `CSM:4` and the mapping's `new:` values | `git ls-files -z \| xargs -0 rg -n -F SEKEditor \| rg -v '^\.context/'` | TRUE (`CSM:4`, plus `mapping.yaml` :63, :70, :77, :83, :89, :96, :104, :424, all `new:`) |
| 6 | 2-2 | E:36 | `CSM:4` is "a header comment no mapping row hits" | in-memory `findLineHits` on `CSM:4`; per-slice hit count over all of `CSM` and `check-prefix-sweep.test.ts` | TRUE (`[]`; both files have 0 hits for any slice, so psl-2-2 has no reason to touch them) |
| 7 | 2-2 | E:33 (implied by the exclude) | Excluding `.context/` loses no psl-2-2 check | The `.context/` files psl-2-2 lists (G:34: `lessons/composer-path-repo-install-follows-the-lock.md`, `host-vs-container-path-discipline.md`): `rg -n -i sek` | TRUE (only `packages/sek-core` and `package-free` mentions, no psl-2-2 form). Informational: G:34 lists two files with nothing for this slice. That text is unchanged and was not reviewed. |
| 8 | 2-2 | E:36 | `PC` holds the smoke line `new \SEK\StarterInstaller($themeDir, SEK_PLUGIN_DIR . 'starter', …)` | `rg -n SEK_PLUGIN_DIR PC` | TRUE (`PC:338`, ending `get_stylesheet_directory());`) |
| 9 | 2-2 | E:36 | `SEK_PLUGIN_DIR` is psl-2-3's constant | `mapping.yaml:289-294` (`const-sek-plugin-dir`, `assigned_task: psl-2-3`); `findLineHits(PC:338)` | TRUE (`[ns-sek psl-2-2, const-sek-plugin-dir psl-2-3]`; after the namespace edit only `[const-sek-plugin-dir psl-2-3]` remains) |
| 10 | 2-2 | E:33, E:36 | Sw5 prints that example when the constant is renamed, and prints nothing for a namespace-only edit | Ran the Sw5 `sed` reversal on `PC:338` with `\SEK\`→`\SEKEditor\` (diff rc 0), then also with `SEK_PLUGIN_DIR`→`SEKEDITOR_PLUGIN_DIR` (diff rc 1, prints the line) | TRUE (the reversal is case-sensitive, so `SEKEDITOR_` is never undone) |
| 11 | 2-2 | G:32, G:52 | Row `tooling-plugin-check-mark-re` (psl-2-3) matches the whole span and wins over `ns-sek` by length, so `--slice psl-2-2` does not count it | `mapping.yaml:422-429`; `findLineHits(PC:62)` | TRUE (`[tooling-plugin-check-mark-re psl-2-3]` only) |
| 12 | 2-2 | G:52, E:58 | Until psl-2-3, `MARK_RE`'s `section-editor-kit` alternative still attributes path-bearing debug lines | `PC:62`; `classify()` `PC:431-449` | TRUE. Also, an unmatched line that is in neither the baseline set nor the deactivated set still goes to `.artifact` (:447-448), so leaving `MARK_RE` for psl-2-3 does not let Plugin Check pass a broken artifact. |
| 13 | 2-2 | E:58 | A changed `MARK_RE` is boundary bleed | `findLineHits` on a namespace-only edit of `PC:62` | TRUE (the hit moves to `prose-bare-sek-underscore` psl-2-6, as in round 4 fact 32) |
| 14 | 2-3 | G:29, G:63, E:45 | `MARK_RE` becomes `section-editor-kit\|SEKEditor\\\|sekeditor_` in one edit | `mapping.yaml:424` `new:` | TRUE |
| 15 | all | every psl-2-* prompt | No prompt still says psl-2-2 changes `MARK_RE` (or that psl-2-3 changes only its `sek_` alternative) | `rg -n 'MARK_RE'` and `rg -n -i 'namespace alternative\|sek_ alternative'` over `psl-2-*`, excluding review files | TRUE for prompts (2-2 G:32, G:52, E:58; 2-3 G:18, G:29, G:63, E:45; nothing in 2-4, 2-5, 2-6, 2-7 or review). **IMPRECISE in records:** 2-2 M:10, 2-2 TCR:17 (the "Prompt design choices" body) and 2-3 M:11 still describe the old split. See R5-L1. |
| 16 | 2-5 | G:66 | Mid-phase, `reconcile.mjs` reports renamed forms as UNRESOLVED, exits 1, and overwrites the baseline tables | `reconcile.mjs:269-279` (recomputes the baseline from the live checker), :354-363 (writes the Baseline table), :380-382 (`writeFileSync`, then returns 1 on any unresolved); round 4 fact 15 (31 UNRESOLVED at HEAD) | TRUE |
| 17 | 2-5 | G:66 | psl-2-1's checker and test files were untracked when `reconcile.mjs` ran | `REC:3` (HEAD `cd3116fe`); `git ls-tree -r --name-only cd3116fe -- scripts \| rg prefix` (empty); `git log --diff-filter=A` → `7b0dfbfc` | TRUE |
| 18 | 2-5 | G:66, E:34 | `REC:1123` is the `` `sek/starterkit` `` form line with `allow:starterkit-composer-name` | `sed -n 1123p`; `rg -n 'sek/starterkit\|starterkit-composer-name' REC` | TRUE (the only line holding either string) |
| 19 | 2-5 | G:66, E:34 | Summary `allow` 468 → 467 and `row` 469 → 470 | `REC:94`, `REC:96`; `rg -c '\| allow:'` = 468 and `rg -c '\| row:'` = 469; the summary counts lines per disposition kind (`reconcile.mjs:284-290`) | TRUE |
| 20 | 2-5 | G:66, E:34 ("nothing else") | After the three edits, the rest of `REC` stays consistent | read `REC:1-115`, :1427 | IMPRECISE. The enumeration figures do not change: forms, occurrences, "Residue at generation: 0" and `verified-absent` 2. But two parts go wrong. `REC:3` still says "Do not edit by hand … regenerate". And the "Checker hits (baseline)" column (theme-starterkit 118, sum 3738) and the Baseline table (full 3738 / 3823, `--slice psl-2-5` 1325 / 1342) were measured before the row existed, and nothing says so. Sw6's "nothing else" stops the generator from reconciling either. See R5-L2. |
| 21 | 2-5 | G:68 | The lock's `content-hash` is the hash of the theme's earlier `sek/fieldwork` composer.json | Recomputed Composer's content hash in node: the lock has `44f64726…` (`ST/composer.lock:7`); the current json gives `4ff10c15…`; the same json with `name: sek/fieldwork` gives `44f64726…`; with `sekeditor/starterkit` it gives `f7e05e71…` | TRUE |
| 22 | 2-5 | G:68 | "The theme was renamed without a lock refresh" | `git log --follow -- ST/composer.lock` (last content change `d798694e`); `git diff --stat -M a309c5e4^ a309c5e4` (lock renamed with 0 lines changed, composer.json 4 lines) | TRUE |
| 23 | 2-5 | G:68 | `composer validate` reports the lock out of date before the rename | follows from fact 21 (the stored hash does not match the computed one) | TRUE (derived; the exact message needs a container run) |
| 24 | 2-5 | G:68, E:34 | `plugin-api-version` may change "if the container's Composer differs from the lock's 2.9.0" | `ST/composer.lock:6536` `"plugin-api-version": "2.9.0"` | TRUE value, IMPRECISE wording: 2.9.0 is Composer's plugin-API version, not the release that `composer --version` prints. See R5-L3. |
| 25 | 2-5 | G:68 | The container's Composer version | needs `docker compose … exec php-cli composer --version` (the stack is down) | UNVERIFIABLE (state-changing run). Probe carried: G:68 tells the generator to record `composer --version`. |
| 26 | 2-5 | E:34 | After the hand edit, `git diff -- REC` shows exactly the form line, the two counts and the dated note | future state | UNVERIFIABLE (future state; probe carried in E:34) |
| 27 | 2-2, 2-3, 2-5, 2-7 | 2-2 M:19, TCR:43-45; 2-3 M:20, TCR:40-41; 2-5 M:18, TCR:46-48; 2-7 M:20-21 | Each round-4 record line describes the same change as its prompt hunk | compared hunk by hunk | TRUE (2-7 TCR has no round-4 entry, which is correct: R4-L2 was a manifest-only fix and TCR:49 was already accurate) |
| 28 | fix text | R5-L2 fix | Under the new contract the row adds exactly one domain hit (`ST/composer.json:2`), and none in docs-site | in-memory `findLineHits` with the rule filtered out and the row compiled by `compileMapping` (now `[]`; after `[theme-starterkit-composer-name psl-2-5]`); the file is in `listDomainFiles()`; `cd docs-site && git ls-files -z \| xargs -0 rg -c -F sek/starterkit` (no hits) | TRUE |

**28 facts checked: 23 true, 0 false, 3 imprecise (15, 20, 24), 2 unverifiable (25, 26, both with their probes carried).** No row is FALSE, so there is no High. Rows 15, 20 and 24 are written up as Lows.

## New findings (changed hunks only)

### High

None.

### Medium

None.

### Low

- **R5-L1. Three older record lines still describe the reversed `MARK_RE` split, and one psl-2-5 line still says the reconciliation is regenerated.**
  - **Sites:**
    - 2-2 M:10 ("so its namespace alternative moves in this slice … psl-2-3 keeps the sek_ alternative")
    - 2-2 TCR:17, the "Prompt design choices" body ("Its namespace alternative therefore moves in this slice, not psl-2-3")
    - 2-3 M:11 ("MARK_RE's sek_ alternative (psl-2-2 moved the namespace alternative)")
    - 2-5 M:17 and TCR:44 ("regenerates reconciliation.md" / "the reconciliation regenerated")
  - **What fails:** Step R3 requires the TCR to "stay in sync with the actual authored content". psl-2-review (review/prompt.md:39) loads these manifests and TCRs. The round-4 lines appended below them (2-2 TCR:45 "This reverses the round-1 decision", 2-3 M:20, 2-5 TCR:47) do correct them, so a careful reader resolves it. No prompt is affected.
  - **Fix:**
    - Rewrite 2-2 TCR:17's first two sentences to the current design: "`MARK_RE` is left to psl-2-3, whose row `tooling-plugin-check-mark-re` renames the whole span (round 4, R4-M1)."
    - Append " (superseded at round 4: R4-M1)" to 2-2 M:10 and 2-3 M:11.
    - Append " (superseded at round 4: R4-H3, hand edit)" to 2-5 M:17 and TCR:44.

- **R5-L2. The `REC` hand edit leaves the file's own header and its pre-row baseline numbers unexplained, and Sw6's "nothing else" forbids the generator from addressing them.**
  - **Sites:** 2-5 G:66 ("add one dated sentence under the summary") and 2-5 E:34 ("… and one dated note; nothing else").
  - **What fails (facts 20, 28):**
    - `REC:3` reads "Do not edit by hand: change `mapping.yaml` or `allowlist.yaml` and regenerate". The generator is told to do exactly that hand edit.
    - After the row is added, the per-stratum "Checker hits (baseline)" (theme-starterkit 118, sum 3738) and the Baseline table were all measured before the row existed. Under the new contract each reads one lower: full domain 3738 and 3823, `--slice psl-2-5` 1325 and 1342.
    - A generator that annotates `REC:3` or the tables to keep the record honest trips Sw6. One that does not leaves an unexplained discrepancy for psl-2-7 and psl-2-review to puzzle over.
    - The evaluator arithmetic is unaffected: 2-5 E:15 takes its baseline from psl-2-1's progress session and adjusts through the `pre_approved` deviation.
  - **Fix (probed, fact 28):** in 2-5 G:66, prescribe the dated sentence's content: "Hand-edited by psl-2-5 on <date> for the maker decision of 2026-11-25 (`reconcile.mjs` is not rerun mid-phase; see psl-2-5's deviation). The per-stratum checker hits and the Baseline table are psl-2-1's, taken before row `theme-starterkit-composer-name`; under the current contract theme-starterkit, the full domain and `--slice psl-2-5` (with and without `--include-docs`) each read one more." In E:34, say the dated note "states the hand edit and the pre-row baseline". `REC:3` stays unedited, so "nothing else" still holds.
  - While there: G:66 says "Record the hand edit in the deviation" two sentences before it introduces the deviation ("Record the row as a deviation …"). Say "in the row's deviation (below)".

- **R5-L3. The `plugin-api-version` allowance compares a Composer release with a plugin-API version.**
  - **Sites:** 2-5 G:68 ("plus `plugin-api-version` if the container's Composer differs from the lock's 2.9.0") and E:34 ("plus `plugin-api-version` if the generator recorded a different container Composer").
  - **What fails (fact 24):** `ST/composer.lock:6536`'s 2.9.0 is Composer's plugin-API version. `composer --version` prints the release number, and several releases can share one plugin-API version. A recorded "Composer version 2.9.x" would read as "differs" or "same" depending on the reader. This fails safe, because it only widens an allowed line.
  - **Fix:**
    - G:68: "plus the `plugin-api-version` line (Composer's plugin-API version, 2.9.0 in the lock; it changes when the container's Composer has a different plugin API), with `composer --version` recorded".
    - E:34: "plus a `plugin-api-version` line, if the generator recorded the container's `composer --version`".

## Overall assessment

**Ready for execution.** All six round-4 findings are resolved, and no changed hunk asserts a false fact.
- **Sw5 now works.** The `.context/` exclusion runs in zsh and removes exactly the orchestrator's files (19 → 0 today). The restated `SEKEditor` premise is true line for line. The new smoke-line example is real (`PC:338`), is split correctly between `ns-sek` (psl-2-2) and `const-sek-plugin-dir` (psl-2-3), and is caught by the reversed diff, which was simulated on that line.
- **`MARK_RE` ownership is consistent in every psl-2-* prompt:** psl-2-2 leaves it, and psl-2-3 renames the whole span to the mapping's `new:` value. Leaving it to psl-2-3 does not weaken Plugin Check in psl-2-2, because `classify()` sends unmatched non-baseline lines to `.artifact` anyway.
- **psl-2-5's hand edit of `REC` names the right line and the right counts.** The lock facts (stale `sek/fieldwork` hash, plugin-API version 2.9.0) were re-proven by recomputing the hash.

What remains is three Lows:
- R5-L1: stale record lines in manifests and TCRs
- R5-L2: what the dated `REC` note should say
- R5-L3: `plugin-api-version` wording

**Open findings (each issue counted once): 0 High, 0 Medium, 3 Low (R5-L1, R5-L2, R5-L3). 0 UNRESOLVED from round 4. Recommendation under the Step R2 stop rule: APPROVE.**

Under the stop rule, R5-L2 and R5-L3 go into psl-2-5's generator prompt as `## Reviewer notes (Low)` citing this round file. R5-L1 is a records-only edit to the manifests and TCRs, which the orchestrator can apply without another round.
