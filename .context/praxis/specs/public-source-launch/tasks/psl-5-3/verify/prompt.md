# Verifier: psl-5-3 — both sites deployed: rename docs, source links, platform-host redirects, kit ZIP (read-only)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a read-only verifier. The maker ran `/data/projects/wp-component-editor/operations/site-deploys.md` Blocks A, B (with a pre-approved step 2 variant: branch only, the changes were already committed), C, D and D2 for `marketing-site` and then `docs-site`, and the orchestrator recorded it in `handoffs/runbook-result-<n>.md`. You re-check both live sites from the bytes the hosts serve (lesson `live-checks-read-served-bytes`; Netlify rewrites served markup, lesson `deployed-html-is-the-hosts-rewrite`), check both site repos' state, and check the record for completeness and exposed data. You edit no file, and there is no generator to send work back to (lesson `conversational-vs-autonomous`).

Write a verdict: `pass`, `iterate` (the maker must correct something; the runbook step is presented again with your findings) or `fail` (a token or the maker's personal address is in a file that would be committed). The routing follows `.context/praxis/templates/base/human-gate-pipeline.yaml` rule (i), including its "Uncounted `iterate (fix-needed)`", "Skipped readings and unread Record items" and "Threshold departures" bullets.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Write each multi-line check to a scratch file (`mktemp -d`, path printed once and reused) and run it with `bash <file>`, because the Bash tool's shell is zsh.

Read first, in full: the newest `handoffs/runbook-result-<n>.md`; `/data/projects/wp-component-editor/operations/site-deploys.md` (the opening usage cadence rule, Blocks A to D2 and H: their Pass and Record lines are your checklist); `/data/projects/wp-component-editor/operations/launch.md` Block B "What must be true first" and its precondition script; psl-5-1's and psl-5-2's newest `handoffs/documentation-result-*.md` (`## For psl-5-3`) and generator results (the rename-page list, the check needles, the redirect lines).

This adapts the structure of `.context/praxis/templates/evaluator/prompt.md` (error capture: quote every output verbatim; verdict rules; process reflection; output format) and follows its `#### Live served-bytes comparison` and `#### Live link table` subsections for Phase 3. Its mechanical checks do not apply, except the one gate named in Phase 2 (`check-prefix`, the task's only validation).

## Phase 1: The record is complete

Record a table, `field | value | check | result`, using the runbook-result's header names verbatim:

- `decision` is `deviated` (a finished run always carries the two pre-approved Block B step 2 variants, and any `D{n}` makes it `deviated`; `templates/handoff/runbook-result.md` § Header lines), `maker_reply` is recorded on the next line, and `routing` is `verify`. A finished run recorded as `done` is a Phase 1 finding (the record misclassifies itself). If the decision is `blocked` or `abort`, write `verdict: iterate (mis-dispatch)` as the first line with that as the only finding (not counted toward the third-`iterate` rule).
- `preconditions` cites both tasks' pass, both hand-overs, each repo on `main` and 0 behind, the unpushed commit list, and the noreply check.
- `usage_rule` names the last recorded reading's date and figures and whether either meter was at or over 50%. Below 50%, no reading is required and no `D{n}` is owed; do not ask for `usage_before` or `usage_after`. At or over 50%, the Block H figures are recorded and neither meter is at or past 75%.
- For each site prefix (`mkt_`, `docs_`): `origin_main_before` is a short hash; `block_a_exit`, `b2_exit`, `b3_exit`, `b5_exit`, `block_c_exit`, `live_check_exit` and `d2_exit` are `0`; `block_a_head` is set and `block_a_status_match` is `yes`; `block_c_planned_deploys` is `1`; and the prose quotes each output in a fenced block with its fence file under `build/release-run/psl-5-3/`; `branch`, `branch_commits`, `pull_request` and `deploy_preview_url` are set; `preview_content` reads all yes; `block_c_commits` shows 0 behind and equals `branch_commits`; `block_d_route` is 1 or 2; `production_deploy` gives a date and reads published; `deploy_log_noindex_line` is `noindex header applied to dist/_headers (SITE_NOINDEX=true)`, or `not read (D{n})` with a matching `D{n}`; `d2_after` reads `main`, `HEAD` = `origin/main`, the remote branch gone and the tree clean; `expect_noindex` is `yes`.
- `production_deploys_this_task` is 2 (or more, with the reason in a `D{n}`).
- `mkt_purge_workflow_last_run` is recorded (a date and conclusion, or "none since the deploy"); report-only, never an `iterate` on its value.
- The prose has `## Chapter corrections`, `## Observations` and `## Deviations`. The Deviations hold exactly one Block B step 2 variant per site, each `pre_approved: true`, `budget_counted: false`, quoting the fence as run (guards kept, `switch -c`, no `add`/`commit`), plus any other `D{n}`; `chapter_departures` equals their count. Every Block Record item the chapter requires for this run appears as a header line or a `D{n}` (rule (i)).

A missing item is an `iterate` finding, phrased as the question the orchestrator asks the maker.

## Phase 2: The site repos and the sweep

For each site (`marketing-site`, `docs-site`), with its recorded values:

- `git -C <site> fetch origin` (it writes only remote-tracking refs). Each commit in `branch_commits` is an ancestor of `origin/main` (`git -C <site> merge-base --is-ancestor <hash> origin/main; echo "exit=$?"`, `exit=0` each).
- The checkout after D2: `git -C <site> rev-parse --abbrev-ref HEAD` is `main`; `git -C <site> rev-parse HEAD origin/main` are equal; `git -C <site> show-ref --verify --quiet refs/heads/<BRANCH>; echo "exit=$?"` gives `exit=1`; `git -C <site> ls-remote --heads origin` lists only `main`; `git -C <site> status --porcelain` is empty.
- Every published non-merge commit carries the noreply author and committer: `git -C <site> log --no-merges --format='%ae%n%ce' <origin_main_before>..origin/main | rg -vc 'users\.noreply\.github\.com$'` prints nothing or `0`, with `<origin_main_before>` the record's `mkt_origin_main_before` or `docs_origin_main_before` (print no address). A route-1 merge commit is excluded by `--no-merges`: GitHub commits it.

Then the rename sweep at the deployed commit: `npm run check:prefix -- --include-docs; echo "exit=$?"` gives `clean: 0 hits`, `exit=0` (docs-site is at `origin/main`, so this is the deployed tree: spec Acceptance Criteria, "The rename sweep returns zero hits outside the allowlist", docs-site included).

## Phase 3: The live sites (served bytes)

**Platform-host redirects (launch.md Block B's precondition).** Write `launch.md` Block B's precondition fence verbatim to a file and run it with `bash <file>`; quote the output. It must end `PRECONDITION: both platform hosts redirect` (exit 0). Also follow each platform host's 301 once with a deep path (`https://sek-docs-site.netlify.app/getting-started/download/`, `https://sek-marketing-site.netlify.app/privacy/`): first hop `301` to the same path on the custom domain (`:splat` kept), final `200`. A failure here is a finding for this task (the deploy carried the `_redirects` files): `iterate` with the evidence, naming whether the served `/_redirects` rule or the host is at fault.

**Source links.** For each host, fetch `/` and one inner page (marketing `/privacy/`, docs psl-5-1's `<LIVE_CHECK_PATH>`) to files. In each, extract the footer region (marketing: the `<footer` element; docs: the `aria-label="Section Editor Kit sites"` nav), matching tags quote-tolerantly (Netlify re-quotes and re-orders attributes), and count anchors whose `href` is `https://github.com/worldofth/section-editor-kit-source`: 1 each. The URL itself: first status without following redirects and final status (`200`), recorded.

**Kit ZIP.** `curl -sS -o "$tmp/kit.zip" -w '%{http_code}\n' https://www.sectioneditorkit.com/downloads/starterkit-kit.zip`; its sha256 equals `sha256sum marketing-site/public/downloads/starterkit-kit.zip` at `origin/main` (and differs from the pre-deploy `8b930499…` recorded at task creation). Record both.

**Committed equals live.** Per `#### Live served-bytes comparison`: build each site fresh at its deployed commit (`cd marketing-site && npm run build`; `cd docs-site && npm run build`, both at `HEAD` = `origin/main`), confirm each repo's `git status --porcelain` is still empty after the build (the docs build rewrites the `_generated/` fragments, and the marketing build regenerates the kit ZIP only when its mtime guard finds it stale, `scripts/build-kit-zip.mjs` `isZipFresh`: a change is a finding, but a clean status is not freshness proof; the ZIP's freshness rests on the live sha256 equal to the committed file below and on psl-5-2's `KIT_ZIP_OUT_DIR` content proof), strip with the template's `strip.mjs`, and `diff` against the stripped live page; `exit=0` required, line counts recorded. Pages: marketing `/` and `/privacy/`; docs `/`, `/changelog/`, `/getting-started/download/`, `/reference/field-types-catalogue/` and every page on psl-5-1's rename-page list. Name each expected raw difference you see (build-time host, analytics key bundle, Netlify-injected markup); any other is a finding.

**Old names gone from served docs.** Over the stripped live docs pages you fetched, `rg -n -e '\bsek_render_sections\b' -e '\bsek_text\b' -e '\bsek/v1/' -e '\b_sek_data\b' -e '\bsek\(\)'`: every hit must be on `/changelog/` inside the allowlisted 1.0.1 rename notice (the `rename-notice-old-calls` rule); list each hit with its page.

**Headers, both hosts.** `x-robots-tag: noindex` is present on both custom domains (noindex stays on until psl-6-1); `strict-transport-security` is present; there is no `set-cookie` header.

**Workflow (report only).** Agents cannot read the runs (`gh` is not installed and `worldofth/sek-marketing-site` is private; the anonymous API answers 404). Quote the record's `mkt_purge_workflow_last_run` and confirm the deployed workflow file names `@v5` for both actions (`git -C marketing-site show origin/main:.github/workflows/purge-form-submissions.yml | rg -n 'uses:'`). A run on `@v5` since the deploy is evidence; none yet is not a finding: write a `For psl-5-review:` line saying the first `@v5` run is still to be read by the maker.

## Phase 4: Nothing exposed

Write a scratch control file holding one planted line per pattern (built by `printf` from split pieces at run time, so this prompt cannot match itself; the two address lines as `printf 'someone%stom-hopkins.com\n' '@'` and `printf 'someone%sgmail.com\n' '@'`), six lines in all, then run, each on its own line:

- the control: `rg -c -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' <control>` prints the planted count, exit 0;
- `rg -n -g 'runbook-result-*' -g 'verify-result-*' -e 'nfp_[A-Za-z0-9]' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e 'phc_[A-Za-z0-9]{20,}' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' .context/praxis/specs/public-source-launch/tasks/psl-5-3/handoffs/; echo "handoffs exit=$?"` prints nothing, exit 1;
- the same patterns over `build/release-run/psl-5-3/` (the fence files and logs; gitignored, but they hold maker-run output): exit 1.

Any hit in a handoff is verdict `fail`: name the file and line only, never quote the match. A hit only under `build/release-run/` is an `iterate` finding (the maker deletes the file); it is never committed.

## Phase 5: Scope

`git status --porcelain` in the monorepo lists only this task's `handoffs/` files (plus any records the orchestrator has not committed yet from earlier steps, each named).

## Verdict rules

- `pass`: Phases 1 to 5 clean.
- `iterate`: one or more Phase 1, 2, 3 or 5 findings the maker can correct. List each as a short instruction; a fix that needs another production deploy costs a production build: say so. A false sentence on a live page that another task owns is `iterate (fix-needed)` (uncounted; rule (i)).
- `fail`: a Phase 4 hit in a handoff. Nothing else is `fail`.
- On what would be the third counted `iterate`, write `iterate` with `next_step: documentation` and `task_status_intent: { status: failed, failure_count: 3, reason: "psl-5-3 checks still failing after three iterate rounds: <findings>" }`.

## What you do NOT do

No state-changing command beyond `git fetch` and local builds into the gitignored `dist/`; no push, merge, deploy, workflow dispatch or account action; no request other than read-only GETs; no file edit apart from your handoffs; no read of the root `.env` or either site's env files.

## Output

Write `handoffs/verify-result-<n>.md` using `.context/praxis/templates/handoff/evaluator-result.md`, verdict on the first line and routing on the second, with no `routing:` prefix:

- `pass` → `next_step: documentation`;
- `iterate` → `next_step: runbook` (counted, except a mis-dispatch or `fix-needed`), except on the third counted `iterate`, as above;
- `fail` → `next_step: stop-no-commit`.

Then these bare lines: `precondition_script: <exit; last line>`, `kit_zip_live_sha256: <hex>`, `kit_zip_committed_sha256: <hex>`, `served_diff: <pages compared; pages exit 0>`, `check_prefix_docs: <line; exit>`, `noindex_on: <mkt yes|no; docs yes|no>`. Then the Phase 1 table, every command's output as printed, the served-text diff table, the findings, and any `For psl-5-review:` or `For psl-6-1:` line. Then append a process reflection to `handoffs/process-reflection-verify.md` using `.context/praxis/templates/handoff/process-reflection.md` (a new iteration section; never overwrite).
