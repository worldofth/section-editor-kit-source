# Task Creation Result — wpi-4-1

## Task overview

`wpi-4-1` is Phase 4's first implementation task in the `wordpress-integrations` spec. It scaffolds the Yoast SEO integration with four narrow deliverables:

1. A new Vite entry `yoastIntegration: 'src/integrations/yoast/index.ts'`, registered UNCONDITIONALLY in `rollupOptions.input` (free-build target; not gated on `!isFreeBuild()`).
2. A no-op TypeScript skeleton module at `src/integrations/yoast/index.ts` that feature-detects `window.YoastSEO?.app?.registerPlugin` at module load and registers a no-op handler on the `YoastSEO:ready` jQuery event. The IIFE is wrapped in try/catch so any defensive-coding failure cannot throw into the editor host.
3. A new `AssetLoader::enqueueYoastIntegration` method (free plugin) modeled on the existing `enqueue()` method. It reads the Vite manifest, bails when `defined('WPSEO_VERSION')` is false, emits an admin notice when Yoast is older than 24.6, and enqueues the script with version `null` (ESM module identity), dependency `['wp-api-fetch']`, and the handle `wce-yoast-integration` (or another `wce-` prefixed handle the generator chooses).
4. Wiring in `wp-component-editor.php`: a call to the new enqueue method inside the `admin_enqueue_scripts` callback gated on `$screen->base === 'post'` (skipping config-editor screens), plus an extension of the `script_loader_tag` filter at lines 149–162 to also match the new handle.

The expanded Yoast bridge logic — `registerPlugin`, `registerModification('content', ...)`, debounced fetch from `/wce/v1/render-content/{postId}`, and the dual-path browser test — is intentionally deferred to `wpi-4-2`. The task split keeps `wpi-4-1` to a well-specified scaffold with low deviation expectation and front-loads the JS-level Yoast bridge complexity into `wpi-4-2` where the lessons `module-store-subscribe-before-publish-effect-ordering` and `wp-apifetch-parse-false-rejects` are prescribed.

The task's `dependencies` array is `[wpi-2-2, wpi-1-2]`:

- `wpi-2-2` is the REST route `POST /wce/v1/render-content/{postId}` (verified-present at task-creation time; not consumed by this task, but `wpi-4-2` consumes it).
- `wpi-1-2` is the docker/README.md update documenting the Bedrock plugin install + WP-CLI activation flow.

Transitively `wpi-1-1` (the actual composer install of CF7 and Yoast SEO) is required — without Yoast active, the AssetLoader gate would never trigger and the bundle would never load. Both predecessors PASSed cleanly with no remediation cycles.

The spec's Architecture Overview names the Yoast integration as a **defensive boundary**: "The free build cannot fail if Yoast is absent or changes shape. Every API call into `YoastSEO.app` is wrapped in `try/catch` and gated on capability detection." The scaffold-level instantiation of that posture lives in `wpi-4-1` (the AssetLoader Yoast-active gate, the admin notice for older versions, the skeleton's try/catch wrap); the runtime-API-call instantiation lives in `wpi-4-2`.

## Template catalogue patterns referenced

### Generator: combining `templates/generator/general.md` + `templates/generator/integration-sites.md` (static context)

The generator prompt uses `general.md` as the base because the deliverable is a mixed TS scaffold + PHP enqueue + Vite multi-entry edit with no React component or refactor scope. The `react-component.md` template would carry React-component-specific guidance that does not apply here (no JSX, no hooks, no portal-container concerns). `refactor.md` does not apply because no old code is being replaced — every touchpoint adds new behaviour.

The static-context file `generator/integration-sites.md` is the canonical worked example pattern from `ifm-4-2` (per `composition-diagram.md`). It enumerates the four touchpoints with file:line precision, per-site failure-mode callouts, and a summary table. Without it, the generator's first action is "where do I edit?" and the discovery cost is non-trivial across four files spanning Vite/TS/PHP/filter boundaries. With it, the discovery cost is zero — the generator reads the static context, then proceeds directly to runtime-reading the live files.

The static-context file `generator/predecessor-output.md` carries:

- The verified runtime state from `wpi-1-1` + `wpi-1-2` (both CF7 and Yoast active on both docker sites; the AssetLoader gate must also handle the Yoast-deactivated case for `wpi-4-2`'s dual-path browser test).
- The `wpi-2-2` REST route shape (not consumed by this task but verified-present for `wpi-4-2`).
- The constructor signatures of `RestController` and `SectionRenderService` (informational; the wpi-4-1 generator does not modify either class, but the wpi-4-2 generator will reference them).
- The runtime-read protocol for the four target files.

Adaptations beyond the base templates:

- **Build-step rule explicit** — the prompt names `npm run build:free` as required before the browser validation. Without it, the AssetLoader's manifest lookup misses the new entry and the bundle does not enqueue.
- **ESM filter mirror gotcha front-loaded** — the integration-sites file and the prompt's section (4) both flag the `script_loader_tag` extension as non-negotiable. The wp-component-editor codebase has burned iterations on this pattern in earlier specs; front-loading it pre-empts the failure mode.
- **Boundaries section explicit about wpi-4-2 deferrals** — the prompt names what NOT to build (registerPlugin, registerModification, debounce, fetch). Without this, the generator might bundle the full bridge into wpi-4-1 and invalidate the task split.
- **Working-directory placeholder** substituted with the literal `/data/projects/wp-component-editor/` across the prompt.

### Evaluator: adapting `templates/evaluator/prompt.md` (general evaluator)

The evaluator uses the general `evaluator/prompt.md` because validations are `[type-check, lint, php-test, build:free, browser]`. The `php-evaluator.md` template would be wrong-shaped (it carries Docker preflight + `make test` discipline that partially applies but is not the primary surface; the JS-side TS + lint + build checks are equally load-bearing).

Adaptations beyond the general evaluator:

- **Phase 1 strips `test`, `build:premium`, `lint-config`** — the validations array does not include them; they are not gates for this task.
- **Phase 2 browser dimension is dual-state** — Path A (Yoast active, bundle enqueues) + Path B (Yoast deactivated, bundle does NOT enqueue). The state mutation (`make wp SITE=free plugin deactivate wordpress-seo`) must be restored before handoff.
- **Phase 3 includes six dimensions** — Vite entry unconditionality, AssetLoader screen-and-Yoast gate, wp-component-editor.php wiring, skeleton module discipline (boundary check — no registerPlugin/registerModification/fetch), predecessor reality (handle-name consistency), lessons enumeration discipline.
- **Fallback path** per `browser-crash-fallback-via-analysis` — the evaluator names the cURL + WP-CLI fallback explicitly. If agent-browser crashes, evidence-grounded verdicts are valid; restore Yoast active before handoff.
- **Working-directory placeholder** substituted with the literal `/data/projects/wp-component-editor/`.

### Documentation: adapting `templates/documentation/standard.md`

The documentation prompt uses `standard.md` because the deliverable is well-specified with low deviation expectation. The task is a scaffold pass — the generator's authoring latitude is bounded by the four-touchpoint inventory. `deviation.md` would be wrong-shaped (it presumes significant authoring choices that could land differently than planned; the wpi-4-1 scaffold does not have that latitude).

Adaptations beyond `standard.md`:

- **Diagram update assessment** — `wpi-4-1` affects `architecture/overall-architecture.md` per the spec's Diagram Impact section. The documentation prompt directs the agent to read the diagram and assess whether the scaffold-level change is visible at the diagram's abstraction level; if the diagram only shows top-level subsystems, the update may be deferred to `wpi-4-2` where the visible runtime path (Yoast plugin handle + render-content fetch edge) becomes diagram-relevant.
- **Phase 4 progress signalling** — after `wpi-4-1` passes, `wpi-4-2` is the next pending task. The documentation prompt explicitly says so.
- **Pre-baked commit message** — the documentation prompt includes a complete commit message body for the passed case, naming the four touchpoints and the deferral to `wpi-4-2`.
- **Working-directory placeholder** substituted with the literal `/data/projects/wp-component-editor/`.

## Validations rationale

The task's `validations` array is `[type-check, lint, php-test, build:free, browser]`.

- `type-check` — applies. The new TypeScript skeleton module must type-check; the new global `window.YoastSEO` declaration is an `index.ts`-level concern.
- `lint` — applies. ESLint pass over the new `.ts` file.
- `php-test` — applies. `make test` runs both free and premium PHP suites; the new `AssetLoader::enqueueYoastIntegration` method is PHP runtime code.
- `build:free` — applies. The free build must succeed AND produce the `yoastIntegration` entry in the dist manifest. The browser validation depends on the manifest lookup, which depends on the build.
- `browser` — applies. The dual-state agent-browser scenario IS the spec's Phase 4 acceptance criterion's gate: "with Yoast deactivated, the editor loads without JS errors and behaves identically to before this spec landed".

Validations NOT in scope:

- `test` (Vitest) — no React or JS-runtime logic that warrants unit-test coverage. The skeleton's behaviour (feature-detect + no-op ready listener) is trivial. wpi-4-2 introduces logic worth unit-testing.
- `build:premium` — the Yoast entry is free-build-only-relevant. The premium AssetLoader's dequeue-and-rebind pattern for the main editor handle does NOT extend to the Yoast handle automatically; cross-build handling is a wpi-4-2 concern if it surfaces.
- `lint-config` — no YAML config changes.

`.context/praxis/config/commands.json` confirms the validation commands and the docker-site URLs for the agent-browser scenario.

## Prompt design choices

The generator prompt is optimised for five failure modes:

1. **Vite entry gated incorrectly** — placing the entry inside the `!isFreeBuild() && {...}` spread would tree-shake it from the free dist and break the spec's Phase 4 requirement. The prompt's section (1) names UNCONDITIONAL placement; the integration-sites file's section 1 reinforces it; the evaluator's Phase 3 dimension 3.1 checks for the violation.

2. **AssetLoader gate too permissive** — enqueuing on any admin page (no `$screen->base === 'post'` check) or without the `defined('WPSEO_VERSION')` gate would load the bundle on screens where Yoast is not present, wasting bandwidth and potentially leaking integration code into unexpected admin surfaces. The prompt's section (3) lists each gate condition; the evaluator's Phase 3 dimension 3.2 checks each one.

3. **ESM filter mirror skipped** — without extending the `script_loader_tag` filter to the new handle, the bundle loads as a classic script and silently fails to parse `import` statements. The prompt's section (4)(b) calls this non-negotiable; the integration-sites file's section 4 flags it as a known wp-component-editor gotcha; the evaluator's Phase 3 dimension 3.3 confirms the extension.

4. **Skeleton overflow into wpi-4-2 scope** — bundling `registerPlugin`, `registerModification`, debounce, or fetch into the skeleton would invalidate the phase's task split. The prompt's Boundaries section enumerates the forbidden behaviours; the evaluator's Phase 3 dimension 3.4 flags any boundary violation as a fail-eligible boundary breach.

5. **Lessons enumeration drift** — the task's `lessons` array is empty. A generator who opens the Lessons Applied section with "No lessons were prescribed" (the deprecated phrasing that masks the empty-array audit per the `general.md` template's enumeration discipline) creates an audit gap. The prompt's Output Format section requires the explicit statement "The lessons array is empty; no prescribed lessons applied." The evaluator's Phase 3 dimension 3.6 checks the phrasing.

The Predecessor Output section is the load-bearing handshake — the runtime-read protocol confirms the four target files have not drifted from the briefing's line numbers, and the REST route shape from `wpi-2-2` is verified-present even though wpi-4-1 does not consume it.

Static context files placed in the task folder:

- `generator/integration-sites.md` — the four touchpoints, file:line precision, per-site failure modes, summary table.
- `generator/predecessor-output.md` — verified runtime state from Phases 1 and 2, REST route shape (informational), runtime-read protocol.

No evaluator-side static context files. The evaluator reads the generator's handoff and the live state of the four target files directly.

## Concerns and risks

The principal risk is **ESM filter mirror skip**. The wp-component-editor codebase relies on the `script_loader_tag` closure at wp-component-editor.php:149–162 to inject `type="module"` and strip `?ver=` from script URLs. The new `wce-yoast-integration` handle must be added to that closure's match list (either by widening the handle check to an OR or by registering a sibling filter). Without it, the bundle loads as a classic script; its `import` statements fail to parse; the browser silently ignores the script and Yoast integration does not work. The signal at the network panel is "script loaded with 200 OK" — there is no clear runtime error. The mitigation: the prompt's section (4)(b) is explicit, the integration-sites file's section 4 flags it, and the evaluator's Phase 3 dimension 3.3 confirms the extension.

A secondary risk is **AssetLoader manifest lookup before build**. If the generator forgets to run `npm run build:free` after editing `vite.config.ts` and creating `src/integrations/yoast/index.ts`, the manifest does not contain the new entry. The AssetLoader bails (returns early) and the bundle never enqueues. The browser test fails with no clear root-cause signal — the AssetLoader silently exits, so there is nothing to inspect in the DOM. The mitigation: the prompt's "Build step before browser validation" rule names `npm run build:free` as required; the evaluator's Phase 1 build check confirms the manifest contains the new entry via `jq` extraction; the generator's handoff includes the build verification.

A tertiary risk is **AssetLoader gate's `version_compare` direction**. `version_compare(WPSEO_VERSION, '24.6', '<')` returns true when WPSEO_VERSION is less than 24.6 (e.g., '24.5'). A flipped comparison (`'>'` instead of `'<'`) would emit the upgrade notice when Yoast is ≥24.6 — exactly backwards. The mitigation: the prompt's section (3) explicitly names "less than 24.6"; the evaluator's Phase 3 dimension 3.2 reads the condition direction; the test environment has Yoast 27.6 installed, so any flipped comparison would fire the admin notice in the browser test and surface immediately.

A quaternary risk is **handle-name drift between AssetLoader.php and the script_loader_tag filter**. If the generator chooses a different handle in the two places (e.g., `wce-yoast-integration` in AssetLoader, `wce-yoast` in the filter), the ESM tag is not injected on the actual enqueued handle. The mitigation: the prompt's Output Format section requires the generator to record the handle name explicitly; the evaluator's Phase 3 dimension 3.5 cross-references the handle across both files; the generator's handoff is the single source of truth for the chosen handle.

A quinary risk is **wp-component-editor.php's admin_enqueue_scripts callback closure structure**. The existing callback (lines 115–142) has a multi-branch structure (config-editor screen, post-edit screen with hasConfig gate). The Yoast enqueue must be wired such that it runs on post-edit screens regardless of hasConfig — Yoast applies to any post-edit screen. A generator who places the call inside the `hasConfig($postType)` branch would gate Yoast integration on the config presence, which is wrong. The mitigation: the prompt's section (4)(a) explicitly says "must run independently of the hasConfig gate"; the integration-sites file's section 4 reinforces it; the evaluator's Phase 3 dimension 3.3 confirms the placement.

Risk overall is low-to-moderate. The deliverables are mechanically well-specified (four touchpoints with file:line precision); the lessons array is empty (no behaviour-specific lessons to apply); the deviation expectation is low (the only landed deviation should be a deliberate handle-name choice if it differs from `wce-yoast-integration`). The phase review (`wpi-4-review`) does the architectural sanity-check at the boundary.
