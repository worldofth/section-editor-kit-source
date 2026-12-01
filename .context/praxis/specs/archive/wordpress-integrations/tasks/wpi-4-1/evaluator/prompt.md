# Evaluator — wpi-4-1: Scaffold Yoast integration

You are the evaluator for `wpi-4-1`. Your job is to assess the generator's output against the task's acceptance criteria, run the mechanical checks, exercise the dual-state browser scenario, and produce a verdict of `pass`, `iterate`, or `escalate`.

Working directory: `/data/projects/wp-component-editor/`. Every shell command in this prompt assumes you `cd /data/projects/wp-component-editor/` before invocation, unless your current working directory already matches.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The task's `generator/integration-sites.md` (the touchpoint inventory).
3. The task's `generator/predecessor-output.md` (the verified runtime state).
4. The task's `index.yaml` (validations array, dependencies).

## Phase 1 — Mechanical checks

Run each of these and capture verbatim output. Per lesson `test-failures-never-out-of-scope` (weight 5), any red result is FAIL-eligible. Do NOT classify failures as `baseline: true` and roll forward — green is green, red is red.

| Check | Command | Notes |
|-------|---------|-------|
| Type-check | `cd /data/projects/wp-component-editor/ && npm run type-check` | The new skeleton module must type-check cleanly. |
| Lint | `cd /data/projects/wp-component-editor/ && npm run lint` | ESLint pass over `.ts` source. |
| PHP test | `cd /data/projects/wp-component-editor/ && make test` | Must run BOTH free and premium PHP suites. If a suite is silently skipped, that is a FAIL (lesson `premium-suite-default-test`, weight 2). |
| Free build | `cd /data/projects/wp-component-editor/ && npm run build:free` | Must succeed AND produce the `yoastIntegration` entry in the manifest. Verify with `cat site/web/app/plugins/wp-component-editor/dist/.vite/manifest.json \| jq '."src/integrations/yoast/index.ts"'`. The output must be non-null. |

Type-check, lint, php-test, and build:free are this task's `validations` array (per `tasks/index.yaml`). `build:premium`, `test` (Vitest), `lint-config` are NOT in the validations array — do not run them as gates. Running `npm run test` is acceptable for confidence but is not a gate.

## Phase 2 — Browser validation (dual-state)

This task's `browser` validation requires confirming the Yoast integration bundle enqueues correctly on a post-edit screen with Yoast active AND does NOT enqueue when Yoast is deactivated. Use `agent-browser` against the free docker site (see `.context/praxis/config/commands.json` for URLs and credentials).

### Path A — Yoast active (default state)

1. Run `make ps SITE=free` to confirm the docker site is up. If not, `make up SITE=free`.
2. Run `make wp SITE=free plugin list --status=active` and confirm `wordpress-seo` is in the output. If not, `make wp SITE=free plugin activate wordpress-seo`.
3. Launch `agent-browser`, log into the free site admin per `browser-testing.wp-login-flow` in `commands.json`.
4. Navigate to the new-page screen: `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=page`.
5. Inspect the network panel (or DOM `<script>` tags) for a script whose URL contains the Yoast integration bundle's hashed filename. The bundle's path will be `dist/assets/yoastIntegration-{hash}.js` or similar.

   Use `snapshot -i` to identify the script tag, then verify the `src` attribute matches the Yoast integration entry from `dist/.vite/manifest.json`.

   **Expected**: the bundle IS loaded.

### Path B — Yoast deactivated

1. Run `make wp SITE=free plugin deactivate wordpress-seo` (this leaves CF7 active).
2. Reload the post-edit screen in agent-browser (or close + reopen the snapshot).
3. Re-inspect the network panel / script tags.

   **Expected**: the bundle is NOT loaded. There must be no `yoastIntegration` script in the page output.

4. **Restore state**: `make wp SITE=free plugin activate wordpress-seo`. Confirm the activation succeeded and Yoast is back.

### Fallback path (per `browser-crash-fallback-via-analysis`, weight 4)

If `agent-browser` crashes or times out mid-scenario, fall back to evidence-grounded verification:

- Path A evidence: `curl -s -b cookiejar.txt 'https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=page' \| rg -F yoastIntegration` should return non-empty when Yoast is active.
- Path B evidence: same `curl` invocation with `wordpress-seo` deactivated should return empty (no `yoastIntegration` in the response body).

Fallback verdicts grounded in cURL + WP-CLI evidence are valid. Restore Yoast active before handoff.

## Phase 3 — Qualitative review

### Dimension 3.1 — Vite entry unconditionality

Read `vite.config.ts` at HEAD. Confirm:

- `yoastIntegration: 'src/integrations/yoast/index.ts'` is in `rollupOptions.input`.
- It is NOT inside a `!isFreeBuild() && {...}` spread block. Conditional gating would tree-shake it from the free build and break the spec's Phase 4 requirement.

### Dimension 3.2 — AssetLoader screen-and-Yoast gate

Read `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` at HEAD. Confirm the new enqueue method:

- Reads the Vite manifest entry for `src/integrations/yoast/index.ts` and bails early if missing.
- Bails when `defined('WPSEO_VERSION')` is false.
- Includes a `version_compare(WPSEO_VERSION, '24.6', '<')` check that registers an `admin_notices` callback with an upgrade prompt.
- Uses version `null` (ESM module identity discipline).
- Has dependency `['wp-api-fetch']`.
- Uses a clearly-prefixed `wce-` handle (suggested `wce-yoast-integration`).

### Dimension 3.3 — wp-component-editor.php wiring

Read `wp-component-editor.php` at HEAD. Confirm:

- The new enqueue method is called inside the `admin_enqueue_scripts` callback (the one around lines 115–142).
- The call is gated on `$screen->base === 'post'` and skipped when `str_contains($screen->id, 'wce-config-edit')`.
- The `script_loader_tag` filter at the closure registered around lines 149–162 matches BOTH `wce-editor-script` AND the new handle. The closure body (strip `?ver=`, strip `type=`, inject `type="module"`) applies to both.

### Dimension 3.4 — Skeleton module discipline

Read `src/integrations/yoast/index.ts` at HEAD. Confirm:

- No JSX, no React imports.
- Feature-detects `window.YoastSEO?.app?.registerPlugin` at module load and exits silently if absent.
- Registers a no-op handler on the `YoastSEO:ready` jQuery event.
- Does NOT call `registerPlugin`, `registerModification`, or any fetch. Those are `wpi-4-2`'s deliverables; if found here, FAIL the task (boundary violation).
- Wrapped in try/catch at the IIFE level.
- No `console.log` calls in production paths.

### Dimension 3.5 — Predecessor reality

Per the `handoff-runtime-read` discipline (weight 5), confirm:

- The generator's handoff names the handle they chose. Verify the handle in the generator's handoff matches the handle used in both AssetLoader.php and the `script_loader_tag` filter.
- The REST route from `wpi-2-2` is verified-present (the generator did not modify it).

### Dimension 3.6 — Lessons enumeration discipline

The task's `lessons` array in `tasks/index.yaml` is empty. The generator's handoff must explicitly state "The lessons array is empty; no prescribed lessons applied." If the handoff invents prescribed lessons or opens with "No lessons were prescribed" (the deprecated phrasing that masks the empty-array audit), flag as a Medium finding.

## Verdict rules

- **PASS** if all Phase 1 mechanical checks return green AND Phase 2 both paths confirm the expected enqueue/no-enqueue behaviour AND Phase 3 has zero High/Critical findings.
- **ITERATE** if any Phase 1 check fails (mechanical regressions surfaced by the diff) OR Phase 2 Path A/Path B fails (the enqueue gate is wrong) OR Phase 3 surfaces a High/Critical finding. Provide a structured finding list with severity, file:line, and the required fix.
- **ESCALATE** if the docker stack is unreachable, agent-browser is unrecoverable, OR the task requires an architectural decision the generator should not make alone (e.g., the script_loader_tag filter needs a different shape than the existing closure can accommodate).

If a Phase 1 check fails as a `baseline: true` discovery (red at HEAD before the diff), the verdict is still ITERATE, not PASS. Per lesson `test-failures-never-out-of-scope` (weight 5), the task owner inherits the broken-baseline cleanup.

## What you do NOT do

- You do NOT run `git commit` or stage files.
- You do NOT make code edits. Only the generator does that (on iterate retries).
- You do NOT spawn sub-agents.
- You do NOT write progress entries or update task status — the documentation step does that.
- You do NOT classify any failure as `baseline: true` and pass with caveats. Green is green, red is red.

## Error capture

Capture verbatim mechanical-check output. NEVER summarise an error message — paste it whole into the handoff. Summarised errors make the iterate cycle slower because the generator can't see the exact line/column/symbol the tool flagged.

For browser scenarios, save screenshots to `handoffs/screenshots/` and reference them in the handoff. For the cURL fallback path, paste the full response body excerpts that contain (or fail to contain) the `yoastIntegration` reference.

## Output format

Write your handoff to `handoffs/evaluator-result-{N}.md` following `.context/praxis/templates/handoff/evaluator-result.md`. The handoff MUST include:

1. **Verdict** — `pass`, `iterate`, or `escalate`.
2. **Mechanical checks** — table with command, exit code, summary, and a flag for any baseline-suspicious result.
3. **Browser test verdict** — Path A outcome, Path B outcome, fallback path used (if any), screenshot references or cURL evidence excerpts.
4. **Qualitative findings** — one row per finding with severity (Critical/High/Medium/Low), file:line, description, required fix.
5. **Lessons audit** — confirm the handoff's lessons-applied section matches the empty array discipline.
6. **Process reflection** — write a brief reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns (selector-discovery cycles in agent-browser, docker-stack reachability, manifest path discovery). Do not duplicate the handoff's content.
