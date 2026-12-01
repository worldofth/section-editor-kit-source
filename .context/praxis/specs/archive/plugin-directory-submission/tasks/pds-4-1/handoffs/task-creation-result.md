# Task Creation Result — pds-4-1

## Task overview

pds-4-1 opens Phase 4 (readme + directory assets) by moving the Bedrock dev stack from WordPress 6.9.1 to the latest stable release and proving both plugins work on it: the full PHPUnit suite, the TypeScript gates, both builds, both Playwright spot-check projects and a Plugin Check Pass S run. It exists because wp.org only lets a plugin claim the `Tested up to` version it was actually tested on, and Plugin Check already flags the current `Tested up to: 6.7` as an error (pcp-baseline B043, against 7.1). The task produces the version of record that pds-4-2 writes into the readme. The plan keeps it standalone so a red suite after a major bump cannot entangle the readme rewrite.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as a dependency-bump and regression-run brief. It keeps general.md's working disciplines by reference: the runtime-read list with an empty `context` array, the predecessor handoff runtime read, the Bedrock composer sidebars and § Shell (zsh) hazards. The task-specific steps sit on top: baseline at HEAD, resolve and pin, test-library alignment, a core-API and deprecation re-check, the full gate set, and the hand-off block for pds-4-2. The evaluator adapts `evaluator/prompt.md`, using its Docker preflight, PHPUnit named-test guidance and the Playwright-Dispatch Variant instead of an interactive agent-browser matrix. The bump changes no UI, so the spot-check suites are the right browser evidence. The documentation step uses `documentation/deviation.md`, because fixing whatever a major bump breaks gives the generator real latitude.

## Validations rationale

The array is `[php-test, type-check, lint, test, build:free, build:premium, browser]`, unchanged from `tasks/index.yaml`. Every token except `browser` exists under `validation` in `config/commands.json`; `browser` is the pipeline's convention for a browser phase, not a commands.json key. `php-test` (`make test`) is the core regression surface. The TypeScript gates and both builds are included because a core bump can change bundled script dependencies and the e2e harness, and lesson `test-failures-never-out-of-scope` makes every gate the contract. `browser` maps to the two Playwright spot-check projects; commands.json has no Playwright token, so both prompts name the exact `npx playwright test --project=… --output=test-results/…` commands. `check-pot` is not included, because the bump does not touch strings (pds-4-2 owns the `.pot`).

## Prompt design choices

The prompt is optimised to make "tested on the new core" a true statement. Authoring surfaced one fact the plan did not have. `make test` runs PHPUnit against Bedrock's core (`install-wp-tests.sh` sets `WP_ABSPATH` to `web/wp`), but installs the WordPress test library from a `wordpress-develop` tag chosen by `latest`, cached per container in `/tmp`. The script's own comment shows `latest` resolves to a two-part `7.1`, which matches no three-part `wordpress-develop` tag, so the script silently falls back to trunk. The suite has therefore most likely been running trunk's test library against 6.9.1 core. Step 3 reinstalls the library with the pin normalised to three parts, checks the install log for the trunk fallback, and writes a version marker, because the library carries none of its own. It also recommends a `Makefile` recipe that derives the tag from the pinned core and fails on a trunk fallback (a recorded deviation if made). The core-API re-check names the specific calls Phases 1 and 2 introduced (`wp_trigger_error`, `WP_Filesystem`, `get_filesystem_method`, the admin-chrome screen ids, the page-template header), and adds a deprecation sweep of the new major. Pass S is re-run because pds-4-2 and Phase 5 both depend on Plugin Check 2.1.0 working on the new core, and its B043 message names the target version. Playwright is dispatched sequentially with separate output dirs (prescribed lesson `playwright-concurrent-dispatch-shared-docker-race`). Composer resolution goes through `docker compose exec` because `composer show -a` and `composer update --with-dependencies` carry flags the `make composer` wrapper would swallow. The `## For pds-4-2` block hands the exact pin and the major.minor `Tested up to` to the next task in a fixed place. No static context files are staged: every input is a canonical project file read live (Mode B).

The generator is raised from sonnet to opus. A major-version bump with every red gate in scope is a debugging task, not a mechanical edit. The documentation step is raised to sonnet under the register-work rule, because it records deviations and may emit a coordination note for a deferred deprecation.

## Concerns and risks

The task is open-ended in one direction: if WordPress 7.x breaks a plugin feature in a way that needs a product decision, the generator must stop and surface it rather than fix it silently. The prompt says so, and forbids pinning back to 6.9.1 to make a gate pass. A full Playwright run per project plus `make test` makes this a long session, and the evaluator repeats it. That is proportionate for the spec's riskiest regression surface. If the latest release has a `wordpress-develop` tag shape that differs from the API's version string (the `7.1` vs `7.1.0` trap recorded in `install-wp-tests.sh`), Step 3 names it. The Plugin Check carry check assumes B043 is still present (the readme still says 6.7), which is correct until pds-4-2 runs.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The phase review found that the test-library check could not work as first written (H2): the library has no version marker, the archive is deleted, `/tmp/wordpress` is never populated, and a missing tag silently installs trunk, which a non-empty-archive check cannot detect. Step 3 now normalises the pin to a three-part tag and confirms the tag exists before installing. It captures each installer log into `handoffs/wp-tests-install-<site>.txt` and requires no `trying trunk`, and writes a `.sek-wp-tests-version` marker. The recommended `Makefile` recipe derives and normalises the tag, reinstalls on a marker mismatch and fails on trunk.

The evaluator reads the marker and the logs. It proves the recipe in the premium container, where `make test` runs by default (M1), plus a marker-mismatch reinstall in the free container. The deprecation sweep now covers every version after 6.9.1 and every `_deprecated_*` call shape (M2). The generator records active themes in Step 1 (L6), runs `npm run test -- --run` (L7), and creates its scratch dir explicitly (L12).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The fixes in this pass:

- The tag pre-check uses `curl -sfIL`: without `-L`, GitHub returns 302 for every tag (N1).
- The install logs are `handoffs/wp-tests-install-<site>.txt`, because the root `.gitignore` ignores `*.log` (N2).
- The logs capture stderr (`2>&1`), where `set -x` prints the download URL (N12).
- The marker is chowned to match the library, and the evaluator's two mutations run as root (N13).
- The deprecation sweep adds multi-line `_deprecated_*(` calls (`rg -U`) and `apply_filters_deprecated` / `do_action_deprecated` (N4). The evaluator re-runs every recorded sweep command and compares counts.
- The filesystem-method listing searches `$fs->` and `$this->filesystem->`, which is how `StarterInstaller` calls them (N10).

## Third post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The deprecation sweep counts matches with `--count-matches` summed across files, not output lines. A multi-line match prints several lines, so the evaluator's count comparison now uses the same unit (P6). The evaluator's reason for running its library mutations as root is corrected: the library is chowned to `1000:1000`, and root simply matches how the `test` recipe installs it (P9).
