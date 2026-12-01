# Task Creation Result — pds-5-2

## Task overview

pds-5-2 is the spec's load-bearing gate. Using pds-5-1's `make plugin-check` harness, it drives Plugin Check's `plugin_repo` category to zero errors against the packaged free plugin (`build/section-editor-kit/`) in a stock WordPress install, under the production, debug-off conditions a reviewer uses, including the bundled `sek-core` code that a plain run skips. It resolves or justifies every warning and writes `pcp-report.md`, the record a wp.org submission rests on. It also supplies the evidence that flips AVL rows A6 and A7, and closes the four coordination notes addressed to it. No Plugin Check run has happened since Phase 4.5 changed `ConfigTransformer.php`, `ConfigFormHandler.php` and `AdminPages.php`, so the first assessment is genuinely new information. The spec's Review Triggers name this green run as the gate for the Phase 5 → 6 transition.

## Template catalogue patterns referenced

The pipeline is `base/evaluator-first-pipeline.yaml`, as the plan prescribes, because the work cannot be known until the tool runs. The base file and work-next's generic loop leave two things ambiguous: what follows the generator, and whether the first assessment counts as a failure. The task's `index.yaml` fixes both in comments, following pds-4-3's precedent of a custom guardrail count. The generator adapts `generator/general.md` as the sweep half of its "Tool-baseline-then-sweep pairing" (pds-1-1 → pds-1-4 was the first instance; general.md names pds-5-1 → pds-5-2 as the recurrence). It keeps that pattern's closed disposition set, sweep table keyed on row ID, preference for fixes over annotations, and reported-line annotation placement. Its escalation channel borrows pds-4-3's first-line routing token. The evaluator adapts `evaluator/php-evaluator.md` into two modes, assessment and verification, and takes the Playwright-Dispatch Variant from `evaluator/prompt.md`. The documentation step uses `documentation/deviation.md`, because remediating unknown findings gives the generator real latitude.

## Validations rationale

The array is `[php-test, check-pot, check-package, plugin-check, browser]`, two more than the plan's three, by maker decision at task creation. `php-test` (`make test`), `check-pot` (`make check-pot`) and `check-package` (`npm run check:package`) exist in `config/commands.json`. `plugin-check` is created by pds-5-1. `check-pot` is added because escaping, i18n and the decided `Strings` addition move msgids. `browser` maps to the two Playwright spot-check projects, run in sequence. Escaping and input fixes can change rendered output, so the projects run in verification mode whenever a non-comment line changed in the plugin or `sek-core`, and are recorded `not-applicable`, with diff evidence, for annotation-only changes. The `check-package` token without its flag exits 1 by design until pds-6-1, so both prompts run it with `-- --allow-placeholder-urls` and assert that the BYPASSED hit list is exactly `section-editor-kit.php:31`. That assertion is what the open note `[pds-3-review → pds-5-2]` asks for.

## Prompt design choices

The prompts are optimised so that a green gate cannot be manufactured. Every annotation must name the exact sniff, sit on the reported line, give a reason proven from the code, and be shown honoured by a re-run. The verification evaluator audits each new annotation against the code, and spot-checks five of pds-1-4's, including the `PostMeta.php` reason that pds-1-4's evaluator found only partly true. Findings that are decisions rather than fixes go to the human through a `decision: needed` result, which is uncounted, instead of being passed with a caveat (prescribed lesson `out-of-scope-validation`). Two are named in advance. The first is a WordPress release whose major.minor is newer than the readme's `Tested up to` (Plugin Check compares major.minor only, so a patch release does not count), which brings back the `outdated_tested_upto_header` ERROR and needs pds-4-1's procedure. The second is the predicted `missing_composer_json_file` warning, which can only be resolved by changing the packaging contract that `package-free.mjs` and `check-package.mjs` enforce.

The maker's decision on the `DISALLOW_FILE_MODS` observation turns it into a scoped fix. The manual setup form gets the same `wp_is_file_mod_allowed()` guard `StarterInstaller` uses, with PHPUnit coverage, while the other theme-write paths are listed but deliberately not changed. The deliverable `pcp-report.md` mirrors `pcp-baseline.md`'s structure (header facts, commands, a frozen inventory, then a sweep table and final counts), so the phase review can reconcile it against a fresh run. AVL and coordination-note updates are handed to the documentation step in fixed blocks, consistent with how this spec's documentation steps have owned register and AVL edits. The documentation prompt spells out the split-evidence form for A7, and explains why A5 legitimately stays `Pending`. Predecessor facts that shape the work are named in the reading list: pds-1-4's D2 (table-name warnings fixed with `%i`, which narrows A6), pds-4.5-1's rewritten annotation reason, and the phase-4 review's two observations. No static context files are staged (Mode B).

## Concerns and risks

The size of the task is unknown until the assessment runs. Plugin Check on the artifact, under production conditions and with `sek-core` included, may surface findings the dev-tree baseline never saw. If it surfaces many, the generator could need all three counted iterations. Escalations do not consume iterations, but each one costs a main-thread round. The evaluator's live spot-check of the `DISALLOW_FILE_MODS` fix uses throwaway mu-plugins (a `file_mod_allowed` filter, plus a `sek/theme_directory` filter added in later revisions) rather than the constant, because Bedrock's config may already define it. The evaluator must remove both mu-plugins and the empty `uploads/` directory afterwards, and prove all three are gone. The pipeline's loop semantics live in `index.yaml` comments, which the orchestrator has to read. The evaluator's `## Routing` fallback catches a mis-dispatch. Third-party vendor findings are reported, not fixed, so the human review in pds-6-3 may still question them. The report records what a reviewer will see.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The loop no longer depends on `index.yaml` comments alone. Every `decision: none` generator result now carries `next_step: evaluator`, which work-next honours in any handoff (M11). The generator skips an evaluator result that has a `## Routing` note, so a mis-dispatch cannot become a remediation pass that runs without the human's answer (L12). The evaluator counts only verification-mode `iterate`/`fail` results and states its count (L21).

The inventory is now verifiable end to end. The assessment records header facts: tool version, ZIP sha256, commit and commands (L3). The generator copies the inventory into `pcp-report.md` § 3 row for row. The verification evaluator, and the phase review, check that copy against the assessment handoff before reconciling, so a row dropped in the copy is caught (M3). Third-party Pass V items are grouped by package and check, and Pass V's non-vendor items are de-duplicated against Pass A, which keeps the inventory reviewable (M4).

The other fixes are smaller:

- Both sites are brought up before `make test` and `make check-pot` (M8).
- Currency escalates only on a newer major.minor than `Tested up to`, which matches Plugin Check (M10).
- Packaging-script edits authorised by a decision get `type-check`, `lint` and `check-package.test.ts` on both sides (M2).
- `accepted-warning` and `third-party` rows are listed under an "AC 6 reading" heading, because AC 6 literally asks for resolution or annotation. The phase review puts that reading to the maker (M1).
- A7's deferred human-review dimension gets a `[pds-5-2 → pds-6-3]` note (M5).
- A6 uses `Revised` rather than a bare `Refined` (L6).
- The PostMeta caveat names both conditions: array payloads, from users without `unfiltered_html` (L7).
- Pointers were added: the `Strings` location, the disposition-set path, and the spot-check mu-plugin's path with a removal proof. The spot-check runs through `docker compose exec` with `wp eval-file`, with no browser (L8, L16).
- `decision-<n>.md` registry fields are named (L9).
- The `composer.json` path-repository depth is corrected to five levels (L10).
- An oversized inventory escalates with a split proposal (L2).
- The optional-generator comment is corrected (L1).

`missing_composer_json_file` stays an escalation, because the maker has not yet chosen. The prompt carries the task author's recommendation, a production-only `composer.json` generated at package time, and applies a recorded decision without asking again (L19).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Routing is now closed on both sides.

- A `decision: needed` result carries no `next_step`, so the `index.yaml` comment now forbids both the evaluator and documentation after one. The documentation prompt opens with a precondition: it proceeds only after a verification-mode `pass` or a guardrail failure intent, and otherwise writes a Routing result and stops (N2).
- The generator's "decision still pending" exit re-emits `decision: needed`. Its "nothing to do" exit never emits `next_step: evaluator`, so unchanged work is never counted (N3).
- A verification `pass` carries `next_step: documentation`, and the optional-generator comment says when it is skipped (N13).
- The handoff-index `iteration` stays the per-step execution count, as the schema requires. The evaluator adds a `counted_evaluation` field, which both the template's iteration-3 rule and the orchestrator's guardrail key on, as stated in the `index.yaml` comment (N14).

The other fixes are smaller:

- Every packaging-script change is decision-class, which removes the strip-list exception that contradicted the Boundaries (N4).
- The generator is warned that `package:free` ships only git-tracked files, and told to intent-add any unavoidable new file (N15).
- Pass K is mirrored into the gate, the inventory (de-duplicated against Pass V) and the `sek-core` remediation rule.
- The evaluator's Phase 2 label is corrected (N19), and its PostMeta caveat is now complete (L7).
- The last stale currency wording in this manifest and record is fixed (M10).

## Third post-review revision (create-next-tasks second re-review, REQUEST_CHANGES: fix all)

Two corrections are of substance.

- **The PostMeta caveat was out of date (P1).** Commit `be6023cb` (pds-1-review) made `PostMeta` reject non-array bodies from users without `unfiltered_html`, and the live annotation reason already says so. The generator and evaluator now describe the live state and tell the agent to judge the live reason against the live code.
- **Work outside the task now has an executable route (P2).** A running task cannot create a 5.5 task. A WordPress re-bump, or a block of rows split off from an oversized inventory, now follows work-next's inserted-sibling rule. The orchestrator writes `pds-5-2a` with its own folder, adds it to the dependencies of `pds-5-2` and `pds-5-review`, leaves `pds-5-2` pending and stops. When the sibling passes, `pds-5-2` re-enters at the evaluator, which runs a new uncounted re-assessment mode and appends addendum P-IDs. Rows a sibling takes are dispositioned `escalated` with the sibling's ID.

The other fixes:

- The nothing-to-do exit's `next_step: documentation` is written as the one exception to the `next_step: evaluator` rule (P4).
- The generator's reading list names Pass K (P5).
- The new-file warning now distinguishes the plugin tree, which ships from `git ls-files`, from `sek-core`, which ships through the Composer path-repository mirror, so an untracked `sek-core` file does ship (P7).
- The Pass K / Pass V overlap is stated precisely (P14).
- **N6, which the second fix pass missed.** The live spot-check runs as `--user=admin` and adds a `sek/theme_directory` filter to an empty `uploads/` directory, so `renderSectionsPage()` reaches the create-config form. A second run without the mu-plugin proves the blocker comes from the guard.
- The last stale currency wording is fixed (M10).

## Fourth post-review revision (create-next-tasks third re-review, REQUEST_CHANGES: fix all, simplified contingency routes)

The live spot-check from the N6 fix would have failed a correct implementation (Q1). Both filters lived in one mu-plugin, so the positive run, which removes the file-mods filter, also removed the empty-theme filter and could never reach the form. There are now two mu-plugins. The positive run removes only the file-mods one and expects the create-config form and its submit button. Cleanup then proves all three temporary paths are gone. No Playwright project runs while the shared mu-plugins are present (Q15). The blocked run checks the create-config form's submit button specifically, because the starter card's install link is a separate flow (Q13).

The third pass's inserted-sibling and re-assessment design is replaced by a simpler rule, and this revision supersedes it (Q2, Q3).

- Work outside the task, such as a re-bump or an oversized inventory, is a `decision: needed` stop.
- The orchestrator stops the pipeline and points `next_task` at the follow-up the human chooses, never at pds-5-2.
- pds-5-2 is re-authored by create-next-tasks before it runs again.
- The evaluator has no re-assessment mode. It routes a re-entry back to the orchestrator.

The other fixes:

- The generator's Output section carries the `next_step` exception (Q12).
- The starter-blocker style reference points at the confirmation screen, not the card (Q13).

## Fifth post-review revision (create-next-tasks fourth re-review, REQUEST_CHANGES: fix all)

The re-review found that the create-config form has a second caller (R1, confirmed at `AdminPages.php:1447`). Besides `renderEmptyState()`, `renderStarterManualSetup()` calls it, and the starter confirmation screen shows that whenever it has blockers, including the file-mods blocker. The generator is now told to guard both callers, or the form itself. The evaluator's blocked run also renders the starter install screen, which must show `starterBlockerFileModsDisallowed` and no create-config submit button.

The documentation precondition now accepts the generator's sanctioned nothing-to-do exit after a verification pass, which it previously rejected (R2).

The other fixes:

- The mis-dispatch handling is one rule naming three states. Generator rule 1 ignores Routing results (R3).
- The "proceed with the ERROR open" option states that it ends `failed` and blocked (R4).
- The theme-write sweep adds `wp_delete_file` and `unlink(`, and the evaluator re-runs the exact recorded command (R5).
- php-evaluator's skip-on-mechanical-failure line is switched off for this task's phase numbering (R6).
- The PostMeta wording now says "raw request string" (R7).
- `index.yaml` comment 4 is merged into comment 5 (R8).

## Sixth post-review revision (create-next-tasks fifth re-review, REQUEST_CHANGES: fix all)

The fixes in this pass:

- The "proceed on the current pin with the ERROR open" option is removed (S1). It could never pass, and under the generator's own rules it looped back to the human instead of ending. A WordPress major.minor newer than `Tested up to` is now presented only as work outside this task (S7, which also fixes the list nesting).
- The positive spot-check now names which capture it judges (S2). The sections page must show the create-config form and its submit button. The starter screen only has to drop the file-mods blocker, because with file changes allowed it may correctly show its own Confirm form.
- Routing hardening covers three cases that need an orchestrator mistake first:
  - S3: generator rule 2 now applies only to `iterate`/`fail` results, and a dispatch after a pass falls to rule 3.
  - S4: the evaluator treats a re-evaluation of unchanged work as a mis-dispatch.
  - S5: generator rule 1 refuses an outside-work answer and asks for re-authoring.
- The documentation step flips AVL rows and closes notes on a pass only (S8).
- The stale mu-plugin wording in this record is fixed (S9).

## Seventh post-review revision (create-next-tasks sixth re-review, REQUEST_CHANGES: fix all)

The last avoidable wasted round is closed (T1). The documentation precondition now judges by the latest non-Routing evaluator result. The evaluator's mis-dispatch rule names four states (T2), and routes the unchanged-work-after-a-pass state to documentation with `next_step: documentation`. Verification mode no longer treats the generator's nothing-to-do exit as changed work.

The other fixes:

- The positive spot-check expects `wp_is_file_mod_allowed()` to return true, and the script reports the value instead of asserting it, so one script serves both runs (T3).
- The cleanup sentence above now names both mu-plugins and the directory (T4).
- `index.yaml` comment 2 states the nothing-to-do exception (T5).
