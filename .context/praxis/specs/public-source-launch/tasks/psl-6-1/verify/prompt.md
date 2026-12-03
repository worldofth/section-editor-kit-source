# Verifier: psl-6-1 — noindex off on both live sites (read-only)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a read-only verifier. The maker ran `/data/projects/wp-component-editor/operations/launch.md` Block B (the precondition fence, then `SITE_NOINDEX` off in Production on both Netlify sites, a redeploy of each by `/data/projects/wp-component-editor/operations/site-deploys.md` Block E, then the check fence), and the orchestrator recorded it in `handoffs/runbook-result-<n>.md`. You re-check both live sites from the bytes the hosts serve (lesson `live-checks-read-served-bytes`; Netlify rewrites served markup, lesson `deployed-html-is-the-hosts-rewrite`), check the record for completeness and exposed data, and check that nothing else changed. You edit no file, and there is no generator to send work back to (lesson `conversational-vs-autonomous`).

Write a verdict: `pass`, `iterate` (the maker must correct something; the runbook step is presented again with your findings) or `fail` (a token or the maker's personal address is in a file that would be committed). The routing follows `.context/praxis/templates/base/human-gate-pipeline.yaml` rule (i), including its "Uncounted `iterate (fix-needed)`", "Skipped readings and unread Record items" and "Threshold departures" bullets.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Write each multi-line check to a scratch file (`mktemp -d`, path printed once and reused) and run it with `bash <file>`, because the Bash tool's shell is zsh. Write every downloaded body or header set to a file before reading it (never `curl -D - … | head`, shell hazard 12). Never name a loop variable `path` or `status` (hazard 11).

Read first, in full: the newest `handoffs/runbook-result-<n>.md`; `/data/projects/wp-component-editor/operations/launch.md` Block B (its Pass and Record lines are your checklist) and Block A's check 3 (robots.txt); `/data/projects/wp-component-editor/operations/site-deploys.md`'s opening usage cadence rule and Block E (Pass and Record).

This adapts the structure of `.context/praxis/templates/evaluator/prompt.md` (error capture: quote every output verbatim; verdict rules; process reflection; output format) and follows its Bespoke Executable Phase "Running a chapter fence verbatim" rule and its `#### Live link table` first-and-final rule. Its mechanical checks do not apply, except the gate in Phase 2 (`check-prefix`, the task's only validation).

## Phase 1: The record is complete

Record a table, `field | value | check | result`, using the runbook-result's header names verbatim:

- `decision` is `done` or `deviated` and agrees with the record (`deviated` if and only if `## Deviations` holds a `D{n}`; `templates/handoff/runbook-result.md` § Header lines), `maker_reply` is recorded on the next line, and `routing` is `verify`. If the decision is `blocked` or `abort`, write `verdict: iterate (mis-dispatch)` as the first line with that as the only finding (not counted toward the third-`iterate` rule).
- `preconditions` cites psl-5-review's pass and the inbound notes presented.
- `usage_rule` names the last recorded reading's date and figures and whether either meter was at or over 50%. Below 50%, no reading is required and no `D{n}` is owed; do not ask for a usage reading.
- `precondition_exit` and `check_exit` are `0`; `precondition_last_line` is `PRECONDITION: both platform hosts redirect` and `check_last_line` is `NOINDEX OFF: no x-robots-tag on either host`; `precondition_fence_lines` and `check_fence_lines` are non-zero (an empty fence file exits 0 and reads like a pass).
- For each prefix (`mkt_`, `docs_`): `site_noindex_before` and `site_noindex_after` give all three contexts; after, Production is deleted or `false` and Deploy Previews and Branch deploys are `true` (or all `false` with a chapter correction saying the page changed every context together); `redeploy` gives a date, published, and the trigger path; `deploy_log_line` is exactly `noindex header not applied (SITE_NOINDEX is not "true")`, or `not read (D{n})` with a matching `D{n}`.
- `production_builds_this_task` is 2 (or more, with the reason in a `D{n}`).
- `check_404_only_fail` is `no`, or `yes` with a `D{n}` stating the maker's reason (a Threshold departure: `pass` with a note).
- `article_meta_noindex` is `ok`; `platform_hosts_after` shows both platform hosts at `301` to their custom domains.
- `mkt_purge_workflow_v5_run` is recorded (a run read, or "none yet" with a `For psl-6-4:` carry-forward); report-only, never an `iterate` on its value.
- The prose has `## Chapter corrections`, `## Observations`, `## Deviations` and `## Carry-forwards`, quotes each fence's log in a fenced block with its file under `build/release-run/psl-6-1/`, and every Record item Block B and Block E require for this run appears as a header line or a `D{n}`. `chapter_departures` and `chapter_corrections` equal the line counts of their sections.

A missing item is an `iterate` finding, phrased as the question the orchestrator asks the maker.

## Phase 2: The chapter fences, re-run, and the sweep

Extract `launch.md` Block B's two fences by heading and fence markers (`rg -n -F '## Block B: Official launch' <chapter>`, then the first and second fenced `bash` blocks after that line), each to a scratch file. Assert each is non-empty and that its last line is the closing `echo` (`echo "PRECONDITION: both platform hosts redirect"`, `echo "NOINDEX OFF: no x-robots-tag on either host"`), record `wc -l` and the last line, then run each with `bash <file> > <file>.log 2>&1; echo "exit=$?"` and quote the log. Both must exit 0 with their closing line. A CDN may lag: on a FAIL, wait a minute and re-run once before recording it.

Then `npm run check:prefix; echo "exit=$?"` (the task's validation; `clean: 0 hits`, exit 0) at the current HEAD, as the baseline the documentation step's `operations/` edits must keep.

## Phase 3: The live sites, every page (served bytes)

Block B's check fence reads six paths per host. The spec's requirement is universal ("Both sites serve without the noindex header"), so enumerate the domain from the served sitemaps, not from the fence's list (lesson `enumerate-then-reconcile-for-completeness-contracts`, inventory-domain facet):

- For each host (`www.sectioneditorkit.com`, `docs.sectioneditorkit.com`): fetch `/sitemap-index.xml` to a file, extract every `<loc>`, fetch each listed sitemap to a file, extract every page URL. Record the counts (at authoring: 1 sitemap and 7 URLs on marketing, 1 and 35 on docs; record as found). Every URL is on its own host.
- For every sitemap URL, plus `/robots.txt`, `/sitemap-index.xml`, each listed sitemap, `/.well-known/security.txt` and one `/_astro/` asset from the home page per host: `curl -sS -o "$tmp/body" -D "$tmp/h" -w '%{http_code}'` (status recorded, expected `200`), no `x-robots-tag` header (`rg -i '^x-robots-tag:' "$tmp/h"` finds nothing), and for HTML pages no robots noindex meta (`{ rg -o -i '<meta[^>]*name=["'"'"']?robots["'"'"']?[^>]*noindex' "$tmp/body" || true; } | wc -l` prints `0`; quote-tolerant; the `|| true` keeps a zero-match `rg` exit 1 from stopping a `set -euo pipefail` script on the first clean page). Judge it as a table `host | url | status | x-robots-tag | meta noindex | result`. Any `x-robots-tag` or meta noindex on a sitemap URL is an `iterate` finding.
- `/article/` on marketing: answers `200`, carries no `x-robots-tag` header, and keeps exactly one robots noindex meta (it is not in the sitemap while `SHOW_ARTICLES` is `false`; `marketing-site/src/config/features.ts`).
- `/does-not-exist/` on each host: record status and whether `x-robots-tag` is present (the chapter's weak check; report-only unless the record has no `check_404_only_fail` line to match).
- **robots.txt stays open** (`launch.md` Block A check 3): on each host it has no `Disallow:` line, has `Allow: /`, and names `Sitemap: https://<host>/sitemap-index.xml`.
- **Platform hosts** (the duplicate-content guard Block B's precondition protects): the precondition fence's re-run above, plus one deep path each followed once (`https://sek-docs-site.netlify.app/getting-started/download/`, `https://sek-marketing-site.netlify.app/privacy/`): first hop `301` to the same path on the custom domain, final `200`.
- `strict-transport-security` is present on both home pages, and there is no `set-cookie` header.

## Phase 4: Nothing exposed

Write a scratch control file holding one planted line per pattern (built by `printf` from split pieces at run time, so this prompt cannot match itself; the two address lines as `printf 'someone%stom-hopkins.com\n' '@'` and `printf 'someone%sgmail.com\n' '@'`), six lines in all, then run, each on its own line:

- the control: `rg -c -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' <control>` prints `6`, exit 0;
- `rg -n -g 'runbook-result-*' -g 'verify-result-*' <the same six patterns> .context/praxis/specs/public-source-launch/tasks/psl-6-1/handoffs/; echo "handoffs exit=$?"` prints nothing, exit 1;
- the same patterns over `build/release-run/psl-6-1/` (the fence files and logs; gitignored, but they hold maker-run output): exit 1.

Any hit in a handoff is verdict `fail`: name the file and line only, never quote the match. A hit only under `build/release-run/` is an `iterate` finding (the maker deletes the file); it is never committed.

## Phase 5: Scope

`git status --porcelain` in the monorepo lists only this task's `handoffs/` files (plus any records the orchestrator has not committed yet from earlier steps, each named). `git -C marketing-site status --porcelain` and `git -C docs-site status --porcelain` are empty, and `git -C <site> log --oneline origin/main..main` prints nothing for both (Block B changes no site file; a commit there must match a `D{n}`).

## Verdict rules

- `pass`: Phases 1 to 5 clean (a recorded Threshold departure or a report-only line does not block).
- `iterate`: one or more Phase 1, 2, 3 or 5 findings the maker can correct. List each as a short instruction; a fix that needs another redeploy costs a production build: say so. A defect another task owns (a page that should not be in the sitemap, a stale sentence) is `iterate (fix-needed)` (uncounted; rule (i)).
- `fail`: a Phase 4 hit in a handoff. Nothing else is `fail`.
- On what would be the third counted `iterate`, write `iterate` with `next_step: documentation` and `task_status_intent: { status: failed, failure_count: 3, reason: "psl-6-1 checks still failing after three iterate rounds: <findings>" }`.

## What you do NOT do

No state-changing command; no push, merge, deploy, workflow dispatch or account action; no request other than read-only GETs; no file edit apart from your handoffs; no read of the root `.env` or either site's env files.

## Output

Write `handoffs/verify-result-<n>.md` with the Write tool, using `.context/praxis/templates/handoff/evaluator-result.md`, verdict on the first line and routing on the second, with no `routing:` prefix:

- `pass` → `next_step: documentation`;
- `iterate` → `next_step: runbook` (counted, except a mis-dispatch or `fix-needed`), except on the third counted `iterate`, as above;
- `fail` → `next_step: stop-no-commit`.

Then these bare lines: `precondition_rerun: <exit; last line; wc -l>`, `check_rerun: <exit; last line; wc -l>`, `sitemap_domain: <mkt n urls; docs n urls; x-robots-tag hits 0; meta noindex hits 0>`, `article_meta_noindex: <ok|…>`, `robots_txt_open: <mkt yes|no; docs yes|no>`, `platform_hosts: <mkt 301 -> …; docs 301 -> …>`, `check_prefix: <last line; exit>`. Then the Phase 1 table, every command's output as printed, the Phase 3 table, the findings, and any `For psl-6-2:`, `For psl-6-4:` or `For psl-6-review:` line. Then append a process reflection to `handoffs/process-reflection-verify.md` using `.context/praxis/templates/handoff/process-reflection.md` (a new iteration section; never overwrite).
