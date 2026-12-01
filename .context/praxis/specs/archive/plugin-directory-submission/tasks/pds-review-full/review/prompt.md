# Full-Spec Review — pds-review-full: plugin-directory-submission

You are conducting the holistic full-spec review that closes the `plugin-directory-submission` spec. Phases 1–5 are implemented and individually reviewed. That covers ten phase reviews, including the 1.5, 2.5 and 4.5 review-fix phases and the two 4.5 re-reviews, and every one passed. Phase 6 was **superseded** on 2026-10-13 by the `go-live` spec and was never run. Your job is the cross-phase gate over Phases 1–5 plus the integrity of that supersession, not a re-run of any phase review. This is the last point at which a cross-phase gap can be caught while the spec's full history is in one place. Once the spec moves to `completed.yaml`, nothing sweeps its register again.

This prompt **adapts** `.context/praxis/templates/review/full-spec-review.md`. Read that template and follow its methodology. That includes its holistic analysis dimensions (5a Dual-Write Retroactive Sweep, 5b AVL Terminal-State Audit and 5c Deferral Record and Closure Register among them), its AC domain rule, its severity scheme (`C{n}`/`H{n}`/`M{n}`/`L{n}`), its Running Validation note and its **Output Format verbatim**. The template's three-section spine is the structural contract and is non-negotiable:

- `## Section 1: Code Findings` (with its severity sub-sections and the holistic sub-analyses the template prescribes: End-to-End Data Flow, Cross-Phase Consistency, Completeness, Component Boundary, Previous Review Integration, Spec Fidelity, Process Observations)
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

The report also has `## Executive Summary`, `## Changes Overview` and `## What's Good` before Section 1, the `## Phase 999-Specific Analyses` appendix after Section 3, and `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` at the end. Do not re-author the report shape; the base template owns it. This prompt replaces one step of the template's Context Loading Procedure (step 6, changed files), adds the spec's focus areas, and names the appendix subsections.

Spec: `plugin-directory-submission`. Spec path: `.context/praxis/specs/plugin-directory-submission`. Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` unless a command says to run inside `docs-site/`. Below, `FREE` means `site/web/app/plugins/section-editor-kit`.

Write the report to BOTH `.context/praxis/specs/plugin-directory-submission/reviews/full-spec-review.md` (the canonical per-spec path, a separate file from the ten phase reviews, which you must not overwrite) AND the agent-handoff path the orchestrator passes you: `.context/praxis/specs/plugin-directory-submission/tasks/pds-review-full/handoffs/review-result-N.md`, where N is the step's iteration. Use the path the orchestrator passes; if that file already exists (a retry whose counter restarted), use the next free number and report it in your output. This is the dual-write discipline the template's 5a sweep audits; your own report must satisfy it.

## What this spec did (the arc you are gating)

The spec set out to make the free `section-editor-kit` plugin directory-submittable and to give it a repeatable, pro-clean release path.

- **Phase 1** (compliance) gated the Global Sections tab and `GreyedOutTab` behind `__FEATURE_FIELD_GLOBAL_SECTION__`, so the free bundle carries no Pro mention. It bundled Bitter/Manrope locally, removed the production `error_log`, swept forbidden patterns and annotated the genuinely safe ones, and made the header metadata authoritative.
- **Phase 1.5** prefixed the bootstrap globals. The theme-facing `sek()`/`sek_text()` were deliberately kept.
- **Phase 2** (first run) bundled a mini-theme `starter/` tree read by a second `ConfigLoader` (D3). It flipped the render-mode default to `classic` (D2), with the Sage themes opting in through `sek/render_mode`. It built the confirmation-screen install flow (D4), which writes `.sek.yml`, the section YAML, the templates and an additive page template into the active theme through `WP_Filesystem`. The flow also has an optional guarded `page.php` edit, creates the demo page and image through a per-demo `DemoDescriptor`, is fully reversible, and degrades on a read-only theme, a block theme or `DISALLOW_FILE_MODS`.
- **Phase 2.5** corrected and extended the `docs-site` pages (render-mode default, template tag, first-run install).
- **Phase 3** built `package:free` (deterministic tree and ZIP: `--no-dev` vendor, `sek-core` materialised, maps stripped) and `check:package` (Tier A and premium leakage, cruft, `placeholder-urls`, freshness, and the `source-parity` rule added by pds-3-review H1).
- **Phase 4** rewrote `readme.txt`, bumped Bedrock's WordPress and set `Tested up to`, and produced the SVN `/assets/` icon, banner and screenshots (`build:wporg-assets` / `check:wporg-assets`).
- **Phase 4.5** fixed a data-loss defect pds-4-review's review-fix found: the config editor dropped unknown keys. The fix landed at top level (pds-4.5-1), field level (pds-4.5-2), and for form-less field types and children handle references (pds-4.5-3), with matching `docs-site` docs.
- **Phase 5** built `make plugin-check`, a disposable stock-WordPress Plugin Check harness run against the packaged artifact, and drove `plugin_repo` to zero errors (pds-5-2), with justified `phpcs:ignore` annotations recorded in `pcp-report.md`.

**Superseded, so NOT completeness gaps in themselves.** Phase 6 was the domain swap, the submission runbook, the human review loop and the kit README swap. `spec.md` § "Supersession of Phase 6" records the reassignment: pds-6-1 and pds-6-4 are absorbed by `go-live` (Phases 1 and 4; the live docs-link check moves to go-live Phase 7). pds-6-2 and pds-6-3 move to a future wp.org-submission spec, with pds-6-2's SVN, Stable-tag and `sek_`-prefix content salvaged into go-live's `operations/` handbook as an unproven chapter. pds-6-review is not run. The first public version becomes 1.0.0 (go-live D7), so the 1.2.0 references in `project-plan.md` and the pds-6-* prompts are knowingly stale and were deliberately left unedited. Your job here is to verify that the supersession is recorded durably and that every Phase-6-owned item has a live owner. See "Supersession integrity" below and appendix H.

## Context Loading: replacement for the template's step 6 (changed files)

The spec's output lives in two repositories. Enumerate each separately and read files in their current working-tree state.

- **Monorepo.** First spec commit: `4e73ba70` (`[pds-1-1]`; confirm with `git log --oneline --reverse | rg '\[pds-' | head -1`). Last implementation-pipeline commit: `7d620d3d` (`[pds-5-review]`). Run `git diff 4e73ba70~1..HEAD --stat -- . ':!.context'` for the product changes, and `git diff 4e73ba70~1..HEAD --stat -- .context` separately for the praxis side (lessons, templates, the spec tree). Build the Changes Overview from these, grouped sensibly. The product diff is large (plugin PHP, `src/`, `scripts/`, `Makefile`, `build-profiles/`, `starter/`, the Sage themes' render-mode filter, tests, `wporg-assets`), so group by area rather than listing every file (about 150 product files at authoring).
- **docs-site (nested repo, touched in part).** `docs-site/` is an independent git repo that the monorepo gitignores, so a monorepo diff sees none of it. List this spec's commits with `git -C docs-site log --oneline | rg '\[pds-'`. At authoring time there were ten, from `4adb9f6 [pds-2.5-1]` to `34e39c2 [pds-4.5-re-review-2]`. Read each with `git -C docs-site show --stat <sha>` and review the changed pages in their current state.

**Out-of-pipeline commits in the spec range: work the pipeline did not tag.** Some of these were already reviewed by a phase review's own sweep, and the rest no review has seen. Run the sweep per repository:

- `git log --oneline 4e73ba70~1..HEAD -- . ':!.context' | rg -v '\[pds-'` (every product path, including `packages/`, `vite.config.ts`, `vite-plugins/`, `public/`, `wporg-assets/` and `docker/`)
- `git log --oneline 4e73ba70~1..HEAD -- .context/praxis/specs/plugin-directory-submission | rg -v '\[pds-'` (this spec's own tree; its positive control is that it lists at least `31a93f9d`)
- `git -C docs-site log --oneline --since=2026-10-02 | rg -v '\[pds-'`

Run the two monorepo sweeps as separate commands. In git, a `:!` exclude applies after every positive match, so it also drops an explicitly included path beneath it. Combining `. ':!.context'` with `.context/praxis/specs/plugin-directory-submission` in one pathspec silently returns nothing for the spec tree.

Treat every commit any of the three sweeps returns as spec-range work this spec's pipeline did not tag. Check whether a phase review's out-of-pipeline sweep already covered it (the Phase 2–5 `[ce]` commits and `b2f1d58` were covered). Otherwise no review has seen it. Read it with `git show` (or `git -C docs-site show`) and classify it. Either it is this spec's work under the holistic dimensions, or it is unrelated work that merely falls in the date range, with a one-line reason. At authoring time the sweeps were expected to return at least these:

- `docs-site` `b2f1d58 docs: describe image field values as the stored object` (2026-10-06). It is an untagged commit (author tomh, with a Claude co-author trailer) that follows pds-4-3a's demo-importer fix. **pds-4-review already found and reviewed it** through its own out-of-pipeline sweep (PASS, content accurate; `reviews/phase-4-review.md`, the Changes Overview row for `b2f1d58` and the out-of-pipeline sweep row). Do not re-review it from scratch. Check only for drift against the later pds-4.5-1 image-field documentation.
- Monorepo `31a93f9d [gl]`, which created go-live and recorded the supersession in this spec's `spec.md` and `tasks/index.yaml`. Review that edit to the pds tree as part of the supersession-integrity focus.
- Monorepo `[ce]` task-folder commits (`6a29138c`, `3a615bc9`, `cda43dd3`, `9b2c3cdf` for Phases 2–5, and `54182e62` for the pds-6-* folders that were authored and then superseded). These are expected pipeline scaffolding: prompts and indexes, no product code. Classify them in one line each and do not review them as product work.
- Any later `[ce]` commit (for example the Phase 999 one that lands this task's prompts) and any `[gl-*]` commit, in either repository: classify each in one line as task scaffolding or go-live work. go-live product work is not this spec's work, but the re-proof accounts for it (see below).

List each as its own row in the Changes Overview. A product sweep that is empty, with a positive control (a known `[pds-` commit dropped by the filter), is the pass. The spec-tree sweep is never empty: it returns at least the expected scaffolding commits above.

**Git is read-only for you.** Use `git log|show|diff|status` and `git -C docs-site log|show|ls-files|status|diff`. Never run `git add`, `commit`, `checkout`, `reset`, `stash`, `rm` or `mv` in either repository (`agent-git-discipline`).

**Search hazards.** These are the rules that bite in this spec; `.context/praxis/templates/review/phase-review.md` § Search-Tool Discipline lists them in full:

- `grep` is aliased to `rp`; use `rg` or the Grep tool.
- The packaged tree under `build/` and every `dist/` are gitignored, so a plain `rg` silently skips them. Sweep the artifact with `rg -uu` plus a positive control.
- A positive `-g` glob turns the glob list into a whitelist.
- `rg -L` is `--follow`, not files-without-match; use `--files-without-match`.
- `docs-site/` is a nested repo. Any zero-hit search over it uses an explicit `docs-site` path and a positive control (`nested-repo-extraction-inheritance-breaks`).
- Label output sections with `echo '--- name'`, never a `=====` separator (zsh `=cmd` expansion).
- With no path argument and non-TTY stdin, `rg PATTERN` reads stdin and hangs, so always pass a path.

Read the ten phase reports in `reviews/` (`phase-*.md`; the glob `phase-*-review.md` misses `phase-4.5-re-review-2.md`) and every `tasks/pds-*-review/handoffs/human-decision-result-*.md`. pds-4-review has two human-decision handoffs. The human decisions settled closure-relevant questions, for example:

- pds-2-review kept the A3 `page.php` path and added the child-theme rule;
- pds-4-review's HDR-2 created Phase 4.5;
- pds-4.5-re-review-2 sign-off 5 accepted the content-editor children-stub change;
- pds-5-review's sign-offs covered the AC 6 reading, composer.json in the artifact, third-party vendor findings, A7 wording, WordPress currency, and the full-spec timing (overtaken by the supersession).

Those handoffs are authoritative over this prompt's summary (`handoff-runtime-read`).

## Full-spec focus areas (layer these onto the template's holistic dimensions)

### Supersession integrity

This spec's distinctive closure risk is that Phase 6 owned real work, and the supersession must leave every piece of it with a live owner and a durable record (`spec-trajectory-decisions-in-spec-durable-records`). Verify each of the following and record the results in appendix H:

- `spec.md` records the supersession: the phases-table row reads superseded, and § "Supersession of Phase 6" exists. `project-plan.md` § Phase 6 (around line 310) carries no supersession marker. Assess whether a one-line pointer banner to `spec.md` § Supersession is warranted, so a reader of the plan is not misled. A banner is distinct from editing the knowingly stale 1.2.0 text, which stays as it is. `tasks/index.yaml` records it too: the Phase 6 `meta.phases` title, the notes entries, and `status: superseded` with a reason comment on pds-6-1, pds-6-2, pds-6-3, pds-6-4 and pds-6-review.
- The **absorption mapping is real**. Open `.context/praxis/specs/go-live/tasks/index.yaml` and `.context/praxis/specs/go-live/project-plan.md` and confirm three things. gl-1-2 carries pds-6-1's domain swap, readme docs links and the flag-free `release:free`. gl-4-5 carries pds-6-4's kit README swap (retargeted to the GitHub release), the ZIP regeneration and the `sek/render_mode` unzip check. gl-7-3 carries the live docs-link check. Also confirm that the go-live handbook chapter `release-wporg-svn.md` (gl-5-2) carries the `sek_` prefix rationale and the A3 decision point. Read; do not edit go-live's files.
- Items that go to the **future wp.org-submission spec** have only a planned, coarse record outside this spec. go-live's gl-final (`go-live/project-plan.md`, the gl-final entry, around line 958) is planned to write a follow-up stub for that spec, covering "pds-6-2/6-3 content, A11, the `PLUGIN_SOURCE` flip, Pro on sale". It does not name this spec's finer items: the Contributors confirmation, the Tier A re-derivation runbook step, the A3 and A7 human-review dimensions, the A5 precondition, and `Tested up to` at submission. Those items must leave closure in this spec's `follow-up.md` (appendix F). Weigh gl-final as the actor for the future-submission closure token, and recommend how the two records connect so they do not diverge: for example, the go-live inbound pointer (sign-off 4) could ask gl-final's stub to reference this spec's `follow-up.md` section. A Phase-6-owned item with neither a go-live task nor a `follow-up.md` entry is a finding.
- The `pds-review-full` dependency list was corrected at task creation (2026-10-13): `pds-6-review` was dropped (superseded) and the missing `pds-2.5-review` was added. Confirm that the entry's `dependencies`, the comment above it and the matching `meta.notes` entry all agree.
- `spec.md`'s Implementation Phases table carries a Status column. At authoring time it still read `pending` for Phases 1–5, although those phases passed. Assess this under Spec Fidelity: either it is a closure bookkeeping gap to route to review-fix, or the column is not maintained in this project (compare the docs-site and marketing-site closures), in which case say so.

### Closure re-proof at HEAD

The last full gate run was the pds-5-review independent re-run (`reviews/phase-5-review.md` § Validation Results). Its review-fix changed no code. At authoring time the only later commits were go-live's task index and the pds-6-* folders, so the product should be unchanged. Re-prove anyway, because closure certifies HEAD, not history.

**First, check whether go-live has landed product work.** If this is a retry of an earlier failed attempt, read **Retry attempts** at the end of appendix D before running anything; it decides which gates re-run. Then run `git log --oneline 31a93f9d..HEAD | rg '\[gl-'` and `git -C docs-site log --oneline | rg '\[gl-'`. If the monorepo command prints anything, go-live tasks have changed the plugin since authoring. gl-1-1 moves the version to 1.0.0, so the ZIP sha, file count, Version header and test counts move. gl-1-2 swaps the URLs, so the flag-free `check:package` turns green, the BYPASSED list empties, and a `LICENSE` joins the artifact. In that case re-derive each expected value below from those commits before comparing, and record the go-live commits in appendix G. A flag-free green is then AC 2 progress owned by go-live, not a deviation of this spec. If the docs-site command prints anything, go-live has changed the docs site (its plan edits `docs-links.json`, docs pages and docs tests), so re-derive the docs-gate expectations in step 11 (pages, tests, fragments) from those commits. If neither command prints anything, the expected values below hold.

Run these **strictly one after another**, never two of `package:free`, `check:package`, `make plugin-check` or a Playwright project in parallel. `check:package` rebuilds `FREE/dist`, the harness reads `build/`, and each Playwright invocation force-recreates the `php-fpm` containers (lesson `playwright-concurrent-dispatch-shared-docker-race`). Capture every exit code with a logfile and a `$?` read, not `| tail` (template Running Validation note). Put logfiles in your session scratchpad, not the repo.

1. Preflight: `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`.
2. `npm run package:free`. Record the file count, the Version header and the ZIP sha256 (`sha256sum build/section-editor-kit.zip`, or the path the script prints). The Phase 5 values were sha `ae9b91ab0987474fe166fb21829f679f569778f0f91280dc93756ca9c277ef71`, 411 files and Version 1.2.0. The packager is deterministic (pds-3-review), so a different sha means the inputs changed. Explain the difference from the commit log; do not treat it as a defect on its own.
3. `npm run check:package -- --allow-placeholder-urls`. Expect exit 0, with the BYPASSED list being exactly `section-editor-kit.php:31` (`SEK_DOCS_BASE_URL`).
4. `npm run check:package` (no flag). Expect exit 1 with `placeholder-urls` as the only failed rule. This red is **expected and owned by go-live gl-1-2** (the domain swap). It is not a finding, provided appendix H confirms that ownership. Any other failed rule is a finding.
5. `make plugin-check`. Expect exit 0 with the last line reporting zero `plugin_repo` errors, clean activation and smoke, and teardown complete. `make` returns only 0 or 2 (Makefile help text). On a non-zero exit, run `bash scripts/plugin-check.sh` to get the harness's own split (1 = gate red, 2 = harness could not run). Afterwards confirm teardown from outside, as the Phase 5 review did. The harness's paths and database live **inside the free site's containers, not on the host** (`scripts/plugin-check.sh` header; lesson `host-vs-container-path-discipline`), so a host `test -e` proves nothing. Run the checks through the containers:
   - Files: `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli sh -c 'test -e /tmp/pcp-wp; echo "pcp-wp=$?"; test -e /tmp/pcp-sek-core-check; echo "stub=$?"; test -e /tmp; echo "tmp=$?"'`. Expect `1`, `1`, `0`; the last is the positive control.
   - Database: `printf '%s\n' "SHOW DATABASES LIKE 'wordpress_pcp';" "SELECT user FROM mysql.user WHERE user='pcp_harness';" "SELECT COUNT(*) FROM mysql.user;" | docker compose -f docker/free-site/docker-compose.yml exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot'`. Expect no `wordpress_pcp` row, no `pcp_harness` row, and a non-zero user count (the positive control). This is the same `mysql_admin` form the harness uses.
6. `make test`. Both suites run: free `Tests: 849 … Skipped: 1` and premium `OK (317 tests …)` at Phase 5. Surface the known skip; do not silently pass it.
7. `make check-pot`.
8. `npm run type-check`, `npm run lint`, `npm run test -- --run` (Phase 5: 137 files, 2272/2272), `npm run build:free`, `npm run build:premium`.
9. `npm run check:wporg-assets` (Phase 4: "4 PNG(s) match a fresh render").
10. `npx playwright test --project=spot-check-free --output=test-results/pds-review-full/free` (Phase 5: 25 passed, 2 skipped). Only after it exits, run `npx playwright test --project=spot-check-premium --output=test-results/pds-review-full/premium` (Phase 5: 33 passed). Remove `test-results/pds-review-full` afterwards.
11. The four docs gates from `.context/praxis/config/commands.json`: `docs-build`, `docs-test`, `docs-type-check`, `docs-check-field-reference` (pds-4.5-re-review-2: 34 pages, 101 tests, 0 errors, 43 fragments). Then confirm `git -C docs-site status --porcelain` is empty.
12. After everything: `git status --porcelain` is empty, apart from your own report files and any concurrent edits under `.context/praxis/specs/go-live/` or another spec's folder, which you record as an environment signal and do not treat as a finding; `git status --porcelain -- site/web/app/themes/` is empty, and the dev sites' active plugins and themes are unchanged (free: `starterkit-classic`; premium: `starterkit`).

A red gate at closure is a finding, never a baseline to roll past (`test-failures-never-out-of-scope`, weight 5). If the Docker stack cannot be brought up, say so plainly, run every gate that does not need it, and mark the rest `UNRUN` with the reason. Never fake a result. Record every gate as a row in appendix G. Unrun rows are not findings in themselves, but they are listed for the human, who must resolve each one before closure: re-run it from the main thread, have review-fix re-run it, or waive it with a rationale (see `human-decision.md`). Do not recommend APPROVE while any row is unrun. Recommend REQUEST_CHANGES with the unrun rows named as review-fix scope.

### End-to-end trace

Trace the spec's two primary flows from producer to every consumer and confirm no cross-phase seam broke:

- **Free/pro boundary:** the compile-time flag (`build-profiles/free.yaml`, `__FEATURE_FIELD_GLOBAL_SECTION__`) → the free bundle (no upsell, no `GreyedOutTab`, no "Install Section Editor Kit Pro", no `example.com` link; confirm by `rg -uu` over the packaged `dist/` with a positive control) → `package:free`'s keep/strip list → `check:package`'s Tier A, premium-leakage and source-parity rules (`scripts/check-package.mjs`) → `make plugin-check` on the artifact. Note one evolution: pds-3-review H1 found a `dist/`-only freshness rule certifying an artifact with deleted PHP files. Confirm that the `source-parity` rule now covers every component the packager assembles (lesson `schema-generation-invariant`, gitignored-artefact facet).
- **First run:** the `starter/` tree (`starter/sek.yml`, not a dotfile, because of Plugin Check's `hidden_files`) → the second `ConfigLoader` (a real theme's `.sek.yml` wins by construction) → `StarterInstaller` (confirmation screen, `WP_Filesystem` writes, blockers for read-only, block-theme and `DISALLOW_FILE_MODS` cases, the guarded `page.php` path and its child-theme rule) → `DemoImporter` with the starter `DemoDescriptor` (entities scoped by the `_sek_demo_content` marker value) → front-end render via `sek-starter-template.php` → removal. Check the `docs-site` first-run and template-tag pages and `readme.txt` against what the code does now. pds-4-review H1 and M1 corrected readme claims, and later phases changed behaviour (the pds-5-2 file-mod fix), so look for claims that went stale after their own phase reviewed them.

Two seams known at authoring time are for you to assess, not pre-judged findings:

- `wp_is_file_mod_allowed()` gates the starter install and, since pds-5-2, the manual setup form. It does not gate the config editor's `ConfigFileManager` writes or `StarterInstaller::uninstall()`. This is the open note at `session-032.md:124`.
- The config editor's field labels in `FREE/includes/AdminPages.php` are bare English literals (`session-032.md:123`).

Weigh each against the spec's requirements and say whether it is a defect of this spec or a product decision for later.

### Acceptance criteria and the AC domain rule

Walk all seven Acceptance Criteria in `spec.md` against HEAD (appendix A). Apply the template's AC domain rule to the universally quantified ones: "no upsell UI … zero premium identifiers", "No remote-CDN font load remains", "No `error_log` in a production path", "every change" itemised, "no `.map` files", and "remaining warnings are either resolved or carry justified `phpcs:ignore`". Enumerate each domain **from the shipped artifact** (`rg -uu` over `build/section-editor-kit`), not from source roots. Lesson `enumerate-then-reconcile-for-completeness-contracts`, domain-is-what-ships facet: pds-5-2 counted 46 annotations from source roots while the artifact held 58. Two criteria contain superseded clauses. One is AC 2's "`SEK_DOCS_BASE_URL` resolves to the real docs domain and no docs link is broken". The other is AC 7, "followed through to a listed plugin" with the runbook. AC 5's Contributors value is also unconfirmed until the wp.org account exists (`session-032.md:108`). Use the verdict `Superseded → <owner>` only where `spec.md` records the supersession AND the owner's record carries the item: a go-live task id, or this spec's proposed `follow-up.md`. Everything else is Met or Unmet.

### Process and template retrospective scope

Section 3's cross-phase analysis should weigh four patterns:

- **"Fix all" at every gate.** The maker answered "code fix all, approve lessons and templates" at all ten phase reviews, stating it as a standing preference at the pds-1-review gate (recorded in pds-1.5-review's human decision). The reviewer often recommended APPROVE and was overruled to fix every Low. Assess what that says about severity calibration, or about how the review template treats Lows. marketing-site's closure raised the same question; compare.
- **Task-creation review rounds.** pds-5-review's task folder went through seven create-next-tasks review rounds (`tasks/pds-5-review/manifest.yaml`). Assess whether the loop was catching real defects or polishing, and whether a catalogue change would cut the rounds.
- **The review-fix phases.** Phases 1.5, 2.5 and 4.5 (4.5 needing two re-reviews) were spawned by phase reviews. Assess what they say about plan-time scoping, and about the data-loss probe-domain guidance now in `review-fix.md`.
- **The deviation budget.** `tasks/index.yaml` `meta.deviation_tracking` reads `current_count: 6` (budget-counted) and `sanctioned_count: 14` (pre-approved). The band was 4–8, computed for 20 implementation tasks before Phase 6 was superseded and the fix phases were added. Decide whether the band still means anything for the tasks actually run. One trap: pds-5-2 D1 is now `budget_counted: false`, reconciled by pds-5-review L4, but its notes text still contains the string "budget_counted: true", so a naive grep miscounts it. Count from the structured field.

Do not promote a lesson or template just because this is the retrospective. Hold each to its own bar.

## Phase-specific appendix (after Section 3, before the Recommendation)

Under a single `## Phase 999-Specific Analyses` header, include the following subsections. Layer them onto the spine; do NOT promote them to top-level sections competing with Sections 1–3. Any defect an appendix surfaces is also recorded as a Section 1 finding.

### A. Acceptance-Criteria Closure Matrix

| # | Acceptance criterion (spec.md) | Phase(s) | Evidence verified at HEAD (file:line / command + result) | Verdict (Met / Superseded → owner / Unmet) |
|---|---|---|---|---|

Write one row per criterion, seven at authoring time. If a criterion's evidence rests on a gate that is `UNRUN` (or that a human later waives), say so in its row. Split a criterion into clauses where only part of it is superseded (AC 2's docs-domain clause, AC 5's Contributors clause, AC 7). Each "Superseded" verdict names its owner and where the owner carries it. An Unmet criterion is at least High.

### B. Dual-Write Retroactive Sweep

`meta.phases` lists 1, 1.5, 2, 2.5, 3, 4, 4.5, 5, 6 and 999. Confirm a canonical, non-empty review exists for each run phase:

```
cd /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission && for f in phase-1-review phase-1.5-review phase-2-review phase-2.5-review phase-3-review phase-4-review phase-4.5-review phase-4.5-re-review phase-4.5-re-review-2 phase-5-review; do test -s "reviews/$f.md" && echo "OK $f" || echo "MISSING $f"; done
```

All ten were present at authoring time. Phase 6 has no review by design (pds-6-review superseded, not run), which is not a finding. Phase 999 is this review, and its canonical file is the one you are writing.

### C. Assumption Validation Log Terminal-State Audit

| Assumption | Status at HEAD (quoted) | Terminal? | Disposition / exact replacement text |
|---|---|---|---|

Write one row per A1–A7, applying template § 5b and the split-evidence facet of lesson `flip-avl-row-at-validating-phase-not-closure`. Where the local dimension landed in-spec but a live or human-review dimension is out of scope, the disposition is `Confirmed (code-side); closed-with-deferral (<dimension> → follow-up.md)`, or `Refined; …` when the local evidence is partial. Align `Validated When` and `Outcome` with it, never leave the bare word `Pending` in the status cell, and route the deferred dimension to a closure token plus `follow-up.md`. Read each row in `spec.md` live; do not assume its state from this prompt. At authoring time A2, A4 and A6 read `Confirmed`. The other four need closure attention, because each names a Phase 6 task as its deferral target, and Phase 6 no longer exists:

- **A1** (theme writes via `WP_Filesystem` are directory-acceptable) and **A7** (un-minified source satisfies guideline #4) read `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`. They are terminal in form, but the target is stale. Propose the corrected deferral target: the future wp.org-submission spec, recorded in `follow-up.md`.
- **A3** (the guarded `page.php` edit passes human review) reads `Pending`. Its evidence is PHPUnit only (pds-2-3, pds-2-5), and the live browser matrix could not exercise it on `twentytwentyone`. Its validating step was pds-6-3, which is now superseded.
- **A5** (the marketing and docs sites are live before submission, so `SEK_DOCS_BASE_URL` resolves) reads `Pending`. No in-spec evidence exists. The sites going live is now go-live's work (gl-1-2 sets the constant; gl-7-3 live-checks the links), and the submission-time precondition belongs to the future submission spec (`spec.md` § Supersession: "A5 … is carried by the future submission spec").

For each of the four, propose a terminal disposition with rationale, and give the **exact replacement text** for the `Current Status` cell and for any `Validated When`, `Validation Method` or `Outcome` sentence that would contradict it. The bare word `Pending` must not survive in a status cell (template 5b). Do not over-claim: A3 has no human-review or live evidence, and A5 has no evidence at all. Shapes such as `Refined; closed-with-deferral (human review → follow-up.md)` or `Unvalidated in this spec; closed-with-deferral (→ go-live gl-7-3 / follow-up.md)` are candidates, not prescriptions. Whatever you propose, the human signs it off.

**A7's embedded reference.** A7's `Outcome` cell (`spec.md:64` at authoring time) reads "routed to pds-6-3 by `COORDINATION-NOTE [pds-5-2 → pds-6-3]`". The backticked token reference is a citation of the note's origin, and its text is never changed. The prose around it, "routed to pds-6-3", is ordinary prose and should be reworded so the row no longer reads as live-owned by a superseded task. Give the exact replacement sentence, for example "originally routed to pds-6-3 by `COORDINATION-NOTE [pds-5-2 → pds-6-3]`; after the Phase 6 supersession the human-review dimension is carried by follow-up.md". Apply the same rule to any other row that embeds a token reference: keep the reference byte-for-byte and reword only the surrounding prose.

### D. Coordination-Note Closure Sweep

The register is `progress/` plus `spec.md` only. Copies inside `tasks/*/handoffs/` are frozen records and are excluded. Run `rg -n 'COORDINATION-NOTE \(open' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`. Classify every line as a token or a prose mention. The live ledger at authoring time was `progress/session-032.md:107-124` (18 tokens). Earlier sessions hold superseded `(open)` copies of the same notes. Some live tokens name their first copy ("original token at session-NNN.md:L"); for the rest, find the older copies yourself as described below. State-robustness rule: a note's state can change between authoring and dispatch, so assert that each note *is dispositioned with a greppable token*, not that it is in the state this prompt describes.

**Closure rule: no note leaves this spec `(open)` with an owner that cannot act.** After closure, `pds-review-full` has passed, the pds-6-* tasks are superseded, and the spec itself is closed. So every live note ends in one of two states: **closed** (resolved or accepted), or **re-addressed** to a live owner through a new closure token emitted in this review's closure session. Note bodies are never rewritten, so re-addressing always means flipping every copy of the note to `COORDINATION-NOTE (closed: merged into the session-033 closure token): …` and carrying the note's substance in the new token. That is one canonical flip text for every re-addressed note. Confirm `033` as the progress index's `last_session + 1`; it was 32 at authoring.

**Identify copies per note, not per tag.** Several origin tags cover two different notes: `[pds-4.5-2 → pds-review-full]` covers `:118` sub-object keys and `:119` form-handle-named keys; `[pds-4.5-3 → pds-review-full]` covers `:121` Multiple switch and `:122` children stub; `[pds-5-2 → pds-review-full]` covers `:123` labels and `:124` file-mod. Find a note's copies by its tag **plus a body keyword unique to it**, for example `rg -n -F '[pds-4.5-2 → pds-review-full]' <register paths> | rg 'sub-object'`. The `[ms-6-2]` note's older copies use shorter tags (for example `[ms-6-2]` at `session-007.md:84`), so search it by the bare id: `rg -n -F 'ms-6-2' <register paths>`. Use `-e` or `--` for any pattern starting with a dash.

The notes fall into two groups by owner, and you propose one closure token per successor owner.

- **Addressed to this review (`→ pds-review-full`), seven at authoring time**, at `session-032.md:118-124`:
  - field-level sub-object keys still dropped (`:118`, `[pds-4.5-2]`);
  - field keys named like a form handle or containing a dot (`:119`, `[pds-4.5-2]`);
  - relative `svgPath` resolution (`:120`, `[pds-4-review]`);
  - the children form's Multiple switch display (`:121`, `[pds-4.5-3]`);
  - the content-editor children-stub behaviour change, already accepted by the maker at pds-4.5-re-review-2 sign-off 5 (`:122`, `[pds-4.5-3]`);
  - hard-coded English labels in `AdminPages.php` (`:123`, `[pds-5-2]`);
  - inconsistent file-mod permission across theme writes (`:124`, `[pds-5-2]`).

  For each, recommend one of three dispositions, with a rationale grounded in the code at HEAD. Your recommendation feeds a human sign-off.
  - **Close**: accepted or resolved. Flip every copy to `(closed: pds-review-full)`.
  - **Defer**: the note goes to the product backlog. Re-address it into one merged **product-backlog closure token**, `[<origins> → product backlog (follow-up.md)]`, and give it a `follow-up.md` item.
  - **Fix now**: a Section 1 finding routed to review-fix. If review-fix fixes it inline, it flips every copy to `(closed: pds-review-full)`. If the fix needs a phase-998 closure-fix task, the note is re-addressed into a token naming that task (review-fix composes that token, because the task id does not exist yet).
- **Addressed to superseded pds-6-* tasks, eleven at authoring time**, at `session-032.md:107-117`. These include the inbound `[ms-6-2, re-carried → plugin-directory-submission]` at `:113`, whose inbound entry lives in `spec.md` § Inbound Coordination Notes (lines 176–184 at authoring; the `:113` body's own pointer to `spec.md:171` is stale). Their owners no longer exist, so each must be re-addressed (owner self-check: `.context/praxis/templates/documentation/standard.md` § Coordination Notes, "Token shape and owner self-check"). At authoring time:
  - `:107`, `:109` and `:115` go to go-live gl-1-2;
  - `:110` and `:113` go to go-live gl-4-5;
  - `:108`, `:111`, `:112`, `:114`, `:116` and `:117` go to the future wp.org-submission spec.

  Do not take that last line as settled. `:116` (re-derive pro-minus-free identifiers into `TIER_A_IDENTIFIERS` at each release where Pro gained features) applies to go-live's GitHub 1.0.0 release too, and go-live's plan does not mention Tier A at authoring time. gl-5-2 (`release-free.md`, `release-wporg-svn.md`) already carries the `sek_` prefix table that `:111` and `:114` concern. Weigh gl-5-2 as the owner of `:116` and as the carrier of `:111` and `:114`. Where go-live lacks an item it should own, say so, and route it either to a `follow-up.md` item or into the go-live inbound pointer.

  Verify each mapping against go-live's task index and plan before adopting it. Propose a **go-live closure token** (naming the gl task per item) and a **future-submission-spec closure token**.

  For `[ms-6-2]`, note two things. First, go-live gl-4-5 is planned to close the marketing-site copy (`marketing-site/progress/session-028.md`), which belongs to that spec's register and is not touched here; nothing in go-live names this spec's copies. Second, the `spec.md` inbound entry (line 184 at authoring) contains the text `` `COORDINATION-NOTE (open): [ms-6-2, re-carried → plugin-directory-submission]` ``, but that is a **citation of marketing-site's live copy**, not one of this spec's tokens. It is not at line start, the sentence around it says where that copy lives, and it stays true until gl-4-5 closes marketing-site's copy. It is therefore **kept byte-for-byte** (embedded references are never rewritten). Instead, propose one prose sentence for review-fix to append to the inbound entry recording the ownership change, for example: "After this spec's closure, go-live gl-4-5 performs the swap and closes marketing-site's copy (go-live project-plan.md); this spec's own copies are merged into the session-033 go-live closure token." Also recommend whether go-live's `spec.md` should gain an inbound pointer for the go-live closure token. It is another active spec's file, so the human decides, and review-fix would touch only that one new entry.

Write each proposed closure token (go-live, future submission spec, product backlog) as the **complete line**, starting `COORDINATION-NOTE (open):`, with the `[<origins> → <owner>]` tag shape, so review-fix and documentation copy it rather than compose it. A token for an empty group is not emitted. For each closure token, also name **who flips it closed once its work lands**, because nothing in the successor's plan flips this spec's register today. For example, the go-live token could be closed by gl-4-5, gl-7-3 or gl-final as each item lands, and the future-submission token by gl-final's stub or by that spec's own creation. Put that instruction in the token's body ("close when …") and, if sign-off 4 approves the pointer, in the go-live inbound pointer.

Present the result as a table with **one row per note** (not per tag): live copy (`file:line`), body keyword used to find its copies, origin tag, current owner, proposed disposition, successor owner, and copies to flip (`file:line` list, including every older copy). Write the closure tokens once, below the table. Then list the **expected post-fix sweep**: every line `rg -n 'COORDINATION-NOTE \(open' …` should still match after review-fix and documentation run. Label each line "to be emitted by documentation" (the closure tokens), "citation of marketing-site's live copy (not this spec's token)" (the `spec.md` inbound line), or "prose mention (not a token)". After closure, no `(open)` copy of the 18 notes may remain, whether at line start or embedded in a numbered list item. Older sessions hold list-embedded copies, for example `session-005.md:99` and `session-007.md:84-85`. A note shipped `(open)` into a closed spec with an owner that cannot act is a finding. The reconciliation counts only once it lands in the greppable register (the ds-9-review sharpening of `enumerate-then-reconcile-for-completeness-contracts`: land the reconciliation in the greppable register). A table in this report is the plan, not the closure.

**Retry attempts.** This branch applies only if an earlier `handoffs/review-fix-result-*.md` exists and an earlier `documentation-result-*.md` recorded the unrun-gates failure; a BLOCK attempt runs no review-fix and is a fresh review. If so, read the earlier attempt's handoffs first (the highest-numbered `handoffs/review-result-*.md`, `human-decision-result-*.md`, `review-fix-result-*.md` and `documentation-result-*.md`). Then follow these rules:
- **Register.** That attempt's review-fix will already have flipped the 18 notes, and its documentation step will have emitted the closure tokens in its session. Find the session number with `rg -o --no-filename 'merged into the session-[0-9]+ closure token' .context/praxis/specs/plugin-directory-submission/progress | sort -u`, and the tokens themselves with `rg -n '^COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress`. If they exist, they are the live register, and **the session that holds them is the NNN every flip cites**, not this attempt's `last_session + 1`. Verify the register against them instead of re-planning it: confirm every copy is flipped and the tokens are intact. Propose no new tokens unless a human decision changes.
- **Gates.** HEAD always moves between attempts, because the orchestrator commits even on failure, so compare product content instead: run `git diff --stat <HEAD recorded in the earlier appendix G>..HEAD -- . ':!.context'` and `git -C docs-site log --oneline` since that attempt. If any product file changed, re-run the full re-proof, because closure certifies HEAD. Otherwise re-run only the unrun set: the earlier appendix G's `UNRUN` rows plus every gate listed under the earlier review-fix handoff's `## Unrun closure gates`.
- **Report.** Write a **complete** report with the full spine, never a gates-only report, so the canonical `reviews/full-spec-review.md` stays the spec's whole closure review. Sections whose content is unchanged may carry the earlier attempt's text forward, or cite it by `handoffs/review-result-<N>.md` § heading. Every section heading must still be present.

### E. Untokenized Deferral Reconciliation

Sweep every phase review's human-decision handoff for caveats the human accepted with a condition, and reconcile each to exactly one durable home: a token, an AVL row, or a `follow-up.md` item. Candidates known at authoring time:

- WordPress currency at submission: `Tested up to: 7.1` against the 7.1.2 pin, with 7.1.3 current at Phase 5. pds-5-review's currency sign-off is relevant, and go-live D7's 1.0.0 release changes the context.
- composer.json shipping in the artifact, and the third-party vendor findings (pds-5-review sign-offs).
- The stale 1.2.0 references in `project-plan.md` and the pds-6-* prompts, left deliberately unedited (`spec.md` § Supersession).
- The `sek()`/`sek_text()` non-rename and its reviewer-facing rationale. This overlaps `:114`.
- The children-stub acceptance (`:122`).
- The Phase 2 "convincing" aesthetic sign-off for A4.

A launch- or submission-gating caveat that survives only as session prose, a handoff or a source comment is a finding.

### F. Deferral Record (proposed `follow-up.md`)

Draft `.context/praxis/specs/plugin-directory-submission/follow-up.md` as a proposal, following the template's format and the precedents `.context/praxis/specs/docs-site/follow-up.md` and `.context/praxis/specs/marketing-site/follow-up.md`. Do not write the file yourself; review-fix writes it if the human approves. Group items by owner:

- **go-live:** the absorbed Phase 6 items, for traceability. Each names its gl task and says go-live owns it; no work is owed here.
- **The future wp.org-submission spec:** the runbook, the submission and review loop, Contributors confirmation, the Tier A re-derivation step, the prefix rationale, A3's and A7's human-review dimensions, the A5 submission-time precondition, and `Tested up to` at submission.
- **Product backlog:** whichever of the seven review-addressed notes the human defers.
- **Process Notes (no successor-spec work owed).**

Each item cites its source:

- its closure token (go-live, future submission spec or product backlog) as "pds-review-full closure session (session-NNN)", where NNN is the session holding the closure tokens (033 on a first attempt), never a `session-032` copy, because those copies are all flipped at closure;
- a decision by its handoff `file:line`.

### G. Closure Re-Proof Gate Results

Start the appendix with the `git rev-parse HEAD` value the re-proof ran against (a retry compares against it).

| # | Gate | Exit code | Key output (counts, sha, last line) | Matches baseline? |
|---|---|---|---|---|

Add one row per gate from the closure re-proof list, including the expected-red `check:package` (no flag), the teardown-from-outside checks and the post-gate status checks. A red row is also a Section 1 finding. An unrun row says why. The baseline is Phase 5 for most gates, Phase 4 for `check:wporg-assets` and pds-4.5-re-review-2 for the docs gates.

### H. Supersession Integrity

| Phase 6 item | Disposition in spec.md | Successor owner | Verified at (go-live file:line or follow-up.md item) | OK? |
|---|---|---|---|---|

Write one row per pds-6-* task and per Phase-6-owned deliverable, including the dependency-list correction and the `status: superseded` entries. For items routed to the future submission spec, also record how they connect to go-live gl-final's planned follow-up stub. A gap here is a finding.

## Output

Write the report to both paths named at the top. Populate all three spine sections. Section 2 and Section 3 keep their required sub-headers even when the outcome is "no new lessons recommended" or "no template changes recommended". Place appendix subsections A–H under `## Phase 999-Specific Analyses` after Section 3; do not create top-level sections for them. End with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and its rationale.

Calibrate severity honestly. Documentary closure gaps (a stale AVL target, register hygiene, an unrecorded deferral, a missing successor owner) are typically Medium or Low and route to review-fix. A red gate at HEAD (other than the expected `placeholder-urls` red), a premium identifier in the artifact, a Plugin Check `plugin_repo` error, a first-run flow that no longer reverses cleanly, or a Phase 6 item with no owner at all is a real defect and may be High or BLOCK. A non-terminal AVL row always blocks APPROVE (template 5b), and so does any register flip, closure token, `follow-up.md` or unrun gate that still needs review-fix. APPROVE is possible only if every AVL row is already terminal, the register is already closure-clean and no gate is unrun. Otherwise recommend REQUEST_CHANGES scoped to the bookkeeping and the unrun gates.

After producing the report, write a brief process reflection to `handoffs/process-reflection-review.md` using `.context/praxis/templates/handoff/process-reflection.md`.
