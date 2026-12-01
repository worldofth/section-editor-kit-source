# Task-creation review, round 4 (delta): Phase 2 "Prefix rename" (`public-source-launch`)

**How to read the citations.** Paths are relative to `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/<id>/`. The letter codes are the same as rounds 1 to 3:
- `G` = generator prompt
- `E` = evaluator prompt
- `D` = documentation prompt
- `M` = manifest
- `TCR` = task-creation-result
- `FREE` = `site/web/app/plugins/section-editor-kit`
- `ST` = `site/web/app/themes/starterkit`
- `REC` = `scripts/prefix-rename/reconciliation.md`

Line numbers are for the current files. Every check was read-only and was run on 2026-11-25 in zsh at HEAD `7b0dfbfc` (psl-2-1 passed). **Scope:** the 250-line `r3.diff` (psl-2-2, 2-3, 2-4, 2-5 and 2-7: prompts, manifests and TCRs), plus psl-2-1's real output, which can now be checked against the tree. psl-2-1's prompts are no longer reviewed.

## Prior-finding verification

| ID | Status | Evidence (file:line) |
|---|---|---|
| R3-H1 | REGRESSED | 2-2 E:30-36. The sibling-on-a-namespace-line blind spot is closed: Sw5 now diffs removed lines against added lines with `SEKEditor` reversed, which is round 3's probed text. But that diff is no longer filtered to `sek` lines, and its pathspec `.` still includes `.context/`. The orchestrator appends tracked entries to `psl-2-2/handoffs/index.yaml` before the evaluator runs, so Sw5 prints those lines, and E:36 classes any such residue as a finding (fact 8). Tracked as R4-H1. The same paragraph's premise "`SEKEditor` has no tracked occurrence" stopped being true when psl-2-1 committed (fact 7). Tracked as R4-H2. |
| R3-H2 | RESOLVED (psl-2-1 half SUPERSEDED) | The six slice sweep sites now read both constants through the `node -e` import: 2-2 E:23-24, 2-2 G:74, 2-3 E:23, 2-4 E:22, 2-5 E:24 and 2-7 E:28-32. The "excluded path" classification now names `EXCLUDED_PATHS` entries: 2-2 E:28, 2-3 E:24, 2-4 E:23 and 2-5 E:28. The pipeline yields the same 1060 files as the checker's own `listDomainFiles()` (fact 1). The psl-2-1 sites (G:123, E:39) are moot because psl-2-1 has executed. Its real `EXCLUDED_PATHS` carries `.context/` as a second entry, so the predicted false alarms were real, and the fix now prevents them. |
| R3-M1 | RESOLVED | 2-2 E:30-36. The `numstat` sentence is gone. The diff is scoped with `':(exclude)scripts/prefix-rename/'`, and E:36 sends the evaluator to the generator's Deviations for added mapping rows (fact 10). |
| R3-M2 | RESOLVED | 2-7 E:55 says the per-pass raw output and rc are torn down, says to explain an empty pass from the script and `commands.<pass>`, and otherwise requires a finding plus a coordination note, with `plugin-check.sh` left unedited (facts 25-26). |
| R3-L1 | RESOLVED | 2-2 E:30 ("…confirm no sibling-owned form changed. Then compare…"). |
| R3-L2 | RESOLVED | 2-7 E:45 and 2-7 M:10 both say "108-114, assignments on 110-111" (fact 23). |
| R3-L3 | RESOLVED | 2-7 E:55: "strip the stock plugin root for A and V and the stub root for K, plus a leading `./` … (plugin-check.sh:579-584, :610)" (fact 24). |
| R3-L4 | RESOLVED | 2-7 E:47-55. The paragraphs and the code fence are indented three spaces, so list item 1 continues to E:55 and item 2 is at E:56. "At task creation, the report had" (E:47). |
| R3-L5 | RESOLVED | 2-2 G:74 names `DOMAIN_ROOTS` and `EXCLUDED_PATHS` in `scripts/check-prefix-sweep.mjs` as its source. |

**Tally: 7 RESOLVED, 1 RESOLVED with its psl-2-1 half SUPERSEDED (R3-H2), 1 REGRESSED (R3-H1, tracked as R4-H1), 0 UNRESOLVED.**

## Live-tree fact table (changed hunks and fix text)

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 2-2, 2-3, 2-4, 2-5, 2-7 | 2-2 E:24, G:74; 2-3 E:23; 2-4 E:22; 2-5 E:24; 2-7 E:30-32 | `node -e 'import(…).then(m=>process.stdout.write([...DOMAIN_ROOTS, ...EXCLUDED_PATHS.map(":(exclude)"+p)].join("\0")+"\0"))' \| xargs -0 git ls-files -z -- \| xargs -0 rg …` works in zsh and lists the domain files | Ran it in zsh and counted NULs. Compared with `m.listDomainFiles()`. | TRUE (1060 files both ways; the last two args printed are `:(exclude)scripts/prefix-rename/` and `:(exclude).context/`) |
| 2 | 2-2, 2-7 | 2-2 G:74; 2-7 E:31 | The namespace probe over that file set prints `namespace SEK(Pro)?;` lines (expected to print nothing after psl-2-2) | the same pipeline with `rg -n -P 'namespace SEK(Pro)?;' \| wc -l` | TRUE (44 today, as at task creation) |
| 3 | all five | 2-2 E:24; 2-3 E:23; 2-4 E:23; 2-5 E:24; 2-7 E:28 | The import has no side effect, because the CLI runs only behind the main guard | check-prefix-sweep.mjs:456 (`if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)`); the `node -e` output | TRUE (`process.argv[1]` is undefined under `-e`; only the pathspec list printed) |
| 4 | all five | as row 1 | `DOMAIN_ROOTS` and `EXCLUDED_PATHS` are exported | `node -e '…console.log(m.DOMAIN_ROOTS.length, JSON.stringify(m.EXCLUDED_PATHS))'` | TRUE (36; `["scripts/prefix-rename/",".context/"]`, check-prefix-sweep.mjs:96, :136) |
| 5 | 2-2, 2-3, 2-4, 2-5 | 2-2 E:28; 2-3 E:24; 2-4 E:23; 2-5 E:28 | "a hit in an `EXCLUDED_PATHS` entry … fine" | follows from row 1 (excluded entries are never listed) | TRUE (an empty class by construction; harmless) |
| 6 | 2-2 | E:33 | The Sw5 `H=…; P=(…); diff <(…) <(…)` command runs in zsh | ran it in zsh on today's tree | TRUE (zsh array and process substitution work; it printed 88 lines today, all from the uncommitted `.context/` task-creation edits) |
| 7 | 2-2 | E:36 | "`SEKEditor` has no tracked occurrence before the rename, so reversing it is exact" | `git ls-files -z \| xargs -0 rg -c -F SEKEditor \| rg -v '^\.context/'` | **FALSE** (actual: `scripts/check-prefix-sweep.mjs:4` (1) and `scripts/prefix-rename/mapping.yaml` (8), both from psl-2-1's commit `7b0dfbfc`). The reversal is still exact for psl-2-2: the mapping is excluded, and `findLineHits` on check-prefix-sweep.mjs:4 returns `[]`, so no psl-2-2 row edits that line. See R4-H2. |
| 8 | 2-2 | E:33, E:36 | "Expected residue is limited to `composer.lock` `reference` / `content-hash` lines and `.pot` lines; anything else … or a line added or removed, is a finding" | The pathspec `-- . ':(exclude)scripts/prefix-rename/'` includes `.context/`. work-next SKILL.md:156 has the orchestrator "Append an entry to the handoff index" after each step. `git show 7b0dfbfc -- …/psl-2-1/handoffs/index.yaml` (tracked `entries: []` grew to per-step entries). `git ls-files …/psl-2-2/handoffs/` lists `index.yaml` (`entries: []`). | **FALSE** (actual: when the evaluator runs, `psl-2-2/handoffs/index.yaml` holds the orchestrator's generator entry, and Sw5 prints it as `< entries: []` / `> entries:` / `> - step: generator`…). See R4-H1. |
| 9 | 2-2 | E:36 | Example: a `sek_` → `sekeditor_` rename inside `MARK_RE` in `scripts/plugin-check.sh` would be residue and a finding | plugin-check.sh:62; mapping row `tooling-plugin-check-mark-re` (`assigned_task: psl-2-3`, regex over the whole `section-editor-kit\|SEK\\\\\|sek_` span, "Longer than ns-sek, so it wins that span"); in-memory `findLineHits` on the before, mid and after lines | TRUE as stated. But the example assumes psl-2-2 edits that line, and psl-2-1's mapping gives the whole span to psl-2-3. After psl-2-2's namespace edit (2-2 G:52) the hit moves to `prose-bare-sek-underscore` (psl-2-6). See R4-M1. |
| 10 | 2-2 | E:36 | Mapping rows this slice adds live under `scripts/prefix-rename/`, which the pathspec excludes | `MAPPING_REL` (check-prefix-sweep.mjs:141); round-3 fact 13 (the exclude form works) | TRUE |
| 11 | 2-5 | G:64 | psl-2-1 allowlisted `"sek/starterkit"` at `ST/composer.json:2` (rule `starterkit-composer-name`) and raised `decision: needed` | `sed -n 2p ST/composer.json`; `allowlist.yaml:132-135`; psl-2-1 `generator-result-1.md:417`, `evaluator-result-2.md:45` | TRUE |
| 12 | 2-5 | G:66 | The row `{id: theme-starterkit-composer-name, old: 'sek/starterkit', new: 'sekeditor/starterkit', class: tooling, match: literal, assigned_task: psl-2-5, notes}` is schema-valid | `m.compileMapping({rows:[…existing, new]})` in memory; `ROW_CLASSES` (check-prefix-sweep.mjs:144-168) | TRUE (compiles; `tooling` is a valid class; the id is unused) |
| 13 | 2-5 | G:66 | With the row added and the rule deleted, `--slice psl-2-5` reports this row with exactly one hit, because no other row covers the span (`prose-bare-sek-slash` requires a non-word character after `/`) | in-memory `findLineHits` on `  "name": "sek/starterkit",` with the rule filtered out, with and without the new row; mapping.yaml:1362-1368 (`(?<![\w/.-])sek/(?![\w])`); `rg -F 'sek/starterkit'` over the domain file set and over `git -C docs-site ls-files` | TRUE (without the new row: `[]`; with it: `[theme-starterkit-composer-name psl-2-5]`; one domain occurrence, none in docs-site; the renamed line gives `[]`) |
| 14 | 2-5 | (brief) | `check:prefix` does not report `sek/starterkit` today because the allowlist covers it | `findLineHits` with all rules; then without the rule | TRUE but beside the point. It reports 0 hits with or without the rule, because no row matches. The rule matters only for `reconcile.mjs`'s residue check (the `sek/` sweep token). |
| 15 | 2-5 | G:66; E:34 | Run `node scripts/prefix-rename/reconcile.mjs` to regenerate `REC`. Its residue and unresolved counts read 0. | reconcile.mjs:211-266 (`UNRESOLVED` when no row, no rule and no `OUT_OF_SCOPE` reason), :380-382 (writes the file first, then returns 1 on any unresolved); in-memory replay of its classifier (`OUT_OF_SCOPE` evaluated from the file, the checker's exported `findLineHits` / `allowSpans`) over the two files psl-2-1 committed; `reasonFor` on renamed forms | **FALSE** (actual: at HEAD it already finds 31 UNRESOLVED occurrences: `SEKEditorPro\` at check-prefix-sweep.mjs:4 and the row-id strings `meta-sek-data`, `fn-sek-text`, `ns-sek`… in check-prefix-sweep.test.ts:56-61, 134-139 and others. These files were untracked when `REC` was generated at `cd3116fe`. By psl-2-5 every renamed `SEKEditor\…`, `SEKEditorPro\…` and `sekeditor-config`-style form is UNRESOLVED too. The script exits 1 after overwriting `REC`, including psl-2-1's Baseline table, `REC`:99-115.) See R4-H3. |
| 16 | 2-5 | G:66 | Invocation `node scripts/prefix-rename/reconcile.mjs` | reconcile.mjs:24 (needs `docs-site/` checked out; it is) | TRUE |
| 17 | 2-5 | G:68 | The lock's `content-hash` covers the root package name | Recomputed Composer's `getContentHash` in node (relevant keys incl. `name`, ksort, PHP-style `\/` and `\uXXXX` escaping, md5). Check: it reproduces `sage/composer.lock`'s `16af317a…`, and `ST/composer.lock`'s `44f64726…` from `d798694e:…/fieldwork/composer.json` (`"name": "sek/fieldwork"`). | TRUE (with the current name the hash is `4ff10c15…`; with `sekeditor/starterkit` it is `f7e05e71…`) |
| 18 | 2-5 | (G:68 context) | The lock is fresh before the edit (implicit) | row 17; `git log --follow` on both files (lock unchanged since `d798694e`; name changed at `a309c5e4`, skt-8-1) | Informational: the lock is **already stale** (its hash is for `sek/fieldwork`), so `composer validate` already reports it today. Not asserted by the prompt. See R4-L1. |
| 19 | 2-5 | G:68; E:34 | `docker/free-site/docker-compose.yml` has a `php-cli` service that mounts `site/` at `/var/www/html`, so `-w /var/www/html/web/app/themes/starterkit` is `ST` | `rg -n` in the compose file | TRUE (`php-cli:` :60; `../../site:/var/www/html` :75; container `sek_free_php_cli`) |
| 20 | 2-5 | G:68 | `composer update --lock --no-install` rewrites the lock hash without moving package versions and skips the install | Composer 2 CLI docs (`--lock`: refresh the hash, and also refresh package metadata such as dist URLs if they changed; `--no-install`: Composer ≥ 2.1); the Dockerfile copies `composer:latest` (image `sek-free-php-cli` built 2026-05-03) | TRUE per the documented semantics. The container's exact Composer version is UNVERIFIABLE (the stack is down). |
| 21 | 2-5 | G:68; E:34 | `git diff -- ST/composer.lock` afterwards shows only the `content-hash` line | needs the run; `ST/composer.lock` ends with `"plugin-api-version": "2.9.0"`; `site/composer.lock` (2026-10-06) and `FREE/composer.lock`, written with the same image, also carry 2.9.0 | UNVERIFIABLE (state-changing run). Likely true. Risk: a `plugin-api-version` or dist-metadata line, which G:68 treats as a stop (R4-L1). |
| 22 | 2-5 | G:66-67; E:34 | `sekeditor/starterkit` is a valid Composer name, and no row or rule hits the renamed line | Composer name regex; `findLineHits` on the renamed line | TRUE |
| 23 | 2-7 | E:45; M:10 | `Prefixing_Check::add_result_message_for_file` spans 108-114, with the assignments on 110-111 | `rg -n '' Prefixing_Check.php \| sed -n 106,116p` | TRUE |
| 24 | 2-7 | E:55 | `$rel` (plugin-check.sh:579-584) strips the given root and a leading `./`; K is stripped against `$stubRoot` (:610) | `sed -n 577,586p;606,612p` | TRUE (the closing `};` is at :585) |
| 25 | 2-7 | E:55 | :521 writes `.raw`, `.err` and `.rc` under `/tmp/pcp-wp`; teardown removes them; only `build/pcp-report.json` survives | :51 (`STOCK=/tmp/pcp-wp`, a container path), :53, :521, :97 (`rm -rf "$STOCK"`), :704-706 | TRUE |
| 26 | 2-7 | E:55 | The report carries `commands.<pass>` | `node` read of `build/pcp-report.json` keys; :638 | TRUE |
| 27 | 2-7 | E:47-55 | Step 1's continuation is inside list item 1 | read | TRUE |
| 28 | 2-2, 2-3, 2-4, 2-5, 2-7 | each M and TCR round-3 line | Each describes the same change as its prompt hunk | compared hunk by hunk | IMPRECISE: all agree except 2-7 M:20, whose "the 'excluded path' classification names EXCLUDED_PATHS entries" describes no psl-2-7 text (R4-L2) |
| 29 | 2-5 | E:34 | After the refresh, `composer validate --no-check-publish` does not report the lock as out of date | future state | UNVERIFIABLE (future state; the probe is carried in E:34) |
| 30 | fix text | R4-H1 fix | Adding `':(exclude).context/'` to Sw5's `P` drops the orchestrator's files and nothing in the domain | `git diff --name-only -- . ':(exclude)scripts/prefix-rename/'` (18 `.context/` files today) vs the same plus `':(exclude).context/'` (0) | TRUE |
| 31 | fix text | R4-H3 fix | `REC`:1123 is `` | `sek/starterkit` | theme-starterkit 1 | allow:starterkit-composer-name | ``; the Disposition summary has `allow` 468 at :94 and `row` 469 at :96 | `rg -n` | TRUE |
| 32 | fix text | R4-M1 fix | If psl-2-2 leaves `MARK_RE` alone, psl-2-3's row renames the whole span in one edit, and nothing else in `MARK_RE` changes owner | `findLineHits`: before `[tooling-plugin-check-mark-re psl-2-3]`; after both renames `[]` | TRUE |

**32 facts checked: 26 true, 3 false (7, 8, 15), 1 imprecise (28), 2 unverifiable (21, 29).** Under the rule, rows 7, 8 and 15 are High findings. Row 9 is written up as a Medium. Rows 18, 21 and 28 are written up as Lows.

## New findings (changed hunks only)

### High

**R4-H1. psl-2-2's Sw5 diff still includes `.context/`, so the orchestrator's handoff-index entries print as residue the prompt calls a finding. This is the regression of R3-H1.**
- **Site:** 2-2 E:33 (`P=(-- . ':(exclude)scripts/prefix-rename/')`) and E:36 ("Expected residue is limited to … anything else … or a line added or removed, is a finding"). Related: 2-2 M:18 and TCR:40.
- **What fails:** work-next SKILL.md:156 has the orchestrator append a handoff-index entry after each step. `psl-2-2/handoffs/index.yaml` is tracked (`entries: []`), as psl-2-1's was (`git show 7b0dfbfc`). When the evaluator runs Sw5, that file shows a removed line and several added lines. Sw5 prints them, and E:36 says any added line is a finding. The old filter (`rg -i sek`) never printed these lines. Round 3's unfiltered replacement does, so the regression comes from round 3's own fix text. A second iteration adds more entries.
- **Mitigation:** this fails safe (a false finding, not a false pass), and an evaluator may recognise orchestrator bookkeeping. High under the false-fact rule.
- **Fix (probed, fact 30):** at E:33 make it `P=(-- . ':(exclude)scripts/prefix-rename/' ':(exclude).context/')`. At E:36 add: "(the two `:(exclude)` entries are the `EXCLUDED_PATHS` entries; `.context/` holds the orchestrator's handoff index and praxis records, outside the rename domain)". Update 2-2 M:18 and TCR:40 to match.

**R4-H2. Sw5's premise "`SEKEditor` has no tracked occurrence before the rename" is false since psl-2-1's commit.**
- **Site:** 2-2 E:36.
- **What is true:** psl-2-1 added `SEKEditor` at `scripts/check-prefix-sweep.mjs:4` (the header comment "Pro: sekeditorp, SEKEditorPro\, SEKEDITORP_") and in 8 `new:` values in `mapping.yaml` (fact 7). The reversal is still exact for psl-2-2: the mapping is excluded, and line 4 carries no old form (`findLineHits` gives `[]`), so no psl-2-2 row edits it. Only the stated reason is wrong. A reader who checks it will find it false and may stop trusting the gate.
- **Fix:** replace the sentence with: "`SEKEditor` occurs in no line psl-2-2 should change. Its only tracked occurrences outside `.context/` are `scripts/check-prefix-sweep.mjs:4`, a header comment no mapping row hits, and the mapping's `new:` values, which the pathspec excludes. So reversing it is exact. If the diff touches `scripts/check-prefix-sweep.mjs`, read that file's lines by hand."

**R4-H3. psl-2-5 is told to regenerate `reconciliation.md` with `reconcile.mjs` and get 0 residue and 0 unresolved. The script cannot produce that now, and running it overwrites psl-2-1's record.**
- **Sites:** 2-5 G:66 ("Run `node scripts/prefix-rename/reconcile.mjs` to regenerate `reconciliation.md`, and confirm its residue and unresolved counts are 0") and 2-5 E:34 ("`reconciliation.md` was regenerated (`git diff --stat` … non-empty; its residue and unresolved counts read 0)"). Related: 2-5 M:17 and TCR:44.
- **What fails (fact 15):**
  - `reconcile.mjs` classifies every enumerated `sek`/`wcp` token that has no row hit, no rule span and no `OUT_OF_SCOPE` regex as `UNRESOLVED`. It then writes `REC` and exits 1 (:380-382).
  - Even at HEAD, before any slice runs, replaying its classifier over the two files psl-2-1 committed gives 31 UNRESOLVED occurrences. Examples: `SEKEditorPro\` at check-prefix-sweep.mjs:4, and `meta-sek-data`, `fn-sek-text`, `ns-sek` and `ns-root-sek` as strings in check-prefix-sweep.test.ts. `REC` was generated at `cd3116fe`, before those files were tracked.
  - By psl-2-5, psl-2-2 to psl-2-4 will have added many more: `reasonFor` returns nothing for `SEKEditor\Core\…`, `SEKEditorPro\…`, `sekeditor-config` and `sekeditor-editor-script`.
  - So the generator cannot meet "0", and Sw6 fails.
  - Running the script anyway replaces psl-2-1's per-stratum baseline and Baseline tables (`REC`:99-115), which later slices and psl-2-7 read, with a mid-phase snapshot.
- **Fix (probed, fact 31):**
  - **2-5 G:66.** Replace the `reconcile.mjs` sentence with: "Do not run `reconcile.mjs`. Mid-phase it reports every already-renamed form as UNRESOLVED, exits 1, and overwrites psl-2-1's baseline tables. Edit `reconciliation.md` by hand instead, with three edits. On line 1123, change the disposition of `` `sek/starterkit` `` from `allow:starterkit-composer-name` to `row:theme-starterkit-composer-name`. In the Disposition summary, change `allow` 468 to 467 (:94) and `row` 469 to 470 (:96). Then add one dated sentence under the summary citing the maker decision of 2026-11-25. Record the hand edit in the deviation."
  - **2-5 E:34.** Replace the regenerated and counts clause with: "`git diff -- scripts/prefix-rename/reconciliation.md` changes exactly the `sek/starterkit` form line (now `row:theme-starterkit-composer-name`), the two summary counts and the dated note; nothing else."
  - **Informational, for psl-2-7 / psl-2-review (not a psl-2-5 fix):** `reconcile.mjs` can no longer run cleanly over the committed tree because of its own checker and test files. psl-2-7's enumeration rerun (2-7 E:18) uses the recorded `rg` commands, not the script, so it is not blocked.

### Medium

**R4-M1. psl-2-2 is told to edit `MARK_RE`'s namespace alternative, but psl-2-1's mapping gives the whole `MARK_RE` span to psl-2-3.**
- **How it surfaced:** through 2-2 E:36's `MARK_RE` example. This is a predecessor-alignment check that became possible once psl-2-1 executed.
- **Sites:**
  - The changed hunk: 2-2 E:36.
  - Root text, unchanged: 2-2 G:32 and G:52 ("the namespace alternative of `MARK_RE` becomes `SEKEditor\\`"), and 2-2 E:58 (a `MARK_RE` that does not match the new namespace is "a High finding").
  - psl-2-3: G:18, G:63 and E:45 assume psl-2-2 already made that change.
- **What fails (fact 9):**
  - Row `tooling-plugin-check-mark-re` (`assigned_task: psl-2-3`) matches the whole `section-editor-kit|SEK\\|sek_` span and wins over `ns-sek` by length, so `--slice psl-2-2` does not count it.
  - 2-2 G:17 makes the mapping authoritative over the prompt's examples, while G:52 and E:58 order the edit. The generator's mandatory pre-substitution cross-check will flag the edit as boundary bleed.
  - If the generator makes the edit anyway, the hit moves from psl-2-3's row to `prose-bare-sek-underscore` (psl-2-6). psl-2-3 then renames a psl-2-6-owned span, and psl-2-6's "falls by exactly the baseline" check is off by one (6 versus 5).
  - If the generator skips the edit, psl-2-2 E:58 raises a High.
  - Either way it costs an iteration.
- **Fix (probed, fact 32):** follow the mapping.
  - 2-2 G:32 and G:52: "`MARK_RE` is psl-2-3's (row `tooling-plugin-check-mark-re` renames the whole span); leave it. Rename the smoke PHP class references only."
  - 2-2 E:58: "`MARK_RE` unchanged (psl-2-3's row). Until psl-2-3, its `section-editor-kit` alternative still attributes path-bearing debug lines."
  - 2-2 E:36: use a smoke PHP line as the example.
  - 2-3 G:18, G:63 and E:45: "`MARK_RE` becomes `section-editor-kit|SEKEditor\\|sekeditor_` in one edit (row `tooling-plugin-check-mark-re`)."
  - Alternatively, if the maker wants psl-2-2 to keep the edit, the mapping row must be split, which contradicts "never edit an existing row" (2-2 G:5). So the mapping route is the consistent one.

### Low

- **R4-L1.** Two additions to 2-5 G:68 and E:34. (a) The starterkit lock is already stale: its `content-hash` `44f64726…` is the hash of the old `sek/fieldwork` composer.json (fact 17), and the theme was renamed at `a309c5e4` without a lock refresh. So `composer validate` already reports the lock as out of date before the edit; say so, so the generator does not blame the rename. (b) "only the `content-hash` line" is a stop condition. If the container's Composer differs from the lock's `plugin-api-version` 2.9.0 (likely the same, since locks written by the same image carry 2.9.0; fact 21), or `--lock` refreshes dist metadata, that is benign. Allow "`content-hash`, and `plugin-api-version` if the container's Composer differs" and have the generator record `composer --version`. Any other line still triggers the stop.
- **R4-L2.** 2-7 M:20 says "and the 'excluded path' classification names EXCLUDED_PATHS entries", but psl-2-7's evaluator has no such classification (E:30 classifies hits by allowlist rule only). Drop that clause from 2-7 M:20. 2-7 TCR:49 is accurate.

## Overall assessment

**Minor issues, but three Highs under the false-fact rule.** All nine round-3 findings were acted on, and eight are resolved. The central round-3 fix works against psl-2-1's real output:
- The `node -e … | xargs -0 git ls-files -z -- | xargs -0 rg` pipeline runs in zsh, has no side effect thanks to the main guard, and yields exactly the checker's 1060-file domain (44 namespace lines today).
- psl-2-7's Plugin Check wording now matches `plugin-check.sh` and `Prefixing_Check.php` line for line.
- The maker's starterkit decision is wired in correctly on the facts that matter. The row is schema-valid and is the only one that hits the span, `prose-bare-sek-slash` does not cover it, the lock hash does cover the root name (proven by recomputation), and the compose service and mount are right.

What remains:
- **R4-H1** (the R3-H1 regression: `.context/` handoff-index lines become Sw5 residue) and **R4-H2** (a stale premise sentence) are one-line Sw5 edits. Both fail safe.
- **R4-H3** would block psl-2-5 outright, because `reconcile.mjs` exits 1 and overwrites psl-2-1's record. The probed fix is a three-line hand edit plus a narrower Sw6 check.
- **R4-M1** is a predecessor-alignment conflict between the prompts' `MARK_RE` split and psl-2-1's mapping. It touches 2-2 and 2-3 text and costs an iteration if left.
- The two Lows are wording.

**Open findings (each issue counted once): 3 High (R4-H1, which carries the regressed R3-H1, R4-H2, R4-H3), 1 Medium (R4-M1), 2 Low (R4-L1, R4-L2). 0 UNRESOLVED. Recommendation under the Step R2 stop rule: REQUEST_CHANGES.**
