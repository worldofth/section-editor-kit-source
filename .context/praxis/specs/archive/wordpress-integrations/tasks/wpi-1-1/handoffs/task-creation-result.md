# Task Creation Result — wpi-1-1

## Task overview

`wpi-1-1` is the first task of Phase 1 of the `wordpress-integrations` spec. It installs Contact Form 7 (CF7) and Yoast SEO permanently into both Docker WordPress sites by adding two wpackagist entries to `site/composer.json`'s `require` block, running `composer install` so `composer.lock` updates and the plugin payloads land under `site/web/app/plugins/`, and then activating both plugins on the free and premium sites via WP-CLI through the project's `make wp SITE=<site> plugin activate ...` wrapper. The captured `plugin list --status=active` output for both sites is the load-bearing validation surface.

The task matters because every subsequent phase of this spec assumes CF7 and Yoast are installed and active in the development environment. Phase 3's shortcode pass-through verification needs CF7 in the admin to test against; Phase 4's Yoast integration needs Yoast active to feature-detect and register against; Phase 6's premium shortcode field uses CF7 as its reference shortcode in the browser test. Without Phase 1's permanent install via composer, the environment is reproducible only via manual admin-install steps — which neither the project's docker provisioning nor a fresh-clone setup would carry forward.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md`. The task is a small surgical edit to a JSON config file plus a sequence of CLI invocations against the project's Docker sites; the `general.md` template's framing (TypeScript utilities, configuration files, build scripts, backend code) covers this shape well. The Sections-To-TOUCH and Sections-NOT-To-TOUCH discipline from `praxis-route-update.md` (referenced via `skill-implementation.md` parent) is adapted to the `composer.json` context: the `require` block is the only field to touch; `name`, `type`, `license`, `repositories`, `php` constraint, `composer/installers`, `roots/*` entries, `allow-plugins`, `installer-paths`, and `scripts` are all preserved verbatim. This discipline gives the evaluator a concrete checklist for surgical-diff scope-containment.

The evaluator prompt adapts `templates/evaluator/prompt-markdown-only.md`. The task's `validations` array is empty because the deliverable is configuration JSON plus a lockfile plus CLI-invocation evidence; no automated check (type-check, lint, test, build) applies. Phase S (Structural Verification) carries six sub-checks tuned to this task: diff scope, two new require entries with version-constraint shape, well-formed JSON, composer.lock entries with resolved versions in-range, plugin payloads on disk, both sites showing both plugins active. Phase P (Pattern-Parity) verifies the surrounding `composer.json` content is byte-identical to its pre-edit form — the deliberate pre-edit Bedrock template ships of this file is the parity-baseline. Phase Po (Portability Grep) is skipped under the codified default-skip rationale for project-bound infrastructure: `composer.json` carries this project's Bedrock-template identity, and the `make wp SITE=<site>` invocations name this project's specific Docker sites; portability is not a goal for this deliverable. Phase Q (Qualitative Review) covers five dimensions — version pins match the spec's caret constraints, the `allow-plugins` block is unchanged, the `installer-paths` route is unchanged, the activation evidence matches the live `plugin list` output (a fabrication catch), and the plugin payloads remain gitignored.

The documentation prompt adapts `templates/documentation/standard.md`. No deviation is expected for a deterministic composer edit + CLI activation; if composer prompts about `allow-plugins` during install, that surfaces as a deviation in the generator handoff and the documentation step records it. Step 3a (Assumption Validation Log audit) leaves every row untouched — this task's evidence does not bear on any assumption row (A1, A3-A7 are downstream-phase surfaces; A2 was already invalidated at plan-time). Step 3b (deviation meta-counter) is wired against the `meta.deviation_tracking` block present in `tasks/index.yaml`.

## Validations rationale

The task's `validations` array is `[]`. No TypeScript source code, no PHP source code, no test suite, no build artefact is touched. The deliverable is configuration JSON plus a regenerated lockfile plus CLI invocations against the development environment.

`type-check`, `lint`, `test`, `build` — none apply. There is no TypeScript and no source-code change.

`php-test` — does not apply. The PHPUnit suite tests the wp-component-editor plugin code, not the wpackagist plugin installs. Running `make test` after this task would verify the existing tests still pass (which they will, since no plugin code was touched), but it adds no signal beyond what `git status` already shows.

`build:free`, `build:premium` — do not apply. No JS source change; no Vite re-bundle is needed.

`browser` — does not apply mechanically. The plugins' admin UIs are visible after activation, but the spec's browser-test gate for Phase 1 is the agent-browser walk under wpi-1-review (and is not coded as a `validations: [browser]` entry on this implementation task). The `make wp plugin list --status=active` output is the structural validation here; the in-admin UI confirmation is reserved for the phase-review appendices.

Verification therefore runs through the markdown-only evaluator's phase set, with the six S-phase greps, the JSON-validity check, and the live `make wp plugin list` invocations against both Docker sites as the structural backstop.

## Prompt design choices

The generator prompt is optimised for two failure modes:

1. **Trailing-comma drift inside `composer.json`'s `require` block.** JSON requires the previous entry to end with a `,` once new entries are appended; the prompt's "What to Add" section names this requirement explicitly and the evaluator's S3 JSON-parse check catches the case where the generator forgot. The prompt also discourages bundling the addition into a multi-line replacement that risks pulling in surrounding context.

2. **Version-pin drift away from the spec's caret constraints.** The spec deliberately pins `^6.1` for CF7 to avoid 6.2's PHP 8.3+ requirement on this PHP 8.2 stack, and `^27.6` for Yoast SEO to match the spec's stated minimum. The prompt names both constraints verbatim, the evaluator's S2 greps verify the literal `^6.1` and `^27.6` shapes, and the evaluator's S4 sub-check verifies the lockfile's resolved CF7 version stays within `6.1.*`. A deviation here would be a real risk to the spec's downstream PHP-version-compatibility assumption.

The Boundaries section explicitly lists what the generator MUST NOT touch: `docker/README.md` (which is wpi-1-2's deliverable), `composer.json`'s `repositories` / `installer-paths` / `php` constraint / other top-level fields, and any staging or committing. This containment is the defence against scope creep.

The Predecessor Output section is brief — wpi-1-1 is Phase 1's first task and has no predecessors. But the section names wpi-1-2 (the downstream task in the same phase) as a consumer of wpi-1-1's handoff and instructs the generator to be specific about composer.json line ranges, composer.lock entries, and verbatim WP-CLI command output. wpi-1-2's generator prompt will include a corresponding instruction to read wpi-1-1's generator-result handoff at runtime.

The evaluator prompt's Phase Po (Portability Grep) is explicitly skipped with a documented exemption rationale rather than left to per-task judgement. This follows the codified default-skip-with-rationale pattern established at nine-consecutive recurrence under `audit-route` and propagated into `evaluator/prompt-markdown-only.md` and `evaluator/sweep-verification.md`. The exemption claim is: "composer.json carries this project's Bedrock-template identity (name `roots/bedrock`, project-specific `repositories` block, `installer-paths` map); the wpackagist plugin slugs are upstream-canonical package names not project-specific identifiers; the `make wp SITE=<site>` invocations target this project's Docker sites by name; portability across projects is not a goal for this deliverable."

Context files placed in the task folder: none. The live `site/composer.json` is the canonical pre-edit baseline; embedding a copy as static context would either duplicate it (risking drift) or have to be regenerated at task-creation time. The generator reads the live file at runtime, which is the right ground-truth source. The `docker/README.md` WP-CLI patterns are referenced by file:line in the generator prompt's "Context to Read First" section; embedding a copy as static context would duplicate live documentation. `.context/praxis/config/commands.json` is similarly referenced rather than copied.

## Concerns and risks

The principal risk is a composer-time `allow-plugins` prompt. Composer 2.x may prompt about new plugin packages even when those packages are conventional WordPress plugins routed by `composer/installers`. The project's existing `allow-plugins` block at `site/composer.json:51-54` lists `composer/installers` and `roots/wordpress-core-installer`; neither CF7 nor Yoast SEO is a composer plugin in the `allow-plugins` sense, so a prompt would be unexpected. The generator's prompt instructs them to abort and report rather than blindly answer `y` — a silent acceptance could land an unwanted entry in `allow-plugins`. The evaluator's Q2 check catches an unauthorised `allow-plugins` mutation.

A secondary risk is Docker-environment freshness. The `make wp SITE=<site> plugin activate ...` invocations need both Docker sites running. The generator's prompt names `make ps SITE=<site>` as the pre-check and `make up SITE=<site>` as the recovery; the evaluator mirrors this in S6. If a fresh-clone environment has both sites torn down, the generator's bringup adds ~30-60s but is the right action — the alternative (run activations against a non-existent container) would surface as a misleading error.

A tertiary risk is composer's caret-resolution choosing a version higher than expected. CF7's `^6.1` resolves to the highest 6.x release at install time; if upstream ships CF7 6.2 (which would force PHP 8.3+), composer would resolve to it and `composer install` would fail with a PHP-version mismatch. The evaluator's S4 sub-check (`rg -n "version"` against the CF7 packages entry) catches a 6.2 resolution; if it surfaces, the fix is to tighten the constraint (`~6.1.0`) and the generator flags this as a deviation.

Risk overall is low. The composer-driven install pattern is well-trodden in Bedrock projects, the version pins are deliberate, and the WP-CLI activation surface is the project's own well-documented `make wp` wrapper. The Phase 1 review (wpi-1-review) will re-verify the install end-to-end via agent-browser walk through the admin Plugins list, which is the operational catch for anything S6 missed.
