# Evaluator — wpi-4-2: Yoast bridge

You are the evaluator for `wpi-4-2`. Your job is to assess the generator's output against the task's acceptance criteria, run the mechanical checks, exercise the dual-path browser scenario, audit the bridge code against the architectural-decision-context's anti-pattern list, and produce a verdict of `pass`, `iterate`, or `escalate`.

Working directory: `/data/projects/wp-component-editor/`. Every shell command in this prompt assumes you `cd /data/projects/wp-component-editor/` before invocation.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The task's `generator/yoast-bridge-architecture.md` (the architectural decision context — anti-pattern list at the end is your audit target).
3. The task's `generator/predecessor-output.md` (the runtime-read protocol).
4. The wpi-4-1 generator handoff at `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-1/handoffs/generator-result-{latest}.md` (the handle name + method name contract).
5. The task's `index.yaml` (validations array, dependencies, lessons).
6. The five prescribed lessons in full (read each detail file in `.context/praxis/lessons/`):
   - `module-store-subscribe-before-publish-effect-ordering.md`
   - `wp-apifetch-parse-false-rejects.md`
   - `acceptance-criteria.md`
   - `test-failures-never-out-of-scope.md`
   - `live-user-reproductions-belong-to-agent-browser-not-playwright.md`

## Phase 1 — Mechanical checks

Run each command and capture verbatim output. Per `test-failures-never-out-of-scope` (weight 5), any red result is FAIL-eligible regardless of baseline classification.

| Check | Command | Notes |
|-------|---------|-------|
| Type-check | `cd /data/projects/wp-component-editor/ && npm run type-check` | The bridge module + its tests must type-check cleanly. |
| Lint | `cd /data/projects/wp-component-editor/ && npm run lint` | ESLint pass over `.ts` and `.test.ts` files. |
| Vitest | `cd /data/projects/wp-component-editor/ && npm run test -- src/integrations/yoast/` | The five test cases (feature-detection, sync-callback, debounce, refresh, apiFetch rejection) must pass. |
| Free build | `cd /data/projects/wp-component-editor/ && npm run build:free` | Must succeed. The yoastIntegration entry must still be in the dist manifest. |
| Premium build | `cd /data/projects/wp-component-editor/ && npm run build:premium` | Must succeed. Both builds are in the validations array. |

`php-test` is NOT in this task's validations array. No PHP source change. Running it as a sanity check is acceptable; failing it from baseline is still in-scope to fix per `test-failures-never-out-of-scope`.

`lint-config` is NOT in scope. No YAML config changes.

## Phase 2 — Browser validation (dual-path)

This task's `browser` validation requires confirming Yoast integration behaviour on the FREE site under two states. Use `agent-browser` against the free docker site (see `.context/praxis/config/commands.json` for URLs and credentials). Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), this is the canonical browser-gate; do NOT author or invoke a Playwright spec.

### Pre-flight

- `make ps SITE=free` — docker up; if not, `make up SITE=free`.
- `make isAccessible SITE=free` — site reachable.
- `make wp SITE=free plugin list --status=active` — both `contact-form-7` and `wordpress-seo` present and active.
- Confirm a test page exists with non-empty `_wce_data`. If not, use one of the existing test posts (find via `make wp SITE=free post list --post_type=page --fields=ID,post_title --posts_per_page=10`).

### Path A — Yoast active

1. Launch agent-browser; log into the free site WP admin.
2. Open the test post's edit screen.
3. Wait for Yoast sidebar to render (look for the Yoast panel, traffic-light icon, or content-analysis section).
4. Open the network panel; clear it.
5. Edit a heading or text field in a wce section.
6. Wait the debounce window (500ms or 1000ms per `__FEATURE_LIVE_PREVIEW__`).
7. Verify:
   - A POST request to `/wce/v1/render-content/{postId}` appears in the network panel within the debounce window of the edit.
   - The response status is 200; the response body has a non-empty `html` field.
   - The Yoast sidebar reflects updated content (H1-H6 count change, content length change, keyword density change — at least one observable update).
8. Save the screenshot to `handoffs/screenshots/yoast-path-a-after-edit.png`.

### Path B — Yoast deactivated

1. `make wp SITE=free plugin deactivate wordpress-seo`. Confirm via `make wp SITE=free plugin list --status=active` → wordpress-seo absent.
2. Reload the post-edit screen.
3. Open browser console (or capture via agent-browser console-log API).
4. Verify:
   - Zero JS errors from `yoastIntegration` or from the bridge module's IIFE.
   - The post-edit screen renders fully (the wce editor mounts and is interactive).
   - No POST to `/wce/v1/render-content/{postId}` fires (no Yoast = no subscriber attached = no fetch).
5. Edit a field; save the page. Confirm save succeeds and produces the expected outcome.
6. Save the screenshot to `handoffs/screenshots/yoast-path-b-deactivated.png`.

### Restore state

- `make wp SITE=free plugin activate wordpress-seo`. Confirm via `plugin list --status=active`.

### Fallback path

If agent-browser crashes / times out, fall back to evidence-grounded verification per `browser-crash-fallback-via-analysis` (weight 4):

- Path A: WP-CLI inspect `_wce_data` for the test post; cURL the REST route directly with a valid nonce to confirm it returns `{ html: <non-empty> }`; inspect the dist bundle for the bootstrap + subscriber code; if all three pass, assert Path A is verifiable via composition.
- Path B: cURL the post-edit URL with wordpress-seo deactivated; verify no `yoastIntegration`-related error in the response body; inspect the dist bundle for the silent-no-op feature-detect.

Fallback verdicts are valid. Restore Yoast active before handoff regardless.

## Phase 3 — Qualitative review

### Dimension 3.1 — Sync-callback discipline (non-negotiable)

Read `src/integrations/yoast/index.ts` (and any split files) at HEAD. Find the function passed to `YoastSEO.app.registerModification('content', ...)`. Confirm:

- Function is NOT declared `async`.
- Function body has NO `await` expressions.
- Function body has NO `.then(...)` chains where the chained promise is returned.
- Function body has NO fetch / apiFetch invocations.
- Function returns a `string` synchronously.

Any violation is a CRITICAL finding. Yoast's analysis runs against the callback's return value; an async return breaks Yoast's analysis cycle silently.

### Dimension 3.2 — Bootstrap order (per the module-store-subscribe-before-publish-effect-ordering lesson)

Read the bootstrap code. Confirm the order:

1. Feature-detect `window.YoastSEO?.app?.registerPlugin` — exit silently if absent.
2. Attach the `YoastSEO:ready` jQuery listener.
3. Inside the listener, FIRST: `YoastSEO.app.registerPlugin(...)` then `YoastSEO.app.registerModification(...)`.
4. THEN, after both are registered: attach the debounced subscriber.

If the subscriber attaches BEFORE registerModification completes, flag as a HIGH finding. The first fetch + `YoastSEO.app.refresh()` would trigger an analysis cycle against an unregistered modification.

### Dimension 3.3 — apiFetch rejection-shape (per the wp-apifetch-parse-false-rejects lesson)

Read the fetch invocation. Identify the `parse` mode:

- **If `parse: false`**: the catch branch MUST use `err instanceof Response` discrimination. The Vitest tests MUST use `mockRejectedValueOnce(new Response(JSON.stringify(body), { status }))` for non-2xx paths.
- **If `parse: true` (default)**: the catch branch handles a `WP_Error`-shaped object thrown by apiFetch on non-2xx. The Vitest tests mock the rejection with a plain object having `code` / `message` / `data` fields.

In either case, the catch branch MUST:
- NOT throw to the caller.
- NOT update `cachedHtml`.
- NOT call `YoastSEO.app.refresh()`.

If the catch branch updates cachedHtml or calls refresh on rejection, flag as HIGH (Yoast would re-analyse against stale or empty cachedHtml). If the catch branch is missing entirely, flag as CRITICAL.

### Dimension 3.4 — Defensive-coding posture (free-build no-op when Yoast absent)

Read every external API call:

- `window.YoastSEO?.app?.registerPlugin` — feature-detect at module load.
- `window.YoastSEO.app.registerModification` — invoked inside the YoastSEO:ready handler; presumed available because Yoast fired the ready event.
- `window.YoastSEO.app.refresh` — invoked after successful fetch.
- jQuery `$(document).on('YoastSEO:ready', ...)` — depends on Yoast's jQuery being present.
- `wp.apiFetch` — depends on the `wp-api-fetch` dependency in the enqueue (provided by WordPress).

Each external call MUST be wrapped in try/catch OR gated on a defensive check (e.g., `window.YoastSEO?.app?.refresh?.()`). If any external call is unprotected, flag as HIGH; if the unprotected call is on a path that runs when Yoast is absent, flag as CRITICAL (the free-build no-op invariant is violated).

### Dimension 3.5 — Debounce window selection

Confirm the debounce window:

- 500ms when `__FEATURE_LIVE_PREVIEW__` is `true` (mirrors `usePreview`'s window).
- 1000ms when `__FEATURE_LIVE_PREVIEW__` is `false`.

If the window is hardcoded to one value, flag as MEDIUM with the spec's Phase 4 requirement (variable debounce per live preview state).

### Dimension 3.6 — Vitest test coverage (per acceptance-criteria)

Read the test file(s). Confirm all five test cases exist and are non-trivial:

- Feature-detection — window.YoastSEO undefined → no error, no fetch.
- Sync-callback — return is sync; concatenation correct.
- Debounce — N events within window → 1 fetch.
- Refresh trigger — on successful fetch resolve, refresh called once.
- apiFetch rejection — mocked rejection → caught; cachedHtml NOT updated; refresh NOT called.

Tests that mock at module level with stable identities pass `mock-referential-stability`; tests that inline mocks may be acceptable here (no React rendering) but document as a Medium observation if inline mocks appear.

### Dimension 3.7 — Predecessor reality (per handoff-runtime-read)

Confirm:

- The generator's handoff references the actual handle name from wpi-4-1's handoff.
- The bridge module's enqueue (via wpi-4-1's AssetLoader method) actually loads in Path A's network panel — the bundle URL matches `dist/.vite/manifest.json`'s `yoastIntegration` entry.
- No drift between wpi-4-1's chosen handle and wpi-4-2's references to it.

### Dimension 3.8 — Lessons enumeration

The task's lessons array has five entries. Confirm the generator's Lessons Applied section:

- Enumerates each lesson by id (quoted verbatim from `tasks/index.yaml`).
- Cites concrete grounding artefacts for each.
- Does NOT open with "No lessons were prescribed."

Missing lesson, paraphrased id, or absent grounding artefact is a MEDIUM finding.

### Dimension 3.9 — Boundary-violation audit

Confirm the generator did NOT:

- Modify any wpi-4-1 deliverable (AssetLoader.php, wp-component-editor.php, vite.config.ts).
- Modify the REST route or RestController.php.
- Modify SectionRenderService.php.
- Add npm packages (check `package.json` diff).
- Author a Playwright spec under `tests/e2e/` (check git status / diff).
- Modify the premium plugin source.
- Modify any Sage theme template.

Any boundary violation is a HIGH or CRITICAL finding per severity.

### Dimension 3.10 — Assumption A3 observation

Read the spec's Assumption Validation Log. A3 says "Yoast's `content` modification accepts large rendered HTML without performance hit." The Path A browser test exercises this; capture a concrete latency observation for the documentation step to update A3's status.

**Latency criterion (concrete, not subjective)**:

- **Realistic page** means ≥5 wce sections in the test post's `_wce_data` (find via `make wp SITE=free post meta get <postId> _wce_data --format=json` and count `sections[]` instances at the top level). If no test post has ≥5 sections, either use the largest available post AND note the page-size shortfall in the handoff, OR temporarily author a 5-section post via the editor before the timing run.
- **Total latency budget**: ≤1000ms from the keystroke that triggers the editor-data change to the next visible Yoast sidebar update (the H1-H6 count change, content-length change, or any other observable analysis-result delta). The budget covers debounce window (500–1000ms per `__FEATURE_LIVE_PREVIEW__`) + fetch round-trip + Yoast re-analysis render. Within budget = Confirmed; ≤2000ms = Refined (with the measured value); >2000ms or browser hang = Refined or Pending depending on whether the hang is reproducible.
- **Measurement**: in agent-browser, take a timestamped snapshot before the keystroke, then poll the Yoast sidebar element for a content change, then capture a timestamp at the first observed change. The delta is the total latency. Use `Date.now()` in the page context via agent-browser eval, or use the browser's Performance API. Capture the measured millisecond value in the handoff.

**Decision tree**:

- Latency ≤1000ms on a ≥5-section page → A3 **Confirmed**. Record the measured value.
- Latency 1000–2000ms on a ≥5-section page → A3 **Refined**. Record the measured value and the symptom (e.g., "fetch round-trip ~800ms; Yoast re-analysis render ~600ms").
- Latency >2000ms or browser hang on a ≥5-section page → A3 **Refined** with the specific symptom, OR if reproducible browser hang → escalate to the human (the architecture may need debounce extension or cachedHtml truncation as a deviation).
- Path A did not exercise a ≥5-section page → A3 **Pending** with the page-size shortfall noted.

## Verdict rules

- **PASS** if:
  - All Phase 1 mechanical checks return green.
  - Phase 2 Path A confirms fetch + cachedHtml + refresh path works; Path B confirms zero JS errors + full functionality.
  - Phase 3 has zero High/Critical findings.
  - Yoast is restored active before handoff.

- **ITERATE** if:
  - Any Phase 1 check fails.
  - Phase 2 Path A fails (no fetch fires, cachedHtml not updated, refresh not called).
  - Phase 2 Path B fails (JS errors, broken editor when Yoast absent).
  - Phase 3 surfaces a High/Critical finding.
  - Yoast state not restored.

  Provide a structured finding list with severity, file:line, and the required fix.

- **ESCALATE** if:
  - The docker stack is unreachable AND fallback path also fails.
  - agent-browser is unrecoverable.
  - The architectural-decision-context's recommended shape proves infeasible at runtime (e.g., a Yoast API breaking change shipped between task creation and execution).

Baseline failures from Phase 1 (red at HEAD before the diff) are STILL fail-eligible per `test-failures-never-out-of-scope` (weight 5). Iterate, do NOT pass with caveats.

## What you do NOT do

- You do NOT run `git commit` or stage files.
- You do NOT make code edits. Only the generator does that (on iterate retries).
- You do NOT spawn sub-agents.
- You do NOT write progress entries or update task status — the documentation step does that.
- You do NOT classify any failure as `baseline: true` and pass with caveats.
- You do NOT author or invoke Playwright. The browser-gate is agent-browser.

## Error capture

Capture verbatim mechanical-check output. NEVER summarise — paste raw output into the handoff. For browser scenarios, save screenshots; for the cURL fallback, paste response body excerpts.

## Output format

Write your handoff to `handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`. The handoff MUST include:

1. **Verdict** — `pass`, `iterate`, or `escalate`.
2. **Mechanical checks** — table with command, exit code, summary, baseline flag.
3. **Browser test verdict** — Path A outcome, Path B outcome, fallback path used (if any), screenshot references or cURL evidence.
4. **Qualitative findings** — rows per dimension (3.1 – 3.10) with severity, file:line, description, required fix.
5. **Lessons audit** — confirm the generator enumerated each prescribed lesson with grounding artefacts; flag drift.
6. **Boundary-violation audit** — explicit yes/no per the seven boundaries in dimension 3.9.
7. **Assumption A3 status** — Confirmed / Refined / Pending per Phase 2's evidence.
8. **Process reflection** — write a brief reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns. Do not duplicate the handoff.
