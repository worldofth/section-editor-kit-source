# Evaluator Result: psl-6-4 (iteration 1)

verdict: pass
iteration: 1

items: 22
sources_reconciled: 31 rows; unmapped 0; unsourced 0
owners_ok: yes
dmarc_dates_match: yes
privacy_sweep: control 5; exit 1

Read first: shell-hazards.md (Read tool), the generator result, the deliverable in full, go-live's `follow-up.md` (lines 1-60), `spec.md:240`, `project-plan.md:38,533,642`, and the cited lines of `database-config-mode/spec.md`. `validations` is empty, so there are no mechanical checks.

## Phase S: Structure

Script `scratchpad/struct.awk` printed `<ID> <labels>` for every `###` heading. 22 lines, and a negative match (`rg -v -c` for lines other than `Owner|Source|Priority|Scope|Rationale for deferral|`) printed nothing, so all 22 items carry the five labels once each, in order. `rg -c '^# '` gave 1. `rg -o '^### [A-Z]+-[0-9]+' | sort | uniq -d | wc -l` gave 0 (IDs unique). `##` sections at lines 11, 83, 120 and 171, and the last is `## Process Notes (no successor-spec work owed)`. The H1 is `# Follow-Up — public-source-launch`; the intro names the date (2026-12-03), says it "is not a plan" and states the relative-path bases.

Phase P (shape parity with go-live): same spine (H1, intro, "Not a closure summary" line, a Paths line, `##` groups, `###` items with Source/Priority/Scope/Rationale, closing notes). Differences: the added `**Owner**` line (expected); a longer intro with a "The owners" paragraph that quotes `active.yaml:20` and splits the successor in two; item IDs are prefixed per owner group (DC, WS, LU) where go-live uses W, L, S, B and H; the closing section is `Process Notes` with three bullets (discharged, not carried, privacy) where go-live has no equivalent. None of these is a defect.

## Phase E: Re-derived completeness

Command outputs, run by me:

- Sweep 1 (suffix form) over `progress/`: 93 copies. Grouped by tag plus the first 95 characters of the body: 14 distinct notes (diagrams 2+7 copies, psl-3-5 Tested up to, psl-3-6 A4, psl-3-6 Tested up to and wporg build, psl-3-review A4 (17), M1 (16, plus an older variant at `session-024.md:117`), Yoast (17), psl-4-2b gallery (12), psl-4-2 THIRD-PARTY (8), psl-5-review purge (3), psl-6-2 Bing (2), psl-6-2 URL Inspection (2), psl-6-3 DMARC, psl-6-3 report watch). Positive control: the bare form `→ psl-6-4\]` printed 0 against 93, so the suffix assumption holds.
- Sweep 2 (`For psl-6-4`) printed 12 lines: psl-3-5 generator:122, psl-6-1 verify:131 and runbook:147, psl-6-3 verify:95 and runbook:115, 116, 117, psl-6-2 verify:106 and runbook:115, 116, psl-3-6 verify:206 and execute:324.
- Sweep 3: `spec.md:240` clauses (DMARC steps with dates and clean report, re-export rule, W-1, W-2, W-3, Contributors, `uninstall.php`, readme source and build section, `Tested up to` at submission).
- Sweep 4: `project-plan.md:533` adds A4 watch, P7, Plugin Check 2.2.0 (also `project-plan.md:642`).
- Sweep 5: `spec.md` lines 17, 27, 41, 42, 43, 78, 95, 97, 122, 240 are the deferral hits.

Reconciliation table (source | item | destination | result):

| # | Source | Item | Destination | Result |
|---|---|---|---|---|
| 1 | 040:89; 6-3 runbook:115; verify:95; spec:240 cl.1; D17 | DMARC quarantine/reject, dates, clean report | LU-1 | mapped |
| 2 | 040:90; 6-3 runbook:116 | DMARC report watch, new-sender rule | LU-2 | mapped |
| 3 | 6-3 runbook:117; verify:95 | `accounts.md` `_dmarc` row | Process Notes line 1 (evidence `accounts.md:604` reads `p=quarantine` 2026-12-03, verified) | discharged |
| 4 | 040:92; 6-2 runbook:115; verify:106 | URL Inspection | LU-3 | mapped |
| 5 | 040:93; 6-2 runbook:116 | Bing optional | LU-4 | mapped |
| 6 | 6-2 header `acceptance_pending: no`, `docs_property_needed: no` | sitemap acceptance, docs property | Process Notes line 1 (and LU-3 scope) | discharged |
| 7 | 040:95; 6-1 runbook:147; verify:131 | `@v5` first run | LU-5 | mapped |
| 8 | 040:102; 023:110; spec:95 (A4); plan:533 | A4 watch | LU-6 | mapped |
| 9 | 040:103 | Yoast handle | DC-6 | mapped |
| 10 | 040:104; 024:117 | M1 fix unreleased | DC-7 | mapped |
| 11 | 040:101; spec:97 | gallery-03.jpg | DC-7 | mapped |
| 12 | 040:100; spec:97 | MIT text themes and kit ZIP | DC-8 | mapped |
| 13 | 023:154; 016:130 | five diagrams, `wce-config*` lines | LU-7 | mapped |
| 14 | 023:128; 3-5 gen:122; spec:240 cl.9 | Tested up to | DC-4, WS-5 | mapped |
| 15 | 023:124; 3-6 execute:324; verify:206 | modal message, wporg digest | DC-4, WS-1 (digest superseded, not copied) | mapped |
| 16 | go-live W-1; pds F-S1 | first SVN run | WS-1 | mapped |
| 17 | go-live W-2 | PLUGIN_SOURCE flip | WS-2 | mapped |
| 18 | go-live W-3; spec:17 | guideline 4 | DC-1, DC-9 | mapped |
| 19 | spec:240 readme source section; D19 | readme section | DC-1 | mapped |
| 20 | spec:240 Contributors; pds F-S2 | Contributors | DC-2 | mapped |
| 21 | spec:240 `uninstall.php`; D14 | uninstall | DC-3 | mapped |
| 22 | plan:533, :642 | Plugin Check 2.2.0 | DC-5 | mapped |
| 23 | plan:38 P7; spec:41 D15; spec:96 | re-export rule | DC-10 | mapped |
| 24 | pds F-S3 | A3, A7 | WS-3 | mapped |
| 25 | pds F-S4 | reviewer notes | DC-9 | mapped |
| 26 | pds F-S5 | A5 precondition | WS-4 | mapped |
| 27 | go-live L-1 | netlify redirects, `@v5` | Process Notes line 1 (residual is LU-5) | discharged |
| 28 | go-live L-2 | launch Blocks B-E | Process Notes line 1 (reject is LU-1) | discharged |
| 29 | go-live W-4 | free release gates | Process Notes line 1 | discharged |
| 30 | 040:91, :94, :96-:99 | notes to psl-6-5 and psl-6-review | Process Notes line 2 | not carried, reason recorded |
| 31 | go-live S-1, S-2, B-*, H-* | untouched items | Process Notes line 2 | not carried, reason recorded |

Every item (DC-1 to DC-10, WS-1 to WS-5, LU-1 to LU-7) is named by at least one row, and no item lacks a source; WS-4 and WS-5 draw on pds records I opened. My table has 31 rows against the generator's 33. The differences are only granularity (the generator listed three separate A5/rate-limit/clause rows I folded into rows 8 and 23). Two count errors in the generator's handoff, neither affecting the file: it says sweep 1 found "15 distinct notes" (its own table lists 14, which matches mine), and sweep 2 "13 lines" (12 lines are listed and 12 are printed).

Phase A, acceptance clauses (last bullet of `spec.md:240`):

| Clause | Item | Quoted sentence |
|---|---|---|
| DMARC `quarantine` and `reject` with earliest dates | LU-1 | "`reject_earliest` is 2026-12-17 ... so `reject` runs on or after 2026-12-17 by Block E"; "DMARC went to `p=quarantine` at `psl-6-3` on 2026-12-03" (dates, not prose) |
| What a clean report looks like | LU-1 | "no report shows a sender other than Fastmail's servers failing SPF and DKIM alignment" (equals `launch.md:284`, which calls it "a handbook reading, unconfirmed by any source"; LU-1 repeats that) |
| Re-export rule | DC-10 | "D15 names three runs: the 1.0.1 release, this spec's closure at `psl-6-5`, and after the successor spec" |
| W-1 / W-2 / W-3 | WS-1 / WS-2 / DC-1 and DC-9 | each Scope names the file and action |
| Contributors | DC-2 | "Confirm it against the created wp.org username and re-package after the edit." |
| `uninstall.php` | DC-3 | "records one of two outcomes: no `uninstall.php`, or a guarded one that deletes nothing" |
| readme source and build section | DC-1 | "D19's readme rewrite is the place to add one that names the public repo and the build commands" |
| `Tested up to` at submission | DC-4, WS-5 | "Do it again at upload, after DC-4's 1.1.0 check" |
| Plan: A4, P7, Plugin Check 2.2.0 | LU-6, DC-10, DC-5 | all present |

## Phase C: Citations, dates, owners

Citations: the file cites 52 distinct `file:line` or `session-NNN.md:L` references. I read all of them with `sed -n '<L>p'` (more than the DMARC, re-export and owner subset): `spec.md` 17, 41, 43, 78, 95, 96, 97; `project-plan.md` 642 (38 and 533 read from the earlier sweep); go-live 13, 19, 25 and pds 39, 45, 51, 57, 63, 69 (all headings that match the cited IDs); `session-040.md` 89, 90, 92, 93, 95, 100-104; `session-023.md` 110, 124, 128, 154; `session-016.md:130`; `session-024.md:117`; `readme.txt` 2 and 5; `yoast/index.ts:222`; `features.ts:44`; `launch.md:284`; `accounts.md:604`; `wporg-rules-gaps.md` 15, 110, 112, 113; psl-3-1 generator:108; psl-3-5 generator:122; psl-3-6 execute:324; psl-6-1/2/3 runbook lines. Each shows what it is cited for.

Dates: `runbook-result-1.md` header lines read `dmarc_decision: quarantine`, `quarantine_earliest: 2026-12-03 (applied)`, `reject_earliest: 2026-12-17`; the file's dates equal these, and 2026-12-17 is 14 days after 2026-12-03. Search Console: `acceptance_pending: no`, `docs_property_needed: no` match LU-3. `mkt_purge_workflow_v5_run: none yet` matches LU-5.

Owners: no `**Owner**` line names `psl-final`, `psl-review-full` or `psl-6-*` (the generator's check reproduced by the structure pass and by reading the file). `database-config-mode` is in `active.yaml` (line 22, status draft). `active.yaml:20` reads "wp.org compliance (database config mode) and submission", which the intro quotes. DC items and their cited lines: DC-1/DC-2 D19 (`DCM:46`, covers readme source section and Contributors) and Phase 8 row ("Readme rewrite"), covers; DC-3 D14 (`DCM:41`) plus Phase 9, can absorb (the item states the open choice instead of deciding); DC-4 and DC-5 Phase 9 row (`DCM:128` has both lines), covers; DC-6/DC-7 D20 (`DCM:47`, 1.1.0 ships both builds from one tree), can absorb; DC-8 D18 (`DCM:45`), can absorb; DC-9 D20 (Block J reviewer notes), covers; DC-10 D20 and Phase 9 ("the public source repo re-exported"), covers. WS items go to a not-yet-created submission spec, which the intro justifies from `active.yaml`'s summary line and `DCM` ending "ready to submit".

Decisions quoted, not re-made: D15 and P7 match `spec.md:41` and `project-plan.md:38`; D17 matches `spec.md:43`; the C1 acceptance is not restated.

## Phase Q: Qualitative

Scopes name a file, command or trigger throughout (for example `npm run build:free`, `rg -n 'link to GitHub' marketing-site/src`, `scripts/build-kit-zip.mjs`, the version-check URL). Priorities carry a one-line justification. No duplication: DC-1/DC-9 and DC-4/WS-5 split one hand-off across two owners on purpose and cross-reference each other; DC-7 merges two edits sharing one owner and one verification, which is acceptable. LU-7 lists four template files; `php-evaluator.md:259` also mentions the old slug but as a post-rename note, and `evaluator/prompt.md:641` is an origin story, which the item says stays. Prose is plain sentences.

Observation outside the deliverable (not a finding): `operations/launch.md` line 3 still lists Block C in `unrun_blocks` although psl-6-2 ran it. LU-1's statement that Block E stays on the unrun list is true; Block C's entry is the psl-6-review's to judge (the file's Process Notes already hands "Block C's unconfirmed labels" to it).

## Phase X: Privacy

Control file built from split pieces: `rg -c` with the five patterns printed `5`. Sweep over `follow-up.md` and `psl-6-4/handoffs/` (excluding `task-creation-*`): no output, `exit=1`. Address count outside the allowed set: `0`. The file names `worldofth/section-editor-kit-source` and `worldofth/sek-marketing-site` (public repo and org names already in the chapters); it does not contain the Contributors value, the wporg digest, any verification value or any personal address.

## Scope

`git status --porcelain` lists `follow-up.md` (new) and the task's `handoffs/` (modified `index.yaml`, `generator-result-1.md`, `process-reflection-generator.md`). Nothing else changed.

## Findings

Blocking: none.
Non-blocking: the generator's handoff miscounts two totals (15 distinct notes, 13 `For psl-6-4` lines; actual 14 and 12); the file itself is unaffected.

## Verdict

pass
