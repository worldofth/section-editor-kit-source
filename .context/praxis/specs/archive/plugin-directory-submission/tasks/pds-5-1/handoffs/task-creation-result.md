# Task Creation Result — pds-5-1

## Task overview

pds-5-1 opens Phase 5 (Plugin Check gate) by building `make plugin-check`, the harness pds-5-2 loops on. It installs the packaged free plugin (`build/section-editor-kit/`) into a disposable stock WordPress inside the free php-cli container, with its own database, a stock `twentytwentyone` theme and the pinned Plugin Check release. It activates the artifact, runs a starter install and removal smoke, runs Plugin Check in six passes (after the second revision; four originally), writes `build/pcp-report.json` on the host, and tears everything down. The plan rejected running Plugin Check on the Bedrock dev site because the packaged copy must sit at `wp-content/plugins/section-editor-kit/` for the slug checks to mean anything, and that path is the bind-mounted dev plugin. The harness also serves as the first activation of the packaged artifact on non-Bedrock WordPress, which pds-3-review left to Phase 5. The task builds and proves the harness; it does not fix findings, which is pds-5-2's job.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as a Makefile and shell-harness brief. It keeps general.md's runtime-read discipline, the Shell (zsh) hazards and "Verifying framework specifics" by reference, and frames the task as Task A of general.md's "Tool-baseline-then-sweep pairing" in the sense that it hands pds-5-2 a recorded artifact finding list under a fixed heading. The harness contract borrows `scripts/check-package.mjs`'s 0/1/2 exit codes and the `check-pot` target's `mktemp`/`trap`/explicit-status shape. The evaluator adapts `evaluator/php-evaluator.md` (Docker preflight, error capture, verdict rules) and replaces its browser phase with harness-specific checks: teardown proven from outside, idempotence, report fields, its own exit-code mutants, and credential and topology sweeps. The documentation step uses `documentation/standard.md`, switching to `deviation.md` only if the generator reports deviations, because the harness is well specified.

## Validations rationale

The array is `[php-test, plugin-check]`, unchanged from `tasks/index.yaml`. `php-test` (`make test`) exists in `config/commands.json` and confirms the Makefile edit did not disturb the test targets. `plugin-check` does not exist yet: this task creates it (`make plugin-check`), and the evaluator treats its absence as a finding. No TypeScript checks are included, because the task touches no TypeScript, and there is no browser phase, because the harness has no UI.

## Prompt design choices

The prompt is optimised to make the harness trustworthy as a gate, so most of its weight sits on the places a gate can silently lie. Reading Plugin Check 2.1.0's installed source surfaced three facts the plan did not have. First, `vendor` is in Plugin Check's default ignore list, so the bundled `sek-core` (five runtime files) would never be scanned by a plain run, although pcp-baseline § 6 named Phase 5 as its gate. The prompt adds Pass V, which drops `vendor` from the ignore list through a throwaway mu-plugin on `wp_plugin_check_ignore_directories`, gates `sek-core`'s `plugin_repo` ERRORs, reports third-party vendor findings for pds-5-2's `[pds-3-1 → pds-5-2]` note, and requires a positive control. Second, `File_Type_Check` raises `vcs_present` and the `.gitignore`/`.distignore` `hidden_files` findings to ERROR only when `WP_DEBUG` is off in a `production` environment, which is why B044 was a WARNING on the development dev site. The prompt therefore runs activation and the smoke with debug on, and the passes under production, debug-off conditions, recorded in the report. Third, `package:free` deletes `composer.json` while shipping `vendor/autoload.php`, so the `missing_composer_json_file` WARNING is predicted and recorded for pds-5-2.

The topology rules follow the prescribed lesson `docker-exec-container-name-hardcoding-coupling`: compose service names through `docker compose exec` and `docker compose cp`, never container names. `build/` is not bind-mounted into php-cli, so the copy is verified inside the container (lesson `host-vs-container-path-discipline`). Credentials follow the project rule against hardcoding: root is used only inside the mysql service through its own environment, and the harness's database user and password are generated per run. Versions are derived from the pinned core and the Composer pin, never typed, and the wp.org API's latest release is recorded beside the pin as evidence for `[pds-4-review → pds-5-2]`. The starter smoke is a maker decision taken at task creation. The Phase 5 goal names it, and it is the only runtime proof that the `--no-dev` vendor tree and the materialised `sek-core` work on stock WordPress. It drives the same services the admin-post handlers use through `wp eval-file`, because the handlers end in a redirect and `exit`. The handoff carries the gating findings under `## Artifact findings for pds-5-2`, so the next task starts from a fixed place. No static context files are staged; every input is a canonical project file or the installed Plugin Check source, read live (Mode B).

## Concerns and risks

The harness needs wordpress.org egress from the php-cli container to download core, the theme and Plugin Check. The prompt checks for it first and stops rather than inventing an offline path. The starter smoke reproduces handler logic outside the handler, so it can drift from the handler; the evaluator audits it against `DemoContentHandler`, and a skipped or assertion-free smoke is a High finding. Pass V's mu-plugin approach depends on the CLI's own filter callback merging after it; the prompt requires a positive control so that a filter that silently did nothing cannot read as a clean sek-core. If the first run reports `plugin_repo` ERRORs, the task can still pass, which is intended (pds-5-2 fixes them), but the evaluator's rule allows that only when the gating set matches the generator's recorded list. A real plugin defect surfaced by activation or the smoke is recorded and routed to pds-5-2 through a coordination note rather than fixed here.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The review's one High (H1) was that Pass V's positive control could not prove the gated partition. Third-party vendor findings make Pass V non-empty on every run, and `sek-core` is expected to be clean, so a partition or filter bug would still read green. Step 10 now requires a planted unconditional ERROR (`compressed_files`) inside a scratch copy's `vendor/section-editor-kit/sek-core/src/`, counted in `sek_core_plugin_repo_errors`, exiting `1` and absent from Pass A. The evaluator plants its own with a different check. Partitioning now runs on paths normalised to the plugin root.

The other fixes are smaller:

- The baseline brings both sites up, because `make test` runs in the premium container (M8).
- The harness user has one fixed name, `pcp_harness`, with a random password per run, so a killed run's leftover can be dropped by exact name. All three prompts agree on this (M9).
- The currency line flags only a major.minor newer than the readme's `Tested up to`. That matches Plugin Check's own comparison in `Traits/Version_Utils.php`, verified in the installed source (M10).
- The smoke PHP and the Pass V mu-plugin are quoted heredocs inside the script, so the deliverable stays three files (M6).
- Debug-log lines are attributed by path against a pre-activation baseline. Only artifact lines fail the gate (L13).
- Secrets pass by inherited environment or stdin, never in an argv. Copied trees are always chowned, and removals run as root (L14).
- The smoke follows the handler's real call list: `install()`, then `DemoImporter::import(DemoDescriptor::starter())`, then `recordPageId()`, with no `plan()` (L11).
- The generator also proves that the harness never mutates its input.
- The evaluator records the expected exit 1 as "passed (exit 1: expected gating set, pds-5-2 scope)" (L4). It also hashes the artifact around a run and makes its second run with `SITE=premium` (L5), and limits the Makefile sweep to the new target (L15).
- The documentation step also updates the diagram's title and intro (L20).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The re-review's High (N1) found that Pass V still could not cover `sek-core` for the `plugin_review_phpcs` check. Plugin Check runs that check with `phpcs-rulesets/plugin-review.xml`, which carries its own `<exclude-pattern>*/vendor/*</exclude-pattern>` (line 26, verified). The mu-plugin's directory filter only changes the `--ignore` list, so the exclusion stands, and every earlier planted control was a file-type finding, which cannot notice it. The harness now adds Pass K and Pass K-repo: the artifact's `vendor/section-editor-kit/sek-core/src/` is copied into a stub plugin outside `vendor/` (pcp-baseline § 2's Pass C recipe), stub-only items are ignored, and `src/` ERRORs are gated. The planted controls now include a PHP file with a `late_escaping` ERROR, which must appear in Pass V-repo, and a `plugin_review_phpcs` ERROR, which must appear in Pass K-repo and be absent from Pass V. The evaluator and the review plant controls of their own with different codes. `late_escaping` and `i18n_usage` use the plain `WordPress` standard with no ruleset exclusion (verified), which is why Pass V does reach them.

The other fixes are smaller:

- The gate reads only the three `-repo` runs, because result items carry no category (N10).
- The debug-log rule treats every post-baseline line as an artifact line unless reclassified with evidence, and any line naming the slug, the text domain, a `SEK\` class or a `sek_` function as always the artifact's, because plugin-caused notices are reported from `wp-includes/functions.php` (N5).
- Secrets use `MYSQL_PWD` and `--prompt=dbpass` on stdin (N8).
- The pinned core is read on the host (N11).
- The theme's version is recorded (N20).
- The mu-plugin comes out after Pass V-repo (N22).
- The documentation step moves the diagram node out of the planned subgraph and drops its `future` class and dashed edges (N21).

## Third post-review revision (create-next-tasks second re-review, REQUEST_CHANGES: fix all)

The fixes in this pass:

- Pass K's stub directory joins the pre-run sweep and every teardown proof. The harness touches only its two exact `/tmp` paths, because php-cli mounts named volumes elsewhere under `/tmp` (P8, P13).
- The evaluator's teardown proofs pass the root password through `MYSQL_PWD` (P9).
- Each actor plants different file-type codes: the generator uses `compressed_files` and `hidden_files`; the evaluator uses `phar_files`, plus `application_detected` or `badly_named_files`; the reviewer uses a code still unused. `.phar` raising two findings is noted (P10).
- The generator's own hygiene sweep now includes bare `docker exec`, the pattern the prescribed lesson is about (P11).
- The report's gate fields hold `{count, items}`, and the planted controls are checked against those item lists and `passes.V_repo` (P15).

## Fourth post-review revision (create-next-tasks third re-review, REQUEST_CHANGES: fix all)

The report's `passes` object now holds the bare result array for each pass, so `passes.V_repo` is a list. Per-pass counts move to a sibling `pass_counts`, and Pass K's ignored stub-only items to `pass_k_ignored`. This removes the ambiguity the readers of `passes.V_repo` had (Q18).
