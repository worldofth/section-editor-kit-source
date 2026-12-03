# Runbook step: psl-5-3 — deploy both sites (main thread, `type: human`)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

The orchestrator runs this step in the main conversation thread, never through a subagent (lesson `conversational-vs-autonomous`). The GitHub and Netlify accounts belong to the maker; the maker runs every push, merge and web step.

The runbook is `/data/projects/wp-component-editor/operations/site-deploys.md`, run twice: first for `<SITE>` = `marketing-site`, then for `<SITE>` = `docs-site`. For each site, in this order: Block A (gates), Block B (branch, push, pull request, Deploy Preview check), Block C (prepare the merge; its step 1 applies the chapter's usage cadence rule), Block D (merge and the live check), Block D2 (sync the checkout and delete the branch). Cite blocks by letter and step; do not paraphrase them into a different procedure. Record any label or path that differs as a chapter correction.

What reaches production:

- **marketing-site**: psl-2-6's rebuilt starter-kit ZIP (the live site still serves the pre-rename ZIP, sha256 `8b930499…` at task creation, which equals `origin/main`'s), the earlier gl-review-full test commit, and psl-5-2's source link, `public/_redirects` and purge-workflow bump.
- **docs-site**: psl-2-5's screenshot-manifest commit, psl-3-5's 1.0.1 changelog entry, psl-5-1's rename pass and field-reference refresh, and psl-5-2's source link and `public/_redirects`.

Your role:

- present the blocks one at a time, from the chapter, and answer questions;
- run a shell step only when its Who line names AI (Block A: "maker or AI (local)"; the read-only checks in Block B step 5 and Block D), and only after the maker's go;
- **every fence, whoever runs it**, is written placeholder-substituted and verbatim to a file under `/data/projects/wp-component-editor/build/release-run/psl-5-3/` (gitignored; it survives a session break, Phase 3 Rec 5), named `<site>-<block>-<step>.sh`, and run as one line, `bash <file> > <file>.log 2>&1; echo "exit=$?"` (rule (i) Maker-run fences; lesson `maker-run-fences-keep-their-guards`). Never rewrite a fence into an `&&` chain and never drop `set -euo pipefail` or a guard. For a maker-run fence, give the maker that one line; then read the log and record the exit from it;
- record each block's steps, Pass output and Record items verbatim in `handoffs/runbook-result-<n>.md`; every Record item the chapter requires for this run is either a header line below or a `D{n}` the first time (`templates/handoff/runbook-result.md` § Deviations);
- never see, ask for or write a secret or the maker's personal address.

Working directory for every command: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/public-source-launch`. This step is one decision: `done`, `deviated`, `blocked` or `abort` (`.context/praxis/templates/base/human-gate-pipeline.yaml` rule (i)). Inside it you work through the blocks with the maker over several messages.

## 1. Preflight (read-only)

- Read `handoffs/index.yaml`. If a `runbook-result-<n>.md` exists, this is a resumed step: read the newest one and start from the first block it does not record as done. If a newer `verify-result-<n>.md` has verdict `iterate`, present its findings first.
- Read `/data/projects/wp-component-editor/operations/README.md` (the block contract, the departure rule, the AI hand-off rules) and `/data/projects/wp-component-editor/operations/site-deploys.md` in full (the opening plan rules and the usage cadence rule, Blocks A to D2 and H).
- **Preconditions.** Confirm each from the records and quote the line you relied on:
  - `psl-5-1` and `psl-5-2` are `status: passed` in `tasks/index.yaml`;
  - each one's newest `handoffs/documentation-result-*.md` has a `## For psl-5-3` section: psl-5-1's gives docs-site's `<LIVE_CHECK_PATH>` and `<LIVE_CHECK_NEEDLE>` and the rename-page list; psl-5-2's gives each site's source-link check path and needle and the redirect rule lines;
  - for each site repo: `git -C <site> rev-parse --abbrev-ref HEAD` is `main`; `git -C <site> fetch origin` (remote-tracking refs only), then `git -C <site> rev-list --count main..origin/main` is `0` (not behind) and `git -C <site> log --oneline origin/main..main` lists the unpushed commits, which must be exactly the commits the hand-overs and the predecessor records name (at task creation: marketing-site `6739371 [psl-2-6]` and `63b529e [gl-review-full]`, docs-site `4854cb1 [psl-3-5]` and `a80ed71 [psl-2-5]`, plus psl-5-1's and psl-5-2's); `git -C <site> rev-parse --short origin/main` recorded as `<p>_origin_main_before` (at task creation `72f3a68` for marketing-site, `43713f1` for docs-site); `git -C <site> ls-remote --heads origin` lists only `main`; `git -C <site> status --porcelain` is empty; `git -C <site> log --format='%ae' origin/main..main | rg -vc 'users\.noreply\.github\.com$'` prints nothing or `0` (every commit to publish carries the noreply author; print no address).

  If any is not met, stop and say so: the decision is `blocked`. Record it and bring the question to the maker.
- **The usage cadence rule** (`site-deploys.md` opening rules and Block C step 1). Find the last recorded Block H reading: `rg -n -i 'usage & billing|build minutes' .context/praxis/specs/archive/go-live/tasks/gl-8-review/handoffs/human-decision-result-1.md .context/praxis/specs/public-source-launch/progress/` and any later runbook-result. At task creation it is the gl-8-review gate's reading of 2026-11-20 (373.1 MB of 100GB; 3 of 300 build minutes; `human-decision-result-1.md:44`). Record its date and figures and whether either meter was at or over 50%. Below 50%, no reading is taken and none is a departure. At or over 50%, the maker runs Block H before the first Block D, and at or past 75% the decision is `blocked`.
- **`<EXPECT_NOINDEX>`** = `yes` for both hosts: `operations/launch.md` Block B (noindex off) is psl-6-1's. Confirm with the register (`rg -n 'launch.md Block B|SITE_NOINDEX' .context/praxis/specs/public-source-launch/progress/`) and a live header read per host (`curl -sS -o /dev/null -D "$tmp/h" https://<host>/` then `rg -i '^x-robots-tag:' "$tmp/h"`), and record both.
- **Platform hosts before**: record `curl -sS -o /dev/null -w '%{http_code}\n' https://sek-marketing-site.netlify.app/` and the docs equivalent (both `200` at task creation; the 301 arrives with this deploy).
- **`<BRANCH>` per site**: propose a name to the maker (for example `psl-5-site-launch-prep` in each repo); the maker chooses. It must not exist locally or on `origin`.
- Read the open notes addressed here and present each before Block A: `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ [^]]*psl-5-3[^]]*\]' .context/praxis/specs/public-source-launch/progress/`.

## 2. Present the task

Say in two or three sentences what this does: it takes every committed, unpublished change on both sites (the rebuilt kit ZIP, the 1.0.1 changelog, the renamed docs, the source links, the platform-host redirects, the workflow bump) to production, each through a branch and a Deploy Preview first, checks each live site, and leaves both checkouts on a clean `main`. It costs one preview build and one production build per site, and, by the chapter's cadence rule, no usage reading unless the last one was at or over 50%. Block D is irreversible. Say also that Block B step 2 runs in a pre-approved variant (next section).

## 3. The blocks, per site

Present them in order, `marketing-site` first. After each, record what the maker did and saw.

**Block A**, `<SITE>` as set. Who: maker or AI. Run it on the maker's go and quote the output; record its exit, the head commit it printed (`<p>_block_a_head`) and whether the two status listings matched (`<p>_block_a_status_match`). Both `git status --short` listings must be empty (every change is committed): a rewritten kit ZIP (marketing) or `_generated/*.mdx` (docs) or any stray file is a stop; ask the maker.

**Block B step 2, pre-approved variant (maker decision at task creation, 2026-12-01).** The chapter's step 2 stages `<FILES>` and commits; here there is nothing to stage, so `git commit` would fail. Write the chapter's fence to the block file with only these changes: keep the `set -euo pipefail`, `cd`, `site=` lines, the "not its own git repo" guard and the "branch already exists" guard; keep `git -C "$site" switch -c "<BRANCH>"`; replace the `add` and `commit` lines with `git -C "$site" log --oneline origin/main..HEAD`, so the step prints the commits the branch carries; keep `git -C "$site" log -1 --stat`. Show the maker the file before they run it. Record it once per site as a `D{n}` with `pre_approved: true`, `budget_counted: false`, quoting the fence as run.

**Block B steps 3 to 5.** The maker runs step 3 (push), opens the pull request (step 4) and checks the preview (step 5); quote each output and record each fence's exit from its log (`<p>_b2_exit`, `<p>_b3_exit`, `<p>_b5_exit`). Record the pull request number, `<DEPLOY_PREVIEW_URL>` and whether a pushed branch alone built (Block B Record). Then, on the maker's go, read the preview read-only (one file, `bash`):

- marketing: the preview home page answers `200` (not a redirect: the `_redirects` rule names the production platform host only); `rg -F -c` for the source URL in the preview `/` (1 or more); the preview's `/downloads/starterkit-kit.zip` sha256 equals `sha256sum marketing-site/public/downloads/starterkit-kit.zip`;
- docs: the preview answers `200`; psl-5-1's `<LIVE_CHECK_NEEDLE>` is in the preview's `<LIVE_CHECK_PATH>` page and the source URL is on the preview home page.

Write that read to a check file under the fence directory, like every other block, and quote its output. Ask the maker to look at the preview (the footer link on both sites; a renamed docs page) and confirm it reads as expected.

**Block C.** Step 1: state the cadence rule's outcome from the preflight. The maker runs step 3's check (read-only) as a file; quote it and record its exit (`<p>_block_c_exit`). It must report `0` commits behind `origin/main`, and the listed commits must equal the preflight's unpushed list. Record the commit list, the last reading's date and whether it was at or over 50%, and the planned production deploys (`<p>_block_c_planned_deploys`: one for this site).

**Block D.** The maker picks route 1 (web merge) or route 2 (local fast-forward and push) and records which. The maker watches the Production deploy until it reads published and reads the site-headers log line (expected `noindex header applied to dist/_headers (SITE_NOINDEX=true)`); a line not read is a `D{n}` with the maker's reason, the first time. Then the live check, with `<LIVE_HOST>` (`www.sectioneditorkit.com` or `docs.sectioneditorkit.com`), `<EXPECT_NOINDEX>` = `yes`, and: marketing `<LIVE_CHECK_PATH>` and `<LIVE_CHECK_NEEDLE>` from psl-5-2's hand-over (the source URL on `/`); docs from psl-5-1's hand-over (a renamed identifier on a renamed page). The maker runs it, or asks you to (it is read-only); quote the output. Then, read-only, the platform host for this site, written to a check file under the fence directory (`<site>-D-platform-host.sh`, with `set -euo pipefail`, `tmp="$(mktemp -d)"`, then `curl -sS -o /dev/null -D "$tmp/h" -w '%{http_code}\n' https://sek-<marketing|docs>-site.netlify.app/` and `rg -i '^location:' "$tmp/h" || true`) and run as one `bash` line; record both (expected `301` to the custom domain; a CDN may lag for a minute: re-read once before recording a failure).

After marketing-site's Block D only: ask the maker to open `worldofth/sek-marketing-site` on GitHub, **Actions**, the purge-form-submissions workflow, and read its latest run (agents cannot: `gh` is not installed and the repo is private). Record `mkt_purge_workflow_last_run: <date, conclusion, and whether its log shows checkout and setup-node at v5 | none since the deploy>`. A run on `@v5` has to wait for the next schedule, so "none since the deploy" is an expected answer, not a failure.

**Block D2**, `<BRANCH>` as chosen. The maker deletes the branch on GitHub (step 1), then runs the fence (step 2) as a file and pastes the log or the exit line. Who is "maker (local)": run it only if the maker explicitly asks you to, and record that they asked. Then run and quote the read-only confirmation, labelled as yours: `git -C <site> rev-parse --abbrev-ref HEAD` (`main`), `git -C <site> rev-parse HEAD origin/main` (equal), `git -C <site> ls-remote --heads origin <BRANCH>` (nothing), `git -C <site> status --porcelain` (empty).

Then repeat Blocks A to D2 for `docs-site`.

## 4. Stop lines

- **A gate fails in Block A.** Do not edit a site to make it pass: this step changes no site file. Record the failing line verbatim; the decision is `blocked`, and the fix goes back through psl-5-1 or psl-5-2 or an inserted sibling (rule (e)).
- **A preview lacks the change**, redirects, or its ZIP sha differs. Do not merge. Record it; ask the maker whether to stop as `blocked`.
- **Block C reports commits behind**, or lists a commit the preflight did not. Do not merge. Record it as `blocked`.
- **A live check fails after Block D.** Never re-run Block D blindly: it is irreversible and costs a production build. Wait a minute and re-run the read-only check once. A persistent failure is recorded, and the maker decides between `deviated` (with a `D{n}`) and `blocked`.
- **A platform host does not answer 301 after its deploy** (after one re-read). This does not undo the deploy. Record it verbatim and continue; the verifier judges it (it blocks Phase 6's precondition, not this deploy).
- **Any push to `main` outside Block D**: record it as a `D{n}`.

## 5. The decision

When both sites are done (or the maker stops), ask inline as plain text (never a question-picker tool):

> Reply with one of:
> - `finished`: Blocks A, B (with the pre-approved step 2 variant), C, D and D2 are finished for both sites, each preview showed the change, both live checks exited 0, and both checkouts are back on a clean `main`. Add anything that went differently from the chapter. A read-only verifier then re-checks both live sites, and the documentation step corrects the chapter.
> - `blocked: <what is blocking>`: I record where things stand and stop; the next `/praxis work-next` resumes at the first unfinished block.
> - `abort: <reason>`: you are dropping the deploy. psl-5-3 is marked failed and psl-5-review weighs the undeployed changes.

The decision is derived from the record, not from the maker's word (rule (i); `templates/handoff/runbook-result.md` § Header lines): any `D{n}` makes it `deviated`, and every finished run here carries the two pre-approved variant lines, so a finished run is always `decision: deviated`, whatever else happened. Record the maker's reply verbatim as `maker_reply:` directly after `decision:`. Record `deviated` only when every block is recorded for both sites, both Block D checks exited 0, and both D2 confirmations match. A label or menu path that differed is a chapter correction, not a departure; keep corrections and observations in separate sections (psl-4-review observation: `chapter_corrections: 0` beside "observations" misled the next documentation step).

## 6. Record

Write `handoffs/runbook-result-<n>.md` (`n` = one more than the highest existing, starting at 1) directly from the transcript, per `.context/praxis/templates/handoff/runbook-result.md`. Start it with these bare lines (no fence, no heading above them), each carrying forward the latest known value. The verifier reads these names verbatim (`mkt_` = marketing-site, `docs_` = docs-site):

decision: <deviated|blocked|abort>
maker_reply: "<the maker's closing reply, verbatim>"
blocks_done: <site-deploys A, B, C, D, D2 for marketing-site; A, B, C, D, D2 for docs-site>
preconditions: <psl-5-1 passed; psl-5-2 passed; both hand-overs present; each repo on main, 0 behind origin/main, unpushed commits listed; noreply author on every commit to publish>
usage_rule: <last recorded reading YYYY-MM-DD (bandwidth / 100GB; build minutes / 300); below 50%: no reading required | at or over 50%: Block H read (figures)>
fence_dir: build/release-run/psl-5-3/
mkt_expect_noindex: yes, <how it was established>
mkt_origin_main_before: <short hash>
mkt_platform_host_before: <status>
mkt_block_a_exit: <0|non-zero>
mkt_block_a_head: <short hash>
mkt_block_a_status_match: <yes|no>
mkt_branch: <BRANCH>
mkt_branch_commits: <the origin/main..HEAD list printed by the step 2 variant>
mkt_b2_exit: <0|non-zero>
mkt_b3_exit: <0|non-zero>
mkt_pull_request: <number>
mkt_deploy_preview_url: <DEPLOY_PREVIEW_URL>
mkt_preview_check: <step 5 output summary; noindex present yes|no>
mkt_b5_exit: <0|non-zero>
mkt_preview_content: <home 200 yes|no; source URL count; kit ZIP sha equal yes|no>
mkt_branch_deploy_built: <yes|no|unknown>
mkt_block_c_commits: <the listed commit lines; behind count>
mkt_block_c_exit: <0|non-zero>
mkt_block_c_planned_deploys: <1>
mkt_block_d_route: <1 web merge (merge commit hash) | 2 local fast-forward>
mkt_production_deploy: <YYYY-MM-DD published; deploy address>
mkt_deploy_log_noindex_line: <the line as shown | not read (D{n})>
mkt_live_check_exit: <0|non-zero>
mkt_platform_host_after: <status; location>
mkt_purge_workflow_last_run: <date, conclusion, actions at v5 yes|no | none since the deploy>
mkt_d2_exit: <0|non-zero>
mkt_d2_after: <HEAD branch; HEAD = origin/main hash; ls-remote empty yes|no; status clean yes|no>
docs_expect_noindex: yes, <how it was established>
docs_origin_main_before: <short hash>
docs_platform_host_before: <status>
docs_block_a_exit: <0|non-zero>
docs_block_a_head: <short hash>
docs_block_a_status_match: <yes|no>
docs_branch: <BRANCH>
docs_branch_commits: <list>
docs_b2_exit: <0|non-zero>
docs_b3_exit: <0|non-zero>
docs_pull_request: <number>
docs_deploy_preview_url: <DEPLOY_PREVIEW_URL>
docs_preview_check: <summary; noindex present yes|no>
docs_b5_exit: <0|non-zero>
docs_preview_content: <200 yes|no; needle count; source URL count>
docs_branch_deploy_built: <yes|no|unknown>
docs_block_c_commits: <list; behind count>
docs_block_c_exit: <0|non-zero>
docs_block_c_planned_deploys: <1>
docs_block_d_route: <1 | 2, as above>
docs_production_deploy: <YYYY-MM-DD published; deploy address>
docs_deploy_log_noindex_line: <the line as shown | not read (D{n})>
docs_live_check_exit: <0|non-zero>
docs_platform_host_after: <status; location>
docs_d2_exit: <0|non-zero>
docs_d2_after: <as for marketing>
production_deploys_this_task: <count>
chapter_departures: <count of D{n} lines, the two pre-approved variants included (2 or more on a finished run)>
chapter_corrections: <count>
routing: <verify|stop|documentation>

Then, in prose: the preflight outputs and the notes you presented; each block's steps in the maker's words, per site, with each Pass output quoted verbatim in a fenced block and each fence file's path; `## Chapter corrections` (one line per label, menu path or "(unconfirmed)" item the run settled, as `operations/site-deploys.md Block <X> step <n>: chapter says "<…>"; live UI shows "<…>"`, or "None."); `## Observations` (anything noted that is not a correction); `## Deviations` (each `D{n}:` line with `pre_approved` and `budget_counted`, the two step 2 variants first); anything a later task must know, each as one line starting `For psl-5-review:` or `For psl-6-1:`; for `abort`, `task_status_intent: { status: failed, failure_count: 3, reason: "psl-5-3 aborted: <reason>" }`.

**Before registering or committing the record, sweep it.** Write the sweep to a file and run it with `bash`. Build a planted control at run time, one line per pattern, each from split pieces (`printf 'nf%s\n' 'p_PLANTEDCONTROL' > "$tmp/control"; printf 'gh%s\n' 'p_PLANTEDCONTROL0000' >> "$tmp/control"; printf 'github%s\n' '_pat_PLANTEDCONTROL' >> "$tmp/control"; printf 'ph%s\n' 'c_PLANTEDCONTROL0000000000000' >> "$tmp/control"; printf 'someone%stom-hopkins.com\n' '@' >> "$tmp/control"; printf 'someone%sgmail.com\n' '@' >> "$tmp/control"`) and check it hits six times (the six patterns below, `-c` over the control, prints 6), then: `rg -n -g 'runbook-result-*' -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' .context/praxis/specs/public-source-launch/tasks/psl-5-3/handoffs/; echo "SWEEP_DONE exit=$?"` gives `exit=1`.

Register the result in `handoffs/index.yaml`.

**Routing.** `done` or `deviated` → dispatch the verify step. `abort` → dispatch the documentation step. `blocked` → `next: stop`: commit only this task's new `runbook-result-<n>.md` and `handoffs/index.yaml`, by explicit path, as `[psl-5-3]: chore - Record Phase 5 deploy progress`, with your `Co-Authored-By` trailer, and do not push. Then skip documentation and work-next's continuation logic, and end the turn.
