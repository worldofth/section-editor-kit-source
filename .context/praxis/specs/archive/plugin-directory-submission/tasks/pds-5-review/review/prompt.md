# Review: pds-5-review — Phase 5 (Plugin Check gate)

You are conducting the single-phase code review of Phase 5 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `5`
- Phase title: Plugin Check gate
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-5-review.md` (or `phase-5-re-review.md` if a prior report exists)
- Working directory for all commands: `/data/projects/wp-component-editor/`

Phase 5 is the spec's load-bearing compliance gate. The spec's Review Triggers make "a mandatory green `plugin_repo` Plugin Check run" the condition for moving from Phase 5 to Phase 6, and no human submission happens before it.

- **pds-5-1** added `make plugin-check` (`scripts/plugin-check.sh`), plus the `plugin-check` token and note in `.context/praxis/config/commands.json`. The harness works as follows:
  - It builds a disposable stock WordPress inside the free php-cli container, with its own database and a per-run database user, at the pinned core version and the pinned Plugin Check version.
  - It copies in the packaged `build/section-editor-kit/` and activates it on `twentytwentyone` with debug logging on.
  - It runs a starter install and removal smoke.
  - It runs Plugin Check in six passes under production, debug-off conditions: Pass A and Pass A-repo; the vendor-inclusive Pass V and Pass V-repo; and Pass K and Pass K-repo, a stub copy of the bundled `sek-core` outside `vendor/`. Pass K is needed because the `plugin_review_phpcs` check's ruleset (`plugin-review.xml`) excludes `*/vendor/*` itself, so Pass V never runs that check on `sek-core`. The gate reads the three `-repo` runs.
  - It writes `build/pcp-report.json`, exits `0`/`1`/`2`, and tears everything down.
- **pds-5-2** ran an evaluator-first loop:
  - An assessment inventoried every finding on the artifact (`P001`…).
  - The generator fixed findings in source or annotated them with justified line-scoped `phpcs:ignore`, and escalated decision-class items to the human (`handoffs/decision-<n>.md`).
  - It made the decided `DISALLOW_FILE_MODS` fix to the manual setup form, and wrote `pcp-report.md`.
  - Its documentation step flipped AVL rows A6 and A7 and closed the notes addressed to pds-5-2.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`).
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including:
  - the out-of-pipeline-commit sweep with prefix `pds`;
  - the open coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`; record each note's disposition as found, never assuming a state);
  - the AVL terminal-state checkpoint.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state the base template's output scaffold here. The sections below ADD Phase-5 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, `manifest.yaml`, every generator, evaluator and documentation handoff (pds-5-2 has several iterations: read them in order, including the assessment-mode evaluator result and every `decision-<n>.md`), and its progress session.

## Decided scope — judge these as decisions, not gaps

These were maker or task-creation decisions (2026-10-07), recorded in the task manifests:

1. **The harness's shape.** `scripts/plugin-check.sh` behind a one-line `make plugin-check` uses compose service names only, never container names. The artifact goes in and the report comes out through `docker compose cp`. Versions are derived from the pinned core and the Composer pin. Exit `0`/`1`/`2` mirror `check:package`, and `ARTIFACT=` overrides the input.
2. **Pass V and Pass K.** Plugin Check skips `vendor/` by default, which hides `sek-core`. A throwaway mu-plugin drops `vendor` from `wp_plugin_check_ignore_directories` for Pass V and V-repo only. Pass K covers what that filter cannot: `plugin-review.xml`'s own `*/vendor/*` exclusion. `sek-core`'s ERRORs in V-repo and K-repo are gated; third-party vendor findings are reported, not gated.
3. **Production, debug-off pass conditions.** `File_Type_Check` raises `vcs_present` and the `.gitignore`/`.distignore` `hidden_files` findings to ERROR only under those conditions. Activation and the smoke run with debug on.
4. **The starter-install smoke.** It is driven through the services the admin-post handlers use, because the handlers end in a redirect and `exit`.
5. **The manual setup form honours file-mod permission** (`wp_is_file_mod_allowed()`), on both paths that render the create-config form: the empty state, and the starter confirmation screen's manual-setup fallback (`renderStarterManualSetup()`). The other theme-write paths are listed in `pcp-report.md`, not changed.
6. **pds-5-2's added validations**: `check-pot` and `browser`.
7. **Whatever the human decided at pds-5-2's escalations.** Read each `decision-<n>.md`. A WordPress re-bump and the `composer.json` packaging choice were the expected candidates.

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

**Out of scope:** the docs/marketing domain swap and `SEK_DOCS_BASE_URL` (pds-6-1); the submission runbook (pds-6-2); the human review itself (pds-6-3).

**Shell facts for every command below:**

- **ripgrep skips `dist/` under `build/`** (the root `.gitignore`'s unanchored `dist` rule). Use `rg -uu` for sweeps over the artifact, with a positive control.
- **Scratch convention.** Create one scratch dir outside the repo with `mktemp -d`, print it, and use its literal path in every later call (shell variables do not persist).
- **Never run two of `package:free`, `check:package`, `make plugin-check` or a Playwright project in parallel.** `check:package` rebuilds `FREE/dist`, the harness reads `build/`, and each Playwright invocation force-recreates the `php_fpm` containers (lesson `playwright-concurrent-dispatch-shared-docker-race`).
- There is no host `php`, and no `rg` inside the containers. Use `echo '--- <name>'` separators.

## Phase-5-specific focus areas (fold into Section 1 findings and the appendix)

- **The gate, re-run independently.**
  - Run `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`.
  - Run `npm run package:free`, then `npm run check:package -- --allow-placeholder-urls`, then `make plugin-check`, each with its exit code read off the command.
  - `check:package` must exit 0, and its BYPASSED `placeholder-urls` hit list must be exactly `section-editor-kit.php:31`. Also run `npm run check:package` without the flag: it must exit 1 with only `placeholder-urls` failing.
  - The harness must exit 0. Read `build/pcp-report.json` and record:
    - the per-pass type counts;
    - the gate block;
    - the environment line (production, `WP_DEBUG` off);
    - the WordPress pin against `latest_offer`;
    - the activation and smoke lines.
  - Compare against `pcp-report.md` § 5. A difference is a finding unless it is explained (for example, a WordPress release with a newer major.minor than `Tested up to` bringing back `outdated_tested_upto_header`; a patch release cannot).
- **WordPress currency.** Re-resolve the latest stable release (`curl -s https://api.wordpress.org/core/version-check/1.7/`, `offers[0].current`). Plugin Check compares major.minor only (`site/web/app/plugins/plugin-check/includes/Traits/Version_Utils.php`, `Plugin_Readme_Check.php`), so compare the latest major.minor with the readme's `Tested up to`. A newer major.minor since pds-5-2 is a sign-off point (it brings B043 back), not automatically a defect. A newer patch release is an observation only.
- **The harness as a gate.** Read `scripts/plugin-check.sh` in full.
  - **Teardown.** The `trap` is installed before the first state change. Removal steps are separate statements. A teardown failure gives exit `2`. The pre-run sweep removes only the harness's own resources by exact name (`wordpress_pcp`, the fixed user `pcp_harness`, the stock path, Pass K's stub `/tmp/pcp-sek-core-check`), never by pattern: the mysql service is shared with the dev site.
  - **Hygiene.** Run `rg -n -e 'mysql8' -e 'sek_free_' -e 'sek_premium_' -e 'docker exec ' -e 'password' scripts/plugin-check.sh; echo "SWEEP_DONE exit=$?"` (the same sweep the generator ran) and classify every hit. For the Makefile, read only the `plugin-check` target. The older `php-shell`, `mysql-*` and similar targets carry inherited `docker exec` and `mysql8` lines that are not Phase 5's. Confirm no password reaches stdout, the report or a host-visible argument list. Confirm the database grant is limited to the throwaway database.
  - **Teardown from outside**, after your run, through the compose services:
    - the throwaway database is absent;
    - the harness user is absent;
    - the stock path and Pass K's stub `/tmp/pcp-sek-core-check` are gone from php-cli.
  - **Mutants.** Prove two exit codes yourself with mutants different from both evaluators' (read theirs first), on scratch copies of the artifact only:
    - a planted unconditional `File_Type_Check` ERROR gives `1`;
    - a missing main file gives `2`.
  - **The `sek-core` gates, proven by plants.** A non-empty Pass V proves nothing about the gated `sek-core` partition: third-party findings fill it every run, and `sek-core` is expected to be clean. Read both evaluators' planted controls. Then plant your own controls, with codes neither evaluator used, inside a scratch copy's `vendor/section-editor-kit/sek-core/src/`:
    - an unconditional file-type ERROR whose code neither evaluator used. Read both: the generator used `compressed_files` and `hidden_files`, and the pds-5-1 evaluator `phar_files` plus `application_detected` or `badly_named_files`. Prefer `library_core_files` (for example a planted `jquery.js`; confirm the matched names in `File_Type_Check.php`), which reports one plugin-relative path. Avoid `case_sensitive_files`: it reports its files as a single comma-joined, lower-cased path list that the harness's path partition may not match. It must appear in `gate.sek_core_plugin_repo_errors.items`;
    - a PHP file carrying a `late_escaping` ERROR, which must appear in `gate.sek_core_plugin_repo_errors.items`;
    - in the same file, a `plugin_review_phpcs` ERROR neither used, for example a raw `chmod()` (`WordPress.WP.AlternativeFunctions.file_system_operations_chmod`, an ERROR in pcp-baseline B022). Do not use `error_log()`: it is only a WARNING (B021, B053). It must appear in `gate.sek_core_stub_plugin_repo_errors.items` (Pass K-repo) and be absent from `passes.V_repo`.

    The run must give exit `1`, and none of the controls may appear in Pass A. A partition or stub pass that does not count its planted error is High.
- **The smoke is real.** Read the smoke script(s) against `site/web/app/plugins/section-editor-kit/includes/DemoContentHandler.php`'s install and remove handlers, and against `sek_bootstrap()`'s constructor inputs. The smoke must assert theme writes and their removal, and the starter page's creation and removal. A smoke that cannot fail is High.
- **Every annotation, audited for truth.**
  - List every `phpcs:ignore` in the shipped plugin PHP and in `packages/sek-core/src`, by sweeping what actually ships: `rg -uu -n 'phpcs:ignore' build/section-editor-kit -g '!vendor/**'` (after your `package:free`), plus `rg -n 'phpcs:ignore' packages/sek-core/src`. Do not sweep the plugin's source tree with a `!tests/**` glob: run from the repo root, that glob does not match `site/.../tests/`, so test files leak into the list. At authoring time the artifact held 58 non-vendor annotations, 12 of them under `starter/`.
  - Reconcile the list two ways with `pcp-report.md` § 6.
  - For every annotation added or changed in Phase 5, read the code. The sniff must be the exact reported code, and the reason must be true of the code as written. A tool-accepted fix must not have been available (lesson `prefer-escaping-fix-over-annotation`).
  - Sample at least five of pds-1-4's annotations the same way, including `includes/PostMeta.php`, whose reason pds-1-4's evaluator once found partly untrue (`tasks/pds-1-4/handoffs/evaluator-result-1.md`). Commit `be6023cb` (pds-1-review) since made the handler reject non-array bodies from users without `unfiltered_html`. Today only users with `unfiltered_html` have the raw string stored without per-field sanitising, and the live reason says so. Judge the live reason against the live code.
  - A false reason is a High finding. These are the lines a wp.org reviewer reads.
- **The sweep reconciles.** First confirm that `pcp-report.md` § 3 is a faithful copy of the inventory in pds-5-2's assessment-mode evaluator handoff (the first `evaluator-result-*.md`): same header facts and the same P-IDs, none merged, dropped or re-numbered. Then check that § 3 (the frozen inventory) and § 4 (the sweep table) agree: every P-ID appears once, every `fixed` and `annotated` row is absent from your run, and every `accepted-warning` row is present with a reason a reviewer would accept. No `plugin_repo` ERROR is dispositioned `accepted-warning`. No Phase 5 commit touches `pcp-baseline.md` (`git log --oneline -- .context/praxis/specs/plugin-directory-submission/pcp-baseline.md`; its last change at authoring time was `79cdbe20 [pds-2-review]`, which edited the Output-shape paragraph).
- **The decided fix.**
  - The manual setup form checks `wp_is_file_mod_allowed()` before writing, redirects with a new `Strings` message, and tells the user on the form. Check both callers of `AdminPages::renderCreateConfigForm()`: `renderEmptyState()`, and `renderStarterManualSetup()`, which the starter screen shows when it has blockers. With file changes off, neither may offer the create-config submit button.
  - Confirm with `--testdox` (one file per invocation) that PHPUnit covers both branches.
  - The theme-write path table in `pcp-report.md` § 7 matches your re-run of the exact sweep command the report records. That command must include `wp_delete_file` and `unlink(`.
  - Record any inconsistency with `ConfigFileManager` as an observation or a finding, with your reasoning.
- **Regression surface.**
  - Run `make test`, `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free` and `npm run build:premium`.
  - Then run `npx playwright test --project=spot-check-free --output=test-results/pds-5-review/free`. Only after it exits, run the premium project with its own output dir.
  - Record every result in `## Validation Results` (lesson `test-failures-never-out-of-scope`: red is never yellow).
  - Compare the counts with pds-5-2's final evaluator result.
  - Confirm the dev sites' active themes and plugins are as before, and that `git status --porcelain -- site/web/app/themes/` shows nothing left by the harness.
- **Wiring and diagram.**
  - `commands.json` parses, has `validation.plugin-check`, and its `notes.plugin-check` is true against the script.
  - `.context/praxis/diagrams/architecture/release-pipeline.md` shows `make plugin-check` as implemented, with node names that exist in the script; only the SVN ritual stays dashed.
- **AVL.**
  - A6 is terminal, and its wording matches the evidence (including that pds-1-4 fixed the table-name warnings with `%i` instead of annotating them).
  - A7 reads `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`, and its `Outcome` does not say "stays Pending".
  - A5 stays `Pending`, with an explicit pds-6-1 deferral.
  - A3 stays as Phase 2 left it.
  - Verify the un-minified claim behind A7 yourself, on the shipped main bundle, with `rg -uu`.
- **Coordination notes.** At authoring time, `progress/session-029.md` (lines 76–94) carried 19 distinct open notes:
  - **Addressed to Phase 5:** `[pds-3-1 → pds-5-2]`, `[pds-1-4 → pds-5-2 / A6]`, `[pds-3-review → pds-5-2]` and `[pds-4-review → pds-5-2]`. pds-5-2's documentation step was expected to close these across every copy, and to emit a new `[pds-5-2 → pds-6-3]` note for A7's deferred human-review dimension.
  - **Addressed to Phase 6:** `[pds-3-2 → pds-6-1]` (it names pds-5-2's loop but belongs to pds-6-1), `[pds-4-2 → pds-6-1]`, `[pds-4-2 → pds-6-2]`, `[pds-2-2 → pds-6-4]`, `[pds-2-2 → pds-6-2]`, `[pds-2-5 → pds-6-3]`, `[ms-6-2, re-carried → plugin-directory-submission]`, `[pds-1-review → pds-6-2]`, `[pds-3-review → pds-6-1]` and `[pds-3-review → pds-6-2]`.
  - **Addressed to the full-spec review:** two `[pds-4.5-2 → pds-review-full]`, `[pds-4-review → pds-review-full]` and two `[pds-4.5-3 → pds-review-full]`.
  - Phase 5 may also have emitted new notes (for example `[pds-5-2 → pds-review-full]` for the hard-coded labels or a theme-write inconsistency).

  Record the disposition of each note you actually find, across every copy. A closure must be backed by evidence in the code, the report or a fresh run, not by narrative.

## Phase 5-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this under a single `## Phase 5-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A — Plugin Check Gate Acceptance Closure

Give MET or UNMET for each of the following. Apply the AC Domain Rule: enumerate the domain, and record the command and the count.

- **(a) Spec Acceptance Criterion 6, first clause.** Plugin Check's `plugin_repo` category returns zero errors against the packaged artifact. Count Pass A-repo, `sek-core` in Pass V-repo, and `src/` in Pass K-repo. Name the environment the passes ran under.
- **(b) AC 6, second clause.** The remaining warnings are either resolved or carry justified `phpcs:ignore` annotations. Enumerate every WARNING in your run with its disposition. An `accepted-warning` or `third-party` row with no annotation is MET only provisionally, pending the maker's sign-off on the AC 6 reading. Say so; do not read it as MET.
- **(c) The Review Trigger.** "A mandatory green `plugin_repo` Plugin Check run gating the Phase 5 → Phase 6 transition": state whether Phase 6 may start.
- **(d) The Phase 5 goal** (`project-plan.md` § Phase 5). The packaged artifact, in a stock non-Bedrock WordPress with a stock classic theme, activates cleanly and runs the starter install.
- **(e) The matching Success Criteria line** (`project-plan.md` § Success Criteria: "`plugin_repo` returns zero errors against the packaged artifact in a stock WordPress install; remaining warnings are resolved or carry justified `phpcs:ignore`").

Name explicitly what is MET only provisionally:

- `check:package` passes only with the placeholder bypass until pds-6-1;
- A7's human-review dimension belongs to pds-6-3;
- a WordPress release with a newer major.minor than `Tested up to` (a patch release does not) would bring B043 back.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a non-zero `plugin_repo` ERROR count in your run;
- a harness that leaks a database, user or path, or prints a secret;
- a `sek-core` partition (Pass V-repo) or stub pass (Pass K-repo) not shown to count a planted ERROR;
- an annotation whose reason is false;
- a red gate or a Playwright regression;
- a BYPASSED hit list that is not exactly `section-editor-kit.php:31`;
- a non-terminal A6 or A7;
- a Phase-5 note closed without evidence.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **`composer.json` in the artifact.** Restate what was decided about `missing_composer_json_file` (at task creation or at a pds-5-2 escalation), and whether the result still looks right for a reviewer.
- **The AC 6 reading.** AC 6 says remaining warnings are "resolved or carry justified `phpcs:ignore` annotations". List every `accepted-warning` and `third-party` row from `pcp-report.md`'s "AC 6 reading" heading. Some of these cannot carry an annotation, because file-type findings have no source line. Ask the maker to accept this reading of AC 6, or to name the rows that must be resolved.
- **Third-party vendor findings.** List Pass V's third-party items by package. Should any vendor package be replaced, or is the report's account enough for the human review?
- **A7's deferral wording.** Confirm it, or propose different wording.
- **WordPress currency at submission.** If a release with a newer major.minor than `Tested up to` exists now (a patch release is information only), decide whether to re-run the bump before Phase 6 (a fractional 5.5 task through the Task Creation Path) or to proceed.
- **Readiness for Phase 6.** Your read of whether the gate is green enough for pds-6-1's domain swap and the submission runbook to begin. Note that work-next has no blocked state. Pointing `next_task` at pds-6-2 only postpones pds-6-1 by one task: once pds-6-2 passes, the priority order picks pds-6-1 even if the domains are still unbought. That is the spec's existing arrangement for pds-6-1 (its task title says it is blocked until the domains exist, and its own prompts, authored when Phase 6 is created, handle that). Note it for the maker; do not propose a gate task for it.
- **When the full-spec review runs.** `project-plan.md` § Phase 6 Gotchas and the `tasks/index.yaml` notes make this a maker call at the Phase 5 review. Today `pds-review-full` depends on every phase review, including `pds-6-review`, so it waits for the wp.org listing. The alternative is to run it after pds-6-2 (the runbook), with pds-6-1, pds-6-3 and pds-6-4 closing afterwards. This sign-off is **record-only**. Changing the order safely needs more than a dependency edit. work-next picks lower-phase tasks first, so the full-spec review (phase 999) runs last whatever its dependencies say. If it did run early, A3 (pds-6-3) and A5 (pds-6-1) would still be `Pending`, and the full-spec review gates on that. So the maker's answer is recorded for whoever authors the full-spec review's task, who can then restructure it. State your read.

## Section 2 and Section 3 considerations

Weigh these when writing Sections 2 and 3. Recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2):
  - **Tool defaults that hide your own code.** Plugin Check skips `vendor/`, so a bundled first-party package is never scanned unless a pass includes it, and the run looks green. Decide whether this generalises beyond Plugin Check (any scanner with default ignores) into a platform lesson.
  - **Severity that depends on the environment.** `File_Type_Check` reports ERROR or WARNING depending on `WP_DEBUG` and the environment type, so a dev-site baseline under-reports what a reviewer sees. Consider whether lesson `verify-framework-specifics-against-installed-source` should name "read the tool's environment branches" as a facet.
  - **An evaluator-first loop with a human-decision side channel.** Did the `decision: needed` routing and the uncounted first assessment work as written? Look at the orchestrator's handling in the handoff index.
- **Template catalogue candidates** (Section 3):
  - whether `base/evaluator-first-pipeline.yaml` should carry the loop rules pds-5-2 put into its `index.yaml` comments (an uncounted assessment, verification after every generator run, documentation only after a verification pass, and the escalation channel);
  - whether `generator/general.md`'s "Tool-baseline-then-sweep pairing" should name the disposable-environment harness (pds-5-1) as a third, Task-0 shape;
  - whether `evaluator/php-evaluator.md` needs an "annotation truth audit" note beyond its existing re-run rule.

Save the report to the output path above.
