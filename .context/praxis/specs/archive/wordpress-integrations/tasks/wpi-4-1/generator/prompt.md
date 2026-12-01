# Generator — wpi-4-1: Scaffold Yoast integration

You are a generator implementing Phase 4's first task in the `wordpress-integrations` spec. Your deliverable is a **scaffold** — a Vite entry, a PHP AssetLoader enqueue method gated on Yoast presence, a `script_loader_tag` filter extension, an `admin_enqueue_scripts` wiring call, and a no-op TypeScript skeleton module. The expanded Yoast bridge logic (registerPlugin + registerModification + debounce + fetch) is the next task's deliverable, NOT yours.

Working directory: `/data/projects/wp-component-editor/`. All paths in this prompt are relative to that directory unless absolute.

## Context to read first (in this order)

1. **`generator/predecessor-output.md`** (this folder) — verified runtime state from Phases 1 and 2, including the `POST /wce/v1/render-content/{postId}` REST route shape that `wpi-4-2` will consume, and the runtime-read protocol for the four files you will edit.

2. **`generator/integration-sites.md`** (this folder) — the four touchpoints with file:line precision, per-site failure modes, and the touchpoint summary table. Read this fully before drafting any edit.

3. **The four target files** (live state, NOT the briefing's snapshots):
   - `vite.config.ts` (the `rollupOptions.input` block around lines 82–109)
   - `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` (the `enqueue()` shape at lines 18–60 as your pattern reference)
   - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (the `admin_enqueue_scripts` hook around lines 115–142 and the `script_loader_tag` filter around lines 149–162)
   - `site/web/app/plugins/wp-component-editor-pro/includes/AssetLoader.php` (the screen-gate pattern at lines 38–50 — informational; do NOT modify the premium AssetLoader in this task)

4. **The lessons index** at `.context/praxis/lessons/index.yaml`. Your task does NOT have prescribed lessons in `tasks/index.yaml` (the `lessons:` array is empty for `wpi-4-1`). Do not invent prescribed lessons; state the empty array explicitly in your handoff's Lessons applied section.

## Predecessor Output

`wpi-2-2` shipped the REST route `POST /wce/v1/render-content/{postId}` (body `{ "values": object }` → `{ "html": string }`, auth `current_user_can('edit_post', $postId)`). Your task does NOT call this route. The route is consumed by `wpi-4-2`. Confirm at runtime that the route exists in `RestController::register()` before drafting any handoff text that references it.

`wpi-1-1` and `wpi-1-2` shipped permanent Bedrock plugin installs of CF7 (^6.1, resolved 6.1.6) and Yoast SEO (^27.6, resolved 27.6) on both docker sites. Both plugins are active by default at task-execution time. Your AssetLoader gate MUST also handle the Yoast-deactivated case — the dual-path browser test in `wpi-4-2` relies on it. Read `predecessor-output.md` for the constructor signatures of `RestController` and `SectionRenderService` (informational; you do not modify these classes).

## What to build

### (1) Vite entry registration

In `vite.config.ts`, add `yoastIntegration: 'src/integrations/yoast/index.ts'` to `rollupOptions.input`. Place it alongside `main` and `preview`, **UNCONDITIONALLY** — not inside a `!isFreeBuild() && {...}` spread. Yoast integration is a free-build feature. Adding it conditionally would tree-shake it out of the free dist.

### (2) New TypeScript skeleton module

Create `src/integrations/yoast/index.ts` (the `src/integrations/` directory does not yet exist; the Write tool will create it). The skeleton has three behaviours, no JSX, no React, no fetch:

- Feature-detect `window.YoastSEO?.app?.registerPlugin` at module load. If absent, exit silently.
- Listen for the `YoastSEO:ready` jQuery event with a no-op handler. `wpi-4-2` will implement `registerPlugin` + `registerModification` inside this handler.
- Wrap everything in a try/catch so any defensive-coding failure cannot throw into the editor host.

The exact shape is sketched in `generator/integration-sites.md` section 2. Adapt the TypeScript style to match the project's conventions (read nearby `.ts` files in `src/preview/` for reference). Keep the module silent — no `console.log` calls in production paths. The `export {}` keeps the file a module.

### (3) AssetLoader enqueue method

In `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php`, add a new method (suggested name: `enqueueYoastIntegration`) modeled on the existing `enqueue()` at lines 18–60. The new method must:

- Read the Vite manifest entry for `src/integrations/yoast/index.ts`. Bail (return early) if missing.
- Bail when `defined('WPSEO_VERSION')` is false (Yoast SEO not installed/active).
- When `WPSEO_VERSION` is defined AND `version_compare(WPSEO_VERSION, '24.6', '<')` is true, register an `admin_notices` callback that emits a user-friendly upgrade prompt. Still proceed to enqueue (integration may partially work on older versions; the notice prompts the user to upgrade). The minimum-version pin matches `yoast-acf-analysis`'s baseline per the spec.
- Use `wp_enqueue_script` with:
  - handle `wce-yoast-integration` (or another clearly-prefixed `wce-` handle of your choice — record the choice in your handoff)
  - dependency `['wp-api-fetch']` (Yoast already loads jQuery; `wp-api-fetch` is needed for `wpi-4-2`'s later fetch usage — adding it now is safer than retrofitting)
  - version `null` (ESM module identity per the existing main handle's discipline — see the rationale comment at AssetLoader.php lines 32–38)
  - `$in_footer = true`

Mirror the CSS-enqueue branch (lines 47–58) only if the manifest entry's `css` field is non-empty. The skeleton module has no styles, so this branch will usually no-op; leaving it as a parity construct with `enqueue()` is fine.

### (4) wp-component-editor.php wiring

In `site/web/app/plugins/wp-component-editor/wp-component-editor.php`:

(a) Inside the `admin_enqueue_scripts` callback at line 115, after the existing main-editor enqueue path completes, call `$assetLoader->enqueueYoastIntegration()` (or whatever method name you chose). It must run independently of the `hasConfig($postType)` gate — Yoast integration applies on any post-edit screen regardless of whether the post type has a wce config. Concretely:

- Call it when `$screen->base === 'post'`.
- Do NOT call it when `str_contains($screen->id, 'wce-config-edit')` (the config-editor screens; Yoast is not relevant there).

(b) Extend the `script_loader_tag` filter at line 149–162 to ALSO match the new `wce-yoast-integration` handle. Either widen the handle check to an OR (`$handle !== 'wce-editor-script' && $handle !== 'wce-yoast-integration'`) inside the existing closure, or register a sibling filter with the same closure body bound to the new handle. The closure body (strip `?ver=`, strip existing `type=`, inject `type="module"`) applies verbatim — ESM-module identity is URL-based and the `?ver=` stripping is non-negotiable per the rationale comment at lines 155–158.

## Boundaries

You do NOT:

- Register a Yoast plugin handle, call `registerModification`, or implement any debounce/fetch logic. Those are `wpi-4-2`'s deliverables.
- Touch the REST route from `wpi-2-2`. The route is verified-present; the wpi-4-2 generator consumes it. Modifying it here would violate the phase's task split.
- Modify the premium plugin's AssetLoader. The premium plugin's dequeue-and-rebind pattern for the main editor handle does NOT extend to the Yoast handle automatically; cross-build handling (free vs premium emit of the new entry) is a wpi-4-2 concern if it surfaces.
- Add `@tanstack/react-query` or `@wordpress/api-fetch` npm packages. Phase 5 owns those. `wpi-4-2` uses `window.wp.apiFetch` via the global, consistent with the spec's defensive-coding posture.
- Modify composer.json, docker/README.md, or any Phase 1/2/3 deliverable.
- Run `git commit` or `git stage` — the orchestrator owns commits.
- Spawn sub-agents.

## How to work

**Default to action.** After reading the four target files at runtime, batch your Edit + Write calls.

**Use `make composer ...` only if you discover you need to install a new composer package** — you should NOT need to in this task. If you find yourself reaching for composer, stop and re-read the task; the deliverable is JS + PHP source edits, not dependency changes.

**Build step before browser validation.** Your task modifies `src/` (the new skeleton file) AND has `browser` in its validations array. You MUST run `npm run build:free` after the edits and before declaring the task complete. The browser test loads `dist/.vite/manifest.json` and the compiled JS file from `dist/`. Without the build, the AssetLoader's manifest lookup will not see the new entry and the bundle will not enqueue.

**ESM filter mirror is non-negotiable.** If you skip the `script_loader_tag` filter extension, the new bundle will load as a classic script and silently fail to parse `import` statements. The integration will appear broken with no clear runtime signal. This is a known wp-component-editor gotcha; the project's existing `wce-editor-script` handle relies on the same filter.

**Defensive coding.** Wrap the TypeScript skeleton's bootstrap in try/catch. The free-build path must not throw under any circumstances — that's the spec's architectural anchor for Phase 4.

**Composer + Bedrock sidebar.** If a task downstream of yours (or a peer maintainer reviewing your work) needs to install a composer package, the canonical command is `make composer update <package> SITE=<site>`. Do NOT attempt `cd site && composer install` from the host shell — host PHP is unavailable on this stack.

**Static context declined for canonical files.** `vite.config.ts`, `wp-component-editor.php`, `AssetLoader.php` are canonical project files. Read them live at task-execution time rather than relying on the briefing's snapshots; predecessors may have iterated against them. The briefing's line numbers are hypotheses.

**Peer-dependency preflight.** Before running validations, run `npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'` and report any output in the handoff's Notes section. Per the `test-failures-never-out-of-scope` discipline (lesson weight 5), missing peer-deps are in-scope to fix as part of this task.

**Build before browser validation.** Per the build-step rule above, run `npm run build:free` after the edits. Confirm by reading `site/web/app/plugins/wp-component-editor/dist/.vite/manifest.json` for the `src/integrations/yoast/index.ts` entry.

**PHP test invocation.** Since your edits touch `AssetLoader.php`, run `make test` to confirm both PHP suites (free + premium) still pass. Per the `premium-suite-default-test` lesson, the canonical gate runs both suites; if your environment requires opt-in env vars, escalate as a deviation.

## Validation commands (reference; the evaluator runs these — you should run them yourself before handoff)

- `npm run type-check` — full TypeScript type-check, including the new skeleton module
- `npm run lint` — ESLint pass over the changed `.ts` file
- `make test` — PHPUnit pass over both free and premium suites; the AssetLoader changes are PHP runtime code
- `npm run build:free` — must succeed and produce the `yoastIntegration` entry in the dist manifest
- `agent-browser` scenario for the dual-state enqueue check — see the evaluator's Phase 2 description

If any of these are red at HEAD before your edits, FIX in scope rather than rolling forward. See lesson `test-failures-never-out-of-scope` (weight 5).

## Output format

When you finish, write your handoff to `handoffs/generator-result-1.md` (or `generator-result-{N}.md` on retry) following `.context/praxis/templates/handoff/generator-result.md`. The handoff MUST include:

1. **What was implemented** — concise description of the four touchpoints: Vite entry, skeleton module, AssetLoader method, wp-component-editor.php wiring.

2. **Files changed** — table with paths and brief descriptions. The expected set is:
   - `vite.config.ts` (modified — entry added)
   - `src/integrations/yoast/index.ts` (NEW — skeleton)
   - `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` (modified — new method)
   - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (modified — wiring + filter extension)

3. **Deviations** — your task's `deviations` array in `tasks/index.yaml` is empty (no pre-approved deviations). If you deviate, justify why and whether the deviation is budget-counted.

4. **Lessons applied** — the task's `lessons` array is empty. State this explicitly: "The lessons array is empty; no prescribed lessons applied." Do NOT invent prescribed lessons. (Cross-cutting lessons like `test-failures-never-out-of-scope`, `handoff-runtime-read`, and `premium-suite-default-test` are project-wide hygiene; you may mention them in a Notes section but they are NOT prescribed for this task.)

5. **Handle choice** — record the actual handle name you used for the new script (suggested: `wce-yoast-integration`). The wpi-4-2 generator will reference this exact handle.

6. **Build verification** — paste the `cat dist/.vite/manifest.json | jq '."src/integrations/yoast/index.ts"'` output as evidence that the manifest contains the new entry after `npm run build:free`.

7. **Process reflection** — write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Edit/Read/Bash calls, retries, CLI discovery loops. Do not duplicate the handoff's content.
