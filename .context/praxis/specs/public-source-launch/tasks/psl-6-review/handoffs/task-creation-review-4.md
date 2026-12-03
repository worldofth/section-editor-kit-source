# Task-creation review, Phase 6 of public-source-launch (round 4, delta re-review)

**Verdict: APPROVE.** Nothing is open (0 High, 0 Medium, 0 Low). R3-H1 and R3-L1 are both RESOLVED, and the changed text runs correctly under `dig`, `jq` and `node`.

How I worked:
- **Read-only.** I read `shell-hazards.md` first with the Read tool, then `task-creation-review-3.md` and `r3.diff` in full. I used `rg` and `sed -n`, ran `dig`, made DNS-over-HTTPS GETs to cloudflare-dns.com, and ran `jq` and `node`.
- **Scratch directory.** Everything ran in one scratch directory, `/tmp/claude-1000/-data-projects-wp-component-editor/05d66013-a00a-4561-824d-ac3d1d15c635/scratchpad/r4probe.SAH7jk`. I removed it by that literal path (`rm exit=0`, then `test -e` confirmed it was gone).
- **No repo writes.** `find . -newer <scratch>` over `tasks/` found no file changed during the run, and `git status` over the spec tree was the same before and after.
- **No secrets or private values.** No `.env` was read. No verification value or private address was printed. The only DNS values printed were the public SPF and DMARC lines the prompts already quote.

**How the check files were built.** I did not retype the commands. Each check file was assembled from the prompt's own text, pulled out with `rg -o`: the `tmp="$(mktemp -d)"` binding, the two `dig … > "$tmp/apex.txt"` / `"$tmp/dmarc.txt"` lines, and the curl, jq and node commands with `<stem>` and `<name>` replaced by their real values. The count line and the `v=spf1` print were also taken word for word. The `v=DMARC1` print is my own `rg 'v=DMARC1' "$tmp/dmarc.txt" || true`, because the prompts don't give that command. I built one file from psl-6-2 runbook:24 and one from psl-6-3 runbook:25.

**How the branches were forced.** Each file ran as `/usr/bin/bash <file>` (it starts with `set -euo pipefail`), with `TMPDIR` set inside the scratch directory. `PATH` pointed at a scratch `bin` directory of symlinks:
- branch A had `dig`;
- branch B had no `dig`, so it took DNS-over-HTTPS with `jq`;
- branch C had neither `dig` nor `jq`, so it took DNS-over-HTTPS with `node`.

`command -v` confirmed which tools each `PATH` exposed.

---

## Prior-finding status

| id | status | evidence |
|---|---|---|
| R3-H1 | **RESOLVED** | psl-6-2 runbook/prompt.md:24 and psl-6-3 runbook/prompt.md:25 now write `"$tmp/<stem>.json"` and `"$tmp/<stem>.txt"`. Each adds the note "`<stem>` is `apex` for `sectioneditorkit.com` and `dmarc` for `_dmarc.sectioneditorkit.com`; the `dig` branch writes the same two files …". Run as written, all three branches write `$tmp/apex.txt` and `$tmp/dmarc.txt`, and the prescribed count and SPF print read them (rows 1 to 8). No `<name>.json` or `<name>.txt` is left in any prompt file; the only hits are in the `task-creation-review-3.md` handoffs. The round-3 fix also listed an optional change to the three verify and review copies, and it was made too: psl-6-2 verify:9, psl-6-3 verify:9, psl-6-review review:53. |
| R3-L1 | **RESOLVED** | psl-6-3 runbook/prompt.md:25 now reads "(`dns-before.sh`, `set -euo pipefail`, `tmp="$(mktemp -d)"`)", the same as psl-6-2 runbook:24. psl-6-2 verify:9, psl-6-3 verify:9 and psl-6-review review:53 each end the inserted text with "(`$tmp` is your printed scratch directory: set `tmp=<its literal path>` at the top of the check file)". Probed: the literal-path form exits 0 on all three branches, and without the binding the script fails loudly ("tmp: unbound variable", exit 1). |

---

## Delta fact table

| # | Task | file:line | Asserted fact | Check | Result |
|---|---|---|---|---|---|
| 1 | 6-2, 6-3 | 6-2 runbook:24; 6-3 runbook:25 | The DNS-over-HTTPS branch, with `<stem>` = `apex`/`dmarc`, writes `$tmp/apex.txt` and `$tmp/dmarc.txt` | Reconstructed check file, branches B (jq) and C (node), both runbooks | TRUE (`find` lists `apex.json`, `apex.txt`, `dmarc.json`, `dmarc.txt` in each of the 4 runs) |
| 2 | 6-2, 6-3 | same | "the `dig` branch writes the same two files" with `dig +short TXT sectioneditorkit.com > "$tmp/apex.txt"` and `dig +short TXT _dmarc.sectioneditorkit.com > "$tmp/dmarc.txt"` | Branch A, both runbooks | TRUE (`apex.txt` and `dmarc.txt` only, no `.json`) |
| 3 | 6-2, 6-3 | same | The split gives the records "exactly as `dig +short` gives them", so both branches leave identical files | `cmp` A against B and A against C, for both files and both runbooks; also across the two runbooks | TRUE (8/8 identical, 1 line each; `apex.txt` also identical across runbooks). Positive control with the apex swapped to `google.com`: 17 lines on every branch, equal after sorting, since DNS answer order can rotate |
| 4 | 6-2, 6-3 | same | `{ rg -o 'google-site-verification' "$tmp/apex.txt" \|\| true; } \| wc -l` prints a number | Six runs | TRUE (`google_txt: 0` on all 6 runs; on the `google.com` control `google_txt: 3` on all three branches, with no value printed) |
| 5 | 6-2 (6-3 prose) | 6-2 runbook:24; 6-3 runbook:25 | `rg 'v=spf1' "$tmp/apex.txt" \|\| true` prints the SPF line | Six runs | TRUE (`"v=spf1 include:spf.messagingengine.com ?all"`, one line, every run) |
| 6 | 6-2, 6-3 | same | "the `v=DMARC1` line comes from `$tmp/dmarc.txt`" | Six runs | TRUE (`"v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com"`, every run) |
| 7 | 6-2, 6-3 | same | The check file completes under `set -euo pipefail` | Exit codes | TRUE (exit 0 on 6/6 runs) |
| 8 | 6-2, 6-3 | same | "never print the `.json` file": the log holds no JSON | Swept the 6 logs for `"Status"`, `"Answer"`, `{` and `google-site-verification=` | TRUE (rg exit 1; each log is 4 lines: the `tmpdir=` line, the count, SPF, DMARC) |
| 9 | 6-3 | runbook:25 | `dns-before.sh` sets `set -euo pipefail` and `tmp="$(mktemp -d)"` | `rg -o` on the parenthetical; the binding was taken from this text into the psl-6-3 file | TRUE (exit 0 on all three branches) |
| 10 | 6-2, 6-3, 6-rev | 6-2 verify:9; 6-3 verify:9; review:53 | "set `tmp=<its literal path>` at the top of the check file" makes the split work | Check file with the `mktemp` line replaced by `tmp=<literal scratch path>`; control with no binding | TRUE (exit 0 on A, B and C; the unbound control exits 1 with "tmp: unbound variable") |
| 11 | 6-2, 6-3, 6-rev | same | "`$tmp` is your printed scratch directory" matches how each prompt names its scratch directory | 6-2 and 6-3 verify:9 "(`mktemp -d`, path printed once and reused)"; review:53 "One scratch dir from `mktemp -d`, printed, its literal path reused" | TRUE |
| 12 | all five | as above | "every count and print reads `$tmp/apex.txt`, and the `v=DMARC1` line comes from `$tmp/dmarc.txt`" | Every `$tmp/…` path in the five prompts (`rg -o '\$tmp/…'`) | TRUE (the DNS reads use only `apex.txt`, `dmarc.txt` and `<stem>.json`/`.txt`; the other `$tmp` files (`h`, `s.xml`, `control`) are unrelated) |
| 13 | all five | as above | The `<stem>` mapping covers every DNS name these prompts read | Every `dig +short …` and `name=…` in the five prompts, plus the verify DNS bullets (6-2 verify:31-32, 6-3 verify:41, review:60-61) | TRUE (only the apex and `_dmarc.sectioneditorkit.com` are read) |
| 14 | 6-2, 6-3 | 6-2 runbook:24; 6-3 runbook:25 | The two runbook copies are identical and leave out the `$tmp` note | sha256 of the inserted text, from "A DNS-over-HTTPS answer" to "`$tmp/dmarc.txt`)" | TRUE (same hash `1f4199ea…`; both are followed by ". Record …", with no note) |
| 15 | 6-2, 6-3, 6-rev | 6-2 verify:9; 6-3 verify:9; review:53 | The three verify and review copies are identical and include the `$tmp` note | sha256 | TRUE (same hash `50f230b8…`) |
| 16 | all five | as above | Verify/review copy = runbook copy + " (`$tmp` is your printed scratch directory: …)" | String compare of psl-6-2 verify:9 against psl-6-2 runbook:24 plus the note | TRUE (exact match) |
| 17 | all five | as above | The curl, jq, node and two dig command texts are the same in every copy | sha256 of each extracted command, per file | TRUE (5/5 identical for each of the five commands; none empty) |
| 18 | all five | as above | The inserted text reads grammatically where it sits | Read in context | TRUE. The runbooks place it before ". Record `noindex_off_now` …" (6-2) and ". Record `dmarc_before` …" (6-3). 6-2 verify places it before ". Never print the verification value …". 6-3 verify:9 and review:53 end the paragraph or bullet with it. The parentheticals are stacked, which reads awkwardly but is correct (O1) |
| 19 | all five | as above | "(it holds every apex record, the verification value included)" | `.json` content compared with the `.txt` files | TRUE for `apex.json`; `dmarc.json` holds only the DMARC record. This is harmless, because the rule covers both files (carried from R3 O1) |
| 20 | changed hunks | as above | No `=====`; no `path`/`status`/`cdpath`/`fpath`/`manpath` variable; no string-held command; no pipeline ending in an early-exit reader; the curl URL needs no `-g` | rg sweeps | TRUE (the only `\| head` hit is the prose warning "never `curl -D - … \| head`" at review:53; `wc -l` reads to end of input; the URL has no `[]{}`; the `[]` in `.Answer[]?.data` is jq syntax inside single quotes) |
| 21 | changed hunks | the five files | No verification value, token, webmail or personal address | Self-match-proof sweep (`google-site-verification[=]`, `@tom[-]hopkins`, webmail shape, `nfp_`, `ghp_`, `github[_]pat_`, `phc_`); address listing | TRUE (sweep exit 1; the only addresses are `dmarc@sectioneditorkit.com` (3) and `support@sectioneditorkit.com` (1, on unchanged line 6-3 runbook:51)) |

**21 facts checked: 21 true, 0 false, 0 unverifiable.**

---

## Adopted-fix re-probe

| Round-3 fix | Adopted at | Round-3 mark | Re-probe now | Result |
|---|---|---|---|---|
| R3-H1 | 6-2 runbook:24; 6-3 runbook:25 (also the optional three copies: 6-2 verify:9, 6-3 verify:9, review:53) | PROPOSED-PROBED | The wording was adopted unchanged. It sits after "(it holds every apex record, …)" rather than straight after the node form, which only affects placement. I ran the adopted text, extracted literally, on all three branches in both runbooks (rows 1 to 8, 12, 13). | **PROPOSED-PROBED, TRUE** |
| R3-L1 | 6-3 runbook:25 (binding); 6-2 verify:9, 6-3 verify:9, review:53 (`$tmp` note) | PROPOSED-PROBED | Ran the binding as extracted, and the literal-path form, on all three branches; also the unbound control (rows 9 to 11) | **PROPOSED-PROBED, TRUE** |

There is no unflagged unprobed adoption.

---

## New findings

### High
None.

### Medium
None.

### Low
None.

### Observations (no action)
- **O1 (readability):** the inserted text ends in two parentheticals in a row in the runbooks, "(it holds every apex record, the verification value included) (`<stem>` is …)", and three in the verify and review copies, which add "(`$tmp` is your printed scratch directory …)". It is grammatical and every copy matches, so I propose no change.
- **O2 (unchanged text, outside the delta):** `dig +short` and the split both print each TXT record in double quotes (`"v=spf1 …"`, rows 5 and 6).
  - psl-6-2 verify:31 says "records starting `v=spf1` (exactly 1)". The `spf_before` and `dmarc_before` examples at authoring are unquoted (6-2 runbook:24, 6-3 runbook:25).
  - Risk: a verifier that anchors `^v=spf1`, or compares the quoted line byte for byte with the unquoted recorded text, would get a false mismatch.
  - Optional wording for verify:31: "records whose text starts `v=spf1` (each record prints in double quotes, so match `v=spf1` unanchored and compare with the quotes removed)". **PROPOSED-UNPROBED**: the quoted line start was seen in all six logs, but I did not run this regex form. Because this is an optional observation, not an adopted fix, it is not a Medium.
- **O3:** each runbook check file creates a new `mktemp -d` directory on every run, including the psl-6-2 re-run after step 2, and never removes it. Nothing breaks: each run writes its own `apex.txt`, so a re-run cannot read a stale file.

---

## Overall assessment

Open: **0 High, 0 Medium, 0 Low**, plus 3 observations that need no action. R3-H1 and R3-L1 are RESOLVED, and both adopted fixes are PROPOSED-PROBED and TRUE.

All five copies are consistent. The two runbook copies are byte-identical, the three verify and review copies are byte-identical, and each verify or review copy equals the runbook copy plus the `$tmp` note. The rebuilt `state-before.sh` and `dns-before.sh` exit 0 under `set -euo pipefail` on the `dig`, DNS-over-HTTPS + `jq` and DNS-over-HTTPS + `node` branches. Every branch writes byte-identical `$tmp/apex.txt` and `$tmp/dmarc.txt`, prints `google_txt: 0` and the SPF and DMARC lines, and prints no JSON.

**Verdict: APPROVE.**
