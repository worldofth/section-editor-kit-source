# Task-creation review, Phase 6 of public-source-launch (round 2, delta re-review)

I worked read-only. I made 2 unauthenticated GitHub API calls, ran `dig` and DNS-over-HTTPS GETs, and sent curl GETs to the live hosts. No `.env` file was read and no file was written. The P6 extraction was probed in list mode only, because my mode forbids creating scratch files.

## Verdict

**REQUEST_CHANGES.** Open: **3 High, 0 Medium, 5 Low.**

- All 28 round-1 findings had a fix applied: 25 are resolved cleanly.
- Three fix hunks brought in a false fact: M4's DNS-over-HTTPS branch, H4's evaluator command, and L5's parenthetical. Each is counted once, as R2-H1, R2-H2 and R2-H3.
- All three Highs are FALSE fact rows, which this review treats as High by rule. Each needs a one-line fix:
  - **R2-H1** is the only one with real impact: if `dig` is missing, the verification value leaks into a record.
  - **R2-H2** is a command that fails at once with exit 2.
  - **R2-H3** is a sentence that wrongly describes which patterns a sweep uses.

---

## Prior-finding status

| id | status | evidence |
|---|---|---|
| H1 | RESOLVED | psl-6-4 generator/prompt.md:25, evaluator/prompt.md:23, documentation/prompt.md:17, handoffs/task-creation-result.md:17. The sweep covers all of `progress/` and groups copies; re-probed (69 copies, 7 origin tags, 9 distinct notes). |
| H2 | RESOLVED | psl-6-4 generator:26, evaluator:24; psl-6-review review/prompt.md:62. `^(\s*[-*]\s*)?For psl-6-4\b` finds 3 lines. |
| H3 | RESOLVED | psl-6-1 runbook/prompt.md:31 ("six paths per host … plus `/article/`"; matches launch.md:174, :183). |
| H4 | REGRESSED (counted as R2-H2) | The mapping is right at psl-6-5 generator:30 and evaluator:32. But the evaluator's new confirm command `rg -n '^# Step' tasks/psl-4-4/handoffs/rehearse-publish.sh` does not resolve from the declared working directory. |
| H5 | RESOLVED | psl-6-review review/prompt.md:42 (Block C is a decision only if `c_unrun_decision` is recorded) and :64 (otherwise judged under The chapters); manifest.yaml:20. |
| H6 | RESOLVED | psl-6-5 verify/prompt.md:76 `mkdir "$T/parent"; …` (Low R2-L5: `-p`). |
| H7 | RESOLVED | psl-6-3 handoffs/task-creation-result.md:17 (BaseLayout :84-85, :89-91; docs-site/astro.config.mjs). |
| M1 | RESOLVED | psl-6-1 verify:43; psl-6-2 verify:38; psl-6-review review:55. Re-probed under `set -euo pipefail`. |
| M2 | RESOLVED | psl-6-5 generator:48, verify:68 (the blocked-stop `execute-result-<n>.md` exception). |
| M3 | RESOLVED | psl-6-5 execute:68-73 (ask), :100 (`c_unrun_decision` header); documentation:30, :41. |
| M4 | REGRESSED (counted as R2-H1) | psl-6-2 runbook:24, :34; psl-6-3 runbook:25. The dig branch is correct. In the DNS-over-HTTPS branch, the new claim "never the raw apex list" is FALSE. |
| M5 | RESOLVED | psl-6-4 evaluator:46: a count against an allow-list, never printed (Low R2-L4: a sentence-final dot gives a false positive). |
| M6 | RESOLVED | psl-6-review review:67 (whole-register sweep, bounded form); documentation:28. |
| L1 | RESOLVED | psl-6-5 generator:32 (full input list; matches export-source.mjs:294-299). |
| L2 | RESOLVED | psl-6-3 verify:39 (property-anchored count). |
| L3 | RESOLVED | psl-6-4 generator:15. |
| L4 | RESOLVED | psl-6-4 generator:45 (5-line control, expects 5). |
| L5 | REGRESSED (counted as R2-H3) | The 6-line control at psl-6-5 verify:84-85 is right. The new parenthetical at verify:91 is FALSE. |
| L6 | RESOLVED | psl-6-5 execute:54 (`webmail_guard`'s "read by the maker" part); no `webmail_new_read` is left. |
| L7 | RESOLVED | psl-6-1 runbook:47; psl-6-review review:54. No "`gh` is not installed" is left. |
| L8 | RESOLVED | psl-6-1 runbook:47; documentation:30 (one re-addressed token). |
| L9 | RESOLVED | psl-6-1 documentation:19; psl-6-2 documentation:17; psl-6-3 documentation:17. |
| L10 | RESOLVED (residual R2-L1) | psl-6-5 generator:44 makes it a hard assertion and evaluator:23 re-reads the code. generator:66 and manifest:13 still read "differs / judged by the evaluator". |
| L11 | RESOLVED | psl-6-5 verify:68 `git show <head>:…` (`head:` exists at execute:82). |
| L12 | RESOLVED | psl-6-2 runbook:40, :82; verify:23; documentation:21. |
| L13 | RESOLVED (residual R2-L2) | psl-6-5 generator:45, evaluator:20, :30, execute:31, :54: paths and line counts only, plus risen files. task-creation-result.md:21 still says "domains". |
| L14 | RESOLVED | psl-6-1 runbook:35, :43, :79-80, :91-92 ↔ verify:22; psl-6-3 runbook:36, :52, :86-87, :99-100 ↔ verify:22, :25. |
| L15 | RESOLVED | psl-6-4 generator:17; evaluator:31 (active.yaml:19-20). |

---

## Delta fact table

| # | Task | file:line | Asserted fact | Check | Result |
|---|---|---|---|---|---|
| 1 | 6-1 | runbook:31 | Check fence reads six paths per host (home, robots.txt, sitemap index, security.txt, a 404, one `/_astro/` asset) plus `/article/` | sed launch.md:165-187 | TRUE (:174, :183) |
| 2 | 6-1 | runbook:31 | The verifier then reads every URL in both sitemaps | verify:42-43 | TRUE |
| 3 | 6-1 | runbook:35,43,80,92; verify:22 | Header parity: `precondition_fence_lines`, `check_fence_lines`, split `*_last_line` | rg field names | TRUE |
| 4 | 6-1 | runbook:47 | Agents cannot read the marketing repo's Actions: the repo is private | API GET | TRUE (404) |
| 5 | 6-1 | doc:19 | `accounts.md` proven with `[F, K]`, `site-deploys.md` with `[G]` | operations/README.md table | TRUE |
| 6 | 6-1 | doc:19 | Blocks A and D ran at gl-8-1 | launch.md:10 | TRUE |
| 7 | 6-1 | verify:43 | `{ rg -o -i '<meta…noindex' … \|\| true; } \| wc -l` prints 0 and the script continues under `set -euo pipefail` | bash -c on the live home page | TRUE (0, exit 0; `/article/` gives 1; the bare form exits 1) |
| 8 | 6-2 | runbook:24 | With `dig`, state-before prints only the google count, the `v=spf1` line and `v=DMARC1`, never the raw apex list | dig +short (one record per line) | TRUE |
| 9 | 6-2 / 6-3 | runbook:24 / runbook:25 | The same "prints only … never the raw apex list" holds in the DNS-over-HTTPS branch the prompts prescribe | curl DoH \| wc -l | **FALSE** (the answer is one JSON line with 0 newlines, so `rg 'v=spf1' "$tmp/apex.txt"` prints every apex record, including the verification value) → R2-H1 |
| 10 | 6-2 | runbook:24 | `{ rg -o 'google-site-verification' … \|\| true; } \| wc -l` is 0 at authoring | dig \| rg -o \| wc -l | TRUE (0) |
| 11 | 6-2 | runbook:40,82; verify:23; doc:21 | `home_index_status` parity | rg | TRUE |
| 12 | 6-2 | runbook:40 | URL Inspection status text | — | UNVERIFIABLE (account; the runbook records it, verify:23 checks it) |
| 13 | 6-2 | doc:17 | Lesson narrowed-bar facet says to amend at task creation | lessons/index.yaml (~:513) | TRUE |
| 14 | 6-2 | verify:38 | Wrapped zero-expected count | same as row 7 | TRUE |
| 15 | 6-3 | runbook:36,52,87,100; verify:22,25 | `d_images_fence_lines`, `e_check_fence_lines` parity (`not run` on hand-on) | rg | TRUE |
| 16 | 6-3 | verify:39 | `{ rg -o "property=[\"']?og:image[\"' >]" … \|\| true; } \| wc -l` prints 1; bare `og:image` matches 4 | live pages, bash | TRUE (1 for each of 5 properties on all 4 pages; bare 4) |
| 17 | 6-3 | tcr:17 | BaseLayout :84-85 title/description, :89-91 image/w/h; docs tags from astro.config.mjs | rg og: | TRUE |
| 18 | 6-4 | gen:25 | Whole-register sweep: 69 copies, 7 origin tags | rg \| wc; uniq | TRUE |
| 19 | 6-4 | gen:25; eval:23; doc:17 | Five at session-037:104-108 plus four only at session-023:110, :124, :128, :154 (A4 watch, 2× Tested up to, diagrams) | grouped by tag and body | TRUE (9 distinct) |
| 20 | 6-4 | gen:25; review:66 | session-024.md:87 left them for follow-up.md | sed | TRUE |
| 21 | 6-4 | gen:25 | The A4 watch appears twice | 023:110 (psl-3-6), 037:106 (psl-3-review) | TRUE |
| 22 | 6-4 | eval:23 | The bare `→ psl-6-4\]` finds fewer | rg | TRUE (0) |
| 23 | 6-4 | gen:26; eval:24 | Carry-forward sweep: 3 lines incl. psl-3-5 generator-result-1:122 and psl-3-6 execute-result-1:324 | rg as written | TRUE |
| 24 | 6-4 | gen:15 | go-live uses W, L, S, B, H; pds uses G, F-S, P | rg `^### ` | TRUE |
| 25 | 6-4 | gen:17; eval:31 | active.yaml's psl summary says "wp.org compliance (database config mode) and submission" | sed active.yaml:9-20 | TRUE (:19-20) |
| 26 | 6-4 | gen:45; eval:46 | 5-line control gives 5, one per pattern | stdin, per pattern | TRUE |
| 27 | 6-4 | eval:46 | The allow-list count prints 0 on a clean file and never prints an address | bash pipefail probe | TRUE (a sentence-final dot gives a false 1; R2-L4) |
| 28 | all | manifest.yaml | Manifests parse as YAML (escaped `\\s`, `\\b`) | python yaml.safe_load | TRUE |
| 29 | 6-5 | gen:30; eval:32 | Step 2 = C first-run, 3-4 = D steps 1-2, 5 = idempotence; no B step | rg `^# Step` | TRUE (:70, :78, :111, :132) |
| 30 | 6-5 | gen:30 | The old script predates both added-path listings | rg diff-filter/comm/added | TRUE (none) |
| 31 | 6-5 | eval:32 | `rg -n '^# Step' tasks/psl-4-4/handoffs/rehearse-publish.sh` runs from the evaluator's working directory (repo root, eval:7) | rg from repo root | **FALSE** ("No such file or directory", exit 2) → R2-H2 |
| 32 | 6-5 | gen:32 | The input list matches the script header's input set | export-source.mjs:294-299 | TRUE (index.html is an extra, harmless) |
| 33 | 6-5 | gen:32 | Newest input commit is 0755e0de, an ancestor of 4b7104c3 | git log; merge-base | TRUE (0 input commits since 4b7104c3) |
| 34 | 6-5 | gen:44; eval:23 | `syncWorkingCopy` writes when a file is absent, its bytes differ or its exec bit differs, so `wc_written` = A + M | export-source.mjs:1497-1505 | TRUE (skip only if a regular file with equal exec bit and bytes; no tracked `.gitattributes`) |
| 35 | 6-5 | gen:48; verify:68 | A `blocked` stop commits only `execute-result-<n>.md` and `handoffs/index.yaml` | execute:121; irreversible pipeline yaml:237-239 | TRUE |
| 36 | 6-5 | gen:48 | A committed execute-result then enters the snapshot | manifest:310-317 includes `.context/praxis/specs/`; the export stages from the index (export-source.mjs:1824) | TRUE |
| 37 | 6-5 | verify:68 | The execute record has a `head:` line | execute:82 | TRUE |
| 38 | 6-5 | verify:76 | `mkdir "$T/parent"; git -C "$T/clone" archive HEAD^ \| tar -x -C "$T/parent"` works | `git archive HEAD^ \| tar -tf - \| wc -l` (read-only) | TRUE (exits 0 0 0; round 1's only failure was the missing directory) |
| 39 | 6-5 | verify:76 | The archive equals the tree (no export-ignore) | git ls-files `.gitattributes` | TRUE (none tracked) |
| 40 | 6-5 | verify:84-85, :91 | 6-line control with 6 patterns prints 6, one per pattern | stdin | TRUE |
| 41 | 6-5 | verify:91 | "the clone sweep uses the first five patterns" | verify:86 | TRUE |
| 42 | 6-5 | verify:91 | "the task-folder sweep adds the webmail one" (to the first five) | verify:87 | **FALSE** (it carries 4 of the five, missing `sk[_]live_`, plus webmail) → R2-H3 |
| 43 | 6-5 | verify:87 | The task-folder sweep has no self-match today | run as written | TRUE (exit 1) |
| 44 | 6-5 | execute:68 | README:21 says "C stays listed until the existing-working-copy branch is followed" | rg -n -o | TRUE |
| 45 | 6-5 | execute:68 | The note says "clear C from `unrun_blocks`" | session-037 token | TRUE |
| 46 | 6-5 | execute:73,100; doc:30,41; review:42,64 | `c_unrun_decision` parity (execute, documentation, review) | rg | TRUE (verify does not check it: R2-L3) |
| 47 | 6-5 | eval:75-77; execute:19,54; verify:76 | `webmail_risen_files` / `rehearsal_webmail … risen r` parity | rg | TRUE |
| 48 | 6-5 | execute:95; verify:21 | `webmail_guard` holds the maker's read | rg | TRUE |
| 49 | 6-5 | execute:73 | The maker's keep-C / clear-C reply | — | UNVERIFIABLE (future; doc:30 has a missing-line fallback) |
| 50 | 6-5 | gen:45; eval:30 | New and risen file lists | — | UNVERIFIABLE (future; the evaluator reproduces them, execute compares, verify re-derives) |
| 51 | 6-5 | doc:30; tcr:25 | The README's general rule and its psl-4-4 clause point different ways | README § Chapters, :21 | TRUE |
| 52 | 6-5 | gen:45; verify:76 | `{ rg -c … <file> \|\| true; }` prints a bare count, address-free | rg -c on a single file | TRUE |
| 53 | 6-5 | verify:68 | `git ls-files <psl-6-5 handoffs>` shows the committed set at `<head>` | ls-files reads the index; at verify time HEAD = execute `head:` | TRUE (in practice; `ls-tree <head>` would be exact; observation) |
| 54 | 6-rev | review:67 | Whole-register bounded token sweep over `progress/` and `spec.md` runs | rg \| wc | TRUE (581 tokens, 210 open copies; spec.md 0) |
| 55 | 6-rev | review:67 | Base step 9 is `rg -n 'COORDINATION-NOTE \(open\)' <spec>/progress <spec>/spec.md` | phase-review.md:55 | TRUE |
| 56 | 6-rev | review:54 | Both site repos are private | API GETs | TRUE (404 / 404) |
| 57 | 6-rev | review:62, :66; manifest:14 | The four session-023 notes and session-037's 13 | rows 19-20; round-1 row 89 | TRUE |

**57 facts checked: 51 true, 3 false, 3 unverifiable.** Each unverifiable row names the runtime record or probe that carries it.

---

## Adopted-fix re-probe

| P | Adopted at | Round-1 mark | Re-probe now | Result |
|---|---|---|---|---|
| P1 | 6-4 gen:25, eval:23, doc:17, tcr:17 | PROBED | Whole-register sweep, grouped | PROPOSED-PROBED TRUE (69 / 7 / 9 distinct) |
| P2 | 6-4 gen:26, eval:24; 6-rev review:62 | PROBED | rg as written | PROPOSED-PROBED TRUE (3) |
| P3 | 6-1 runbook:31 | PROBED | launch.md:174, :183 | PROPOSED-PROBED TRUE |
| P4 | 6-5 gen:30, eval:32 | PROBED | rg `^# Step` | PROPOSED-PROBED TRUE (the eval command path is broken: R2-H2) |
| P5 | 6-rev review:42, :64; 6-5 execute:68 | PROBED | README:21; session-037 note | PROPOSED-PROBED TRUE |
| P6 | 6-5 verify:76 | UNPROBED | `git archive HEAD^ \| tar -tf -` exits 0 0 0; extraction write not run (read-only mode); round 1 proved the only failure was the missing directory | PROPOSED-PROBED TRUE (read-only form) |
| P7 | 6-3 tcr:17 | PROBED | rg og: BaseLayout | PROPOSED-PROBED TRUE |
| P8 | 6-1 verify:43; 6-2 verify:38; 6-2 runbook:24; 6-3 runbook:25; 6-3 verify:39; 6-rev review:55 | PROBED | Live pages under pipefail | PROPOSED-PROBED TRUE |
| P9 | 6-5 gen:48, verify:68 | UNPROBED | execute:121 commits only that file and index.yaml; the manifest includes specs; the export stages from the index; `git ls-files` runtime check carried | PROPOSED-PROBED TRUE |
| P10 | 6-2 runbook:24, :34; 6-3 runbook:25; 6-rev review:55 | PROBED (dig) | DoH answer is one line | PROPOSED-PROBED: TRUE for dig, **FALSE for the DoH branch** (R2-H1) |
| P11 | 6-4 eval:46 | PROBED | bash pipefail probe | PROPOSED-PROBED TRUE (trailing-dot false positive: R2-L4) |
| P12 | 6-rev review:67, doc:28 | PROBED | 581 tokens / 210 open | PROPOSED-PROBED TRUE |
| P13 | 6-3 verify:39 | PROBED | 4 live pages × 5 properties | PROPOSED-PROBED TRUE |
| P14 | 6-4 gen:45; 6-5 verify:84-85 | PROBED | stdin per pattern | PROPOSED-PROBED TRUE (5; 6) |
| P15 | 6-5 gen:32 | PROBED | git log; header :294-299 | PROPOSED-PROBED TRUE |
| P16 | 6-4 gen:15 | PROBED | rg headings | PROPOSED-PROBED TRUE |
| P17 | 6-1/2/3 doc | PROBED | README table | PROPOSED-PROBED TRUE |
| P18 | 6-5 gen:44, eval:23 | PROBED | export-source.mjs:1497-1505 | PROPOSED-PROBED TRUE |
| P19 | L6 execute:54; L7 runbook:47, review:54; L8 runbook:47, doc:30; L11 verify:68; L12 runbook:40; L13 gen:45; L14 headers; L15 gen:17 | UNPROBED (wording) | L7: 404s; L11: `head:` at execute:82; L14: parity rg; L15: active.yaml:19-20; L12 and L13 depend on the future record or maker | PROPOSED-PROBED TRUE for L7, L11, L14, L15; L6, L8 and L13 are wording, checked against their consumers (TRUE); L12 is account state carried by `home_index_status` and verify:23 |

There is no unflagged unprobed adoption: P6 and P9 are now probed.

---

## New findings

### High

**R2-H1: psl-6-2 runbook/prompt.md:24; psl-6-3 runbook/prompt.md:25 (and psl-6-review review/prompt.md:55). The DNS-over-HTTPS branch prints the raw apex list.**
- **Problem:** Both state files say "else the DNS-over-HTTPS form", and then "the file prints only … the `v=spf1` line(s) (`rg 'v=spf1' "$tmp/apex.txt" || true`) …, never the raw apex list". A Cloudflare DoH answer is a single JSON line with no newline (probe: `wc -l` = 0). In that branch, `rg 'v=spf1'` prints the whole answer, including the `google-site-verification=` record once psl-6-2 step 2 has added it. psl-6-3 always runs after that record exists.
- **Failure scenario:** `dig` is absent, so the DoH form is used. The re-run log quotes the verification value, and the record holds it.
- **Practical impact:** limited today, because `dig` is installed, so the run takes the dig branch.
- **Fix text** (both runbooks; mirror it in review:55): "With the DNS-over-HTTPS form, split the answer into one record per line before any print: `curl -sS -H 'accept: application/dns-json' '<url>' | jq -r '.Answer[]?.data' > "$tmp/apex.txt"` when `command -v jq` succeeds, else `… | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{for(const a of JSON.parse(s).Answer||[])console.log(a.data)})' > "$tmp/apex.txt"`; then apply the same three prints."
- **PROPOSED-PROBED (TRUE):** jq and node each print `"v=spf1 include:spf.messagingengine.com ?all"` as its own line from the live DoH answer, exit 0.

**R2-H2: psl-6-5 evaluator/prompt.md:32. The H4 confirm command fails.**
- **Problem:** `rg -n '^# Step' tasks/psl-4-4/handoffs/rehearse-publish.sh` is spec-relative. The evaluator's declared working directory is the repo root (eval:7), where the command exits 2 with "No such file or directory".
- **Fix text:** "`rg -n '^# Step' .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh`".
- **PROPOSED-PROBED (TRUE):** from the repo root it prints 8 Step lines (:48 to :169).

**R2-H3: psl-6-5 verify/prompt.md:91 (with :87). The parenthetical misdescribes the task-folder sweep.**
- **Problem:** "(the clone sweep uses the first five patterns; the task-folder sweep adds the webmail one)" is false. The task-folder sweep at :87 has `ghp`, `github[_]pat_`, `@tom[-]hopkins`, webmail and `BEGIN OPENSSH`, but no `sk[_]live_`. So one control-proven pattern is never swept over the task folder.
- **Fix text:** add `-e 'sk[_]live_'` to the :87 task-folder sweep (all six patterns, matching the 6-line control), and keep :91's wording.
- **PROPOSED-PROBED (TRUE):** the six-pattern task-folder sweep over psl-6-5/ exits 1 today, with no self-match.

### Medium
None.

### Low

**R2-L1: psl-6-5 generator/prompt.md:66; manifest.yaml:13. L10's assertion is not carried to the step-10 template or the manifest.**
- **Problem:** Step 5 (gen:44) now prints only `rehearsal_written_check: equal` and stops otherwise. The step-10 template still reads `<equal | differs (…)>`, and the manifest still says "wc_written compared with added + modified (recorded, judged by the evaluator)".
- **Fix text:** gen:66 becomes `rehearsal_written_check: equal`. manifest:13 becomes "wc_written asserted equal to added + modified (syncWorkingCopy's write rule)".
- **PROPOSED-PROBED (TRUE):** gen:44 and eval:23 both require `equal`.

**R2-L2: psl-6-5 manifest.yaml:15; handoffs/task-creation-result.md:21. Stale wording after H4 and L13.**
- **Problem:** The manifest still says the drift diff runs "against Blocks B, C and D as they stand". task-creation-result.md:21 still says "The guard reports paths, line counts and domains". Both contradict the maker's paths-only decision and the file's own Round-1 paragraph at :27.
- **Fix text:** manifest:15 becomes "rehearse-publish.sh Steps 2 to 5 against Blocks C and D as they stand; Block B's and Block D step 2's added-path listings listed as new". tcr:21 becomes "The guard reports paths and matching-line counts only (new and risen files)".
- **PROPOSED-PROBED (TRUE):** an rg sweep finds exactly these two stale lines.

**R2-L3: psl-6-5 verify/prompt.md:19-23; execute/prompt.md:100. `c_unrun_decision` has no verifier check and no value for a run that stops.**
- **Problem:** The verifier's Phase 1 does not check the new `c_unrun_decision` header line. The header template also offers no value for `blocked` or `abort`.
- **Fix text:** add to verify Phase 1: "`c_unrun_decision` reads `keep C` or `clear C` with the maker's words quoted (a missing line is an `iterate` routed to execute)". Change execute:100 to `<keep C | clear C> ("<the maker's words>") | not asked (blocked|abort)`.
- **PROPOSED-UNPROBED:** needs a future execute record. The documentation fallback at doc:30 already covers a missing line.

**R2-L4: psl-6-4 evaluator/prompt.md:46. Address count false positive.**
- **Problem:** `[A-Za-z0-9.-]+` after `@` captures a sentence-final dot, so "…support@sectioneditorkit.com." counts as 1 outside the allow-list.
- **Fix text:** use `rg -o '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+'`.
- **PROPOSED-PROBED (TRUE):** with an allowed address plus a trailing dot, `git@github.com`, and one other address, it counts 1, the other address only.

**R2-L5: psl-6-5 verify/prompt.md:76. `mkdir` fails on a re-run.**
- **Problem:** `mkdir "$T/parent"` fails with "File exists" if Phase 4 is re-run in the same `$T` under `set -e`.
- **Fix text:** use `mkdir -p "$T/parent"`.
- **PROPOSED-PROBED (TRUE):** `mkdir -p` on an existing directory exits 0.

### Observations (no action)
- psl-6-5 execute:66-74: the Block C ask sits between the `execute` and `blocked` bullets. It renders fine, because CommonMark lets a list interrupt a paragraph.
- verify:68: `git ls-tree -r --name-only <head> -- <dir>` would be exact where `git ls-files` reads the index. The two agree while HEAD equals `head:`, which it does at verify time.
- Shell-hazard sweep of the changed hunks, all clean:
  - no `=====` separators;
  - no zsh `path` or `status` variables;
  - no string-held commands;
  - no rg flags after `--`;
  - no pipeline ending in an early-exit reader (the hits are prose warnings);
  - the planted controls equal their pattern counts (psl-6-4 5/5, psl-6-5 6/6);
  - every privacy sweep over the six Phase 6 folders exits 1, so nothing self-matches;
  - no address, domain or verification value is written into a record, apart from R2-H1's DoH branch.
- Probe note: in zsh, a generalised `"…$p[\"' >]"` would parse `$p[` as a subscript. The prompts use a literal property name, so they are not affected.

---

## Overall assessment

Open: **3 High** (R2-H1, R2-H2, R2-H3; each also accounts for a REGRESSED round-1 fix: M4, H4 and L5), **0 Medium**, **5 Low** (R2-L1 to R2-L5). No round-1 finding is UNRESOLVED.

**Verdict: REQUEST_CHANGES.** All three Highs have one-line, probed fix texts. After them, only Lows remain, and the phase would meet the APPROVE bar.
