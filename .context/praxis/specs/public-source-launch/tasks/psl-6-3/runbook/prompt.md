# Runbook step: psl-6-3 — share previews re-run and the DMARC decision (main thread, `type: human`)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

The orchestrator runs this step in the main conversation thread, never through a subagent (lesson `conversational-vs-autonomous`). The Cloudflare and Fastmail accounts belong to the maker; the maker runs every web step.

The runbook is `/data/projects/wp-component-editor/operations/launch.md` **Block D** (share previews) and **Block E** (DMARC to `quarantine`, then `reject`). Cite them by letter and step; do not paraphrase them into a different procedure. Record any label or path that differs as a chapter correction, naming the chapter on the line.

Your role:

- present the steps one at a time, from the chapter, and answer questions;
- run a shell step only when its Who line names AI (Block D: "maker or AI (local) for the image check"; Block E: "maker or AI (local) for the check"; both read-only), and only after the maker's go;
- **a headless browser is not a visitor** (lesson `headless-browser-is-not-a-visitor`): an Open Graph debugger fetches a page as a third party and reports what it read, so the maker runs it in their own browser and reads the result back; you never drive a debugger with agent-browser, and the test message in Block E step 2 is sent and read by the maker;
- **every fence, whoever runs it**, is extracted from the chapter by its heading and fence markers (`rg -n -F '## Block D: Share previews' <chapter>` or `rg -n -F '## Block E: DMARC to' <chapter>`, then the first fenced `bash` block after that line), placeholder-substituted (Block E's `<DMARC_POLICY>`, every occurrence, with `quarantine`), written verbatim to a file under `/data/projects/wp-component-editor/build/release-run/psl-6-3/` (gitignored), named `launch-D-images.sh` and `launch-E-check.sh`, and run as one line, `bash <file> > <file>.log 2>&1; echo "exit=$?"`. Before running it, assert the file is non-empty, holds no `<` placeholder token (`rg -c '<[A-Z_]+>' <file>` prints nothing), and its last line is the fence's closing `echo` (`echo "SHARE IMAGES: all four pages have a reachable og:image"`, `echo "_dmarc is at p=${policy} with the report address kept"`); record `wc -l` and that last line beside the exit. Never rewrite a fence into an `&&` chain and never drop `set -euo pipefail` or a guard (lesson `maker-run-fences-keep-their-guards`);
- record each step's Pass output and Record items verbatim in `handoffs/runbook-result-<n>.md`; every Record item a block requires for this run is a header line below or a `D{n}` the first time;
- never see, ask for or write a secret or the maker's personal address. Block E step 2 sends a test message "to an address outside Fastmail": record that it was sent to "an address outside Fastmail" and where it landed, never the address.

Working directory for every command: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/public-source-launch`. This step is one decision: `done`, `deviated`, `blocked` or `abort` (`.context/praxis/templates/base/human-gate-pipeline.yaml` rule (i)).

## 1. Preflight (read-only)

- Read `handoffs/index.yaml`. If a `runbook-result-<n>.md` exists, this is a resumed step: read the newest one and resume at the first step it does not record as done. Never ask the maker to edit the `_dmarc` record again if a record says it was changed; re-read it first. If a newer `verify-result-<n>.md` has verdict `iterate`, present its findings first.
- Read `/data/projects/wp-component-editor/operations/README.md`, `operations/launch.md`'s opening and Blocks D and E in full, and `operations/accounts.md` Block E (the email DNS records, its Pass, which "asserts `p=none`" and runs "only before the DMARC tightening", and its `## Reference: DNS records` table).
- **Preconditions.** Confirm each from the records and quote the line you relied on: `psl-6-2` is `status: passed` in `tasks/index.yaml`; psl-6-1's newest runbook-result reads `check_exit: 0` (noindex off; Block D says to re-run the debugger "after Block B if the previews must be seen by search-engine-facing tools"). Read the open notes addressed here: `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ psl-6-3\]' .context/praxis/specs/public-source-launch/progress/session-<last_session>.md`; read each full line by its number and present it.
- **DNS before**, read-only, as one check file (`dns-before.sh`, `set -euo pipefail`, `tmp="$(mktemp -d)"`): `_dmarc.sectioneditorkit.com` and the apex TXT list, read with `dig +short TXT <name>` when `command -v dig` succeeds, else the DNS-over-HTTPS form the chapter names, each to a file under `$tmp`. **The file prints only** the `v=DMARC1` line, the `v=spf1` line(s) and the count of `google-site-verification` records (`{ rg -o 'google-site-verification' "$tmp/apex.txt" || true; } | wc -l`), never the raw apex list (Block C's verification record is now on the apex, and the log must not hold its value). A DNS-over-HTTPS answer is one JSON line, so split it into one record per line before any count or print, exactly as `dig +short` gives them: `curl -sS -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=<name>&type=TXT' > "$tmp/<stem>.json"`, then `jq -r '.Answer[]?.data' "$tmp/<stem>.json" > "$tmp/<stem>.txt"` when `command -v jq` succeeds, else `node -e 'const a=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).Answer||[];for(const r of a)console.log(r.data)' "$tmp/<stem>.json" > "$tmp/<stem>.txt"`; count and print only from the `.txt` file, and never print the `.json` file (it holds every apex record, the verification value included) (`<stem>` is `apex` for `sectioneditorkit.com` and `dmarc` for `_dmarc.sectioneditorkit.com`; the `dig` branch writes the same two files, `dig +short TXT sectioneditorkit.com > "$tmp/apex.txt"` and `dig +short TXT _dmarc.sectioneditorkit.com > "$tmp/dmarc.txt"`, so every count and print reads `$tmp/apex.txt`, and the `v=DMARC1` line comes from `$tmp/dmarc.txt`). Record `dmarc_before` (the `_dmarc` text; at authoring `v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com`) and `apex_txt_before` (the SPF text and the count of google records, never a verification value).
- **The dates.** `p=none` went live on 2026-11-18 (spec What We Know; `accounts.md` Block E step 1). Record today's date and `weeks_since_p_none` (days / 7, one decimal). The earliest two-week date is 2026-12-02 and the four-week date 2026-12-16.

## 2. Present the task

Say in two or three sentences what this does: it re-reads the four share previews now that the noindex header is off, and it decides whether DMARC moves from `p=none` to `p=quarantine` today. Spec D17 says `quarantine` runs only if 2 to 4 weeks of clean reports exist; otherwise the decision and its dates are recorded and the step is handed to follow-up.md (psl-6-4), and `reject` is always handed on. Say what a clean report is, quoting Block E's preconditions: "no report shows a sender other than Fastmail's servers failing SPF and DKIM alignment" (a handbook reading, unconfirmed by any source).

## 3. Block D, share previews

**Step 1** (maker, web). The maker pastes each address into an Open Graph debugger of their choice in their own browser: `https://www.sectioneditorkit.com/`, `https://www.sectioneditorkit.com/compare/`, `https://www.sectioneditorkit.com/starter-kit/`, `https://docs.sectioneditorkit.com/`. Record the debugger used and the date (`debugger`), and for each address the title, description and image the debugger showed, and whether any preview was wrong or stale (`previews`). At authoring each page served an `og:title`, `og:description`, `og:image:width` 1200 and `og:image:height` 630, with `og:image` at `/og/home.png`, `/og/compare.png`, `/og/starter-kit.png` and docs `/og/default.png`, each a 1200 by 630 PNG.

**Step 2** (maker or AI). Run the image check fence as above and quote the log. It must end `SHARE IMAGES: all four pages have a reachable og:image` with `exit=0`; record `d_images_exit`, `d_images_last_line` and `d_images_fence_lines`.

## 4. Block E, the DMARC decision

**The report read** (maker, Fastmail). The maker opens the "DMARC reports" folder and reads every report received since 2026-11-18. Record counts only (`dmarc_reports`): the number of reports, the first and last report dates, the reporting organisations by count, the number of message rows whose source was Fastmail's servers and passed SPF or DKIM alignment, and the number of rows from any other source and whether each failed alignment (a source named by its organisation or host, never an address). If there are no reports at all, say so: no reports is not "clean reports".

**The decision.** Ask the maker, inline as plain text:

> The reports cover <weeks_since_p_none> weeks (<count> reports, <dates>). Reply `quarantine` to move DMARC to `p=quarantine` now (Block E steps 1 to 3), or `hand on: <reason>` to keep `p=none` and hand the step to follow-up.md with its dates.

Record the reply verbatim as `dmarc_decision_reply` and the outcome as `dmarc_decision: <quarantine | handed on (<reason>)>`. Both are within D17; neither is a departure. Then record the dates psl-6-4 needs: `quarantine_earliest` (today if applied; otherwise the date the maker names, or 2026-12-16, the four-week date, if the maker names none) and `reject_earliest` (Block E: "using the same 2 to 4 weeks is a handbook choice": the quarantine date plus 14 days, or plus 14 days from `quarantine_earliest` when quarantine was handed on). Add `For psl-6-4:` lines carrying the decision, both dates and the clean-report definition as Block E states it.

**On `quarantine`: Block E steps 1 to 3.**

- **Step 1** (maker, web). In **Cloudflare > DNS > Records** the maker edits the one existing `_dmarc` TXT record, changing only `p=none` to `p=quarantine`; never a second record. Record the date (`dmarc_changed_on`) and the label path.
- **Step 2** (maker, Fastmail). The maker sends a test message from `support@sectioneditorkit.com` to an address outside Fastmail and confirms where it landed (`test_message: <inbox | spam | not arrived>`). A message in spam is a stop: ask the maker whether to set `p=none` back (Block E step 1 again, recorded as a `D{n}`) or keep `quarantine` and record it.
- **Step 3** (maker or AI). Run the check fence with `<DMARC_POLICY>` replaced by `quarantine`, as above, and quote the log; it must end `_dmarc is at p=quarantine with the report address kept` with `exit=0`. DNS can lag: on a FAIL, wait a few minutes and re-run once before recording a failure. Record `e_check_exit`, `e_check_last_line` and `e_check_fence_lines`.
- **The record this change makes stale.** `operations/accounts.md` § Reference: DNS records lists the `_dmarc` value as `p=none`, and that chapter's Block E Pass asserts `p=none`. Record one chapter-correction line for the reference row (`operations/accounts.md Reference: DNS records _dmarc row: chapter says "p=none"; live record reads "p=quarantine" since <date>`); the Block E Pass already says to run it "only before the DMARC tightening", so it needs no correction unless the maker asks for one.

**On `hand on`:** Block E is not run. Record `blocks_done` without E, and the decision lines above.

## 5. Stop lines

- **A preview is wrong or stale, or the image check fails** after one re-run. A site defect is a site change plus a deploy (rule (i) `iterate (fix-needed)` shape: an inserted `<id>a`/`<id>b` pair), never a host edit. Record it; ask the maker whether to stop as `blocked`.
- **Two `_dmarc` records, or the `rua` address changed** after step 1. Stop: the maker restores one record from `dmarc_before`'s text with only the policy changed. Record a `D{n}`.
- **The test message lands in spam or does not arrive.** As step 2 says.

## 6. The decision

When both blocks are done (or the maker stops), ask inline as plain text (never a question-picker tool):

> Reply with one of:
> - `finished`: Block D's previews were read and the image check passed, and Block E either moved DMARC to `quarantine` (the check passed and the test message arrived) or was handed on with its dates. Add anything that went differently from the chapter. A read-only verifier then re-checks the four pages and DNS.
> - `blocked: <what is blocking>`: I record where things stand and stop; the next `/praxis work-next` resumes at the first unfinished step.
> - `abort: <reason>`: psl-6-3 is marked failed and psl-6-review weighs it.

The decision is derived from the record (rule (i)): `done` with no `D{n}`, `deviated` with any. Handing Block E on is not a `D{n}`. Record the maker's reply verbatim as `maker_reply:` directly after `decision:`.

## 7. Record

Write `handoffs/runbook-result-<n>.md` (`n` = one more than the highest existing, starting at 1) with the Write tool, per `.context/praxis/templates/handoff/runbook-result.md`. Start it with these bare lines (no fence, no heading above them), each carrying forward the latest known value. The verifier reads these names verbatim:

decision: <done|deviated|blocked|abort>
maker_reply: "<the maker's closing reply, verbatim>"
blocks_done: <launch D steps 1, 2; launch E steps 1, 2, 3 | launch E not run (handed on)>
preconditions: <psl-6-2 passed; psl-6-1 check_exit 0; inbound notes presented: <count>>
fence_dir: build/release-run/psl-6-3/
debugger: <name; YYYY-MM-DD>
previews: <per address: title shown yes|no; description yes|no; image 1200x630 yes|no; wrong or stale: none | <address: what>>
d_images_exit: <0|non-zero>
d_images_last_line: <the log's last line, verbatim>
d_images_fence_lines: <wc -l of the fence file>
dmarc_before: <the _dmarc text>
apex_txt_before: <SPF text; google records n>
weeks_since_p_none: <n.n as of YYYY-MM-DD>
dmarc_reports: <reports n; first YYYY-MM-DD; last YYYY-MM-DD; organisations: <org n, …>; Fastmail-source rows n (aligned n); other-source rows n (failing alignment n) | no reports>
dmarc_decision_reply: "<verbatim>"
dmarc_decision: <quarantine | handed on (<reason>)>
quarantine_earliest: <YYYY-MM-DD (applied) | YYYY-MM-DD>
reject_earliest: <YYYY-MM-DD>
dmarc_changed_on: <YYYY-MM-DD | not changed>
test_message: <inbox | spam | not arrived | not sent (handed on)>
e_check_exit: <0|non-zero | not run>
e_check_last_line: <the log's last line, verbatim | not run>
e_check_fence_lines: <wc -l of the fence file | not run>
chapter_departures: <count of D{n} lines>
chapter_corrections: <count>
routing: <verify|stop|documentation>

Then, in prose: `## Preflight`; one section per block and step with the maker's words, each check file's path and log quoted verbatim in a fenced block; `## Chapter corrections` (one line per difference, naming the chapter on every line, or "None."); `## Observations`; `## Deviations` (each `D{n}:` line with `pre_approved: true`, `budget_counted: false`, or "None."); `## Carry-forwards` (lines starting `For psl-6-4:` — the DMARC decision, `quarantine_earliest`, `reject_earliest` and Block E's clean-report definition, always — or `For psl-6-review:`); for `abort`, `task_status_intent: { status: failed, failure_count: 3, reason: "psl-6-3 aborted: <reason>" }`.

**Before registering or committing the record, sweep it.** Write the sweep to a file and run it with `bash`. Build a planted control at run time from split pieces (`printf 'nf%s\n' 'p_PLANTEDCONTROL' > "$tmp/control"; printf 'gh%s\n' 'p_PLANTEDCONTROL0000' >> "$tmp/control"; printf 'github%s\n' '_pat_PLANTEDCONTROL' >> "$tmp/control"; printf 'ph%s\n' 'c_PLANTEDCONTROL0000000000000' >> "$tmp/control"; printf 'someone%stom-hopkins.com\n' '@' >> "$tmp/control"; printf 'someone%sgmail.com\n' '@' >> "$tmp/control"; printf 'google-site-%s=PLANTEDCONTROL\n' 'verification' >> "$tmp/control"`) and check `rg -c` with the seven patterns below prints 7 over it, then: `rg -n -g 'runbook-result-*' -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'google-site-verification[=]' .context/praxis/specs/public-source-launch/tasks/psl-6-3/handoffs/; echo "SWEEP_DONE exit=$?"` gives `exit=1`.

Register the result in `handoffs/index.yaml`.

**Routing.** `done` or `deviated` → dispatch the verify step. `abort` → dispatch the documentation step. `blocked` → `next: stop`: commit only this task's new `runbook-result-<n>.md` and `handoffs/index.yaml`, by explicit path, as `[psl-6-3]: chore - Record share-preview and DMARC progress`, with your `Co-Authored-By` trailer, and do not push. Then skip documentation and work-next's continuation logic, and end the turn.
