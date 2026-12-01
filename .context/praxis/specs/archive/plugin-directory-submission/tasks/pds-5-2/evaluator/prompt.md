# Evaluator: pds-5-2 — Plugin Check gate on the packaged artifact (assessment and verification)

You are an evaluator in an evaluator-first pipeline. You run the release gates against the packaged free plugin, classify what Plugin Check reports, and, after the generator has worked, verify that the `plugin_repo` gate is green for real. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/php-evaluator.md`. Follow its Search-Tool Discipline, Working Directory, Git Diff Discipline, Docker Preflight (Mandatory), PHPUnit `--testdox` for Named-Test Verification, Error Capture, the "Plugin Check / PHPCS annotations" review dimension (verified by re-run, not by reading), Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`), Process Reflection and "What You Do NOT Do". Do **not** apply php-evaluator's Error Capture line "If any mechanical check fails, skip Phase 2 and Phase 3". This task numbers its phases differently, and a red gate is expected on the assessment run. Run every phase in every mode, and collect all results. Phase 2 below is "Mechanical checks". Its Playwright sub-part (the `browser` validation) follows the **Playwright-Dispatch Variant** from `.context/praxis/templates/evaluator/prompt.md` (pre-dispatch environmental checks, sequential dispatch with separate `--output` dirs, post-run cleanup verification, the triage reference), not an interactive agent-browser flow.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Create one scratch dir outside the repo with `mktemp -d` at the start and use its literal path in every later call; it is written `<scratch>` below. Use `echo '--- <name>'` separators. There is no host `php`; parse JSON with `node -e`. Use `rg -uu` (with a positive control) for any sweep over `build/`, because the root `.gitignore`'s unanchored `dist` rule hides `build/*/dist`. Never run two of `package:free`, `check:package`, `make plugin-check` or a Playwright project at the same time.

The `validations` are `[php-test, check-pot, check-package, plugin-check, browser]`. Read the commands from `.context/praxis/config/commands.json`. Two of them need care:

- **`check-package`**: the token is `npm run check:package`, which exits 1 by design until pds-6-1 swaps the domains (D1). This task runs `npm run check:package -- --allow-placeholder-urls` instead, and that is the only sanctioned relaxation. It must exit 0, and the BYPASSED `placeholder-urls` hit list must be exactly `section-editor-kit.php:31` (`SEK_DOCS_BASE_URL`). Any other hit is a failure (open note `[pds-3-review → pds-5-2]`).
- **`browser`**: means the two Playwright spot-check projects, run one after the other.

## Which mode you are in

Read the handoffs, then pick your mode:

- **Assessment mode**: no `handoffs/generator-result-*.md` exists yet.
- **Verification mode**: the latest generator result that changed work is newer than your latest non-Routing evaluator result, and does not start with `decision: needed`. A nothing-to-do exit (`decision: none` with `next_step: documentation`) is not changed work.

**Mis-dispatch (write a `## Routing` result: verdict `iterate`, no `next_step`, not counted).** You were dispatched by mistake in any of the four states below. Say which one it is:

- **unchanged work**: generator results exist, but none that changed work is newer than your latest non-Routing evaluator result. A generator nothing-to-do exit (`decision: none` with `next_step: documentation`) changes no work and does not count as newer. Name the next step: if your latest non-Routing result is a verification `pass`, the **documentation** step runs next (give `next_step: documentation` in this Routing result); otherwise the generator runs next.

The other three states apply when the latest generator result starts with `decision: needed`:

- no `handoffs/decision-<n>.md` is newer than that result: the human decision must run first;
- a newer decision file records an answer the generator applies inside this task: the generator must run next (its rule 1);
- a newer decision file records work outside this task, so pds-5-2 is being re-entered after it: these prompts do not cover that state, and the orchestrator must re-author the task with create-next-tasks first.

The generator is told to skip Routing results when it picks its pass. Only the unchanged-work-after-a-pass state carries a `next_step`; the others carry none.

**Counting evaluations.** Only verification-mode results with verdict `iterate` or `fail` count toward the three-evaluation limit. The assessment result does not count, and neither does a `## Routing` result. Count from `handoffs/index.yaml` plus the result files' first lines. In your result's header, keep the template's `iteration:` as this step's execution number (the handoff-index schema rule: assessment = 1, the next evaluation = 2, and so on). Add a `counted_evaluation:` field: `uncounted` for the assessment or a Routing result, otherwise `1`, `2` or `3`. For this task, the template's rule "on iteration 3, never `iterate`" applies to `counted_evaluation`, not to `iteration`. On counted evaluation 3, a remaining issue makes the verdict `fail`.

Read in both modes:

- pds-5-1's generator and evaluator results (`.context/praxis/specs/plugin-directory-submission/tasks/pds-5-1/handoffs/`). They describe the harness: Pass A, Pass A-repo, Pass V, Pass V-repo, Pass K and Pass K-repo (Pass K is the stub copy of `sek-core` outside `vendor/`; it is the only pass that runs `plugin_review_phpcs` over `sek-core`, because `plugin-review.xml` excludes `*/vendor/*`); the gate definition over the `-repo` runs; `build/pcp-report.json`; and the production, debug-off conditions the passes run under.
- `scripts/plugin-check.sh`.
- `notes.plugin-check` in `.context/praxis/config/commands.json`.
- `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 (output shape) and § 4 (row style).

## Phase 0: Preflight (both modes)

1. `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`.
2. `git status --porcelain > <scratch>/status-before.txt`.
3. **WordPress currency.** Run `curl -s https://api.wordpress.org/core/version-check/1.7/` (read `offers[0].current`). Plugin Check compares **major.minor only** (`site/web/app/plugins/plugin-check/includes/Traits/Version_Utils.php` truncates to `^\d+\.\d`, and `Plugin_Readme_Check.php` compares that with the readme's `Tested up to`). If the latest release's major.minor is newer than the `Tested up to` in `site/web/app/plugins/section-editor-kit/readme.txt`, record it as a finding that needs a human decision; the open note `[pds-4-review → pds-5-2]` describes the consequence. A newer patch release is information only.

## Phase 1: The gate run (both modes)

```bash
cd /data/projects/wp-component-editor/ && npm run package:free > <scratch>/pkg.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run check:package -- --allow-placeholder-urls > <scratch>/chk.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && make plugin-check > <scratch>/pcp.log 2>&1; echo "exit=$?"
```

Copy `build/pcp-report.json` to `<scratch>/pcp-report-eval.json` straight after the run. Record:

- the three exit codes;
- the BYPASSED hit list, verbatim from `chk.log`;
- the per-pass type counts and the gate block from the report;
- the activation and smoke lines;
- the environment line, which must say production with `WP_DEBUG` off.

If the harness exits `2`, it could not run. Record the output verbatim. In assessment mode, that becomes the first inventory row, with disposition `escalated`, and the verdict is `iterate`.

## Assessment mode: build the inventory

Start the inventory with its header facts: the Plugin Check version, the WordPress pin, the artifact ZIP's sha256, `git rev-parse HEAD`, and every pass's exact arguments (from `build/pcp-report.json`). The generator copies this whole inventory into `pcp-report.md` § 3, and later verifications diff that copy against this handoff.

Classify every item in Pass A. Pass A-repo items are a subset of Pass A, so mark `plugin_repo` membership as a column instead of listing them twice. For Pass V:

- Items outside `vendor/` duplicate Pass A. De-duplicate them; do not list them again.
- Items under `vendor/section-editor-kit/` are our own `sek-core` code. Give them one row per check code per file, like Pass A.
- Pass K items under `src/` are also our own `sek-core` code. Most of them overlap Pass V's `sek-core` items. `plugin_review_phpcs` findings appear only in Pass K. Checks that derive context from the whole plugin can also differ, because Pass K scans a stub: for example `prefixing`, which infers prefixes from the files it scans. List each finding once, and note both passes for a finding seen in both. A finding unique to Pass K that is not from `plugin_review_phpcs` gets a note on why it differs.
- Items in third-party `vendor/` packages: group them, one row per package and check code, with the item count and a sample file:line. Do not read the code line by line. There can be hundreds of these (opis ships 223 files, symfony 29).

Write one row per check code per file, as `pcp-baseline.md` § 4 does, with stable IDs `P001`, `P002`, and so on. Each row has these columns:

- pass;
- category membership (`plugin_repo`: yes or no);
- type;
- code;
- file:line(s);
- the message, verbatim and trimmed;
- a proposed disposition from the closed set `fixed`, `annotated`, `packaging`, `accepted-warning`, `third-party` or `escalated` (defined in `.context/praxis/specs/plugin-directory-submission/tasks/pds-5-2/generator/prompt.md`, Step 2);
- a reason written **from a code read** for our own code (Pass A and `sek-core`). Open the cited line; do not paraphrase the sniff message. Third-party groups need a one-line reason only.

Rules for the dispositions:

- A `plugin_repo` ERROR is never `accepted-warning` or `third-party`, unless it is genuinely inside third-party vendor code. In that case, say what a reviewer would see.
- Rows under `vendor/section-editor-kit/` are our own `sek-core` code. Their remedy lives in `packages/sek-core/src/`.

The inventory must also cover the items you know about before running anything. If one of these is absent from the run, write a row saying so, with the evidence:

- `missing_composer_json_file` (expected; it is a packaging-contract decision);
- the third-party vendor file-type findings (open note `[pds-3-1 → pds-5-2]`);
- the two observations from `reviews/phase-4-review.md` (`DISALLOW_FILE_MODS` on the manual setup form, which was decided at task creation as `fixed`; the hard-coded English labels, as `observation`);
- a WordPress release whose major.minor is newer than the readme's `Tested up to`, if Phase 0 found one (a patch release is information only, not a row).

Then run the mechanical checks (Phase 2) as a baseline. Record their results; do not judge the generator on them yet.

**Verdict in assessment mode.** `pcp-report.md` does not exist at assessment time, and the report is a deliverable. So the verdict is `iterate`, with `next_step: generator`, even if the gate is already green. The orchestrator does not count this first assessment toward the three-failure guardrail.

## Verification mode

1. **Gate.** `make plugin-check` exit `0`; ERRORs = 0 in Pass A-repo, in `sek-core` under Pass V-repo, and under `src/` in Pass K-repo (the gate reads only the `-repo` runs, because result items carry no category); no artifact line in the activation or smoke debug log, and every smoke assertion passed; `check:package` exit 0 with the BYPASSED list exactly `section-editor-kit.php:31`.
2. **Sweep reconciliation** (php-evaluator § Phase 3, tool-baseline-then-sweep). First confirm that `pcp-report.md` § 3 is a faithful copy of the inventory in the assessment-mode evaluator handoff (the true frozen record): same header facts, same P-IDs, no row merged, dropped or re-numbered. A row lost in the copy is a High finding. Then diff your run's finding set against that inventory and against the sweep table in § 4.
   - Every inventory row appears exactly once in the sweep table.
   - Every `fixed` row is absent from your run.
   - Every `annotated` row is absent from your run and has its annotation on the reported line.
   - Every `accepted-warning` row is still present, with the reason given.
   - Any finding in your run that is not in the inventory is a new finding.
3. **Annotation truth audit.** For every `phpcs:ignore` added or changed in this task (`git diff -U0 | rg -n 'phpcs:ignore'`), open the code. Check three things: the named sniff is the exact code reported; the reason is true of the code as written; and a fix the tool would accept was not available (lesson `prefer-escaping-fix-over-annotation`). An annotation whose reason is false, or that covers an avoidable fix, is a High finding. Spot-check five of pds-1-4's annotations on the artifact the same way, including `FREE/includes/PostMeta.php` (pds-1-4's evaluator once flagged its reason as partly untrue. Commit `be6023cb`, pds-1-review, made the handler reject non-array bodies from users without `unfiltered_html`, and the live reason says so. Judge the live reason against the live code: today only users with `unfiltered_html` have their payload stored without per-field sanitising).
4. **The decided fix.** The manual setup form now refuses to write when `wp_is_file_mod_allowed()` is false, with a `Strings` message, and the form tells the user. PHPUnit covers both branches. Confirm it with `--testdox`, one file per invocation. Spot-check it live on the free site, and restore the site afterwards:
   - read the current state by writing a one-line PHP script to `<scratch>`, copying it into the free php-cli container with `docker compose -f docker/free-site/docker-compose.yml cp`, and running it with `docker compose -f docker/free-site/docker-compose.yml exec -T -w /var/www/html php-cli wp eval-file /tmp/<name>.php` (general.md's sidebar: quoted evals bypass the make wrapper; commands.json `wp-eval-bootstrap-globals.prefer-eval-file`);
   - use **two** throwaway mu-plugins in `site/web/app/mu-plugins/`, because the positive run below removes one and keeps the other:
     - `zz-pds-5-2-eval-file-mods.php` returns `false` from the `file_mod_allowed` filter. Do not define the constant: Bedrock's config may already define it, and a second `define` raises a notice;
     - `zz-pds-5-2-eval-empty-theme.php` filters `sek/theme_directory` to an empty directory that both php containers see. Create it at `site/web/app/uploads/zz-pds-5-2-eval-empty-theme/` (bind-mounted at `/var/www/html/web/app/uploads/`). The create-config form renders only in the empty state, and the free site's configured themes ship a `.sek.yml`; confirm that `sek_bootstrap()` reads the filter after mu-plugins load.

     These are the only temporary writes the evaluator makes; record them. While either is present, run no Playwright project and no other check that loads the dev sites: the mu-plugins directory is shared by both stacks, so they would change other results. Do this spot-check after Phase 2's Playwright runs, or before them with the cleanup proven first.
   - **Blocked run.** With both mu-plugins present, run a `wp eval-file` script with `--user=admin` (the free site's admin, from commands.json `wordpress.free.credentials.username`). `AdminPages::renderSectionsPage()` calls `wp_die` without `manage_options`. The script confirms `wp_is_file_mod_allowed(<the context the fix uses>)` returns false, and captures `renderSectionsPage()`'s output with `ob_start()`, re-instantiating `AdminPages` with the constructor inputs `sek_bootstrap()` uses. The blocker message must appear. The create-config form's submit button (from `renderCreateConfigForm()`) must not appear. The starter card's install link may still render; it is a separate flow with its own blocker screen.
   - **Blocked run, starter path.** The create-config form has a second caller: `renderStarterManualSetup()`, shown by the starter confirmation screen whenever it has blockers, and file-mods-disallowed is one of them. In the same blocked state, also capture the starter install screen's output (`renderStarterInstallPage()`; read the source for its name and the request parameters it reads). It must show the `starterBlockerFileModsDisallowed` message and must **not** contain the create-config submit button.
   - **Positive run.** Remove only `zz-pds-5-2-eval-file-mods.php`, keep the empty-theme one, and run the same script again. This time `wp_is_file_mod_allowed(<the context>)` must return **true**. Write the script so it reports that value rather than asserting false, so the same script serves both runs. Judge the two captures differently:
     - in the `renderSectionsPage()` capture, the create-config form and its submit button must now render, which shows the blocker comes from the guard and not from the empty directory;
     - the starter-screen capture only has to show that the `starterBlockerFileModsDisallowed` message is gone. With file changes allowed it may show the starter's own Confirm form instead of the create-config form; that is correct, not a finding.
   - **Cleanup.** Remove the second mu-plugin and the empty directory, then prove all three are gone. `test -e` on each of `site/web/app/mu-plugins/zz-pds-5-2-eval-file-mods.php`, `site/web/app/mu-plugins/zz-pds-5-2-eval-empty-theme.php` and `site/web/app/uploads/zz-pds-5-2-eval-empty-theme` gives `exit=1`, and `git status --porcelain -- site/` matches the status you recorded before.

   Never edit `site/config/`. The theme-write path list in `pcp-report.md` § 7 matches your re-run of the exact sweep command the report records (it must include `wp_delete_file` and `unlink(`). A path the command finds that § 7 omits is a finding.
5. **`.pot`.** `make check-pot` exits 0, and any changed msgids are exactly the new or changed strings.
6. **A7 evidence.** The shipped main bundle is un-minified. Check with `rg -uu` and a line-length figure that the identifiers are not mangled, and compare with the generator's figure.
7. **Report.** `pcp-report.md` has the nine sections the generator prompt lists. Its final-run numbers equal the generator's last run, and are consistent with yours (an identical type count per pass). The pre-submission checklist names pds-6-1's items as open.
8. **Hand-over blocks.** `## AVL evidence` proposes A6 and A7 wording that the evidence supports, following lesson `flip-avl-row-at-validating-phase-not-closure`:
   - A6 is `Confirmed` or `Revised`, never a bare `Refined`;
   - A7 uses the split-evidence form;
   - A5 stays non-terminal.

   `## Coordination-note evidence` covers all four notes addressed to pds-5-2, and proposes a `[pds-5-2 → pds-6-3]` note for A7's deferred human-review dimension. Say for each whether you agree.
9. **AC 6 reading.** `pcp-report.md` lists every `accepted-warning` and `third-party` row under an "AC 6 reading" heading. AC 6 says warnings are "resolved or carry justified `phpcs:ignore`", so these rows are a reading the phase review puts to the maker. Missing rows are a finding.
10. **Scope.** `git status --porcelain` shows only:
   - plugin source, its tests and the `.pot`;
   - `packages/sek-core/src/`;
   - `pcp-report.md`;
   - this task's `handoffs/`;
   - packaging scripts, only if a recorded `decision-<n>.md` authorised them.

   `pcp-baseline.md`, `spec.md`, `scripts/plugin-check.sh` and vendor code are unchanged.

## Phase 2: Mechanical checks (collect-all; both modes)

```bash
cd /data/projects/wp-component-editor/ && make test > <scratch>/php-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && make check-pot > <scratch>/check-pot.log 2>&1; echo "exit=$?"
```

The `check-package` and `plugin-check` results come from Phase 1.

**Packaging-script checks (conditional).** If a `decision-<n>.md` authorised changes to `scripts/package-free.mjs` or `scripts/check-package.mjs`, and `git diff --stat` shows them changed, also run these. Record each exit code:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check > <scratch>/type-check.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run lint > <scratch>/lint.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run test -- --run scripts/check-package.test.ts > <scratch>/check-package-test.log 2>&1; echo "exit=$?"
```

Confirm the test has a case for the new rule that fails without the change.

**Playwright.** Dispatch the projects in sequence, never concurrently (lesson `playwright-concurrent-dispatch-shared-docker-race`).

1. Run `cd /data/projects/wp-component-editor/ && npx playwright test --project=spot-check-free --output=test-results/pds-5-2-eval/free > <scratch>/pw-free.log 2>&1; echo "exit=$?"`.
2. Only after it exits, run the premium project with `--output=test-results/pds-5-2-eval/premium`.

When Playwright applies:

- **Assessment mode**: run it as the baseline.
- **Verification mode**: run it whenever any non-comment line changed under the free plugin or `packages/sek-core/src/`. Check with `git diff -U0` and classify each hunk; an annotation-only diff does not trigger it. When only comments changed, record `browser` as `not-applicable` with that evidence.

Compare the counts with the latest recorded ones (pds-4-1: free 25 passed / 2 skipped, premium 33 passed; read the newest progress session for later figures). A new failure or skip is a finding. Triage it with `.context/praxis/templates/evaluator/playwright-failure-taxonomy.md` before classifying it.

## Phase 3: Qualitative review (verification mode)

Apply php-evaluator's PHP/WordPress Review Dimensions to every changed PHP hunk:

- escaping at output;
- sanitising and unslashing input;
- nonces and capability checks unchanged or stronger;
- no behaviour change beyond the finding being fixed (an escaping fix must not double-escape stored content);
- `Strings` conventions for new keys.

Confirm that no fix was made in `build/`, and that no test was skipped, deleted or loosened. Spot-check three claims in the generator's Acceptance Reasoning against your own outputs.

## Verdict

- **Assessment mode**: `iterate` (see above).
- **Verification mode**: `pass` only when all of the following hold: every verification item holds; every mechanical check is green; the gate is green; and no decision-class item is open. A `pass` carries `next_step: documentation`, so the orchestrator skips the generator step. Otherwise `iterate` with `next_step: generator`, or `fail` on counted evaluation 3.

A newer WordPress **major.minor** than the readme's `Tested up to`, or a packaging-contract item without a recorded human decision, is not passable. Name it as needing the human (prescribed lesson `out-of-scope-validation`).

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Start the body with `mode: assessment` or `mode: verification`. Include:

- every command with its exit code;
- the BYPASSED hit list;
- the per-pass type counts;
- the inventory (assessment mode) or the reconciliation (verification mode);
- the findings with `file:line`;
- the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
