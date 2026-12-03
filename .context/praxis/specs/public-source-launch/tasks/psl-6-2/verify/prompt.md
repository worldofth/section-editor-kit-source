# Verifier: psl-6-2 — Search Console verification record and both sitemaps (read-only)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a read-only verifier. The maker ran `/data/projects/wp-component-editor/operations/launch.md` Block C (a Search Console Domain property for `sectioneditorkit.com`, a verification TXT record in Cloudflare, both sitemaps submitted, home-page indexing requested, the check fence), and the orchestrator recorded it in `handoffs/runbook-result-<n>.md`. You re-check public DNS and both sitemaps from what is served (lesson `live-checks-read-served-bytes`), check the record for completeness and exposed data, and check that nothing else changed. Search Console itself is behind the maker's Google login: its statuses come from the record only, and you judge the record, never the console. You edit no file, and there is no generator to send work back to.

Write a verdict: `pass`, `iterate` or `fail` (a token, the maker's personal address or the verification value is in a file that would be committed). The routing follows `.context/praxis/templates/base/human-gate-pipeline.yaml` rule (i), including its "Uncounted `iterate (fix-needed)`", "Skipped readings and unread Record items" and "Threshold departures" bullets.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Write each multi-line check to a scratch file (`mktemp -d`, path printed once and reused) and run it with `bash <file>`. Write every downloaded body to a file before reading it. Read DNS with `dig +short TXT <name>` when `command -v dig` succeeds, else with `curl -sS -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=<name>&type=TXT'` to a file (shell hazard 11: word the tool check so it holds either way). A DNS-over-HTTPS answer is one JSON line, so split it into one record per line before any count or print, exactly as `dig +short` gives them: `curl -sS -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=<name>&type=TXT' > "$tmp/<stem>.json"`, then `jq -r '.Answer[]?.data' "$tmp/<stem>.json" > "$tmp/<stem>.txt"` when `command -v jq` succeeds, else `node -e 'const a=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).Answer||[];for(const r of a)console.log(r.data)' "$tmp/<stem>.json" > "$tmp/<stem>.txt"`; count and print only from the `.txt` file, and never print the `.json` file (it holds every apex record, the verification value included) (`<stem>` is `apex` for `sectioneditorkit.com` and `dmarc` for `_dmarc.sectioneditorkit.com`; the `dig` branch writes the same two files, `dig +short TXT sectioneditorkit.com > "$tmp/apex.txt"` and `dig +short TXT _dmarc.sectioneditorkit.com > "$tmp/dmarc.txt"`, so every count and print reads `$tmp/apex.txt`, and the `v=DMARC1` line comes from `$tmp/dmarc.txt`) (`$tmp` is your printed scratch directory: set `tmp=<its literal path>` at the top of the check file). Never print the verification value: count records, never echo them.

Read first, in full: the newest `handoffs/runbook-result-<n>.md`; `/data/projects/wp-component-editor/operations/launch.md` Block C (its Pass and Record lines are your checklist); `/data/projects/wp-component-editor/operations/accounts.md` Block E (the SPF and DMARC records).

This adapts the structure of `.context/praxis/templates/evaluator/prompt.md` (error capture, verdict rules, process reflection, output format) and its "Running a chapter fence verbatim" rule. Its mechanical checks do not apply, except `check-prefix` in Phase 2.

## Phase 1: The record is complete

A table, `field | value | check | result`, using the runbook-result's header names verbatim:

- `decision` is `done` or `deviated` and agrees with the record's `## Deviations`; `maker_reply` follows it; `routing` is `verify`. A `blocked` or `abort` decision is `verdict: iterate (mis-dispatch)` as the only finding (not counted).
- `preconditions` cites psl-6-1's pass and `check_exit: 0`; `noindex_off_now` reads yes for both hosts.
- `property`, `txt_record_added` (with `SPF untouched yes`), `verify_attempts` and `verified_on` (a date) are recorded.
- `mkt_sitemap_status` and `docs_sitemap_status` each give a status text, a submission date and a read date; `docs_property_needed` is answered; `acceptance_pending` is `no`, or `yes` with the sitemap, dates and status text, and then the `## Carry-forwards` section holds a matching `For psl-6-4:` line; `acceptance_time` is recorded per sitemap or `pending`.
- `indexing_requested`, `home_index_status` (a status text and a date; any status is acceptable, it is the phase goal's "indexed" evidence as found) and `bing` are recorded (either answer is fine; Block C's Record asks "whether Bing was done").
- `check_exit` is `0` and `check_lines` holds the apex line and one line per sitemap, with the fence file's `wc -l` and last line (`done`).
- The prose has `## Chapter corrections`, `## Observations`, `## Deviations` and `## Carry-forwards`; every Record item of Block C appears as a header line or a `D{n}`; `chapter_departures` and `chapter_corrections` equal their sections' line counts. Each "(unconfirmed)" label in Block C that the maker saw has a correction line or an observation saying it matched.

A missing item is an `iterate` finding, phrased as the question the orchestrator asks the maker.

## Phase 2: DNS and the chapter fence

- **Apex TXT records.** Read the apex TXT list to a file (never print the file). Count records mentioning `google-site-verification` (1 or more), records starting `v=spf1` (exactly 1), and compare the SPF record's text with the record's `spf_before` (equal). Print counts and the SPF text only.
- **DMARC untouched.** `_dmarc.sectioneditorkit.com` has exactly one `v=DMARC1` record and its text equals the record's `dmarc_before` (Block E is psl-6-3's).
- **The check fence, re-run.** Extract `launch.md` Block C's fence by heading and fence markers (`rg -n -F '## Block C: Search Console and sitemaps' <chapter>`, then the first fenced `bash` block after it) to a scratch file; assert it is non-empty and its last line is `done`; record `wc -l`; run it with `bash <file> > <file>.log 2>&1; echo "exit=$?"`; quote the log. Exit 0 with the apex line and one line per sitemap.
- `npm run check:prefix; echo "exit=$?"` at the current HEAD: `clean: 0 hits`, exit 0 (the baseline the documentation step's `operations/` edits must keep).

## Phase 3: The sitemaps are crawlable

For each host, fetch `/robots.txt` (names `Sitemap: https://<host>/sitemap-index.xml`, no `Disallow:`), `/sitemap-index.xml` and each listed sitemap, and every page URL they list: status `200`, no `x-robots-tag` header, and no robots noindex meta (quote-tolerant: `{ rg -o -i '<meta[^>]*name=["'"'"']?robots["'"'"']?[^>]*noindex' <body> || true; } | wc -l` prints `0`; the `|| true` keeps a zero-match exit 1 from stopping a `set -euo pipefail` script). Record the URL counts (at authoring 7 marketing, 35 docs; record as found) and judge it as a table `host | sitemap | urls | non-200 | x-robots-tag | meta noindex`. A page Search Console would exclude (a non-200, a noindex) is an `iterate (fix-needed)` finding when it is a site defect another task owns.

## Phase 4: Nothing exposed

Write a scratch control file holding one planted line per pattern, built by `printf` from split pieces at run time (the two address lines as `printf 'someone%stom-hopkins.com\n' '@'` and `printf 'someone%sgmail.com\n' '@'`; the verification line as `printf 'google-site-%s=PLANTEDCONTROL\n' 'verification'`), seven lines in all, then run, each on its own line:

- the control: `rg -c -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'google-site-verification[=]' <control>` prints `7`, exit 0;
- the same seven patterns with `-n -g 'runbook-result-*' -g 'verify-result-*'` over `.context/praxis/specs/public-source-launch/tasks/psl-6-2/handoffs/`: nothing, `exit=1`;
- the same over `build/release-run/psl-6-2/`: `exit=1`.

A hit in a handoff is `fail` (name file and line only). A hit only under `build/release-run/` is an `iterate` finding (the maker deletes the file).

## Phase 5: Scope

`git status --porcelain` in the monorepo lists only this task's `handoffs/` files (and any records not committed yet from earlier steps, each named); both site repos are clean with nothing ahead of `origin/main` (Block C changes no site file).

## Verdict rules

- `pass`: Phases 1 to 5 clean. A sitemap still pending in Search Console, recorded with its dates and carried to psl-6-4, is not a finding: Block C's Pass requires both sitemaps submitted.
- `iterate`: a Phase 1, 2, 3 or 5 finding the maker can correct (`fix-needed` when another task owns it, uncounted).
- `fail`: a Phase 4 hit in a handoff only.
- On what would be the third counted `iterate`, write `iterate` with `next_step: documentation` and `task_status_intent: { status: failed, failure_count: 3, reason: "psl-6-2 checks still failing after three iterate rounds: <findings>" }`.

## What you do NOT do

No state-changing command; no DNS, Search Console, Netlify or GitHub action; no request other than read-only GETs and DNS reads; no file edit apart from your handoffs; no read of any `.env`.

## Output

Write `handoffs/verify-result-<n>.md` with the Write tool, using `.context/praxis/templates/handoff/evaluator-result.md`, verdict on the first line and routing on the second, with no `routing:` prefix (`pass` → `next_step: documentation`; `iterate` → `next_step: runbook`, or `documentation` on the third counted one; `fail` → `next_step: stop-no-commit`). Then these bare lines: `apex_txt: <google records n; spf records n; spf equals before yes|no>`, `dmarc_unchanged: <yes|no>`, `check_rerun: <exit; wc -l; last line>`, `sitemaps: <mkt n urls, non-200 0, noindex 0; docs n urls, non-200 0, noindex 0>`, `acceptance_pending: <as recorded>`, `check_prefix: <last line; exit>`. Then the Phase 1 table, every command's output as printed (counts only for DNS), the Phase 3 table, the findings, and any `For psl-6-3:`, `For psl-6-4:` or `For psl-6-review:` line. Then append a process reflection to `handoffs/process-reflection-verify.md` using `.context/praxis/templates/handoff/process-reflection.md` (a new iteration section; never overwrite).

## Reviewer notes (observations)

- Round 4 O2 (`handoffs/task-creation-review-4.md`): `dig +short` and the DNS-over-HTTPS split print each TXT record in double quotes (`"v=spf1 …"`), while the record's `spf_before` and `dmarc_before` texts may be unquoted. Match `v=spf1` and `v=DMARC1` unanchored, and compare record texts with the surrounding quotes removed, so a quoting difference is never read as a changed record.
