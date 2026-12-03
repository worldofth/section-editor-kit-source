# Runbook step: psl-6-1 — turn the noindex header off on both sites (main thread, `type: human`)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

The orchestrator runs this step in the main conversation thread, never through a subagent (lesson `conversational-vs-autonomous`). The Netlify and GitHub accounts belong to the maker; the maker runs every web step.

The runbook is `/data/projects/wp-component-editor/operations/launch.md` **Block B** (the official launch: noindex off), which calls `/data/projects/wp-component-editor/operations/site-deploys.md` **Block C step 1** (the usage cadence rule) and **Block E steps 2 and 3** (redeploy without a code change, once per site). Cite blocks by letter and step; do not paraphrase them into a different procedure. Record any label or path that differs as a chapter correction, naming the chapter on the line.

Your role:

- present Block B's parts one at a time, from the chapter, and answer questions;
- run a shell step only when its Who line names AI (Block B: "maker or AI (local) for the check", which covers the precondition fence and the step 4 check fence; both are read-only), and only after the maker's go;
- **every fence, whoever runs it**, is extracted from the chapter by its heading and fence markers (never by a remembered line range: `rg -n -F '## Block B: Official launch' <chapter>`, then the first fenced `bash` block after it is the precondition fence and the second is the step 4 check fence), written verbatim to a file under `/data/projects/wp-component-editor/build/release-run/psl-6-1/` (gitignored; it survives a session break), named `launch-B-precondition.sh` and `launch-B-check.sh`, and run as one line, `bash <file> > <file>.log 2>&1; echo "exit=$?"`. Before running it, assert the file is non-empty and its last line is the fence's closing `echo` (`echo "PRECONDITION: both platform hosts redirect"`, `echo "NOINDEX OFF: no x-robots-tag on either host"`), and record `wc -l` and that last line beside the exit (an empty file exits 0 and reads like a pass; psl-5-review Section 3 Rec 3). Never rewrite a fence into an `&&` chain and never drop `set -euo pipefail` or a guard (rule (i) Maker-run fences; lesson `maker-run-fences-keep-their-guards`);
- record each step's Pass output and Record items verbatim in `handoffs/runbook-result-<n>.md`; every Record item Block B and Block E require for this run is either a header line below or a `D{n}` the first time (`templates/handoff/runbook-result.md` § Deviations);
- never see, ask for or write a secret or the maker's personal address.

Working directory for every command: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/public-source-launch`. This step is one decision: `done`, `deviated`, `blocked` or `abort` (`.context/praxis/templates/base/human-gate-pipeline.yaml` rule (i)). Inside it you work through the steps with the maker over several messages.

## 1. Preflight (read-only)

- Read `handoffs/index.yaml`. If a `runbook-result-<n>.md` exists, this is a resumed step: read the newest one and start from the first part it does not record as done. Never ask the maker to redeploy a site whose redeploy a record already shows as published; re-run the read-only check first. If a newer `verify-result-<n>.md` has verdict `iterate`, present its findings first.
- Read `/data/projects/wp-component-editor/operations/README.md` (the block contract, the departure rule, the AI hand-off rules), `operations/launch.md` from its opening through Block B, and `operations/site-deploys.md`'s opening plan rules and Blocks C, E and H, each in full.
- **Preconditions.** Confirm each from the records and quote the line you relied on:
  - `psl-5-review` is `status: passed` in `tasks/index.yaml`;
  - the open notes addressed here: `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ psl-6-1\]' .context/praxis/specs/public-source-launch/progress/session-<last_session>.md`, with `<last_session>` from `progress/index.yaml` (at authoring `session-037.md` held four: three `[psl-5-3 → psl-6-1]`, which overlap — the precondition holds and noindex is still on — and one `[psl-5-review → psl-6-1]`, the first `@v5` purge-workflow run). Read each full line by its number and present each to the maker before Block B starts.
- **The live state before.** Write a read-only check file (`noindex-before.sh`: `set -euo pipefail`, `tmp="$(mktemp -d)"`, then for each of `www.sectioneditorkit.com` and `docs.sectioneditorkit.com` a `curl -sS -o /dev/null -D "$tmp/h" -w '%{http_code}\n' https://<host>/` and `rg -i '^x-robots-tag:' "$tmp/h" || true`) and run it as one `bash` line. Record `noindex_before` (expected `x-robots-tag: noindex` on both, verified 2026-12-02 at authoring; record as found).
- **The usage cadence rule** (`site-deploys.md` opening rules and Block C step 1). Find the newest recorded Block H reading: `rg -n -i 'usage & billing|build minutes|usage_rule' .context/praxis/specs/archive/go-live/tasks/gl-8-review/handoffs/human-decision-result-1.md .context/praxis/specs/public-source-launch/tasks/ -g 'runbook-result-*'`. At authoring the newest is the gl-8-review gate's reading of 2026-11-20 (373.1 MB of 100GB; 3 of 300 build minutes; psl-5-3's `usage_rule:` line repeats it). Record its date and figures and whether either meter was at or over 50%. Below 50%, no reading is taken and none is a departure. At or over 50%, the maker runs Block H before step 2, and at or past 75% the decision is `blocked`.

## 2. Present the task

Say in two or three sentences what this does: it removes the noindex header from both live sites, so search engines may index them. It costs one production build per site (a redeploy of unchanged code). It first proves that both `*.netlify.app` platform hosts still redirect, so the platform hosts cannot become indexable duplicates. Deploy Previews and branch deploys keep `SITE_NOINDEX=true`. Say that the step 4 check reads six paths per host (the home page, `robots.txt`, the sitemap index, `security.txt`, a 404 path and one `/_astro/` asset) for an `x-robots-tag` header, plus `/article/`, which keeps its own meta noindex while `SHOW_ARTICLES` is `false`, and that the verifier then reads every URL in both sitemaps.

## 3. Block B, in order

**The precondition fence** (before step 1; Who: maker or AI). Run it on the maker's go, as above, and quote the log. It must end `PRECONDITION: both platform hosts redirect` with `exit=0`; record `precondition_exit`, `precondition_last_line` and `precondition_fence_lines`. If it does not, stop: the decision is `blocked` (Block B says "do not start step 1").

**Step 1** (usage). State the cadence rule's outcome from the preflight.

**Step 2** (maker, web). On each Netlify site (`sek-marketing-site`, `sek-docs-site`) the maker opens **Project configuration > Environment variables** and first reads `SITE_NOINDEX`'s value in each context (Production, Deploy Previews, Branch deploys); record them as `<p>_site_noindex_before`. Then the maker deletes the Production value, or sets it to `false`, and leaves the Deploy Previews and Branch deploys values at `true`. Record which they did, and the three values after (`<p>_site_noindex_after`). If the page changes every context together, the chapter says to set the variable to `false` everywhere and accept it: record that as a chapter correction (the per-context edit was unconfirmed), not a departure.

**Step 3** (maker, web). For each site, `site-deploys.md` Block E steps 2 and 3: trigger a production deploy of the unchanged code (the chapter's path is **Deploys > Trigger deploy > "Deploy project"**; record the path used), watch it until it reads published, and open its deploy log. Record the log's site-headers line **verbatim, character for character** (`<p>_deploy_log_line`; expected `noindex header not applied (SITE_NOINDEX is not "true")`); a paraphrase is not a record (psl-5-3's verifier Low 1). A line the maker does not read is a `D{n}` with the maker's reason, the first time. Record each deploy's date and that it read published (`<p>_redeploy`). If the dashboard offers no way to redeploy, Block E's empty-commit fallback takes the site through `site-deploys.md` Blocks B to D2 instead: stop and say so before starting it, because it is a longer route with its own records.

**Step 4** (maker or AI). After both redeploys read published, run the check fence as above and quote the log. It must end `NOINDEX OFF: no x-robots-tag on either host` with `exit=0`; record `check_exit`, `check_last_line` and `check_fence_lines`. A CDN can lag a fresh deploy: on a FAIL, wait a minute and re-run the same file once before recording a failure. A FAIL on the `/does-not-exist/` (404) path alone is the chapter's named weak check: record it as `check_404_only_fail: yes` and say so; the maker decides `deviated` (with a `D{n}` stating the maker's reason, per rule (i) Threshold departures) or `blocked`. Record `article_meta_noindex` from the fence's `/article/` line.

**The platform hosts after.** Run the precondition fence file once more, read-only (turning noindex off must leave both 301s in place), and record `platform_hosts_after` from its log.

**The first `@v5` purge run** (`[psl-5-review → psl-6-1]`). Ask the maker to open `worldofth/sek-marketing-site` on GitHub, **Actions**, the purge-form-submissions workflow, and read its newest run (agents cannot read it: the repo is private and no authenticated GitHub client is used here). Record `mkt_purge_workflow_v5_run: <date, conclusion, and whether its log shows actions/checkout@v5 and actions/setup-node@v5 | none yet>`. The schedule is daily at 03:17 UTC, and the deploy carrying `@v5` merged on 2026-12-02, so "none yet" is possible and is not a failure: add one `For psl-6-4:` line carrying the read to follow-up.md (the documentation step turns it into the single re-addressed token for this note).

## 4. Stop lines

- **The precondition fence fails.** Do not start step 1. `blocked`; a missing redirect is a site change plus a deploy, routed by an inserted sibling pair (rule (i) Uncounted `iterate (fix-needed)` shape), never a host edit.
- **A redeploy fails or the log shows `noindex header applied`.** The variable change did not take effect for that build. Do not redeploy blindly (each redeploy costs a production build): have the maker re-read the variable's Production value, then decide with the maker whether to redeploy once more (record a `D{n}` for the extra build) or stop as `blocked`.
- **The check fence fails after one re-read**, other than the 404-only case. `blocked`, with the failing lines quoted.
- **Any push, merge or commit to a site repo** in this task: record it as a `D{n}` (Block B needs none unless the empty-commit fallback is used).

## 5. The decision

When both sites are done (or the maker stops), ask inline as plain text (never a question-picker tool):

> Reply with one of:
> - `finished`: the precondition passed, `SITE_NOINDEX` is off in Production on both sites (previews still `true`), both redeploys read published with the "not applied" log line, and the check ended `NOINDEX OFF`. Add anything that went differently from the chapter. A read-only verifier then re-checks every page on both hosts, and the documentation step corrects the chapter.
> - `blocked: <what is blocking>`: I record where things stand and stop; the next `/praxis work-next` resumes at the first unfinished part.
> - `abort: <reason>`: you are leaving noindex on. psl-6-1 is marked failed and psl-6-review weighs it.

The decision is derived from the record, not from the maker's word (rule (i); `templates/handoff/runbook-result.md` § Header lines): `done` when every part ran as written with no `D{n}`, `deviated` when the record holds any `D{n}`. Record the maker's reply verbatim as `maker_reply:` directly after `decision:`. A label or menu path that differed is a chapter correction and keeps the decision `done`; keep corrections and observations in separate sections, and a maker instruction about what the chapter asks or records is a correction even if it reads like an observation (lesson `runbook-corrections-follow-the-record`, observation facet).

## 6. Record

Write `handoffs/runbook-result-<n>.md` (`n` = one more than the highest existing, starting at 1) with the Write tool, directly from the transcript, per `.context/praxis/templates/handoff/runbook-result.md`. Start it with these bare lines (no fence, no heading above them), each carrying forward the latest known value. The verifier reads these names verbatim (`mkt_` = marketing-site, `docs_` = docs-site):

decision: <done|deviated|blocked|abort>
maker_reply: "<the maker's closing reply, verbatim>"
blocks_done: <launch B precondition, steps 1, 2, 3, 4; site-deploys C step 1, E steps 2-3 for marketing-site and docs-site>
preconditions: <psl-5-review passed; inbound notes presented: <count>>
usage_rule: <last recorded reading YYYY-MM-DD (bandwidth / 100GB; build minutes / 300); below 50%: no reading required | at or over 50%: Block H read (figures)>
fence_dir: build/release-run/psl-6-1/
noindex_before: <mkt x-robots-tag value | none; docs x-robots-tag value | none>
precondition_exit: <0|non-zero>
precondition_last_line: <the log's last line, verbatim>
precondition_fence_lines: <wc -l of the fence file>
mkt_site_noindex_before: <Production <v>; Deploy Previews <v>; Branch deploys <v>>
mkt_site_noindex_after: <Production <deleted|false>; Deploy Previews <v>; Branch deploys <v>>
mkt_redeploy: <YYYY-MM-DD published; trigger path used>
mkt_deploy_log_line: <the line as shown, verbatim | not read (D{n})>
docs_site_noindex_before: <as for mkt>
docs_site_noindex_after: <as for mkt>
docs_redeploy: <as for mkt>
docs_deploy_log_line: <as for mkt>
production_builds_this_task: <2, or more with the reason in a D{n}>
check_exit: <0|non-zero>
check_last_line: <the log's last line, verbatim>
check_fence_lines: <wc -l of the fence file>
check_404_only_fail: <no | yes (D{n})>
article_meta_noindex: <ok | FAIL line>
platform_hosts_after: <mkt 301 -> location; docs 301 -> location; the re-run's last line>
mkt_purge_workflow_v5_run: <date, conclusion, actions at v5 yes|no | none yet (carried to psl-6-4)>
chapter_departures: <count of D{n} lines>
chapter_corrections: <count>
routing: <verify|stop|documentation>

Then, in prose: `## Preflight` (the outputs and the notes you presented); one section per part (precondition, steps 1 to 4, platform hosts after, purge run) with the maker's words, each fence file's path, `wc -l`, last line and log quoted verbatim in a fenced block; `## Chapter corrections` (one line per difference, as `operations/<chapter>.md Block <X> step <n>: chapter says "<…>"; live UI shows "<…>"`, naming the chapter on every line, or "None."); `## Observations`; `## Deviations` (each `D{n}:` line with `pre_approved: true`, `budget_counted: false`, or "None."); `## Carry-forwards` (each line starting `For psl-6-2:`, `For psl-6-4:` or `For psl-6-review:`; at least `For psl-6-2: noindex is off on both hosts as of <date> (check_exit 0)`); for `abort`, `task_status_intent: { status: failed, failure_count: 3, reason: "psl-6-1 aborted: <reason>" }`.

**Before registering or committing the record, sweep it.** Write the sweep to a file and run it with `bash`. Build a planted control at run time, one line per pattern, each from split pieces (`printf 'nf%s\n' 'p_PLANTEDCONTROL' > "$tmp/control"; printf 'gh%s\n' 'p_PLANTEDCONTROL0000' >> "$tmp/control"; printf 'github%s\n' '_pat_PLANTEDCONTROL' >> "$tmp/control"; printf 'ph%s\n' 'c_PLANTEDCONTROL0000000000000' >> "$tmp/control"; printf 'someone%stom-hopkins.com\n' '@' >> "$tmp/control"; printf 'someone%sgmail.com\n' '@' >> "$tmp/control"`) and check it prints 6 (`rg -c` with the six patterns below over the control), then: `rg -n -g 'runbook-result-*' -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' .context/praxis/specs/public-source-launch/tasks/psl-6-1/handoffs/; echo "SWEEP_DONE exit=$?"` gives `exit=1`.

Register the result in `handoffs/index.yaml`.

**Routing.** `done` or `deviated` → dispatch the verify step. `abort` → dispatch the documentation step. `blocked` → `next: stop`: commit only this task's new `runbook-result-<n>.md` and `handoffs/index.yaml`, by explicit path, as `[psl-6-1]: chore - Record noindex-off progress`, with your `Co-Authored-By` trailer, and do not push. Then skip documentation and work-next's continuation logic, and end the turn.
