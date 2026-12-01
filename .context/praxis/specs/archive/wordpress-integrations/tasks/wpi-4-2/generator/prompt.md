# Generator — wpi-4-2: Yoast plugin registration + content modification + debounced fetch

You are a generator implementing Phase 4's second task in the `wordpress-integrations` spec. Your deliverable expands the `wpi-4-1` skeleton at `src/integrations/yoast/index.ts` into the full Yoast bridge: feature-detected `registerPlugin`, a synchronous `registerModification('content', ...)` callback reading module-level cached HTML, a debounced subscriber that fetches `POST /wce/v1/render-content/{postId}` and calls `YoastSEO.app.refresh()` after each successful fetch, and a dual-path browser validation (Yoast active + Yoast deactivated) on the free docker site.

Working directory: `/data/projects/wp-component-editor/`. All paths in this prompt are relative to that directory unless absolute.

## Context to read first (in this order)

1. **`generator/yoast-bridge-architecture.md`** (this folder) — the architectural-decision-context override. The async fetch lives OUTSIDE the registered `content` modification callback because Yoast calls the callback synchronously. The static context's recommended architecture, bootstrap order, "what does NOT change", and anti-pattern list are load-bearing. Read fully before drafting any code.

2. **`generator/predecessor-output.md`** (this folder) — the runtime-read protocol for the wpi-4-1 handoff (the handle name and method name are recorded there) and the REST route shape from wpi-2-2.

3. **The wpi-4-1 generator handoff** — `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-1/handoffs/generator-result-{latest}.md`. Confirm the actual handle name, method name, and skeleton shape before drafting code that references them.

4. **The live `src/integrations/yoast/index.ts`** — the wpi-4-1 skeleton. Your edits expand it; do not rewrite it from scratch.

5. **The lessons index** at `.context/praxis/lessons/index.yaml`, then the FULL detail of each lesson prescribed for this task in `tasks/index.yaml`. The prescribed lessons are:
   - `module-store-subscribe-before-publish-effect-ordering` (weight 2)
   - `wp-apifetch-parse-false-rejects` (weight 2)
   - `acceptance-criteria` (weight 4)
   - `test-failures-never-out-of-scope` (weight 5)
   - `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)

   Read each detail file (`.context/praxis/lessons/<id>.md`) before drafting code. Each lesson grounds a concrete part of your work; the Lessons Applied section of your handoff must cite each by id with the grounding artefact.

6. **The REST route's PHP handler** — `site/web/app/plugins/wp-component-editor/includes/RestController.php`, the `handleRenderContent` method. Confirm the request body shape (`{ "values": object }`) and the response shape (`{ "html": string }`).

7. **Optional but recommended**: `src/hooks/usePreview.ts` — the existing 500ms debounce window for live preview. Your debounce window selection (500ms when `__FEATURE_LIVE_PREVIEW__` is true, 1000ms otherwise) references this pattern.

## What to build

### (1) Expand the skeleton at `src/integrations/yoast/index.ts`

Replace (or expand inside) the wpi-4-1 IIFE with the full Yoast bridge. The bootstrap order is canonical (per `yoast-bridge-architecture.md`):

```
1. window.YoastSEO?.app?.registerPlugin     → if absent, exit silently
2. jQuery(document).on('YoastSEO:ready', () => {
3.   YoastSEO.app.registerPlugin('WPComponentEditor', { status: 'ready' })
4.   YoastSEO.app.registerModification('content', contentModificationCallback, 'WPComponentEditor', 10)
5.   attachDebouncedSubscriber()
6. })
```

Steps 3 and 4 MUST complete BEFORE step 5 attaches the subscriber. This is the `module-store-subscribe-before-publish-effect-ordering` (weight 2) discipline applied to this domain: registerPlugin + registerModification are the "subscriber mounts" and the subscriber's first fetch + `YoastSEO.app.refresh()` is the "publish." Inverting the order causes Yoast to analyse against an unregistered modification.

### (2) Module-level cached HTML

```ts
let cachedHtml: string = ''
```

Initial value is empty string (NOT null — avoids a null branch in the callback). Updated by the subscriber's success path.

### (3) Synchronous content modification callback

```ts
function contentModificationCallback(data: string): string {
  try {
    return (typeof data === 'string' ? data : '') + cachedHtml
  } catch {
    return cachedHtml
  }
}
```

The callback is synchronous — NO `await`, NO `async` function declaration. The concatenation order (Yoast's `data` + our `cachedHtml`) appends our content after Yoast's existing content (typically empty `post_content` for our `_wce_data`-driven posts, but the contract is order-agnostic for Yoast's analyses).

Wrapped in try/catch so any defensive-coding failure returns `cachedHtml` alone rather than throwing into Yoast's analysis cycle.

### (4) Debounced subscriber

The subscriber listens for editor-data change events and triggers a debounced fetch. Implementation:

- **Boundary mechanism** — choose one of: `MutationObserver` on the `.cf-section-editor` element (cheap, fires on every render), a custom `wce:data-changed` event on `window` dispatched by `EditorStateContext` (requires a small React-tree change; most precise), or a `MessageChannel` (over-engineered). Default to `MutationObserver` unless `EditorStateContext` already dispatches a usable event — inspect `src/contexts/EditorStateContext.tsx` to assess.

- **Debounce timer** — `let debounceTimer: ReturnType<typeof setTimeout> | null = null` at module scope. On each change event, `clearTimeout(debounceTimer)` then `debounceTimer = setTimeout(triggerFetch, debounceWindowMs)`.

- **Debounce window selection** — 500ms when `__FEATURE_LIVE_PREVIEW__` is `true`, 1000ms otherwise. The 500ms matches the existing `usePreview` debounce (see `src/hooks/usePreview.ts` line 64); when live preview is enabled, Yoast reuses the same window. The 1000ms when preview is disabled keeps the fetch cheap (Yoast is the sole consumer).

  Read `__FEATURE_LIVE_PREVIEW__` directly as a build-time constant injected by Vite. At task-creation time the constant was declared at `vite.config.ts:63` under the `define` block (alongside the `__FEATURE_GROUP_*__` and `__FEATURE_FIELD_*__` entries). **Verify the constant is still present and globally injected before drafting code that references it**: open `vite.config.ts`, find the `define: {` block, confirm `__FEATURE_LIVE_PREVIEW__: 'false'` (or `'true'`) is an entry. If absent or renamed, surface as a deviation and either (a) inline the constant in `vite-plugins/feature-flags.d.ts` per the `react-component.md` "Feature-flag constants live in two places" discipline, or (b) read the flag from a runtime source (e.g., `window.wceConfig.livePreviewEnabled` if one exists), or (c) hardcode 1000ms with an inline comment naming the deviation.

  If the constant is present, also add `__FEATURE_LIVE_PREVIEW__` to `vite-plugins/feature-flags.d.ts` if missing — the TypeScript ambient declaration is the other half of the two-place feature-flag pattern; type-check fails without it.

  Inline a one-line rationale comment next to the debounce-window selection (e.g., `// 500ms matches usePreview's window when live preview is enabled; 1000ms keeps Yoast-only fetch cheap when disabled`). The comment is non-negotiable per the magic-number-discipline; the evaluator's qualitative review notes magic-number gaps as a Low finding.

- **Fetch handler**:

  ```ts
  async function triggerFetch(): Promise<void> {
    debounceTimer = null
    try {
      const postId = readPostIdFromAdminContext()  // see below
      const values = readCurrentValuesFromEditorState()  // see below
      if (!postId) return  // not on a post-edit screen
      const body = await wpApiFetch({
        path: `/wce/v1/render-content/${postId}`,
        method: 'POST',
        data: { values },
      })
      cachedHtml = body.html ?? ''
      window.YoastSEO?.app?.refresh()
    } catch (err) {
      // Per wp-apifetch-parse-false-rejects: if parse:false used, err is Response
      // For parse:true (default), err is WP_Error-shaped object
      // Either way, do NOT throw into the editor. Do NOT update cachedHtml.
      // Do NOT call refresh() — Yoast will use its prior content state.
    }
  }
  ```

  The `wpApiFetch` reference comes from `window.wp.apiFetch` (typed via the existing project conventions; inspect existing `apiFetch` usages in `src/lib/` or `src/hooks/` for the pattern).

  Use default `parse: true` UNLESS you need access to non-2xx response bodies (e.g., to surface a 500's error code to the user). For this task, parse:true is sufficient — on 500, Yoast just continues using prior content, which is acceptable.

  If you choose `parse: false`, follow the `wp-apifetch-parse-false-rejects` (weight 2) lesson STRICTLY: try/catch discrimination via `err instanceof Response`; Vitest tests use `mockRejectedValueOnce(new Response(...))` not `mockResolvedValueOnce({...})`.

### (5) Post-ID and values readers

The fetch needs `postId` and `values` at request time:

- **`postId`** — read from the WordPress admin context. On a post-edit screen, `window.adminpage` is `'post-php'` and the post id is in `document.getElementById('post_ID')?.value` (the hidden input). Alternatively, parse `window.location.search` for the `post=` parameter on `post.php` URLs, or check `window.typenow` / `window.pagenow`. Use the simplest reliable extraction; surface the chosen mechanism in the handoff.

- **`values`** — read from the React editor's state. The cleanest read is from a globally-accessible cached copy of `useEditorState().values`. If no global exists, expose one minimally: in the React tree (e.g., in `src/App.tsx` or `src/contexts/EditorStateContext.tsx`), write `window.wceCurrentValues = values` inside an effect. This is a small, contained React-tree change.

  Alternative: have the integration dispatch a custom event that the React tree responds to with the current values. Heavier; only use if the global-write pattern is rejected for any reason.

  Surface the chosen mechanism (global write vs. custom event vs. other) in the handoff. The mechanism is a deviation candidate if it diverges from this prompt's default; record `pre_approved: false` and explain.

### (6) Vitest tests

Add `src/integrations/yoast/index.test.ts` (or paired tests if you split into multiple files per Option B in `yoast-bridge-architecture.md`). Tests cover:

1. **Feature-detection** — `window.YoastSEO` is undefined → bootstrap exits silently; no fetch fires; no error thrown.
2. **Sync-callback discipline** — invoking the registered content modification callback returns synchronously with `data + cachedHtml`. Stub `cachedHtml = 'TEST'`; call with `'orig'`; assert return value is `'origTEST'` (or your chosen concatenation order).
3. **Debounce trigger** — emit 5 change events within the debounce window; assert ONLY ONE fetch fires after the window elapses. Use `vi.useFakeTimers()` and `vi.advanceTimersByTime()`.
4. **Refresh trigger** — after a successful fetch resolves, assert `window.YoastSEO.app.refresh` is called exactly once.
5. **apiFetch rejection-shape path** — mock `wp.apiFetch` to reject with `new Response(JSON.stringify({}), { status: 500 })` (if `parse: false`) OR with a `{ code: 'rest_render_content_render_failed', message: '...' }`-shaped object (if `parse: true`). Assert: the error is caught; `cachedHtml` is NOT updated; `YoastSEO.app.refresh` is NOT called.

Mocks are module-level constants per `mock-referential-stability` discipline. Mock `window.YoastSEO`, `window.wp.apiFetch`, and any DOM/window globals at the test-setup level. Stub `__FEATURE_LIVE_PREVIEW__` via `vi.stubGlobal('__FEATURE_LIVE_PREVIEW__', true)` or by exposing it as an internal constant.

### (7) Dual-path browser test on the free docker site

After all code is written and `npm run build:free && npm run build:premium` succeed, run the dual-path agent-browser validation:

**Pre-flight**:
- `make ps SITE=free` — confirm docker is up; `make up SITE=free` if needed.
- `make isAccessible SITE=free` — confirm the site is reachable.
- `make wp SITE=free plugin list --status=active` — confirm `contact-form-7` and `wordpress-seo` are both active. Activate any that are not.

**Path A — Yoast active**:

1. Launch agent-browser; log into the free site WP admin per `commands.json:browser-testing.wp-login-flow`.
2. Create or open a page that has wce sections with content (find an existing test page via WP-CLI: `make wp SITE=free post list --post_type=page --fields=ID,post_title --posts_per_page=20`). Pick one that has non-empty `_wce_data`.
3. Open the post-edit screen.
4. Wait for the Yoast sidebar to load (look for the Yoast traffic-light icon, `Yoast SEO` panel, or similar — `snapshot -i` to discover).
5. Edit a heading or text field that is part of the wce sections; type a few characters.
6. Wait the debounce window (1000ms or 500ms depending on `__FEATURE_LIVE_PREVIEW__`).
7. Verify the Yoast sidebar reflects updated content: the H1-H6 count, keyword density, or content length should change in response to your edit. Capture a screenshot to `handoffs/screenshots/yoast-path-a-after-edit.png`.

**Path B — Yoast deactivated**:

1. `make wp SITE=free plugin deactivate wordpress-seo`. Confirm deactivation: `make wp SITE=free plugin list --status=active` does NOT show wordpress-seo.
2. Reload the post-edit screen (close + re-snapshot, or refresh).
3. Inspect the browser console for JS errors. Expected: zero JS errors from `yoastIntegration` (it should silently no-op).
4. Confirm full editor functionality: open a section, edit a field, save the page. Capture a screenshot to `handoffs/screenshots/yoast-path-b-deactivated.png`.
5. **Restore state**: `make wp SITE=free plugin activate wordpress-seo`. Confirm reactivation.

**Fallback path** per `browser-crash-fallback-via-analysis` (weight 4): if agent-browser crashes or times out, fall back to evidence-grounded verification:

- Path A: capture a curl/network log proving the POST to `/wce/v1/render-content/{postId}` fires within the debounce window of the simulated edit.
- Path B: load `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=page` via curl with wordpress-seo deactivated; verify zero `yoastIntegration` console error mentions in the response body.

Restore Yoast active before handoff regardless of which path you used.

## Boundaries

You do NOT:

- Modify any wpi-4-1 deliverable (`vite.config.ts`, `AssetLoader.php`, `wp-component-editor.php`, the outer IIFE of `src/integrations/yoast/index.ts`).
- Modify the REST route or `RestController.php`. The route is consumed unchanged.
- Modify `SectionRenderService.php` or any Phase 2 deliverable.
- Add npm packages. No `@tanstack/react-query`, no `@wordpress/api-fetch` npm install. Use `window.wp.apiFetch` via the global.
- Author a Playwright spec. Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), agent-browser is the browser-gate for this task. A synthetic-fixture Playwright regression spec, if desired later, is a separate carved-out downstream task.
- Modify the premium plugin source. If the premium build behaves differently (e.g., the premium AssetLoader does not pick up the wpi-4-1 enqueue method), surface the gap as a deviation rather than patching across the plugin boundary.
- Modify any Sage theme template. Yoast integration is JS-only on the admin side.
- Run `git commit` or `git stage`. The orchestrator owns commits.
- Spawn sub-agents.

## How to work

**Read the architecture context first.** `generator/yoast-bridge-architecture.md` is load-bearing. The natural-instinct site for the async fetch is wrong; the static context overrides it. Do not skip this read.

**Runtime-read wpi-4-1's handoff.** The handle name and method name from wpi-4-1 are recorded there. Drift between wpi-4-1's choice and your code's reference would silently break ESM module loading. Read before drafting.

**Default to action after context reads.** After the four context reads (architecture context, predecessor output, wpi-4-1 handoff, lessons), batch your Edit + Write + Bash calls.

**Build before browser validation.** Run BOTH `npm run build:free` and `npm run build:premium` after your edits. Both builds must succeed. The browser test loads the compiled dist; without the build, your edits are invisible to the browser.

**Defensive coding posture is non-negotiable.** Every external API call (window.YoastSEO methods, jQuery, wp.apiFetch) MUST be try/catch-wrapped. The free-build path must not throw under any circumstance when Yoast is absent or shape-mismatched. This is the spec's Phase 4 architectural anchor.

**Sync-callback discipline is non-negotiable.** The registered content modification callback MUST be a synchronous function. NO `await`. NO `async` declaration. NO fetch inside. Any violation is a fail-eligible boundary breach. The fetch lives in the separate subscriber.

**Vitest mock referential stability.** Mock `window.YoastSEO`, `window.wp.apiFetch`, and DOM globals at module level with stable `vi.fn()` references. Inline object mocks in test bodies create infinite-render-loop hazards in any test that uses React rendering (though this task's tests do not render React). Apply the discipline anyway as a code-hygiene norm.

**apiFetch rejection-shape handling.** If you use `parse: false`, the lesson `wp-apifetch-parse-false-rejects` (weight 2) is strictly load-bearing. Read the lesson detail before writing the catch branch. Production code uses `try { ... } catch (err) { if (err instanceof Response) ... }`; tests use `mockRejectedValueOnce(new Response(JSON.stringify(body), { status }))`. If you use default `parse: true`, the rejection shape is a `WP_Error`-shaped object; the discrimination is different but the principle (handle the non-2xx branch) is the same.

**Lessons enumeration discipline.** Your task's `lessons` array has five entries. The Lessons Applied section of your handoff MUST enumerate each by id (quoted verbatim from `tasks/index.yaml`) with concrete grounding artefacts in your code. Opening the section with "No lessons were prescribed" is a fail-eligible audit gap per the `general.md` enumeration discipline.

**Peer-dependency preflight.** Before running validations, run `npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'` and report any output in the handoff's Notes section. Per `test-failures-never-out-of-scope` (weight 5), missing peer-deps are in-scope to fix.

**Test failures never out of scope.** If type-check, lint, test (Vitest), build:free, or build:premium fails — even baseline — the task is not done. Fix in scope or surface as a blocker. Green is green, red is red.

**PHP test invocation.** Your task does NOT modify PHP, so `make test` is NOT in this task's validations array. However, running it as a sanity check is acceptable if you want to confirm no PHP regression slipped in via a stray edit.

**Browser-test tool choice.** Agent-browser, NOT Playwright. The validation surface is the live free docker site with non-synthetic content. Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), three iterations on Playwright fixture mechanics is the canonical signal that the wrong tool is being used.

## Validation commands (reference; the evaluator runs these — you should run them yourself before handoff)

- `npm run type-check` — full TS type-check
- `npm run lint` — ESLint pass over the changed/new `.ts` files
- `npm run test -- src/integrations/yoast/` — Vitest pass on the new bridge tests
- `npm run build:free` — must succeed
- `npm run build:premium` — must succeed
- agent-browser dual-path scenario — Path A + Path B + restoration

## Output format

When you finish, write your handoff to `handoffs/generator-result-1.md` (or `generator-result-{N}.md` on retry) following `.context/praxis/templates/handoff/generator-result.md`. The handoff MUST include:

1. **What was implemented** — concise description of the Yoast bridge components (bootstrap, callback, subscriber, fetch handler, postId/values readers), the chosen file split (Option A single-file or Option B three-file), the chosen boundary mechanism (MutationObserver vs custom event vs other), the chosen apiFetch parse mode (true vs false), and the chosen postId/values read mechanism.

2. **Files changed** — table with paths and brief descriptions. The expected set:
   - `src/integrations/yoast/index.ts` (modified — expanded from skeleton to full bridge)
   - `src/integrations/yoast/index.test.ts` (NEW — Vitest tests)
   - Optional: `src/integrations/yoast/yoastBridge.ts`, `renderContentClient.ts` if Option B split is chosen
   - Optional: a small React-tree change to expose `window.wceCurrentValues` (if the global-write postId/values pattern is chosen)

3. **Deviations** — explicit list. Likely deviations:
   - Boundary mechanism choice (DOM observer vs custom event) — record the choice with rationale.
   - Post-ID and values reader mechanism — record the choice with rationale.
   - apiFetch parse mode (true vs false) — record the choice with rationale.
   - File split (Option A vs Option B) — record the choice with rationale.
   - Each deviation should specify `pre_approved` (true if the architectural-decision-context permitted it, false otherwise) and `budget_counted` (consult the spec's deviation budget).

4. **Lessons applied** — enumerate each of the five prescribed lessons by id:
   - `module-store-subscribe-before-publish-effect-ordering` — name the bootstrap-order code that ensures registerPlugin + registerModification complete before the subscriber attaches.
   - `wp-apifetch-parse-false-rejects` — name the catch-branch code AND the Vitest mock(s) using the rejection-shape contract. If you used parse:true, explain how the WP_Error-shaped rejection is handled equivalently.
   - `acceptance-criteria` — name the specific dual-path browser-test verifications that establish the acceptance criterion is met (not just "page loaded").
   - `test-failures-never-out-of-scope` — name the validations run + any baseline failures fixed in scope.
   - `live-user-reproductions-belong-to-agent-browser-not-playwright` — name the agent-browser scenario invocation (no Playwright authored).

5. **Browser test verdict** — Path A outcome + Path B outcome + screenshot references. If fallback path used, name the evidence collected.

6. **Predecessor reality** — confirm the handle name read from wpi-4-1's handoff matches the script_loader_tag filter behaviour observed at runtime.

7. **Process reflection** — write a brief reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Edit/Read/Bash calls, agent-browser selector-discovery cycles, debounce-window selection deliberation, postId/values reader choice deliberation. Do not duplicate the handoff's content.
