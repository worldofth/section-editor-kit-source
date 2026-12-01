# Task Creation Result — e2e-7.5-1

## Task overview

Task e2e-7.5-1 — "Activate Sage theme on free Docker site (close H1 architectural gap)" — is the first task in Phase 7.5, the chain-coverage gap closure phase that the Phase 7 review surfaced as necessary before the spec's central thesis (assumption A10: kitchen-sink catches a deliberately introduced PHP-WP-React-PHP regression) could be validated. Its concrete deliverable is two-layered: a runtime activation of Sage on the free Docker site via `wp theme activate sage` and a durable `Config::define('WP_DEFAULT_THEME', 'sage');` line added to `site/config/environments/development.php`.

The task exists because the Phase 7 review's H1 finding identified that the free site runs `twentytwentyfive` (a block / FSE theme with no Acorn service container), making `app('view.finder')` uncallable on free regardless of the e2e-7.5-2 mu-plugin singleton fix. Activating Sage on free is the architectural prerequisite that lets every subsequent Phase 7.5 task (singleton fix, global.yaml fixture, Chain 4.3 authoring, audit re-run) operate on a uniform service-container surface across both environments.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` (the catalogue's general-purpose generator template) rather than combining or departing. The task is neither a React-component change, a refactor, an audit, a Playwright spec, a mu-plugin author, nor a praxis-skill author — none of the specialised generator templates fit. `general.md`'s discipline (default-to-action, surgical edits, minimal scope, fix-all-errors discipline, predecessor handoff runtime-read) covers everything this task needs once the task-specific guidance is layered on top.

The task-specific guidance lives in two places: in the prompt body (the two-layer activation contract, the three-check verification protocol, the explicit out-of-scope list) and in the static context file `generator/sage-activation-notes.md` (the H1 finding text, the existing E2E-conditional pattern that must be preserved, the `wce_free_php_cli` invocation shape). Splitting it this way keeps the prompt itself short and focused while making the load-bearing context (especially the "do not clobber the e2e-6-1 conditional" directive) prominent and rereadable.

The evaluator prompt adapts `evaluator/prompt.md`, stripping Phase 1 (mechanical checks) entirely because the task's `validations` array is `[browser]` only, and substituting Phase 2's full agent-browser scenario flow with a six-probe runtime verification protocol plus an optional admin smoke test. Phase 3's qualitative review is tuned to the task's narrow domain — checking that the development.php edit is additive, conventional, and quote-consistent.

The documentation prompt is `documentation/standard.md` straightforwardly. The task is well-specified, the generator's latitude is bounded, and no deviation variant is needed unless the generator surfaces one.

## Validations rationale

The task's `validations` array is `[browser]` per the global tasks index entry. The choice rationale:

- **`type-check` excluded**: no TypeScript files modified. The task's only source-tree edit is a single PHP `Config::define(...)` line.
- **`lint` excluded**: no JS or TS lint coverage applies; PHP linting is not part of this project's `commands.json`.
- **`test` excluded**: no Vitest or unit tests touch theme-activation state.
- **`build` excluded**: no plugin or React bundle is rebuilt; Sage's own `npm run build` is not part of the task scope (its public/ artefacts already exist).
- **`browser` included**: the deliverable's correctness is verified by runtime probes — `wp theme list --status=active`, `wp eval 'function_exists("app")'`, `wp eval 'app("view.finder")'`, and an admin-page navigation. These are operational verifications, not unit-test verifications, and the `browser` validation slot is the right home for them.
- **`php-test` excluded**: no PHPUnit tests cover theme activation; running `make test` would re-run the full free + premium PHPUnit suites with no signal relevant to this task.

The validation choice was confirmed against `.context/praxis/config/commands.json`. The `browser` slot has no specific command in commands.json; the evaluator's Phase 2 protocol describes the six-probe verification shape directly.

## Prompt design choices

The generator prompt is optimised for two failure modes that cost iterations on similar tasks: (1) clobbering the existing E2E-conditional `WP_DEBUG_DISPLAY` block in development.php while adding `WP_DEFAULT_THEME` (the "naive overwrite" failure), and (2) treating the runtime activation and the durable config edit as alternatives rather than both being required (the "single-layer activation" failure). The prompt addresses (1) via the explicit boundary in the static context file and a directive in the prompt body; it addresses (2) via the explicit "two-layer activation contract" section.

The static context file `generator/sage-activation-notes.md` was chosen because the H1 finding text, the e2e-6-1 deviation rationale, and the `wce_free_php_cli` invocation shape are all load-bearing details the agent could not infer from the prompt body alone or from reading the project files cold. Inlining them into the prompt would bloat it; pointing at them via a structured static context file keeps the prompt scannable and the context rereadable in iter-N+1 if the task retries.

A predecessor-output section is included even though the task's index `dependencies` array is empty (Phase 7.5's first task has no Phase 7.5 predecessors). The section cites e2e-6-1 deviation 5 (the conditional WP_DEBUG_DISPLAY pattern) and Phase 7 review's H1 finding as the load-bearing predecessor signals, plus references the kitchen-sink spec and mu-plugin file shapes informationally so the generator does not accidentally start modifying them.

The lessons section names `docker-runner-env-var-propagation-is-three-layers` (weight 3) per the index. Its application to this task is informational rather than mutative — the WCE_E2E_FIXTURES propagation chain already exists; the task verifies the chain is unaffected by the site restart needed for theme activation, protecting against accidentally regressing the e2e-3-review H1 fix.

## Concerns and risks

**Acorn boot dependency**. The verification protocol assumes Sage's `vendor/` (Composer dependencies) and `public/` (Vite build artefacts) are populated, so Acorn's `ThemeServiceProvider` boots successfully on activation. Both directories are present at task-creation time per the static context file's "Current state" section. If for some reason a future container rebuild has Sage in a fresh-checkout state without `composer install` having been run, `function_exists('app')` will return missing despite `wp theme activate sage` succeeding. The prompt and notes file both flag this gotcha; the generator is empowered to surface it as a finding rather than silently running `composer install` (which would expand scope unilaterally).

**Database vs config persistence**. WordPress's active theme lives in two database options (`template` and `stylesheet`), which `wp theme activate` writes. `Config::define('WP_DEFAULT_THEME', 'sage')` is a Bedrock fallback used when the database doesn't already have those options set. A future `wp option delete template` (unlikely but possible during database resets) would fall back to the config value. The task accomplishes both layers; the verification protocol checks both.

**E2E-conditional preservation**. The single largest risk is the generator removing the `WP_DEBUG_DISPLAY` conditional block as "dead code" because Sage doesn't emit the deprecation warnings that motivated the conditional in the first place. The notes file and prompt body both explicitly forbid this; the evaluator's Probe 5 is a non-negotiable regression check that catches it. Even with all three guards, this remains the highest-probability iteration trigger.

**Browser-validation tooling**. The task uses `[browser]` validation but the runtime probes are mostly `docker exec` + `wp eval` rather than agent-browser scenarios. The evaluator's optional admin smoke test is the only true browser-driven probe. If `agent-browser` is unavailable or misbehaves, the evaluator can validate the architectural goal via Probes 1–6 alone; the prompt explicitly allows this fallback. This makes the task less browser-tooling-dependent than its `browser` validation slot suggests.

**Scope-containment risk on retry**. If the generator iterates because of, say, an incorrect quote style on the `WP_DEFAULT_THEME` line, there is a temptation on iter-2 to also "fix" things observed peripherally (e.g., reformat development.php, add comments, tidy up imports). The prompt's boundaries section and the evaluator's Phase 3 qualitative review (no unrelated edits) jointly constrain this.
