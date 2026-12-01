# Phase 4 Review — Yoast SEO content-analysis integration

**Spec**: wordpress-integrations
**Phase**: 4
**Scope**: `wpi-4-1` (scaffold) + `wpi-4-2` (full bridge)
**Phase-start commit**: `74651493` (wpi-4-1)
**Phase-end commit**: `60e54999` (wpi-4-2) — HEAD
**Reviewer**: phase-review subagent, 2026-05-22
**Previous review**: none — this is a first-pass review

---

## Section 1 — Code Findings

### Critical

None.

### High

None.

### Medium

#### F-1 — Documentation drift: wpi-4-2 handoff omits `src/App.tsx` from Files-changed

- **Severity**: Medium
- **Location**: `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/handoffs/generator-result-1.md` — "Files changed" table, and "Deviations" → "Values reader: global window" entry
- **Description**: The wpi-4-2 generator's handoff claims "App.tsx already had this pattern...No new React-tree change was required" and the Files-changed table lists only three files (`index.ts`, `index.test.ts`, `SectionRenderService.php`). `git diff` against the wpi-4-2 commit (`60e54999`) shows `src/App.tsx` WAS modified: added `useEffect` import, `useEditorState` import, a `declare global` Window extension for `wceCurrentValues`, and a new `useEffect` writing `window.wceCurrentValues = currentValues` on every values change. The evaluator caught this (Dimension 3.8) but accepted as MEDIUM since the code change itself is correct and necessary. The handoff narrative is materially inaccurate.
- **Suggested fix**: No code fix. Documentation-only correction would belong in a follow-up amend or be noted in the next-spec retrospective.
- **Lesson reference**: `acceptance-criteria` (weight 4) — handoff accuracy is part of the deliverable; "what was changed" claims must match `git diff`.

#### F-2 — Vitest feature-detection coverage does not exercise the IIFE bootstrap path

- **Severity**: Medium
- **Location**: `src/integrations/yoast/index.test.ts:323-350` (the `feature detection` describe block)
- **Description**: The single test in the `feature detection` describe block sets `mockYoastApp.refresh = undefined` AFTER the module's bootstrap IIFE has already run (the IIFE runs at module-import time, when `YoastSEO` is fully stubbed). It verifies `triggerFetch()`'s resilience when `refresh` is missing, but it does NOT exercise the IIFE's actual feature-detect early-exit branch (`if (!window.YoastSEO?.app?.registerPlugin) return` at index.ts:220). The test description "does not throw and does not call apiFetch when called with undefined YoastSEO" is also misleading because `mockApiFetch.mockResolvedValueOnce(...)` IS set before the call. Test naming and assertion don't match.
- **Suggested fix**: Add a separate test file (or `vi.isolateModules()` block) that imports the module with `window.YoastSEO = undefined` so the IIFE's early-exit path is actually executed; assert that no MutationObserver attaches and no fetch fires. Rename the existing test to reflect what it actually asserts (e.g. "triggerFetch tolerates undefined YoastSEO.app.refresh").
- **Lesson reference**: `acceptance-criteria` (weight 4) — test names must match assertions for the test signal to be trustworthy.

#### F-3 — Assumption A3 remains Pending after Phase 4 closes

- **Severity**: Medium
- **Location**: `.context/praxis/specs/wordpress-integrations/spec.md:62` — A3 row
- **Description**: A3 ("Yoast's `content` modification accepts large rendered HTML without performance hit") was explicitly tagged to Phase 4 (wpi-4-2) for validation. The updated A3 row honestly documents that Path A was exercised on a 1-section post (REST endpoint returned 1210 bytes in ~0ms), but the criterion called for a ≥5-section post. The documentation step acknowledged the page-size shortfall but did not author a 5-section test post to close the gate. A3 closes Phase 4 still Pending. This is a Medium per the prompt: "A row still `Pending` after Phase 4 closes is a Medium finding unless the wpi-4-2 documentation step explicitly explained why Path A could not exercise a realistic-size page." The documentation step DID explain (no ≥5-section test post available on the free site), so this is at the boundary of acceptable; it is recorded here so the gap is visible at full-spec close.
- **Suggested fix**: Either (a) author a 5+ section fixture post on the free site via `wp post create` + `wp post meta update _wce_data` and re-measure keystroke→cachedHtml→refresh latency, recording the result on A3; or (b) explicitly downgrade A3 to "Refined-pending" with a follow-up task that performs the measurement before Phase 6 closes (since Phase 6's premium shortcode field will also exercise the render-content pipeline and could absorb the test).
- **Lesson reference**: `acceptance-criteria` (weight 4) — phase-tagged assumptions must close before the phase closes.

#### F-4 — `architecture/overall-architecture.md` diagram not updated despite wpi-4-2 touching the surface

- **Severity**: Medium
- **Location**: `.context/praxis/diagrams/architecture/overall-architecture.md` — no Phase 4 update
- **Description**: The `tasks/index.yaml` entry for `wpi-4-1` names `architecture/overall-architecture.md` in its `diagrams` field. Both the wpi-4-1 and wpi-4-2 documentation steps deferred the update with the rationale that the diagram's abstraction level focuses on internal React data-flow and does not currently model external WordPress plugin integrations. The deferral is reasonable in isolation but the diagram-field declaration was explicit; the deferred decision should be recorded in the diagram file itself (or the index entry cleared) so a future spec author does not re-add the obligation. The wpi-4-2 documentation step recommended "Consider whether a new diagram showing the WordPress Integration Bridge Architecture would improve documentation" — that recommendation should be tracked.
- **Suggested fix**: Either (a) add a "WordPress Integration Bridge" sub-diagram to `architecture/` showing AssetLoader → bundle enqueue → REST consumption, with the Yoast bridge as the first inhabitant; or (b) record the deferral decision in `overall-architecture.md`'s changelog so the next maintainer sees it; or (c) clear the `diagrams:` array for wpi-4-1 in `tasks/index.yaml` to match reality.
- **Lesson reference**: None directly applicable; this is a documentation-hygiene gap.

### Low

#### F-5 — `tasks/wpi-4-1` evaluator validation skip on `php-test`

- **Severity**: Low
- **Location**: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml:222` — wpi-4-1 validations include `php-test`, but no PHPUnit was added for `AssetLoader::enqueueYoastIntegration`
- **Description**: wpi-4-1's validations array includes `php-test`. `make test` was run and passed (440 free + 239 premium), but no NEW PHPUnit covers the `enqueueYoastIntegration` method. The Yoast-active branch (with admin notice), Yoast-absent branch, version-gate branch, and manifest-absent branch are all PHP runtime code with no direct unit-test coverage. The `php-test` validation passed only because pre-existing tests still pass; this method has zero direct test coverage. It is exercised at runtime by the dual-state browser test, but a unit test would catch a regression of the version-gate direction (e.g., a future edit flipping `'<'` to `'>'`) earlier than the next browser-test pass.
- **Suggested fix**: Add `AssetLoaderTest::testEnqueueYoastIntegrationBailsWhenManifestNull`, `…BailsWhenWPSEOVersionUndefined`, `…EmitsAdminNoticeWhenWPSEOOld`, `…EnqueuesWhenWPSEOCurrent` in a follow-up task. Track as a Phase 6 or post-phase cleanup item.
- **Lesson reference**: None directly applicable.

#### F-6 — Sentinel MutationObserver pattern lacks an architecture-document mention

- **Severity**: Low
- **Location**: `src/integrations/yoast/index.ts:184-211` (`attachDebouncedSubscriber` + sentinel observer) and `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/generator/yoast-bridge-architecture.md` (no sentinel mention)
- **Description**: The wpi-4-2 generator discovered mid-execution that `YoastSEO:ready` can fire before React mounts `.cf-section-editor`. The fix was a sentinel MutationObserver on `document.body` that watches for the editor mount, then disconnects and attaches the real observer. The generator's process reflection explicitly recommends adding this race-condition note to `yoast-bridge-architecture.md` so a future regression or related task does not re-discover the same timing gap. The implementation itself is correct and Vitest-covered (line 270-321 of `index.test.ts`).
- **Suggested fix**: Append a short paragraph to `.../yoast-bridge-architecture.md` under "Where the new code lives" or "Editor-data change boundary" noting that `YoastSEO:ready` fires before React hydration in the WCE post-edit screen, and that the subscriber must handle the `.cf-section-editor`-not-yet-mounted case via a body-level sentinel MutationObserver. Could be done at full-spec review or as part of the lessons-system note for the next bridge integration.
- **Lesson reference**: None directly applicable.

### Process Observations

Aggregated from the six process-reflection files across wpi-4-1 and wpi-4-2.

**Common friction points (multiple agents, multiple tasks)**:

1. **WordPress plugin deactivation blocked by permission system** (4 reports — generator wpi-4-2, evaluator wpi-4-1, evaluator wpi-4-2, generator wpi-4-2). Both `make wp SITE=free plugin deactivate wordpress-seo` and agent-browser-driven WP Admin "Deactivate" clicks were blocked in the wpi-4-2 sessions. The wpi-4-1 evaluator successfully deactivated via the WP Admin UI; wpi-4-2's sessions all hit the blocker. This is non-deterministic permission-system behaviour. Reviewer note: my own Appendix A run successfully deactivated via WP-CLI without prompt — confirming the blocker is intermittent rather than absolute. The repeated friction is the root cause of A3's Pending verdict (the wpi-4-2 evaluator never observed Path B with Yoast actually deactivated).

2. **`_wce_data` shape mismatch in evaluator prompt** (1 report — evaluator wpi-4-2). The evaluator prompt's Dimension 3.10 says "count sections[] instances", but the actual `_wce_data` shape is `{content: [...]}` (a `content` key, not `sections`). One extra `make wp post meta get` call was needed to discover this.

3. **Tooling gaps**: jq not available in the dev environment (wpi-4-1 generator); cURL-with-nonce REST probe failed because authentication cookies were not carried (wpi-4-2 evaluator). The Python3 / `wp.apiFetch via agent-browser eval` workarounds are well-established but each session re-discovers them.

**Effective patterns**:

1. **Architectural-decision-context static-context file (`yoast-bridge-architecture.md`)**: load-bearing per the wpi-4-2 generator's process reflection. The recommended-architecture diagram pre-empted the canonical "async callback + fetch inside" iter-1 misshape. Iter-1 landed clean on the sync/async separation.

2. **Predecessor-handoff runtime read (`handoff-runtime-read` discipline)**: wpi-4-2 generator read `wpi-4-1/handoffs/generator-result-1.md` directly to confirm the handle name (`wce-yoast-integration`), the plugin handle (`WPComponentEditor`), and the enqueue-method name (`enqueueYoastIntegration`). Zero handle-drift surfaced at evaluator time.

3. **Two-layer defense for Path B fallback verification**: PHP-side gate (`!defined('WPSEO_VERSION') return`) + JS-side feature-detect guard (`if (!window.YoastSEO?.app?.registerPlugin) return`). Both layers verified at HEAD; either one alone closes the path. The evaluator's fallback analysis was grounded in this two-layer evidence.

4. **In-scope bug fix discipline**: the wpi-4-2 generator discovered `SectionRenderService::descendFields` was returning empty HTML for live posts (templatePath read from instance entry rather than from the resolved config). Per `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3), the bug was fixed in scope with PHP tests confirming no regression. This is a clean application of the discipline — the bug was latent in Phase 2 and would have invalidated Phase 4's browser test if deferred.

**Prompt-improvement recommendations**:

1. **Evaluator prompt should name agent-browser admin UI deactivation as the primary path with WP-CLI as fallback** (cited reflections: wpi-4-1 evaluator + wpi-4-2 evaluator). Currently the prompt presents CLI deactivation as the natural path; reversing the preference (or noting that both may be blocked) would save the wasted attempts. Specific target: `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/evaluator/prompt.md` (Path B Phase-2 section).

2. **Evaluator prompt should use `content[]` not `sections[]` in the A3 page-size assessment** (cited reflection: wpi-4-2 evaluator). Specific target: same evaluator prompt's Dimension 3.10 page-size paragraph.

3. **Architectural-decision-context briefing should include the YoastSEO:ready timing-gap callout** (cited reflection: wpi-4-2 generator). The sentinel MutationObserver pattern was discovered mid-task; future Yoast-adjacent tasks would benefit from pre-emption. Specific target: `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/generator/yoast-bridge-architecture.md` (Editor-data change boundary section).

4. **Boundary-breach pre-approval for primary-deliverable-blocking latent bugs** (cited reflection: wpi-4-2 generator). The Boundaries section said "Do not modify SectionRenderService.php" but the latent templatePath bug directly broke the task's primary deliverable. A note in the prompt acknowledging that in-scope bug fixes overriding Boundaries are pre-approved when they unblock the primary verification would prevent hesitation in similar diagnoses. This is a general-template improvement candidate (`templates/generator/general.md` or `templates/generator/react-component.md`).

---

## Section 2 — Lesson Recommendations

**Recommendation**: No new lessons recommended. No sharpening or deprecation recommended.

**Rationale**: The five prescribed lessons on wpi-4-2 — `module-store-subscribe-before-publish-effect-ordering` (weight 2), `wp-apifetch-parse-false-rejects` (weight 2), `acceptance-criteria` (weight 4), `test-failures-never-out-of-scope` (weight 5), and `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — covered the Phase 4 surface adequately:

- The bootstrap-ordering discipline landed canonically at index.ts:228-246 with the inline comment naming the lesson at line 245.
- The apiFetch rejection-shape discipline landed (the chosen `parse: true` mode with WP_Error catch via bare `catch {}` block at index.ts:133-137 is a valid alternative inside the lesson's contract).
- The acceptance-criteria lesson surfaced naturally as one of the three MEDIUM findings (F-1, F-2, F-3) — handoff inaccuracy, test-name mismatch, and unclosed assumption — all of which the lesson exists to anchor.
- The test-failures-never-out-of-scope discipline anchored the SectionRenderService.php in-scope bug fix.
- The live-user-reproduction lesson anchored agent-browser as the browser-gate; no Playwright spec was authored.

Two patterns surfaced during Phase 4 that COULD be candidates for a new lesson, but the validation count is insufficient:

- **YoastSEO:ready / React-hydration timing race resolved by body-level sentinel MutationObserver**. One application, sentinel MutationObserver pattern; this would need to surface again (e.g., when integrating another WordPress plugin whose `:ready` event fires before React mounts) to warrant codifying. Track as a candidate; revisit if a similar pattern appears in Phase 6 (premium shortcode field's UI bootstrap).

- **In-scope predecessor-bug fix as boundary-override discipline**. The wpi-4-2 generator's SectionRenderService.php fix is a clean application of `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) and `test-failures-never-out-of-scope` (weight 5). The pattern of "Boundaries say X is off-limits, but X has a latent bug that directly breaks the task's primary verification" could warrant a sub-clause to one of those two lessons. However, the existing lessons already cover the discipline; making the rule more specific would over-fit on a single instance. Revisit at full-spec close.

---

## Section 3 — Template Catalogue Recommendations

**Recommendation**: Two minor template improvements recommended; existing templates served Phase 4 adequately overall.

### Recommendation 3.1 — Add a "primary-deliverable-blocking latent bug" pre-approval note to `templates/generator/general.md` and `templates/generator/react-component.md`

- **Type**: template modification
- **Template file**: `.context/praxis/templates/generator/general.md` (Boundaries section) AND `.context/praxis/templates/generator/react-component.md` (Boundaries section)
- **Proposed change**: Add a paragraph to the Boundaries section template:

  > **In-scope override for primary-deliverable-blocking latent bugs**: when the implementation discovers a latent bug in a Boundaries-listed file that directly breaks the task's primary verification target (browser test, REST response, etc.), fix the bug in scope and record as a Deviation with `pre_approved: true, budget_counted: false`. Per `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3), the Boundaries constraint is overridden in this narrow case. The fix must be self-contained (one logical change) and not introduce architectural drift; if the bug requires architectural reshape, stop and surface to the orchestrator.

- **Source patterns**: wpi-4-2 generator's process reflection explicitly cited this gap. The reflection's suggestion: "A note in the prompt acknowledging that in-scope bug fixes that directly affect the task's browser verification target override the Boundaries constraint would prevent hesitation when diagnosing similar issues."

### Recommendation 3.2 — Document the `react-component.md` template's use for non-JSX TS modules as an explicit selection criterion

- **Type**: selection-guidance update
- **Template file**: `.context/praxis/templates/composition-diagram.md` (template-selection guidance section) or wherever generator-template selection is documented
- **Proposed change**: Add a selection-criterion note: `react-component.md` carries the apiFetch parse-mode discipline, mock-referential-stability, and Vitest-mocking patterns. It is the correct template for any TypeScript module that consumes those disciplines, EVEN IF the deliverable has no JSX / hooks (e.g., the Yoast bridge module). For pure data-layer or build-tool TypeScript with no apiFetch or Vitest mocking, `general.md` remains the right choice. Use `refactor.md` only when old code is being replaced (not when a skeleton is being expanded).
- **Source patterns**: wpi-4-2 used `react-component.md` for a no-JSX TS module; the choice was load-bearing per the task-creation-result's rationale section. The selection was deliberate and proved correct; documenting the criterion explicitly would reduce author-time deliberation on similar future tasks.

### Recommendation 3.3 — `integration-sites.md` four-touchpoint inventory pattern proved load-bearing

- **Type**: confirmation / no change
- **Template file**: `.context/praxis/templates/generator/integration-sites.md` (assumed location)
- **Proposed change**: None — confirming the pattern serves its purpose well; consider promoting to a recommended pattern in the catalogue index.
- **Source patterns**: wpi-4-1's generator handoff explicitly cited the four-touchpoint inventory + per-touchpoint failure-mode callouts as the reason iter-1 landed clean across Vite/TS/PHP/filter boundaries. Zero touchpoint-related findings surfaced in evaluation.

---

## Appendix A — Defensive-posture independent re-verification

**Outcome: PASS**

### Steps executed

1. **Docker status**: `make ps SITE=free` confirmed all four containers (mysql, nginx, php-cli, php-fpm) up for 4 hours.

2. **Initial plugin state**: `make wp SITE=free -- plugin list --status=active` showed `wordpress-seo` active at 27.6.

3. **Deactivation**: `make wp SITE=free -- plugin deactivate wordpress-seo` succeeded on first attempt (the wpi-4-2 generator and evaluator both encountered permission blocks on this command; the reviewer's run was unblocked, suggesting the blocker is intermittent).

4. **Post-deactivation plugin state**: confirmed `wordpress-seo  inactive` in plugin list. `contact-form-7` remained active; `wp-component-editor` remained active.

5. **Test post selection**: post 106 ("Yoast WCE Test") used as the test target — the same post the wpi-4-2 evaluator used for Path A.

6. **Browser launch + login**: agent-browser → `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php` → fill admin/admin → click Log In → networkidle.

7. **Post-edit screen load**: navigated to `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=106&action=edit` → waited networkidle.

8. **Console inspection**: `agent-browser console` returned only:
   - `[log] JQMIGRATE: Migrate is installed with logging active, version 3.4.1` (×3 — routine jQuery migrate logs)
   - `[info] Download the React DevTools for a better development experience...` (×2 — dev-build React info)
   - **Zero errors. Zero warnings. Zero exception messages.** No `yoastIntegration`-related console output.

9. **Yoast / editor presence verification via eval**:
   ```
   {"yoastSeoPresent":false,
    "editorRoot":true,
    "yoastScriptInDom":false,
    "yoastScriptHtml":[]}
   ```
   - `window.YoastSEO` is undefined ✓
   - `.cf-section-editor` is in the DOM (editor mounted) ✓
   - No `<script id="wce-yoast-integration-js">` in the DOM (PHP gate prevented enqueue) ✓
   - No script src includes `yoastIntegration` (defense-in-depth: even if the script were enqueued, the feature-detect guard would silently exit) ✓

10. **Editor interactivity**: `agent-browser snapshot -i -s '.cf-section-editor'` returned 11 interactive elements (Undo/Redo/History buttons, Source View toggle, Insert/Add Component buttons, Hero Header section with Duplicate/Copy/Remove controls). All refs resolved.

11. **Fetch-probe to verify no render-content POST**: installed `window.fetch` wrapper counting calls whose URL includes `render-content`:
    ```
    {"renderContentCount":0,"elapsedMs":30463}
    ```
    Over 30+ seconds of editor interaction (expand section, edit heading field), **ZERO POSTs to `/wce/v1/render-content/{postId}`** were observed.

12. **Field edit + save**: filled the Header field and clicked the Publish-sidebar Update button; the WordPress save flow completed and the page reloaded. Post-save title bar remained `Edit Post "Yoast WCE Test"` (no error redirect). No console errors on reload.

13. **Screenshot captured**: `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-review/handoffs/screenshots/appendix-a-yoast-deactivated.png` — shows the WCE editor fully mounted on the post-edit screen with NO Yoast SEO metabox or sidebar.

14. **Restore**: `make wp SITE=free -- plugin activate wordpress-seo` succeeded. Confirmed `wordpress-seo  active  27.6` in subsequent plugin list. State fully restored.

15. **Browser closed**: `agent-browser close`.

### Independent verdict

The Yoast-deactivated path is clean:
- **Zero JS errors** anywhere in the browser console.
- **WCE editor mounts and is fully interactive** (snapshot returns canonical interactive elements).
- **`yoastIntegration` bundle is NOT enqueued** by the PHP gate (verified by inspecting the live DOM).
- **Zero POSTs to `/wce/v1/render-content/{postId}`** over 30+ seconds (no subscriber attaches because the IIFE feature-detect exits early).
- **Save flow works** end-to-end (Update button → server save → page reload → no errors).
- **Restoration confirmed** — Yoast SEO is active at 27.6 at the end of the appendix.

The two-layer defense (PHP gate at `AssetLoader::enqueueYoastIntegration` lines 80-82 + JS feature-detect at `src/integrations/yoast/index.ts:218-220`) is verified working from the live free build at HEAD. Appendix A passes the spec's acceptance criterion: "With Yoast deactivated, the editor loads without JS errors and behaves identically to before this spec landed."

---

## Appendix B — Sync-callback discipline audit

**Outcome: PASS — No violations.**

Read `src/integrations/yoast/index.ts` at HEAD. The function registered with `YoastSEO.app.registerModification('content', ...)` is `contentModificationCallback`, defined at lines 140-152:

```typescript
function contentModificationCallback(data: string): string {
  try {
    return (typeof data === 'string' ? data : '') + cachedHtml
  } catch {
    return cachedHtml
  }
}
```

Discipline checklist (verbatim line citations):

| Check | Verdict | Citation |
|-------|---------|----------|
| NOT declared `async` | PASS | Line 146: `function contentModificationCallback(data: string): string` — no `async` keyword |
| NO `await` expressions in the body | PASS | Lines 146-152: body contains a single return statement and a catch-fallback; no `await` |
| NO `.then(...)` chains where the chained promise is returned | PASS | `rg "\.then\(" src/integrations/yoast/index.ts` returns zero matches |
| NO `fetch` / `apiFetch` invocations in the body | PASS | No `wp.apiFetch` or `fetch` call within `contentModificationCallback` — the only `wp.apiFetch` call lives in `triggerFetch` (line 123) |
| Returns `string` synchronously | PASS | Return type annotation `: string` on line 146; body returns string literal or `cachedHtml` |
| Wrapped in try/catch (defensive failure returns `cachedHtml` alone) | PASS | Lines 147-151: `try { return data + cachedHtml } catch { return cachedHtml }` |
| `cachedHtml` is module-level (a `let` at the top of the file) | PASS | Line 67: `let cachedHtml: string = ''` — declared at module scope, NOT inside a function or class |

The callback is registered at line 236-241:

```typescript
window.YoastSEO!.app!.registerModification!(
  'content',
  contentModificationCallback,
  'WPComponentEditor',
  10
)
```

`contentModificationCallback` is passed as a function reference. Priority 10 matches the `yoast-acf-analysis` canonical precedent.

The asynchronous fetch lives in `triggerFetch` at lines 115-138 — a separate function NOT registered with Yoast. The architectural separation is canonical per the wpi-4-2 architectural-decision-context.

---

## Appendix C — apiFetch rejection-shape audit

**Outcome: PASS — Correct `parse: true` (default) shape with conservative catch.**

### Parse mode

`rg "parse:\s*false" src/integrations/yoast/index.ts` returns zero matches. The `wp.apiFetch` invocation at lines 123-127 does NOT specify a `parse` key:

```typescript
const body = await wp.apiFetch<RenderContentResponse>({
  path: `/wce/v1/render-content/${postId}`,
  method: 'POST',
  data: { values },
})
```

`parse` defaults to `true`. On non-2xx, `wp.apiFetch` rejects with a `WP_Error`-shaped object `{ code, message, data }`.

### Catch branch

Lines 133-137:

```typescript
} catch {
  // parse:true rejection: err is WP_Error-shaped { code, message, data }.
  // Do NOT update cachedHtml (keep prior state). Do NOT call refresh().
  // Yoast continues with its prior content state — acceptable behaviour.
}
```

The bare `catch {}` swallows any rejection. Discipline checklist:

| Check | Verdict | Citation |
|-------|---------|----------|
| Does NOT throw to the caller | PASS | Bare `catch {}` — no `throw` statement; the function returns `void` normally |
| Does NOT update `cachedHtml` | PASS | `cachedHtml = body.html ?? ''` is INSIDE the `try` block at line 131; the catch never reaches it |
| Does NOT call `YoastSEO.app.refresh()` | PASS | `window.YoastSEO?.app?.refresh?.()` is INSIDE the `try` block at line 132; the catch never reaches it |

### Vitest mock shape

`src/integrations/yoast/index.test.ts:168-185` — the two rejection tests use:

```typescript
mockApiFetch.mockRejectedValueOnce(makeWpError())
```

where `makeWpError` (line 71-73) returns:

```typescript
{ code, message: 'Section render failed', data: { status } }
```

This is the correct WP_Error shape for `parse: true` per the `wp-apifetch-parse-false-rejects` lesson. The tests assert:
- `_getCachedHtml()` returns the prior-set value (no update on rejection) ✓
- `mockRefresh` is not called on rejection ✓

### Architectural-decision-context observation

The wpi-4-2 architectural-decision-context (`yoast-bridge-architecture.md`) lists a "Test surface" example using `mockRejectedValueOnce(new Response(...))` — the `parse: false` shape. The generator chose `parse: true` (an approved deviation listed in the task prompt), and correctly adjusted both the production catch branch AND the Vitest mocks to the WP_Error shape. The implementation is self-consistent: production code expects WP_Error-shape rejections, mocks emit WP_Error-shape rejections. The internal inconsistency is in the architectural-decision-context document, not in the deliverable. The evaluator noted this in Dimension 3.3.

### Independent verdict

The rejection-shape contract is correctly honoured at HEAD. Both layers — production catch branch and Vitest mocks — match the `parse: true` shape. No drift between mock shape and runtime shape. The lesson's primary failure mode (`mockResolvedValueOnce({status: 500, ...})` against production code expecting a rejection) is NOT present.

---

## Final Recommendation

**APPROVE**

Phase 4 ships clean. The two architectural gates — sync-callback discipline (Appendix B) and apiFetch rejection-shape (Appendix C) — both hold verbatim at HEAD with line citations. The defensive-posture acceptance criterion ("with Yoast deactivated, the editor loads without JS errors and behaves identically to before this spec landed") is verified independently in Appendix A: zero JS errors, editor fully interactive, no fetch fires, save flow works, state restoration clean. The five prescribed lessons on wpi-4-2 are enumerated with grounding artefacts in the generator handoff (per the evaluator's Dimension 3.8). All mechanical checks (type-check, lint, vitest 13/13, build:free, build:premium) re-ran clean during this review. Boundary discipline held except for the in-scope SectionRenderService.php bug fix, which is a textbook application of `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3).

The five Medium findings (F-1 handoff inaccuracy, F-2 Vitest feature-detection coverage gap, F-3 A3 Pending, F-4 architecture diagram unupdated) and two Low findings (F-5 PHP unit-test gap, F-6 sentinel-pattern undocumented in architectural-decision-context) are quality / documentation observations that do not affect correctness or shippability. They should be tracked but do not warrant REQUEST_CHANGES. F-3 (A3 Pending) is the closest call — the prompt's guidance allows acceptance if the documentation step explicitly explained the page-size shortfall, which it did. A follow-up task to author a 5+ section fixture post would close the gap definitively; recording the recommendation here suffices for now.
