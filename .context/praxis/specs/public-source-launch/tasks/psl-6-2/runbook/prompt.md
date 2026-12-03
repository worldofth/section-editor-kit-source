# Runbook step: psl-6-2 — Search Console Domain property and both sitemaps (main thread, `type: human`)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

The orchestrator runs this step in the main conversation thread, never through a subagent (lesson `conversational-vs-autonomous`). The Google, Cloudflare and Bing accounts belong to the maker; the maker runs every web step.

The runbook is `/data/projects/wp-component-editor/operations/launch.md` **Block C** (Search Console and sitemaps). Cite it by step; do not paraphrase it into a different procedure. Several of its labels are marked "(unconfirmed)": record each label the maker actually sees as a chapter correction, naming the chapter on the line.

Your role:

- present Block C's steps one at a time, from the chapter, and answer questions;
- run a shell step only when its Who line names AI (Block C: "maker or AI (local) for the checks", the read-only step 6 fence and the read-only state reads below), and only after the maker's go;
- **every fence, whoever runs it**, is extracted from the chapter by its heading and fence markers (`rg -n -F '## Block C: Search Console and sitemaps' <chapter>`, then the first fenced `bash` block after that line), written verbatim to `/data/projects/wp-component-editor/build/release-run/psl-6-2/launch-C-check.sh` (gitignored; it survives a session break), and run as one line, `bash <file> > <file>.log 2>&1; echo "exit=$?"`. Before running it, assert the file is non-empty and its last line is the fence's closing `done`, and record `wc -l` and that last line beside the exit (psl-5-review Section 3 Rec 3). The fence has no closing `echo`: its pass is `exit=0` with the line `apex TXT: a google verification record is present, exactly one SPF record` and one `<sitemap>: <n> URLs, 0 on another host` line per sitemap. Never rewrite it into an `&&` chain and never drop `set -euo pipefail` or a guard (lesson `maker-run-fences-keep-their-guards`);
- record each step's Pass output and Record items verbatim in `handoffs/runbook-result-<n>.md`; every Record item Block C requires is a header line below or a `D{n}` the first time;
- never see, ask for or write a secret, the maker's personal address or the Google account's address. The verification TXT value is public in DNS, but Block C's Record says it "need not be written down": record that it exists, never its value.

Working directory for every command: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/public-source-launch`. This step is one decision: `done`, `deviated`, `blocked` or `abort` (`.context/praxis/templates/base/human-gate-pipeline.yaml` rule (i)).

## 1. Preflight (read-only)

- Read `handoffs/index.yaml`. If a `runbook-result-<n>.md` exists, this is a resumed step (DNS propagation often needs one): read the newest one and resume at the first step it does not record as done. Never ask the maker to add a second verification TXT record if a record says one was added; re-read the apex TXT list first. If a newer `verify-result-<n>.md` has verdict `iterate`, present its findings first.
- Read `/data/projects/wp-component-editor/operations/README.md`, `operations/launch.md`'s opening and Block C in full, and `operations/accounts.md` Block E (the SPF and DMARC records Block C must leave untouched).
- **Preconditions.** Confirm each from the records and quote the line you relied on: `psl-6-1` is `status: passed` in `tasks/index.yaml`, and its newest runbook-result reads `check_exit: 0`. Read the open notes addressed here: `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ psl-6-2\]' .context/praxis/specs/public-source-launch/progress/session-<last_session>.md` (`<last_session>` from `progress/index.yaml`); read each full line by its number and present it.
- **The live state before**, read-only, as one check file (`state-before.sh`, `set -euo pipefail`, `tmp="$(mktemp -d)"`): each host's home page header file has no `x-robots-tag` line (Block C runs after Block B: `rg -i '^x-robots-tag:' "$tmp/h" || true` prints nothing); the apex TXT list and the `_dmarc` TXT, each read to a file under `$tmp` with `dig +short TXT sectioneditorkit.com` and `dig +short TXT _dmarc.sectioneditorkit.com` when `command -v dig` succeeds, else the DNS-over-HTTPS form Block C names (`curl -sS -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=<name>&type=TXT'`). **The file prints only** the count of `google-site-verification` records (`{ rg -o 'google-site-verification' "$tmp/apex.txt" || true; } | wc -l`), the `v=spf1` line(s) (`rg 'v=spf1' "$tmp/apex.txt" || true`) and the `v=DMARC1` line, never the raw apex list: the same file is re-run after step 2, and its log must not hold the verification value. A DNS-over-HTTPS answer is one JSON line, so split it into one record per line before any count or print, exactly as `dig +short` gives them: `curl -sS -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=<name>&type=TXT' > "$tmp/<stem>.json"`, then `jq -r '.Answer[]?.data' "$tmp/<stem>.json" > "$tmp/<stem>.txt"` when `command -v jq` succeeds, else `node -e 'const a=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).Answer||[];for(const r of a)console.log(r.data)' "$tmp/<stem>.json" > "$tmp/<stem>.txt"`; count and print only from the `.txt` file, and never print the `.json` file (it holds every apex record, the verification value included) (`<stem>` is `apex` for `sectioneditorkit.com` and `dmarc` for `_dmarc.sectioneditorkit.com`; the `dig` branch writes the same two files, `dig +short TXT sectioneditorkit.com > "$tmp/apex.txt"` and `dig +short TXT _dmarc.sectioneditorkit.com > "$tmp/dmarc.txt"`, so every count and print reads `$tmp/apex.txt`, and the `v=DMARC1` line comes from `$tmp/dmarc.txt`). Record `noindex_off_now`, `spf_before` (the SPF record's text; at authoring `v=spf1 include:spf.messagingengine.com ?all`, one record) and `dmarc_before` (at authoring `v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com`), and `google_txt_before` as that count (0 at authoring; record as found).

## 2. Present the task

Say in two or three sentences what this does: it registers `sectioneditorkit.com` as a Search Console Domain property (one DNS TXT record proves ownership for every subdomain), submits both sites' sitemaps, and asks Google to index the home page. Nothing is deployed and no site file changes. Say that the spec asks two open questions this task answers: how long Search Console takes to accept both sitemaps, and whether the docs subdomain needs its own property. A sitemap that is still pending when the maker is ready to stop is recorded with its status and date and handed to follow-up.md (psl-6-4); it does not hold the task open.

## 3. Block C, in order

**Steps 1 to 3** (maker, web). Step 1: add a **Domain** property for `sectioneditorkit.com`; record the control and type labels as shown (both unconfirmed in the chapter). Step 2: in **Cloudflare > DNS > Records**, add the verification value as a **new** TXT record on the apex (`@`); the SPF record is not edited and not merged. Step 3: Verify. If verification fails, DNS may still be propagating: re-run the state-before file read-only (it prints the google-record count, never the value), and either retry later in this session or stop as `blocked` with the record written (the next work-next resumes at step 3). Record each verify attempt's date and result (`verify_attempts`) and the date it succeeded (`verified_on`).

**Step 4** (maker, web). Submit `https://www.sectioneditorkit.com/sitemap-index.xml` and `https://docs.sectioneditorkit.com/sitemap-index.xml`. Record what Search Console reports for each, as the status text shown and the date read (`mkt_sitemap_status`, `docs_sitemap_status`; for example `Success, 7 discovered pages, read 2026-12-03`, or `Couldn't fetch`, or `Pending`). Record whether the Domain property accepted the docs host's sitemap, or whether Search Console asked for a separate property (`docs_property_needed`); if it did and the maker adds one, record each step as a `D{n}` (Block C does not describe it).

**Step 5** (maker, web). Request indexing of `https://www.sectioneditorkit.com/` through URL inspection; record the label path and the result (`indexing_requested`). Bing Webmaster Tools: record what the maker did, or that they did not (`bing`); the chapter gives no steps, so whatever the maker did is recorded step by step as an observation, not a departure.

**Step 6** (maker or AI). After verification succeeds, run the check fence as above and quote the log. Record `check_exit` and `check_lines` (the apex line and each sitemap line).

**Acceptance.** Before the decision, ask the maker to re-read both sitemaps' status once more, and record the time between submission and the last read. Ask the maker also to open URL Inspection for `https://www.sectioneditorkit.com/` and read its indexing (coverage) status text; record it with the date as `home_index_status` (the phase goal says "both sites are indexed"; a "not yet indexed" status is recorded as found and is not a departure). If either is not yet shown as accepted (Search Console's success state), set `acceptance_pending: yes: <which>; submitted <date>; last read <date> "<status text>"` and add `For psl-6-4: Search Console acceptance of <sitemap> pending since <date> (status "<text>"); re-read in Search Console and record when it shows success`. This is within Block C's Pass ("both sitemaps submitted"), so it is not a departure.

## 4. Stop lines

- **The apex holds two `v=spf1` records, or the SPF or DMARC text changed.** Stop before step 3: the maker restores the original record (from `spf_before` / `dmarc_before`). Record a `D{n}` if anything was edited.
- **The check fence fails** after verification succeeded. Quote the failing line; `blocked` unless the maker fixes it in Cloudflare in this session (then re-run the file and record both runs).
- **A sitemap Search Console cannot fetch** (an error, not a pending state): read it read-only (`curl -sS -o "$tmp/s.xml" -w '%{http_code}' <url>`), quote the result, and ask the maker; a site defect is a site change plus a deploy (rule (i) `iterate (fix-needed)` shape), never a host edit.

## 5. The decision

When Block C is done (or the maker stops), ask inline as plain text (never a question-picker tool):

> Reply with one of:
> - `finished`: the property is verified, both sitemaps are submitted (each status recorded with its date), and the check exited 0. Add anything that went differently from the chapter. A read-only verifier then re-checks DNS and both sitemaps, and the documentation step records the answers to the spec's two open questions.
> - `blocked: <what is blocking>` (for example "verification is waiting on DNS"): I record where things stand and stop; the next `/praxis work-next` resumes at the first unfinished step.
> - `abort: <reason>`: you are dropping Search Console. psl-6-2 is marked failed and psl-6-review weighs it.

The decision is derived from the record (rule (i)): `done` with no `D{n}`, `deviated` with any. Record the maker's reply verbatim as `maker_reply:` directly after `decision:`. A label that differed is a chapter correction and keeps the decision `done`.

## 6. Record

Write `handoffs/runbook-result-<n>.md` (`n` = one more than the highest existing, starting at 1) with the Write tool, per `.context/praxis/templates/handoff/runbook-result.md`. Start it with these bare lines (no fence, no heading above them), each carrying forward the latest known value. The verifier reads these names verbatim:

decision: <done|deviated|blocked|abort>
maker_reply: "<the maker's closing reply, verbatim>"
blocks_done: <launch C steps 1, 2, 3, 4, 5, 6>
preconditions: <psl-6-1 passed; its check_exit 0; inbound notes presented: <count>>
fence_dir: build/release-run/psl-6-2/
noindex_off_now: <mkt yes|no; docs yes|no>
spf_before: <the SPF record text; count>
dmarc_before: <the _dmarc record text>
google_txt_before: <count>
property: <Domain sectioneditorkit.com; added YYYY-MM-DD; labels as shown>
txt_record_added: <YYYY-MM-DD; apex; new record; SPF untouched yes|no>
verify_attempts: <n; each date and result>
verified_on: <YYYY-MM-DD | not yet>
mkt_sitemap_status: <status text as shown; submitted YYYY-MM-DD; read YYYY-MM-DD>
docs_sitemap_status: <as for mkt>
docs_property_needed: <no (the Domain property accepted it) | yes (D{n})>
acceptance_pending: <no | yes: <which>; submitted <date>; last read <date> "<status>">
acceptance_time: <hours or days from submission to success, per sitemap | pending>
indexing_requested: <home page; YYYY-MM-DD; result | not done>
home_index_status: <URL Inspection's status text as shown; YYYY-MM-DD>
bing: <done: <what> | not done>
check_exit: <0|non-zero>
check_lines: <the apex line; one line per sitemap; wc -l and last line of the fence file>
chapter_departures: <count of D{n} lines>
chapter_corrections: <count>
routing: <verify|stop|documentation>

Then, in prose: `## Preflight`; one section per step with the maker's words, each check file's path and log quoted verbatim in a fenced block; `## Chapter corrections` (one line per difference, as `operations/launch.md Block C step <n>: chapter says "<…>"; live UI shows "<…>"`, or "None."); `## Observations` (Bing steps, anything else noted); `## Deviations` (each `D{n}:` line with `pre_approved: true`, `budget_counted: false`, or "None."); `## Carry-forwards` (lines starting `For psl-6-3:`, `For psl-6-4:` or `For psl-6-review:`); for `abort`, `task_status_intent: { status: failed, failure_count: 3, reason: "psl-6-2 aborted: <reason>" }`.

**Before registering or committing the record, sweep it.** Write the sweep to a file and run it with `bash`. Build a planted control at run time, one line per pattern, from split pieces (`printf 'nf%s\n' 'p_PLANTEDCONTROL' > "$tmp/control"; printf 'gh%s\n' 'p_PLANTEDCONTROL0000' >> "$tmp/control"; printf 'github%s\n' '_pat_PLANTEDCONTROL' >> "$tmp/control"; printf 'ph%s\n' 'c_PLANTEDCONTROL0000000000000' >> "$tmp/control"; printf 'someone%stom-hopkins.com\n' '@' >> "$tmp/control"; printf 'someone%sgmail.com\n' '@' >> "$tmp/control"; printf 'google-site-%s=PLANTEDCONTROL\n' 'verification' >> "$tmp/control"`) and check `rg -c` with the seven patterns below prints 7 over the control, then: `rg -n -g 'runbook-result-*' -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'google-site-verification[=]' .context/praxis/specs/public-source-launch/tasks/psl-6-2/handoffs/; echo "SWEEP_DONE exit=$?"` gives `exit=1` (the last pattern keeps the verification value out of the record).

Register the result in `handoffs/index.yaml`.

**Routing.** `done` or `deviated` → dispatch the verify step. `abort` → dispatch the documentation step. `blocked` → `next: stop`: commit only this task's new `runbook-result-<n>.md` and `handoffs/index.yaml`, by explicit path, as `[psl-6-2]: chore - Record Search Console progress`, with your `Co-Authored-By` trailer, and do not push. Then skip documentation and work-next's continuation logic, and end the turn.
