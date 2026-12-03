# Task-creation review, Phase 6 of public-source-launch (round 3, delta re-review)

I worked read-only. I used `rg`, `sed -n`, `git status` and `git log`, ran `dig`, made DNS-over-HTTPS GETs to cloudflare-dns.com, and ran `jq`, `node -e` and `python3 yaml.safe_load` on files in one scratch directory. That directory was `/tmp/claude-1000/-data-projects-wp-component-editor/05d66013-a00a-4561-824d-ac3d1d15c635/scratchpad/r3probe.tpFIKN`, and I removed it by that literal path afterwards (exit 0). No `.env` file was read. No repo file was written: `git status` over the spec tree is the same before and after. No verification value, webmail address or private address was printed. The only value-bearing output was the public SPF and DMARC lines, which the prompts already quote.

## Verdict

**REQUEST_CHANGES.** Open: **1 High, 0 Medium, 1 Low.**

- Seven of the eight round-2 findings are resolved: R2-H2, R2-H3 and R2-L1 to R2-L5.
- R2-H1's split works: jq and node each give one record per line, the same as `dig +short`, with exit 0. But in the two runbooks the split writes `$tmp/<name>.txt`, while the counts those runbooks prescribe read `$tmp/apex.txt`. Followed literally, the google-record count reads a missing file and prints `0` with exit 0, so a record that exists reads as absent. That is a FALSE fact, so it is High: **R3-H1**.
- The fix is one sentence per runbook and has been probed.

---

## Prior-finding status

| id | status | evidence |
|---|---|---|
| R2-H1 | REGRESSED in the two runbooks (counted once, as R3-H1); RESOLVED elsewhere | **The leak is closed at all five sites:** psl-6-2 runbook/prompt.md:24 and verify/prompt.md:9, psl-6-3 runbook/prompt.md:25 and verify/prompt.md:9, psl-6-review review/prompt.md:53. Each writes the answer to `.json`, splits it to `.txt`, counts and prints only from the `.txt`, and never prints the `.json`. Probed: one record per line, equal to `dig`, exit 0. **What regressed:** psl-6-2 runbook:24 and psl-6-3 runbook:25 read their counts from `"$tmp/apex.txt"`, a file the split never writes. |
| R2-H2 | RESOLVED | psl-6-5 evaluator/prompt.md:32: the path is now repo-root-relative. From the repo root it prints 8 `# Step` lines (:48 to :169), exit 0. |
| R2-H3 | RESOLVED | psl-6-5 verify/prompt.md:87 now has all six patterns, including `sk[_]live_`. verify:91 now reads "the clone sweep uses the five non-webmail patterns; the task-folder sweep uses all six". The sweep exits 1 (no self-match). |
| R2-L1 | RESOLVED | psl-6-5 generator/prompt.md:66 reads `rehearsal_written_check: equal`. manifest.yaml:13 reads "wc_written asserted equal to added + modified (syncWorkingCopy's write rule)". Sweeping psl-6-5 for `differs (` gives exit 1. |
| R2-L2 | RESOLVED | psl-6-5 manifest.yaml:15 reads "Steps 2 to 5 against Blocks C and D … Block B's and Block D step 2's added-path listings listed as new". handoffs/task-creation-result.md:21 reads "paths and matching-line counts only (new and risen files)". Sweeping psl-6-5 for `domains` or `Blocks B, C and D as they stand` gives exit 1. |
| R2-L3 | RESOLVED | psl-6-5 verify/prompt.md:21 adds the `c_unrun_decision` check. execute/prompt.md:100 adds the `not asked (blocked or abort)` value. |
| R2-L4 | RESOLVED | psl-6-4 evaluator/prompt.md:46 uses the dot-safe pattern. Probe below: it counts 1, where the old pattern counted 2. |
| R2-L5 | RESOLVED | psl-6-5 verify/prompt.md:76 uses `mkdir -p "$T/parent"`. Run twice under `set -euo pipefail`, it exits 0. |

---

## Delta fact table

| # | Task | file:line | Asserted fact | Check | Result |
|---|---|---|---|---|---|
| 1 | 6-2, 6-3, 6-rev | 6-2 runbook:24, verify:9; 6-3 runbook:25, verify:9; review:53 | "A DNS-over-HTTPS answer is one JSON line" | `curl … > "$tmp/<name>.json"`, then `wc -l` | TRUE (0 newlines for `sectioneditorkit.com` and for `_dmarc.sectioneditorkit.com`) |
| 2 | same | same | The curl form writes the answer to a file | the curl as written, for both names | TRUE (exit 0 both) |
| 3 | same | same | `jq -r '.Answer[]?.data' … > "$tmp/<name>.txt"` gives one record per line | jq as written | TRUE (apex 1 line, `_dmarc` 1 line; control `google.com` 17 lines for 17 answers; an NXDOMAIN name gives 0 lines; exit 0 every time) |
| 4 | same | same | The node fallback gives the same lines | `node -e '<as written>' "$tmp/<name>.json"` | TRUE (exit 0; byte-equal to the jq output on all four names) |
| 5 | same | same | The split gives the records "exactly as `dig +short` gives them" | `cmp` against `dig +short TXT <name>` | TRUE (byte-equal including order for apex and `_dmarc`; equal after sorting for `google.com`; both empty for NXDOMAIN) |
| 6 | 6-2, 6-3 | 6-2 runbook:24; 6-3 runbook:25 | `{ rg -o 'google-site-verification' <txt> \|\| true; } \| wc -l` works on the split `.txt` under `set -euo pipefail` | bash probe | TRUE (prints 0 on the apex, exit 0, script continues; on `google.com` it counts 3 and prints no value) |
| 7 | 6-2, 6-3 | same | `rg 'v=spf1' <txt> \|\| true` prints the SPF line(s) only | bash probe | TRUE (one line, `"v=spf1 include:spf.messagingengine.com ?all"`) |
| 8 | 6-2, 6-3 | same | The `v=DMARC1` line can be printed from the `_dmarc` `.txt` | bash probe | TRUE (`"v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com"`) |
| 9 | 6-2, 6-3 | 6-2 runbook:24; 6-3 runbook:25 | "count and print only from the `.txt` file": the counts these runbooks prescribe read the file the split writes | The literal split writes `$tmp/sectioneditorkit.com.txt` (`<name>` is also the URL's DNS name); the prescribed count reads `"$tmp/apex.txt"` | **FALSE** (`apex.txt` is never written. rg's exit 2 is swallowed by `\|\| true`: the count prints `0`, the SPF print is empty, and the script exits 0) → R3-H1 |
| 10 | 6-2 | runbook:24 | `$tmp` is defined where the sentence is inserted | runbook:24 sets `tmp="$(mktemp -d)"` in `state-before.sh` | TRUE |
| 11 | 6-2, 6-3, 6-rev | 6-2 verify:9; 6-3 verify:9; review:53; 6-3 runbook:25 | `$tmp` names the step's scratch directory | rg for `mktemp`/`tmp=`: these prompts say "path printed once and reused" and never bind `tmp`; psl-6-3's `dns-before.sh` has no `tmp=` | TRUE as a placeholder for the printed scratch dir. Left unbound, it fails loudly ("tmp: unbound variable" under `set -u`, else "/….json: Permission denied"), never silently → R3-L1 |
| 12 | all five | as row 1 | The inserted sentence reads grammatically where it sits | read in context | TRUE at all five sites: after "…must not hold the verification value." (6-2 runbook); before "Never print the verification value" (6-2 verify); after "…must not hold its value)." (6-3 runbook); after "…, to a file." (6-3 verify); after "else DNS-over-HTTPS." (review) |
| 13 | all five | as row 1 | "never print the `.json` file (it holds every apex record, the verification value included)" | `.json` content compared with the split records | TRUE for the apex `.json`; the `_dmarc` `.json` holds only the DMARC record (observation O1) |
| 14 | 6-4 | evaluator:46 | The dot-safe pattern under the allow-list pipeline counts only non-allowed addresses | scratch file holding `support@sectioneditorkit.com.` (sentence-final dot), `git@github.com:x/y`, one example.org address and `dmarc@sectioneditorkit.com` | TRUE (count 1, the example.org address; the old `[A-Za-z0-9.-]+` pattern counts 2; exit 0) |
| 15 | 6-4 | evaluator:46 | The pipeline prints `0` on a clean file and never prints an address | probe | TRUE (0, exit 0) |
| 16 | 6-5 | evaluator:32 | `rg -n '^# Step' .context/…/psl-4-4/handoffs/rehearse-publish.sh` runs from the repo root and confirms the mapping | run from the repo root | TRUE (exit 0; Steps 2 to 5 at :70, :78, :111, :132 match generator:30) |
| 17 | 6-5 | verify:84-85 | The 6-line control prints `6`, one per pattern | stdin, then each pattern alone | TRUE (6; each pattern 1) |
| 18 | 6-5 | verify:87 | The six-pattern task-folder sweep prints nothing, exit 1, no self-match | run as written | TRUE (exit 1; `sk[_]live_` alone also exits 1) |
| 19 | 6-5 | verify:91 | The clone sweep uses the five non-webmail patterns; the task-folder sweep uses all six | verify:86 and :87 | TRUE |
| 20 | 6-5 | verify:76 | `mkdir -p "$T/parent"` is safe on a re-run | run twice under `set -euo pipefail` | TRUE (exit 0) |
| 21 | 6-5 | generator:66 | The step-10 template reads `rehearsal_written_check: equal`, matching step 5's print | generator:44 | TRUE |
| 22 | 6-5 | manifest:13 | "wc_written asserted equal to added + modified (syncWorkingCopy's write rule)" | generator:44; evaluator:23 | TRUE |
| 23 | 6-5 | manifest:15 | Steps 2 to 5 against Blocks C and D; Block B's and Block D step 2's added-path listings listed as new | generator:30; evaluator:32 | TRUE |
| 24 | 6-5 | tcr:21 | The guard reports "paths and matching-line counts only (new and risen files)" | verify:76 (`rg -c`, `path parent-count head-count`); generator:45 | TRUE (no "domains" left in psl-6-5; rg exit 1) |
| 25 | 6-5 | execute:100 | Header line `c_unrun_decision: <keep C ("…") \| clear C ("…") \| not asked (blocked or abort)>` | Compared with execute:73's reply form | TRUE (the keep and clear forms are identical) |
| 26 | 6-5 | verify:21 | The Phase 1 check uses the same field name and values as execute and documentation | rg `c_unrun_decision` | TRUE (execute:73, :100; verify:21; documentation:30, :41; review:42, :64; manifests 6-5:20 and 6-rev:14) |
| 27 | 6-5 | verify:21 | "a missing line is an `iterate` routed to execute"; `not asked` cannot reach verify | verify:19-20 (verify runs only on `decision: execute`); execute:121 routing | TRUE |
| 28 | 6-5 | execute:100 | `not asked (abort)` reaches documentation without hitting the Block C rule | documentation:12-14 (the abort branch keeps the chapter `unproven`); documentation:30 is on the verified path only | TRUE |
| 29 | all | manifest.yaml ×6 | The manifests parse as YAML | `python3 yaml.safe_load` | TRUE (6/6) |
| 30 | all | tcr:27 (6-5:50, 6-rev:35) | The Round 2 paragraph: "3 High …, 0 Medium, 5 Low"; R2-H1 applied "in psl-6-2 and psl-6-3 runbook and verify and the psl-6-review shell facts" | round-2 review; the five sites in row 1 | TRUE |
| 31 | changed hunks | — | No `=====` separator, no zsh special-parameter variable, no pipeline ending in an early-exit reader | rg sweeps | TRUE (the two reader hits, evaluator:20 and review:53, are prose warnings) |
| 32 | all six | task folders | The phase-wide privacy sweep (six patterns plus `google-site-verification[=]`, excluding `task-creation-*`) finds nothing | rg | TRUE (exit 1) |
| 33 | changed files | — | No address outside the allowed set is present | dot-safe allow-list count, file:line only | TRUE (1 hit, generator:41, an `example.invalid` placeholder on an unchanged line) |
| 34 | 6-5 | execute:73, :100 | The maker's keep-C / clear-C reply | — | UNVERIFIABLE (future execute record; verify:21 now checks it) |

**34 facts checked: 32 true, 1 false, 1 unverifiable.**

---

## Adopted-fix re-probe

| Round-2 fix | Adopted at | Round-2 mark | Re-probe now | Result |
|---|---|---|---|---|
| R2-H1 | 6-2 runbook:24, verify:9; 6-3 runbook:25, verify:9; review:53 | PROPOSED-PROBED (pipe form) | The adoption differs from the proposal: it writes a `.json` file first, and node reads the file instead of stdin. I ran the adopted text exactly, on 4 names, against `dig`. | PROPOSED-PROBED. TRUE for the split. FALSE for the runbooks' file naming (R3-H1). |
| R2-H2 | 6-5 evaluator:32 | PROPOSED-PROBED | Ran from the repo root | PROPOSED-PROBED TRUE (8 lines) |
| R2-H3 | 6-5 verify:87, :91 | PROPOSED-PROBED | Sweep exits 1; control prints 6 | PROPOSED-PROBED TRUE |
| R2-L1 | 6-5 generator:66, manifest:13 | PROPOSED-PROBED | generator:44 prints only `equal`; evaluator:23 requires it | PROPOSED-PROBED TRUE |
| R2-L2 | 6-5 manifest:15, tcr:21 | PROPOSED-PROBED | The stale-wording sweep exits 1 | PROPOSED-PROBED TRUE |
| R2-L3 | 6-5 verify:21, execute:100 | PROPOSED-UNPROBED (needs a future record) | Probed now: field-name parity across 8 sites; routing shows `not asked` reaches only the abort branch, never verify or the Block C rule | PROPOSED-PROBED TRUE (parity and routing). The runtime value is carried by verify:21 (row 34). Not an unflagged unprobed adoption. |
| R2-L4 | 6-4 evaluator:46 | PROPOSED-PROBED | Scratch file probe | PROPOSED-PROBED TRUE (count 1) |
| R2-L5 | 6-5 verify:76 | PROPOSED-PROBED | `mkdir -p` run twice | PROPOSED-PROBED TRUE |

There is no unflagged unprobed adoption.

---

## New findings

### High

**R3-H1: psl-6-2 runbook/prompt.md:24 and psl-6-3 runbook/prompt.md:25. The DNS-over-HTTPS split writes a file the prescribed counts never read.**
- **Problem:** The inserted sentence writes `"$tmp/<name>.json"` and `"$tmp/<name>.txt"`, where `<name>` is the DNS name in the same sentence's URL. So the split writes `$tmp/sectioneditorkit.com.txt` and `$tmp/_dmarc.sectioneditorkit.com.txt`. Both runbooks' prescribed reads use `"$tmp/apex.txt"`:
  - `{ rg -o 'google-site-verification' "$tmp/apex.txt" || true; } | wc -l`
  - `rg 'v=spf1' "$tmp/apex.txt" || true` (psl-6-2)
- **Failure scenario** (probed, DNS-over-HTTPS branch followed literally): rg exits 2 on the missing file, `|| true` swallows it, `wc -l` prints `0`, the SPF print is empty, and `state-before.sh` exits 0.
  - In psl-6-2, the re-run after step 2 reports 0 google records after the record was added. Step 2's resume rule depends on that re-read ("Never ask the maker to add a second verification TXT record … re-read the apex TXT list first").
  - psl-6-3 records `apex_txt_before` with a count of 0.
  - The only warning is rg's error on stderr.
- **Practical impact:** limited today, because `dig` is installed (`command -v dig` succeeds), so the `dig` branch runs.
- **Fix text** (both runbooks, in the inserted sentence): replace `"$tmp/<name>.json"` with `"$tmp/<stem>.json"` and `"$tmp/<name>.txt"` with `"$tmp/<stem>.txt"`, and add after the node form: "(`<stem>` is `apex` for `sectioneditorkit.com` and `dmarc` for `_dmarc.sectioneditorkit.com`; the `dig` branch writes the same two files, `dig +short TXT sectioneditorkit.com > "$tmp/apex.txt"` and `dig +short TXT _dmarc.sectioneditorkit.com > "$tmp/dmarc.txt"`, so every count and print reads `$tmp/apex.txt`, and the `v=DMARC1` line comes from `$tmp/dmarc.txt`)". Making the same change in the three verify and review copies is optional (they prescribe no `apex.txt` read) but keeps the five copies identical.
- **PROPOSED-PROBED (TRUE):** with the split written to `apex.txt` and `dmarc.txt`, under `set -euo pipefail` the google count prints 0, the SPF line and the DMARC line print, and the script exits 0. Row 5 shows that `dig +short` gives byte-identical files.

### Medium
None.

### Low

**R3-L1: psl-6-2 verify/prompt.md:9, psl-6-3 verify/prompt.md:9, psl-6-review review/prompt.md:53 and psl-6-3 runbook/prompt.md:25. `$tmp` is used but never bound.**
- **Problem:** The verify and review prompts name their scratch directory as "path printed once and reused" or "its literal path reused", and never set `tmp`. psl-6-3's `dns-before.sh` has neither `tmp="$(mktemp -d)"` nor `set -euo pipefail`, unlike psl-6-2 runbook:24.
- **Why Low:** the failure is loud, never silent.
  - Under `set -u`: "tmp: unbound variable", exit 1.
  - Without `set -u`: `> "$tmp/….json"` becomes "/sectioneditorkit.com.json: Permission denied".
- **Fix text:**
  - psl-6-3 runbook:25: "(`dns-before.sh`, `set -euo pipefail`, `tmp="$(mktemp -d)"`)", as psl-6-2 runbook:24 has it.
  - In the three verify and review copies, after the node form: "(`$tmp` is your printed scratch directory: set `tmp=<its literal path>` at the top of the check file)".
- **PROPOSED-PROBED (TRUE):** with `tmp` unset, `set -euo pipefail` fails with "tmp: unbound variable" (exit 1). With `tmp` set to the scratch path, the split ran with exit 0 (rows 2 to 8).

### Observations (no action)
- **O1:** "(it holds every apex record, the verification value included)" in all five copies is accurate for the apex `.json`. The `_dmarc` `.json` holds only the DMARC record. This is harmless, because the rule (never print the `.json`) applies to both.
- **O2:** The generator-result header (psl-6-5 generator/prompt.md:119) and the execute record's copy of the rehearsal lines (execute ~:110) still read `rehearsal_written_check: <…>`. `equal` is the only value step 5 can print, so the placeholder admits it, and generator:44 stops the run otherwise.
- **O3:** psl-6-5 execute:73 still reads `c_unrun_decision: <keep C | clear C> ("<the maker's words>")`. That is correct for the `execute` case it sits under, and equal to :100's two asked forms.
- **Shell-hazard and leakage sweep of the changed hunks, all clean:**
  - no `=====`;
  - no `path`, `status`, `cdpath`, `fpath` or `manpath` variable (`name` and `tmp` are not zsh specials);
  - no string-held command;
  - every rg flag sits before `--` or no `--` is used;
  - the new text has no early-exit reader (`jq` and `node` write to files);
  - the curl URL has no `[]{}`, so `-g` is not needed;
  - the planted controls equal their pattern counts (psl-6-4 5/5, psl-6-5 6/6);
  - every privacy sweep over the six Phase 6 folders exits 1 (no self-match);
  - no verification value, webmail address or private address is written into any changed hunk; the only printed DNS values are the public SPF and DMARC lines the prompts already quote.

---

## Overall assessment

Open: **1 High** (R3-H1, which also accounts for R2-H1's REGRESSED runbook half), **0 Medium**, **1 Low** (R3-L1), plus 3 observations. No round-2 finding is UNRESOLVED. R2-H2, R2-H3 and R2-L1 to R2-L5 are RESOLVED, and every adopted fix is PROPOSED-PROBED.

**Verdict: REQUEST_CHANGES.** R3-H1 needs one probed sentence in each of the two runbooks. Once it is applied, only R3-L1 (Low) remains, and the phase meets the APPROVE bar.
