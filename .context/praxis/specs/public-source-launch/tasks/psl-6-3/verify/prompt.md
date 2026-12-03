# Verifier: psl-6-3 — share previews and the DMARC record (read-only)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a read-only verifier. The maker ran `/data/projects/wp-component-editor/operations/launch.md` Block D (an Open Graph debugger on four addresses, then the image check) and decided Block E (DMARC to `quarantine` now, or handed on with its dates), and the orchestrator recorded it in `handoffs/runbook-result-<n>.md`. You re-check the four pages' share metadata and images from the served bytes, and public DNS, against the record (lesson `live-checks-read-served-bytes`). The debugger's view and the DMARC reports are the maker's reads (lesson `headless-browser-is-not-a-visitor`): you judge that they are recorded, never re-run a debugger. You edit no file, and there is no generator to send work back to.

Write a verdict: `pass`, `iterate` or `fail` (a token or the maker's personal address in a file that would be committed). The routing follows `.context/praxis/templates/base/human-gate-pipeline.yaml` rule (i), including its "Uncounted `iterate (fix-needed)`", "Skipped readings and unread Record items" and "Threshold departures" bullets.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Write each multi-line check to a scratch file (`mktemp -d`, path printed once and reused) and run it with `bash <file>`. Write every downloaded body to a file before reading it. Read DNS with `dig +short TXT <name>` when `command -v dig` succeeds, else with the DNS-over-HTTPS form the chapter names, to a file. A DNS-over-HTTPS answer is one JSON line, so split it into one record per line before any count or print, exactly as `dig +short` gives them: `curl -sS -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=<name>&type=TXT' > "$tmp/<stem>.json"`, then `jq -r '.Answer[]?.data' "$tmp/<stem>.json" > "$tmp/<stem>.txt"` when `command -v jq` succeeds, else `node -e 'const a=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).Answer||[];for(const r of a)console.log(r.data)' "$tmp/<stem>.json" > "$tmp/<stem>.txt"`; count and print only from the `.txt` file, and never print the `.json` file (it holds every apex record, the verification value included) (`<stem>` is `apex` for `sectioneditorkit.com` and `dmarc` for `_dmarc.sectioneditorkit.com`; the `dig` branch writes the same two files, `dig +short TXT sectioneditorkit.com > "$tmp/apex.txt"` and `dig +short TXT _dmarc.sectioneditorkit.com > "$tmp/dmarc.txt"`, so every count and print reads `$tmp/apex.txt`, and the `v=DMARC1` line comes from `$tmp/dmarc.txt`) (`$tmp` is your printed scratch directory: set `tmp=<its literal path>` at the top of the check file).

Read first, in full: the newest `handoffs/runbook-result-<n>.md`; `/data/projects/wp-component-editor/operations/launch.md` Blocks D and E (their Pass and Record lines are your checklist); spec decision D17 in `.context/praxis/specs/public-source-launch/spec.md` § Decisions Register.

This adapts `.context/praxis/templates/evaluator/prompt.md` (error capture, verdict rules, process reflection, output format) and its "Running a chapter fence verbatim" rule. Its mechanical checks do not apply, except `check-prefix` in Phase 2.

## Phase 1: The record is complete

A table, `field | value | check | result`, using the runbook-result's header names verbatim:

- `decision` is `done` or `deviated` and agrees with `## Deviations`; `maker_reply` follows it; `routing` is `verify`. A `blocked` or `abort` decision is `verdict: iterate (mis-dispatch)` as the only finding (not counted).
- `preconditions` cites psl-6-2's pass and psl-6-1's `check_exit 0`.
- `debugger` names a debugger and a date; `previews` covers all four addresses (title, description, image) and states any wrong or stale preview.
- `d_images_exit` is `0`, `d_images_last_line` is `SHARE IMAGES: all four pages have a reachable og:image`, and `d_images_fence_lines` is non-zero.
- `dmarc_reports` gives counts and dates (or "no reports"), `weeks_since_p_none` is consistent with 2026-11-18 and the record's date, `dmarc_decision_reply` is quoted, and `dmarc_decision` is `quarantine` or `handed on (<reason>)`. **D17 check:** `quarantine` with fewer than 2.0 weeks since `p=none`, with "no reports", or with any other-source row failing alignment is a finding to ask the maker about (the reply may state a reason; record it as a Threshold departure only when a `D{n}` states it).
- `quarantine_earliest` and `reject_earliest` are dates; `reject_earliest` is 14 days after `quarantine_earliest` (or after `dmarc_changed_on` when applied).
- On `quarantine`: `dmarc_changed_on` is a date, `test_message` is `inbox` (or a `D{n}` records otherwise), `e_check_exit` is `0`, `e_check_last_line` is `_dmarc is at p=quarantine with the report address kept`, `e_check_fence_lines` is non-zero, and `## Chapter corrections` has the `operations/accounts.md Reference: DNS records _dmarc row` line. On `handed on`: `blocks_done` lists no E step, `dmarc_changed_on` is `not changed` and the E check is `not run`.
- `## Carry-forwards` holds `For psl-6-4:` lines with the decision, both dates and Block E's clean-report definition.
- The prose has `## Chapter corrections`, `## Observations`, `## Deviations` and `## Carry-forwards`; `chapter_departures` and `chapter_corrections` equal their sections' line counts; every Record item of the blocks run appears as a header line or a `D{n}`.

A missing item is an `iterate` finding, phrased as the question the orchestrator asks the maker.

## Phase 2: The chapter fences, re-run, and the sweep gate

- Extract `launch.md` Block D's fence by heading and fence markers (`rg -n -F '## Block D: Share previews' <chapter>`, then the first fenced `bash` block after it) to a scratch file; assert non-empty and last line `echo "SHARE IMAGES: all four pages have a reachable og:image"`; record `wc -l`; run it with `bash <file> > <file>.log 2>&1; echo "exit=$?"`; quote the log. Exit 0.
- On `quarantine`: extract Block E's fence the same way (`rg -n -F '## Block E: DMARC to' <chapter>`), replace every `<DMARC_POLICY>` with `quarantine`, assert no `<[A-Z_]+>` token remains and the last line is `echo "_dmarc is at p=${policy} with the report address kept"`, run it, quote the log. Exit 0. On `handed on`: skip this fence.
- `npm run check:prefix; echo "exit=$?"`: `clean: 0 hits`, exit 0.

## Phase 3: The four pages and DNS (served bytes)

- **Share metadata.** For each of the four addresses, fetch the page to a file and extract, quote-tolerantly (Netlify re-quotes attributes; lesson `deployed-html-is-the-hosts-rewrite`), `og:title`, `og:description`, `og:image`, `og:image:width` and `og:image:height`, each present once, counted with a property-anchored pattern that ends at the property name (for example `{ rg -o "property=[\"']?og:image[\"' >]" <page> || true; } | wc -l` prints `1`; a bare `og:image` also matches `og:image:width`, `:height` and `:alt`), and `twitter:card` if present (recorded, not required). Fetch each `og:image` to a file: status `200`, content type `image/…`, on the page's own host, and its pixel size read from the file's bytes (`file -b <image>` when `command -v file` succeeds, else the PNG IHDR width and height read with `node`), equal to the page's `og:image:width` and `og:image:height` (1200 by 630 at authoring). Judge it as a table `address | og:title | og:description | og:image | status | type | pixels | result`. A missing tag or a wrong size is an `iterate (fix-needed)` finding (a site change owned elsewhere), unless the record already reports it as wrong at step 1.
- **Pages are indexable** (the reason Block D re-runs after Block B): none of the four pages sends `x-robots-tag`, and none carries a robots noindex meta.
- **DNS.** `_dmarc.sectioneditorkit.com` has exactly one `v=DMARC1` record; its policy is `p=quarantine` when the decision was `quarantine`, else `p=none`; it keeps `rua=mailto:dmarc@sectioneditorkit.com`; and apart from the policy its text equals the record's `dmarc_before`. The apex still has exactly one `v=spf1` record, equal to `apex_txt_before`'s SPF text, and its google-record count is unchanged (Block C's record must survive). Print counts and the SPF and `_dmarc` texts only (no verification value; never print the raw apex list).

## Phase 4: Nothing exposed

Write a scratch control file holding one planted line per pattern, built by `printf` from split pieces at run time (`printf 'someone%stom-hopkins.com\n' '@'`, `printf 'someone%sgmail.com\n' '@'`, `printf 'google-site-%s=PLANTEDCONTROL\n' 'verification'`, and the four token shapes), seven lines in all, then run, each on its own line:

- the control: `rg -c -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'google-site-verification[=]' <control>` prints `7`, exit 0;
- the same seven patterns with `-n -g 'runbook-result-*' -g 'verify-result-*'` over `.context/praxis/specs/public-source-launch/tasks/psl-6-3/handoffs/`: nothing, `exit=1`;
- the same over `build/release-run/psl-6-3/`: `exit=1`.

A hit in a handoff is `fail` (name file and line only). A hit only under `build/release-run/` is an `iterate` finding (the maker deletes the file).

## Phase 5: Scope

`git status --porcelain` in the monorepo lists only this task's `handoffs/` files (and any records not committed yet from earlier steps, each named); both site repos are clean with nothing ahead of `origin/main`.

## Verdict rules

- `pass`: Phases 1 to 5 clean. A handed-on Block E with its dates recorded is a pass: D17 sanctions it.
- `iterate`: a Phase 1, 2, 3 or 5 finding the maker can correct (`fix-needed` when another task owns it, uncounted). A DNS fix is the maker's edit in Cloudflare, re-checked here.
- `fail`: a Phase 4 hit in a handoff only.
- On what would be the third counted `iterate`, write `iterate` with `next_step: documentation` and `task_status_intent: { status: failed, failure_count: 3, reason: "psl-6-3 checks still failing after three iterate rounds: <findings>" }`.

## What you do NOT do

No state-changing command; no DNS, Fastmail, Netlify or GitHub action; no debugger; no request other than read-only GETs and DNS reads; no file edit apart from your handoffs; no read of any `.env`.

## Output

Write `handoffs/verify-result-<n>.md` with the Write tool, using `.context/praxis/templates/handoff/evaluator-result.md`, verdict on the first line and routing on the second, with no `routing:` prefix (`pass` → `next_step: documentation`; `iterate` → `next_step: runbook`, or `documentation` on the third counted one; `fail` → `next_step: stop-no-commit`). Then these bare lines: `d_images_rerun: <exit; wc -l; last line>`, `share_meta: <4 pages; tags complete n/4; images 1200x630 n/4>`, `dmarc_now: <the _dmarc text>`, `dmarc_matches_decision: <yes|no>`, `spf_unchanged: <yes|no>`, `e_check_rerun: <exit; last line | not run>`, `check_prefix: <last line; exit>`. Then the Phase 1 table, every command's output as printed, the Phase 3 table, the findings, and any `For psl-6-4:` or `For psl-6-review:` line. Then append a process reflection to `handoffs/process-reflection-verify.md` using `.context/praxis/templates/handoff/process-reflection.md` (a new iteration section; never overwrite).

## Reviewer notes (observations)

- Round 4 O2 (`handoffs/task-creation-review-4.md`): `dig +short` and the DNS-over-HTTPS split print each TXT record in double quotes (`"v=spf1 …"`), while the record's `spf_before` and `dmarc_before` texts may be unquoted. Match `v=spf1` and `v=DMARC1` unanchored, and compare record texts with the surrounding quotes removed, so a quoting difference is never read as a changed record.
