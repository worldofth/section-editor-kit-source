# Task-creation review, Phase 6 of public-source-launch (round 1, full review)

I worked read-only throughout. I made 6 unauthenticated GitHub API calls, ran DNS reads with `dig`, and sent curl GETs to both live hosts and both platform hosts. No `.env` file was read and no file was written.

## Verdict
**REQUEST_CHANGES.** Open findings: 7 High, 6 Medium, 15 Low.

The three most important problems:
- **psl-6-4's completeness sweeps are too narrow (H1, H2).** The generator and evaluator both look only in the newest register session and use a strict `^For psl-6-4:` pattern. Together they miss four open notes owed to `follow-up.md`, plus two carry-forward lines. One of the missed notes (the five pre-brand diagrams) has no other source, so it would be left out of `follow-up.md` and the evaluator would still pass the file.
- **psl-6-review treats an author choice as a maker decision (H5).** Its decided-scope list says the maker chose to keep Block C in `publish-source.md`'s `unrun_blocks`. That choice was made by the task author, flagged for the review, and contradicts both the README's own psl-4-4 clause and the open note that asks to clear C (M3).
- **Several prescribed commands fail as written.** The `rg -o … | wc -l` counts stop a `set -euo pipefail` script exactly when the result is the expected 0 (M1). The verifier's `tar -x -C "$T/parent"` fails with exit 2 because the directory is never created (H6). The rehearsal's assertion that this task's records are absent breaks on the prompt's own blocked-then-resume route (M2).

Everything else checked out: 85 of 101 facts are true, every chapter fence ends where the prompts say, and both live sites, DNS and the public repo match what the prompts assert.

---

## Live-tree fact table

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 6-1 | runbook:13 | `rg -F '## Block B: Official launch'` finds the heading; the 1st bash fence after it is the precondition fence, the 2nd the check fence | awk extraction from heading | TRUE (launch.md:139, :165) |
| 2 | 6-1 | runbook:13 | precondition fence last line `echo "PRECONDITION: both platform hosts redirect"` | awk extraction | TRUE (18 lines) |
| 3 | 6-1 | runbook:13 | check fence last line `echo "NOINDEX OFF: no x-robots-tag on either host"` | awk extraction | TRUE (21 lines) |
| 4 | 6-1 | runbook:12 | Block B Who: "maker or AI (local) for the check" | sed launch.md:126 | TRUE |
| 5 | 6-1 | runbook:25 | the inbound regex finds 4 notes in session-037 (3× psl-5-3, 1× psl-5-review) | rg as written | TRUE (:97-100) |
| 6 | 6-1 | runbook:26 | both hosts send `x-robots-tag: noindex` | curl -D | TRUE |
| 7 | 6-1 | runbook:27 | the usage rg command finds the 2026-11-20 reading (373.1 MB / 3 of 300); psl-5-3's `usage_rule` repeats it | rg as written | TRUE |
| 8 | 6-1 | runbook:31 | "the step 4 check reads every response on both hosts" | fence launch.md:170-184 | **FALSE** (actual: 6 paths per host plus `/article/`; verify:40 itself says six) |
| 9 | 6-1 | runbook:31, verify:44 | `/article/` answers 200 with exactly one robots noindex meta; `SHOW_ARTICLES` is false; it is not in the sitemap | curl, rg; features.ts:27 | TRUE |
| 10 | 6-1 | runbook:41 | trigger path **Deploys > Trigger deploy > "Deploy project"** | site-deploys.md Block E step 2 | TRUE |
| 11 | 6-1 | runbook:41 | log line `noindex header not applied (SITE_NOINDEX is not "true")`; integration.mjs byte-identical in both sites | sed :36-45; cmp | TRUE (:41-43; identical) |
| 12 | 6-1 | runbook:39 | `SITE_NOINDEX` values per context | — | UNVERIFIABLE (account state; runbook step 2 records them) |
| 13 | 6-1 | runbook:47 | cron 03:17 UTC; the `@v5` deploy merged 2026-12-02 | rg cron; git -C marketing-site log | TRUE (`17 3 * * *`; d94895f 2026-12-02 08:40Z) |
| 14 | 6-1 | runbook:47 | `gh` is not installed and the marketing repo is private | command -v gh; curl | TRUE today (exit 1; 404) — wording, see L7 |
| 15 | 6-1 | runbook:47 | a first `@v5` run exists | — | UNVERIFIABLE (future, private Actions; the maker's read is carried) |
| 16 | 6-1 | verify:40 | the check fence reads six paths per host | fence :174 | TRUE |
| 17 | 6-1 | verify:42 | 1 sitemap / 7 URLs (marketing), 1 / 35 (docs) | curl + rg -o \| wc -l | TRUE |
| 18 | 6-1 | verify:43 | `/.well-known/security.txt` answers 200 on both hosts | curl | TRUE |
| 19 | 6-1 | verify:43 | `rg -o -i '<meta…noindex' body \| wc -l` prints 0 | bash -c with pipefail | TRUE in plain shell; exit 1 under `set -euo pipefail` (M1) |
| 20 | 6-1 | verify:46 | robots.txt has `Allow: /`, no `Disallow`, names the sitemap | curl | TRUE |
| 21 | 6-1 | verify:47 | deep paths on both platform hosts: first hop 301 to the same path, final 200 | curl -D / -L | TRUE |
| 22 | 6-1 | verify:48 | HSTS on both home pages, no `set-cookie` | curl -D | TRUE |
| 23 | 6-1 | tcr:17 | neither netlify.toml nor `_headers` sets x-robots-tag | rg --hidden -uu | TRUE (netlify.toml:23 is a comment) |
| 24 | 6-1 | manifest:14 | phase-5-review.md:322 allows the three notes to close as one | sed | TRUE |
| 25 | 6-2 | runbook:13 | Block C fence has no closing echo; its last line is `done` | awk | TRUE (27 lines; the inner loop ends `done < "$tmp/locs.txt"`) |
| 26 | 6-2 | runbook:13 | pass lines `apex TXT: …` and `<loc>: <n> URLs, <bad> on another host` | launch.md:215, :230 | TRUE |
| 27 | 6-2 | runbook:24 | SPF `v=spf1 include:spf.messagingengine.com ?all` (one record); DMARC `p=none` text; 0 google TXT records | dig | TRUE |
| 28 | 6-2 | runbook:12 | Block C Who: "maker or AI (local) for the checks" | launch.md:195 | TRUE |
| 29 | 6-2 | doc:17 | steps 1, 3 and 5 labels marked "(unconfirmed)"; the step 4 sentence is verbatim | launch.md:199-203 | TRUE |
| 30 | 6-2 | doc:23 | the What We Don't Know bullet text | spec.md:77 | TRUE |
| 31 | 6-2 | doc:28 | AC 6 bullet text; the plan's Success Criteria says "(or the acceptance routed with dates)" | spec.md:236; plan:678 | TRUE |
| 32 | 6-2 | tcr:17 | `dig` is installed | command -v | TRUE |
| 33 | 6-2 | runbook:34-40 | Search Console statuses and acceptance time | — | UNVERIFIABLE (account; recorded by the runbook) |
| 34 | 6-2 | verify:31 | at least one google-site-verification record after step 2 | — | UNVERIFIABLE (future DNS; verify Phase 2 probes it) |
| 35 | 6-3 | runbook:14 | Block D fence last line `echo "SHARE IMAGES: …"` | awk | TRUE (22 lines) |
| 36 | 6-3 | runbook:14 | Block E last line `echo "_dmarc is at p=${policy} …"`; `<DMARC_POLICY>` appears in every occurrence | awk count | TRUE (2 occurrences, :294 and :296) |
| 37 | 6-3 | runbook:12 | Who lines for D and E | launch.md:242, :280 | TRUE |
| 38 | 6-3 | runbook:26 | `p=none` went live 2026-11-18; earliest dates 12-02 and 12-16 | spec.md:59; arithmetic | TRUE |
| 39 | 6-3 | runbook:31 | Block E's clean-report definition quote | launch.md:284 | TRUE |
| 40 | 6-3 | runbook:34 | four pages carry og tags 1200×630; images are `/og/{home,compare,starter-kit,default}.png` | curl; `file -b` | TRUE (200, image/png, 1200 x 630) |
| 41 | 6-3 | runbook:53 | accounts.md Reference `_dmarc` row reads `p=none`; Block E Pass runs "only before the DMARC tightening" | sed accounts.md | TRUE |
| 42 | 6-3 | runbook:46 | "using the same 2 to 4 weeks is a handbook choice" | launch.md:284 | TRUE |
| 43 | 6-3 | tcr:17 | og:title/description/image/width/height at `BaseLayout.astro:89-92` | rg og: BaseLayout | **FALSE** (actual: :84-85 title/description; :89-92 image/width/height/alt; docs tags come from docs-site/astro.config.mjs) |
| 44 | 6-3 | tcr:17 | DMARC folder auto-purge 180 days at accounts.md:248 and data-retention.md:122 | sed | TRUE |
| 45 | 6-3 | verify:39 | `file` is installed and reads pixel size | command -v; file -b | TRUE |
| 46 | 6-3 | verify:39 | `og:image` "present once" | rg -o | TRUE with a property-anchored pattern (1); a bare `og:image` matches 4 (L2) |
| 47 | 6-3 | runbook:40 | the DMARC reports are clean | — | UNVERIFIABLE (account) |
| 48 | 6-4 | gen:25 / eval:23 | the widened regex finds 5 notes in session-037; the bare form finds fewer | rg both | TRUE (5 at :104-108; bare 0) |
| 49 | 6-4 | gen:25 / eval:23 | the newest register holds every open note owed to follow-up.md | `rg -o '^COORDINATION-NOTE \(open\): …→ psl-6-4[^]]*\]' progress` | **FALSE** (4 open notes left in session-023.md: :110, :124, :128, :154, never re-carried per session-024.md:87) |
| 50 | 6-4 | gen:26 / eval:24 | `rg '^For psl-6-4:'` finds the owed carry-forward lines | rg wide form | **FALSE** (finds 1 of 3; misses psl-3-5 generator-result-1.md:122 `For psl-6-4 (follow-up.md):` and psl-3-6 execute-result-1.md:324 `- For psl-6-4:`) |
| 51 | 6-4 | gen:15 | go-live follow-up spine (H1, owner sections, `###` items with Source/Priority/Scope/Rationale, Process Notes) | rg headings | TRUE |
| 52 | 6-4 | gen:18 | go-live W-1..W-4, L-1, L-2 and pds F-S1..F-S6 exist | rg | TRUE |
| 53 | 6-4 | gen:17 | dcm D14, D19, D20, Phase 9, "ready to submit", 1.1.0; listed in active.yaml | rg | TRUE |
| 54 | 6-4 | gen:29 / doc:16 | A4 "closed-with-deferral (… → follow-up.md)"; A6 gallery-03 sentence | spec.md:95, :97 | TRUE |
| 55 | 6-4 | tcr:17 | follow-up.md does not exist | ls | TRUE |
| 56 | 6-4 | gen:15 | go-live uses only W-/L- prefixes | rg headings | TRUE that W/L are used, but go-live also uses S-, B-, H- (S-1 collides, L3) |
| 57 | 6-4 | eval:46 | the address listing shows only the role addresses | stdin probe | the command prints every address and counts `git@github.com` (M5) |
| 58 | 6-4 | tcr:13 | check-prefix excludes `.context/` | check-prefix-sweep.mjs:156 | TRUE |
| 59 | 6-5 | gen:22 | psl-4-4 values b0365395…, a1efd763…, 18442 files, 10 executables, head 4b7104c3 | rg psl-4-4 records | TRUE |
| 60 | 6-5 | gen:41 | remote HEAD b0365395; 1 commit; tree a1efd763; verified | ls-remote; API | TRUE |
| 61 | 6-5 | gen:23 | three inbound notes | rg as written | TRUE (:101-103) |
| 62 | 6-5 | gen:24 | the script prints `wc_removed`, `wc_written`, `wc_tree`, `stage_dir`/`clone_dir` (with `--keep-stage`), `dist_equal`, `privacy:`; has `--privacy-scan` | rg out(`…`) | TRUE |
| 63 | 6-5 | gen:44 | publish mode accepts a fresh `git clone` (outside the repo, its own top level, clean) | assertWorkingCopy :1513-1526 | TRUE |
| 64 | 6-5 | gen:44 | `removed` = `wc_removed` | syncWorkingCopy :1468-1508 | TRUE (it counts files, including every file under a deleted directory) |
| 65 | 6-5 | gen:44; tcr:40 | `wc_written` semantics are undefined | header :315-318; code | FALSE as a premise, informative only (written = absent, bytes differ or exec bit differs = A+M; see L10) — counted TRUE for the script fact |
| 66 | 6-5 | gen:32 | the newest free-build input change since f3e071fb is 0755e0de, which predates the passing export | git log (prompt list and full list); merge-base | TRUE (ancestor of 4b7104c3; the full input set gives the same result) |
| 67 | 6-5 | gen:32 | psl-4-3 hit HTTP 618 and the retry passed | psl-4-3 maker-review-result:34, :67 | TRUE |
| 68 | 6-5 | gen:42 | 16 webmail files (7 third-party, 9 accepted) | phase-4-review.md:138-139 | TRUE |
| 69 | 6-5 | gen:48 | the absence list is excluded by the manifest | manifest rules | TRUE |
| 70 | 6-5 | gen:48 | reviews/phase-5-review.md is tracked | git ls-files | TRUE |
| 71 | 6-5 | gen:48 | this task's own result files are absent from the snapshot by design | — | UNVERIFIABLE (future); contradicted by the prompt's own blocked route (M2) |
| 72 | 6-5 | gen:30 | rehearse-publish.sh "Steps 3 to 5" correspond to Blocks B, C, D | rg '^# Step' | **FALSE** (Step 2 = Block C first-run; 3-4 = D steps 1-2; 5 = idempotence; no Block B step) |
| 73 | 6-5 | gen:28 | both nested repos on `main` = `origin/main` | git log/rev-list | TRUE |
| 74 | 6-5 | tcr:29 | the working copy is at b0365395 and clean | git -C status (incl. `--ignored`: 0) | TRUE |
| 75 | 6-5 | gen:89 | identity keys at gl-6-1 lines 4-5 and gl-7-2 line 12 | rg \| cut -f1,2 | TRUE |
| 76 | 6-5 | gen:16 | the account address is not in `EXPORT_PRIVACY_VALUES` | — | UNVERIFIABLE (env; the A5 record says so) |
| 77 | 6-5 | exec:7 | `main-protect` blocks force pushes | API rulesets/<id> | TRUE (deletion, non_fast_forward, linear history, signatures) |
| 78 | 6-5 | exec:9 | Who lines: A, B, F may be AI; C, D, E maker only | publish-source.md | TRUE |
| 79 | 6-5 | exec:5 | B, C, D unrun; the existing-working-copy branch has never run | frontmatter; :186 | TRUE |
| 80 | 6-5 | exec:42 | Block B's added count equals `rehearsal_added` | comm -13 vs `--diff-filter=A` | TRUE (equivalent) |
| 81 | 6-5 | verify:43 | repo settings as psl-4-4 recorded | API | TRUE (private false; issues/wiki/projects/discussions false) |
| 82 | 6-5 | verify:76 | `git archive HEAD^ \| tar -x -C "$T/parent"` works | tar into a missing dir | **FALSE** (`Cannot open: No such file or directory`, exit 2; `$T/parent` is never created) |
| 83 | 6-5 | verify:70 | the README links both sites and the mirror; both footers link the source repo | release-source/README.md:3; curl | TRUE |
| 84 | 6-5 | doc:30 | Block C prose names which branches ran | publish-source.md:186 | TRUE |
| 85 | 6-5 | doc:23 | A2 is Confirmed, A5 is Refined | spec.md AVL | TRUE |
| 86 | 6-5 | tcr:33 | the README dangling sentence is dated ("At the first snapshot") | release-source/README.md:37 | TRUE |
| 87 | 6-5 | gen:32 | dry run exits 0 with `dist_equal: yes` at e_head | — | UNVERIFIABLE (needs npm in a scratch clone; generator Step 0 and evaluator Phase 1 probe it) |
| 88 | 6-5 | gen:49 | rehearsal values; webmail `new k` | — | UNVERIFIABLE (future; the evaluator reproduces them. Today no file added or modified since 4b7104c3 has a webmail shape) |
| 89 | 6-rev | prompt:66 | session-037 holds 13 open notes (4/3/5/1) | rg | TRUE |
| 90 | 6-rev | prompt:15, :78, :80, :81 | quotes of the goal, Sites bullet 4, Testing Strategy and open questions | rg spec/plan | TRUE |
| 91 | 6-rev | prompt:42 | keeping Block C listed is a maker task-creation decision | psl-6-5 tcr:25; caller's decision list | **FALSE** (an author choice "flagged for the review") |
| 92 | 6-rev | prompt:105 | the render command matches the note | session-037:109 | TRUE |
| 93 | 6-rev | doc:22 | psl-review-full and psl-final have no task folder; review-full depends on all phase reviews | ls; index.yaml | TRUE |
| 94 | site | — | https://www.sectioneditorkit.com/ is browsable | curl | TRUE (200, TLS, HSTS) |
| 95 | site | — | https://docs.sectioneditorkit.com/ is browsable | curl | TRUE (200) |
| 96 | site | — | sek-marketing-site.netlify.app | curl | TRUE (301 → www) |
| 97 | site | — | sek-docs-site.netlify.app | curl | TRUE (301 → docs) |
| 98 | site | — | GitHub source repo and mirror; marketing repo | curl | TRUE (200 / 200 / 404 private) |
| 99 | nested | — | marketing-site: `origin/main..main` | git log; rev-list | TRUE (empty; 0 behind; clean) |
| 100 | nested | — | docs-site: same | git log; rev-list | TRUE (empty; 0 behind; clean) |
| 101 | 6-1/2/3 | doc:31/40/33 | the six- and seven-pattern controls each give one hit per pattern | stdin per-pattern rg -c | TRUE (7 → 7; 5/5 for the psl-6-5 controls) |

**101 facts checked: 85 true, 7 false, 9 unverifiable.**

Each unverifiable row has its runtime probe in the prompts (rows 12, 15, 33, 34, 47, 76, 87, 88), except row 71. That probe is broken on the blocked-resume route (M2).

### Fix-text fact rows

| P | For | Proposed text (short) | Status |
|---|---|---|---|
| P1 | H1 | Sweep the whole register: `rg -n -o '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-6-4[^]]*\]' <spec>/progress`, deduped by origin and body | PROPOSED-PROBED (TRUE: 69 copies, 7 origin tags, including session-023 :110/:124/:128/:154) |
| P2 | H2 | `rg -n '^(\s*[-*]\s*)?For psl-6-4\b' <spec>/tasks/ -g '*-result-*.md'` | PROPOSED-PROBED (TRUE: 3 hits, the 2 missing ones included) |
| P3 | H3 | "reads six paths per host plus `/article/`" | PROPOSED-PROBED (TRUE: fence :174, :183) |
| P4 | H4 | "Steps 2 to 5 (2 = C first-run, 3-4 = D steps 1-2, 5 = idempotence; no B step)" | PROPOSED-PROBED (TRUE: rehearse-publish.sh :70, :78, :111, :132) |
| P5 | H5/M3 | Quote README:21's psl-4-4 clause and the note's "clear C" | PROPOSED-PROBED (TRUE) |
| P6 | H6 | `mkdir "$T/parent"` before the archive/tar line | PROPOSED-UNPROBED (needs a scratch-dir write) |
| P7 | H7 | BaseLayout :84-85 and :89-91; docs-site/astro.config.mjs | PROPOSED-PROBED (TRUE) |
| P8 | M1 | `{ rg -o -i '…' "$tmp/body" \|\| true; } \| wc -l` | PROPOSED-PROBED (TRUE: prints 0, exit 0 under pipefail) |
| P9 | M2 | "absent unless a blocked stop committed `execute-result-<n>.md`" | PROPOSED-UNPROBED (future state) |
| P10 | M4 | Print the google count, the SPF line and the DMARC line only, never the raw TXT list | PROPOSED-PROBED (TRUE today: count 0, one SPF line) |
| P11 | M5 | `{ rg -o '…@…' f \|\| true; } \| { rg -v -x -e support@… -e dmarc@… \|\| true; } \| wc -l` | PROPOSED-PROBED (TRUE: count-only; also shows `git@github.com` needs allow-listing) |
| P12 | M6 | Use base step 9's `rg -n 'COORDINATION-NOTE \(open\)' <spec>/progress <spec>/spec.md` | PROPOSED-PROBED (TRUE) |
| P13 | L2 | `{ rg -o "property=[\"']?og:image[\"' >]" f \|\| true; } \| wc -l` | PROPOSED-PROBED (TRUE: 1 per page) |
| P14 | L4/L5 | Add the missing planted lines (expect 5 and 6) | PROPOSED-PROBED (TRUE: 5 and 6) |
| P15 | L1 | Full input list adds `packages/ .ignore .gitignore 'tsconfig*.json'` | PROPOSED-PROBED (TRUE: same newest commit, 0755e0de) |
| P16 | L3 | Prefixes not used by go-live (W,L,S,B,H) or pds (G,F-S,P) | PROPOSED-PROBED (TRUE) |
| P17 | L9 | accounts.md proven with [F,K]; site-deploys proven with [G] | PROPOSED-PROBED (TRUE) |
| P18 | L10 | Assert `wc_written = added + modified` | PROPOSED-PROBED (TRUE per syncWorkingCopy) |
| P19 | others | L6, L7, L8, L11, L12, L13, L14, L15 wording | PROPOSED-UNPROBED (wording; future records) |

---

## Findings

### High

**H1 — psl-6-4, generator/prompt.md:25; evaluator/prompt.md:23.**
- **Problem:** Step 1.1 and Phase E.1 sweep only `session-<last_session>.md`. session-024.md:87 deliberately did not re-carry four notes owed to `follow-up.md` ("the full-spec review moves them"). They are still `(open)` at session-023.md:110 (A4 watch), :124 (Tested up to plus the wporg build sha), :128 (Tested up to, psl-3-5) and :154 (five pre-brand diagrams still `status: outdated` and naming `wce-*`).
- **Why it matters:** The diagrams item has no other source (not in the AC, not in the plan's task 4, no spec deferral line). `follow-up.md` would omit it and the evaluator's equally narrow re-derivation would still pass. This goes against lesson `enumerate-then-reconcile`.
- **Fix:** Item 1 becomes: "Open notes owed to this file, across the whole register: `rg -n -o '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-6-4[^]]*\]' .context/praxis/specs/public-source-launch/progress`. Group the hits by origin tag and body and take each distinct note once, at its newest copy. At authoring this found the five at session-037.md:104-108 plus four never re-carried after session-023 (session-024.md:87): :110, :124, :128, :154." Mirror this in evaluator E.1 and in task-creation-result.md:17. [P1]

**H2 — psl-6-4, generator/prompt.md:26; evaluator/prompt.md:24; also psl-6-review review/prompt.md:61.**
- **Problem:** `^For psl-6-4:` has the same suffix blind spot the prompts already fix for note tokens. It misses `For psl-6-4 (follow-up.md):` (psl-3-5 generator-result-1.md:122) and the bulleted `- For psl-6-4:` (psl-3-6 execute-result-1.md:324). Both gates share the gap.
- **Fix:** `rg -n '^(\s*[-*]\s*)?For psl-6-4\b' .context/praxis/specs/public-source-launch/tasks/ -g '*-result-*.md'`, which finds 3 lines at authoring. [P2]

**H3 — psl-6-1, runbook/prompt.md:31.**
- **Problem:** "the step 4 check reads every response on both hosts" is false. The fence reads six paths per host plus `/article/`.
- **Why it matters:** This is what the maker is told before a production change.
- **Fix:** "Say that the step 4 check reads six paths per host (home, robots.txt, the sitemap index, security.txt, a 404 and one `/_astro/` asset) plus `/article/`, and that the verifier then reads every sitemap URL." [P3]

**H4 — psl-6-5, generator/prompt.md:30.**
- **Problem:** "Compare rehearse-publish.sh's Steps 3 to 5 with Blocks B, C and D" maps the steps wrongly. Block C is Step 2, and the script has no Block B step.
- **Why it matters:** The drift table, which closes the `[psl-4-4 → psl-6-5]` note, would compare the wrong lines.
- **Fix:** "Compare its Steps 2 to 5 (Step 2 = Block C's first-run branch, Steps 3 and 4 = Block D steps 1 and 2, Step 5 = idempotence) with Blocks C and D as they are now. Block B's added-path listing has no counterpart in the old script: list it as new." [P4]

**H5 — psl-6-review, review/prompt.md:42 (and manifest.yaml:14).**
- **Problem:** The decided-scope list puts "psl-6-5 keeping `publish-source.md` Block C in `unrun_blocks`" under "Task-creation decisions (maker, 2026-12-02)". psl-6-5's task-creation-result.md:25 says this is the author's reading and that the departure "is flagged for the review". The maker's binding decisions were only the C1 guard and the AC 6 amendment.
- **Why it matters:** The review is told to treat a contested choice as decided, so it would not examine it.
- **Fix:** Remove the clause from item 2. Add to "The chapters" focus: "Judge psl-6-5's Block C status against `operations/README.md` § Chapters, its own psl-4-4 clause (README:21: 'C stays listed until the existing-working-copy branch is followed') and the `[psl-4-4 → psl-6-5]` note ('clear C'). psl-6-5's task creation flagged this for you." [P5]

**H6 — psl-6-5, verify/prompt.md:76.**
- **Problem:** `git -C "$T/clone" archive HEAD^ | tar -x -C "$T/parent"`: `$T/parent` is never created, so tar exits 2 and the parent-side webmail list comes out empty or broken.
- **Fix:** "`mkdir "$T/parent"; git -C "$T/clone" archive HEAD^ | tar -x -C "$T/parent"`". [P6]

**H7 — psl-6-3, handoffs/task-creation-result.md:17.**
- **Problem:** Citing `BaseLayout.astro:89-92` for og:title and og:description is wrong. The citation affects the record only.
- **Fix:** "(`marketing-site/src/layouts/BaseLayout.astro:84-85` for og:title and og:description, `:89-91` for og:image and its width and height; the docs home's tags come from `docs-site/astro.config.mjs`)". [P7]

### Medium

**M1 — psl-6-1 verify/prompt.md:43; psl-6-2 verify/prompt.md:38.**
- **Problem:** `rg -o -i '<meta…noindex' body | wc -l` is expected to print 0. Under `set -euo pipefail`, which these verifiers usually copy from the chapter fences, rg's exit 1 fails the pipeline and stops the script at the first clean page.
- **Fix:** "`{ rg -o -i '…' "$tmp/body" || true; } | wc -l`". The same applies wherever psl-6-review re-runs this check. [P8]

**M2 — psl-6-5, generator/prompt.md:48; verify/prompt.md:68.**
- **Problem:** "This task's own result files … are absent by design". On `blocked`, the execute step commits `execute-result-<n>.md` (execute:114), and the resumed gate re-rehearses at the new HEAD. That file is then in the snapshot, so the rehearsal's absence check and the verifier's records table fail on a correct run.
- **Fix:** In both places: "absent by design, except an `execute-result-<n>.md` that a recorded `blocked` stop committed; such a file is present and is named in the table". [P9]

**M3 — psl-6-5, documentation/prompt.md:30 (with :41).**
- **Problem:** "Apply the README's rule literally: keep C listed" conflicts with the README's own psl-4-4 clause (README:21) and the note it then closes ("clear C"). The documentation step would close the note without doing what it asks, on a reading no one has confirmed.
- **Fix:** In execute Section 7, ask the maker before the decision: "Block C's existing-working-copy branch ran; its clone branch has not. Keep C in `unrun_blocks` (the README's general rule) or clear it (README:21's psl-4-4 clause and the note)?" Record `c_unrun_decision:` and have the documentation step follow it. [P5]

**M4 — psl-6-2, runbook/prompt.md:24, :32, :89 (psl-6-3 runbook:25 similar).**
- **Problem:** The state-before file reads the raw apex TXT list. Re-run after step 2, its log holds the verification value. The record quotes logs verbatim, and the build/ log is swept, so this costs a redaction or an `iterate`.
- **Fix:** "state-before.sh writes each `dig` answer to `$tmp` and prints only the count of `google-site-verification` records, the `v=spf1` line(s) and the `v=DMARC1` line, never the raw apex list". Apply the same to psl-6-3's `dns-before.sh`. [P10]

**M5 — psl-6-4, evaluator/prompt.md:46.**
- **Problem:** `rg -o '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+' <file> | sort -u` prints every address into a result that ships at psl-6-5. This goes against `evaluator/prompt.md` § Secret checks ("never print an address"). It also flags `git@github.com`.
- **Fix:** "`{ rg -o '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+' <file> || true; } | { rg -v -x -e 'support@sectioneditorkit\.com' -e 'dmarc@sectioneditorkit\.com' -e 'git@github\.com' || true; } | wc -l` prints 0; on a non-zero count use `rg -n -c` to name lines only". [P11]

**M6 — psl-6-review, review/prompt.md:66 (and documentation/prompt.md:28).**
- **Problem:** The note sweep is narrowed to the newest session ("sweep older sessions only to resolve a citation"). This overrides phase-review.md step 9's whole-register sweep, so the last phase review misses the four stranded session-023 notes (and leaves stale `(open)` copies to passed owners undisposed).
- **Fix:** "Run the base template's step 9 sweep (`rg -n 'COORDINATION-NOTE \(open\)' <spec>/progress <spec>/spec.md`) and disposition each distinct note once against its newest copy, including open notes never re-carried (session-023.md:110, :124, :128, :154, left for follow-up.md at session-024.md:87)". [P12]

### Low

- **L1 — psl-6-5 gen:32; manifest:17.** The free-build input list omits `packages/`, `.ignore`, `.gitignore` and other `tsconfig*.json`. Use the script header's full set. [P15]
- **L2 — psl-6-3 verify:39.** "Each present once" needs a property-anchored pattern, `{ rg -o "property=[\"']?og:image[\"' >]" f || true; } | wc -l`. A bare `og:image` matches 4. [P13]
- **L3 — psl-6-4 gen:15.** The example prefixes collide with go-live: `S-1` is go-live's "First real Pro release", and `L-` is "Official launch". Use prefixes neither archive uses (for example `DC-`, `WS-`, `LU-`). [P16]
- **L4 — psl-6-4 gen:45.** The control has 4 lines for 5 patterns, so `github[_]pat_` is untested. Add `printf 'github%s\n' '_pat_PLANTEDCONTROL'` and expect 5. [P14]
- **L5 — psl-6-5 verify:84-87.** The task-folder sweep's webmail pattern has no planted line. Add `someone%sgmail.com` plus the pattern to the control and expect 6. [P14]
- **L6 — psl-6-5 exec:54 vs :89.** Section 5.3 records `webmail_new_read:`, which is not a header line; verify reads `webmail_guard`. Change it to "record the maker's read in `webmail_guard`'s 'read by the maker' part, with the maker's words under `## Comparisons`".
- **L7 — psl-6-1 runbook:47; review:54.** "`gh` is not installed" states tool state as fact (hazard 11). Use "agents cannot read it: the repo is private and no authenticated GitHub client is used here".
- **L8 — psl-6-1 runbook:47; doc:30.** A "none yet" `@v5` read produces both a `For psl-6-4:` token and a re-addressed token for one item. Say "the re-addressed token carries the `For psl-6-4:` line; emit one token".
- **L9 — psl-6-1 doc:19; 6-2 doc:17; 6-3 doc:17.** "Leave `status: unproven` (Blocks C and E to L remain unrun)" contradicts the README convention ("a proven chapter is proven for the blocks it does not list"; accounts.md is proven with [F,K]) and psl-6-5's own treatment. State one criterion, or record why launch.md stays unproven. [P17]
- **L10 — psl-6-5 gen:44; tcr:40.** `wc_written` is defined by the script (a file written when absent, bytes differ or exec bit differs). Make `wc_written = added + modified` a hard assertion. [P18]
- **L11 — psl-6-5 verify:68.** `git show HEAD:<path>` should be `git show <head>:<path>`, with `<head>` taken from the execute record.
- **L12 — psl-6-2 runbook:36, :40.** Nothing evidences the goal's "Both sites are indexed". Add `home_index_status:` (URL Inspection's coverage text and date) to the acceptance re-read.
- **L13 — psl-6-5 gen:45; exec:31.** Printing domains and line counts extends the maker's "paths only" decision. Confirm it with the maker at the gate or drop the domains. Optionally compare per-file match-line counts for files in both lists, which stays address-free.
- **L14 — psl-6-1 runbook:79, :90 vs verify:22; psl-6-3 runbook:86, :98 vs verify:22, :25.** Headers record "<last line>; <wc -l>", but the verifiers check "ends `<echo text>`". Split the field (`*_last_line:` and `*_wc_l:`) or say "starts with".
- **L15 — psl-6-4 gen:17; eval:31.** Map AC 8's "hand-offs to the successor spec" for W-1 by quoting active.yaml ("Successor spec: wp.org compliance (database config mode) and submission"), so Phase A does not iterate.

---

## Requirement coverage
Plan Phase 6 tasks 1-6 are all covered:
- B precondition, B steps and check, C with the open questions, D re-run, E D17 decision.
- follow-up.md contents, including Plugin Check 2.2.0, A4, D15 and P7.
- The closure re-export with its stop rule and `proven` flip.
- The phase review.

Spec AC 6-8, Sites bullets 1-4 and the Testing Strategy live checks are carried into psl-6-review Appendix A. Gaps: the "indexed" clause has no evidence (L12), and follow-up.md completeness is undercut by H1 and H2.

## Template catalogue usage
- **psl-6-1/2/3:** rule (i) variant by reference, done correctly. `validations: [check-prefix]` departs from rule (i)'s `[]` but is justified by the Step 4 completeness-gate rule.
- **psl-6-4:** standard pipeline with markdown-content-authoring and prompt-markdown-only, with phase mapping stated.
- **psl-6-5:** irreversible-operation pipeline; rule (a) self-including snapshot and rule (d) repeat release adapted well; node-build-script used for its Export section only.
- **psl-6-review:** review-pipeline overlay that preserves the spine, but it narrows base step 9 (M6).

## Evaluator adaptation quality
Strong overall:
- record tables that use header names verbatim;
- fence extraction by heading with last-line and `wc -l` assertions;
- domain enumeration from served sitemaps;
- quote-tolerant meta checks;
- self-match-proof controls, verified at one hit per pattern;
- the psl-6-5 evaluator re-runs everything and audits the script.

Weaknesses: M1, M5, H6, L2, L4, L5. Header-field parity holds for psl-6-1, 6-2, 6-3 and between psl-6-5's evaluator, execute and verify, except L6.

## Validations correctness
- `check-prefix` → `npm run check:prefix --` exists, and `operations` is a domain root (check-prefix-sweep.mjs:116).
- `.context/` is excluded (:156), so psl-6-4's `[]` is right.
- `export-source` → `npm run export:source -- --dry-run` exists.
- All four documentation steps re-run the sweep and its test after `operations/` edits.

## Lesson alignment
All lessons in the `lessons` arrays exist and are applied, with these exceptions:
- `enumerate-then-reconcile` is broken by H1 and H2.
- `secret-value-checks-run-in-process` is broken by M5.
- `pipefail-early-exit-reader` has a sibling hazard in M1.
- Observation: psl-6-2's AC 6 amendment is made at documentation time. Lesson `flip-avl-row…`'s narrowed-bar facet says amend at task creation, but the maker's conditional decision overrides it. The documentation prompt should say so rather than cite the facet as support.

## Review prompt structural integrity
The three-section spine, the pre-spine headers, severity IDs and Observations are all deferred to phase-review.md. Appendices A and B sit under one `## Phase 6-Specific Analyses` header after Section 3. The Recommendation has a sign-off sub-heading. It is not a flat list, so it passes. Content issues are H5 and M6.

## Context sufficiency
All prompts use Mode B with repo-root chapter paths and runtime reads. The psl-6-4 prompts lack the stranded-note pointer (H1). psl-6-5 gives placeholders by reference and correctly never copies the values.

## Predecessor alignment
Applied as intended:
- psl-5-3 verify Low 1 (verbatim log line);
- psl-5-review Rec 3 (fence guard);
- psl-4-4's execute and verify shape;
- the `[psl-4-4 → psl-6-5]` `wc_removed`/`wc_written` checks;
- psl-4-review C1, decided as the address-free guard.

Divergences: the "clear C" note (M3/H5), and the drift-diff mapping error (H4).

## Prompt quality concerns
No `=====` separators, zsh `path`/`status` variables, string-held commands, rg flags after `--`, `.env` reads or psl-final addressing. No sweep pattern matches its own text: a hidden sweep over all six Phase 6 task folders exited 1. The documentation prompts keep sonnet, the bounded Step 3d form and edit boundaries that follow the record, and the next_task chain is psl-6-2 → 6-3 → 6-4 → 6-5 → psl-6-review → 999/psl-review-full. Issues are the hazard and wording items M1, M4, L7, L8, L14.

## Overall assessment
**REQUEST_CHANGES.** Open: **7 High** (H1-H7), **6 Medium** (M1-M6), **15 Low** (L1-L15). H1, H2, H5 and M2-M6 are the ones that would build the wrong record or let a gate pass wrongly. The rest are small text fixes.
