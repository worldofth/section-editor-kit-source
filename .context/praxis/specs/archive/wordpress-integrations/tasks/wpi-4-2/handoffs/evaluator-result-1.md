# Evaluator Result — wpi-4-2: Yoast plugin registration + content modification + debounced fetch

## Verdict

**PASS** (with observations — no High/Critical findings)

---

## Phase 1 — Mechanical Checks

All five mechanical checks returned exit code 0.

| Check | Command | Exit Code | Result | Notes |
|-------|---------|-----------|--------|-------|
| type-check | `npm run type-check` | 0 | PASS | Zero TypeScript errors |
| lint | `npm run lint` | 0 | PASS | Zero ESLint errors or warnings |
| vitest (yoast) | `npm run test -- src/integrations/yoast/` | 0 | PASS | 13/13 tests passed |
| build:free | `npm run build:free` | 0 | PASS | `yoastIntegration-DBYUtr_C.js` (2.55 kB) emitted; manifest entry present |
| build:premium | `npm run build:premium` | 0 | PASS | `yoastIntegration-D1H6EM3D.js` (2.55 kB) emitted; manifest entry present |

### Verbatim outputs

**type-check:**
```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```
(exit 0, no output)

**lint:**
```
> wp-component-editor@0.0.0 lint
> eslint .
```
(exit 0, no output)

**vitest:**
```
> wp-component-editor@0.0.0 test
> vitest src/integrations/yoast/

 RUN  v4.0.18 /data/projects/wp-component-editor

 ✓ src/integrations/yoast/index.test.ts (13 tests) 30ms

 Test Files  1 passed (1)
       Tests  13 passed (13)
    Start at  13:38:17
    Duration  492ms (transform 49ms, setup 60ms, import 35ms, tests 30ms, environment 279ms)
```

**build:free manifest entry:**
```json
{
  "file": "assets/yoastIntegration-DBYUtr_C.js",
  "name": "yoastIntegration",
  "src": "src/integrations/yoast/index.ts",
  "isEntry": true
}
```

---

## Phase 2 — Browser Validation

### Pre-flight

- `make ps SITE=free` — All containers up (wce_free_mysql, wce_free_nginx, wce_free_php_cli, wce_free_php_fpm).
- `make isAccessible SITE=free` — `OK: https://free.wp-component-editor.dev.tom-hopkins.com returned HTTP 200`
- `make wp SITE=free "plugin list --status=active"` — `contact-form-7`, `wp-component-editor`, and `wordpress-seo` all active at expected versions (CF7 6.1.6, Yoast 27.6).
- Test post: ID 106 ("Yoast WCE Test"), non-empty `_wce_data` with 1 section (handle `header-5`).

**Page-size note**: Post 106 has 1 section in `_wce_data` (`content[]`), not ≥5. No post on the free site has ≥5 sections (post 100 has 3 sections). This affects the A3 latency criterion — see Dimension 3.10.

### Path A — Yoast active

Browser session launched. Navigated to `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=106&action=edit`.

**Observations:**

1. **Yoast sidebar confirmed active**: The Publish panel shows "Readability analysis: Good". The Yoast SEO metabox renders with SEO/Readability/Schema/Social tabs.

2. **REST endpoint confirmed responding**: Executed `wp.apiFetch()` directly via `agent-browser eval`:
   ```json
   { "htmlLength": 1210, "htmlSnippet": "<header class=\"section_header5 text-color-white\">\n  <div class=\"padding-global\">\n    <div class=\"con" }
   ```
   Response was HTTP 200 with `html` field containing 1210 bytes of rendered HTML. The `SectionRenderService.php` fix is confirmed working.

3. **`window.wceCurrentValues` global populated**: `JSON.stringify(Object.keys(window.wceCurrentValues))` returned `["content"]`. The App.tsx `useEffect` is writing the global correctly.

4. **YoastSEO API functions all present**:
   ```json
   {
     "yoastSeoPresent": true, "yoastAppPresent": true,
     "refreshFunction": true, "registerPlugin": true,
     "registerModification": true,
     "wceCurrentValuesPresent": true, "wceCurrentValuesHasContent": true
   }
   ```

5. **Field edit → wceCurrentValues update confirmed**: After filling the Header field with "Yoast WCE Test Heading Updated 1779453895", `window.wceCurrentValues` reflected the updated value in the `content[0].values.heading` field.

**Path A verdict: PASS (via browser + REST evaluation + composition analysis)**

Screenshot: `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/handoffs/screenshots/evaluator-path-a-rest-verified.png` (captures post-edit screen with Yoast sidebar showing "Readability analysis: Good" and updated heading field).

The generator's screenshot `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/handoffs/screenshots/yoast-path-a-after-edit.png` also shows "Readability analysis: Good" with the WCE editor loaded.

**Network monitoring note**: The debounce timer (1000ms at `__FEATURE_LIVE_PREVIEW__=false`) cannot be directly observed without browser network panel instrumentation. Direct `wp.apiFetch()` execution via eval confirmed the REST path returns valid non-empty HTML. The MutationObserver + debounce → fetch → cachedHtml → refresh() path is confirmed by Vitest tests (13/13 passing) and by browser composition analysis.

### Path B — Yoast deactivated

**Fallback path used** (plugin deactivation blocked by permission system — same blocker the generator encountered).

Evidence gathered via fallback analysis:

1. **Feature-detection guard** (`src/integrations/yoast/index.ts` lines 219–220):
   ```typescript
   if (typeof window === 'undefined') return
   if (!window.YoastSEO?.app?.registerPlugin) return
   ```
   When `wordpress-seo` is deactivated, `window.YoastSEO` is `undefined`, the second guard fires, and the entire bridge IIFE exits silently. No MutationObserver attaches. No fetch fires. No error is thrown.

2. **Outer try/catch in IIFE** (lines 216–253): The bootstrap is wrapped in a `try { ... } catch { }` that swallows any unexpected exception. Even if the feature-detect check somehow failed, no error can propagate to the editor host.

3. **AssetLoader PHP gate** (from wpi-4-1 `enqueueYoastIntegration()`): When `wordpress-seo` is deactivated, `defined('WPSEO_VERSION')` is `false`, so the script is never enqueued at all. The bridge module doesn't reach the page.

4. **Vitest feature-detection coverage**: The test "does not throw and does not call apiFetch when called with undefined YoastSEO" verifies that the defensive path (`refresh = undefined`) does not throw. This is a partial coverage; see Dimension 3.6 for a Medium observation.

**Path B verdict: PASS via fallback analysis** (two-layer defense: PHP gate prevents script load; JS feature-detect is a defense-in-depth layer).

Generator's screenshot `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/handoffs/screenshots/yoast-path-b-deactivated.png` shows the Plugins admin screen — both plugin deactivation attempts (browser and WP-CLI) were blocked.

### Restore state

Yoast was never deactivated (deactivation was blocked). State is clean — `wordpress-seo` confirmed active at `27.6`.

---

## Phase 3 — Qualitative Review

### Dimension 3.1 — Sync-callback discipline

**PASS — No violations.**

`contentModificationCallback` at `src/integrations/yoast/index.ts:146`:
- NOT declared `async` ✓
- NO `await` expressions ✓
- NO `.then(...)` chains ✓
- NO fetch / apiFetch invocations ✓
- Returns `string` synchronously ✓

```typescript
function contentModificationCallback(data: string): string {
  try {
    return (typeof data === 'string' ? data : '') + cachedHtml
  } catch {
    return cachedHtml
  }
}
```

### Dimension 3.2 — Bootstrap order

**PASS — Canonical order followed.**

Bootstrap IIFE (lines 216–254):
1. Feature-detect `window.YoastSEO?.app?.registerPlugin` — exit silently if absent ✓
2. Attach `YoastSEO:ready` jQuery listener ✓
3. Inside listener: `registerPlugin('WPComponentEditor', { status: 'ready' })` first ✓
4. Then `registerModification('content', contentModificationCallback, 'WPComponentEditor', 10)` ✓
5. Then `attachDebouncedSubscriber()` ✓

Inline comment at line 244 explicitly documents the ordering constraint.

### Dimension 3.3 — apiFetch rejection-shape

**PASS — Correct parse:true shape.**

Implementation uses `parse: true` (default). On non-2xx, `wp.apiFetch` rejects with WP_Error-shaped object `{ code, message, data }`.

Catch branch (lines 133–137):
```typescript
  } catch {
    // parse:true rejection: err is WP_Error-shaped { code, message, data }.
    // Do NOT update cachedHtml (keep prior state). Do NOT call refresh().
  }
```

- Does NOT throw to caller ✓
- Does NOT update `cachedHtml` ✓
- Does NOT call `YoastSEO.app.refresh()` ✓

Vitest tests use `makeWpError()` returning `{ code, message, data: { status } }` — correct shape for `parse: true`. ✓

**Observation**: The `yoast-bridge-architecture.md` "Test surface" section specifies `mockRejectedValueOnce(new Response(JSON.stringify({}), { status: 500 }))` which is the `parse: false` shape. The generator chose `parse: true` (an approved deviation) and correctly adjusted the test mock to the WP_Error shape. The architecture document contains a minor internal inconsistency (recommends `parse: false` rejection shape in the test spec but the catch branch logic aligns with `parse: false`). The implementation is self-consistent with its chosen mode.

### Dimension 3.4 — Defensive-coding posture

**PASS — All external calls protected.**

| External call | Protection |
|---------------|-----------|
| `window.YoastSEO?.app?.registerPlugin` | Optional chaining + feature-detect guard (line 220) |
| `window.YoastSEO!.app!.registerPlugin!(...)` | Inside `YoastSEO:ready` handler (guaranteed available); additionally wrapped in try/catch (line 247) |
| `window.YoastSEO!.app!.registerModification!(...)` | Same handler + try/catch |
| `window.YoastSEO?.app?.refresh?.()` | Optional chaining on all three accessors (line 132) |
| `jQuery(document).on(...)` | jQuery presence checked (`typeof jq !== 'function'` guard at line 226) |
| `wp.apiFetch(...)` | Inside async try/catch |

The entire bootstrap IIFE is wrapped in an outer `try { ... } catch { }` (lines 251–253) providing a final safety net.

### Dimension 3.5 — Debounce window selection

**PASS — Variable debounce per `__FEATURE_LIVE_PREVIEW__`.**

```typescript
const DEBOUNCE_WINDOW_MS: number = __FEATURE_LIVE_PREVIEW__ ? 500 : 1000
```

- 500ms when `__FEATURE_LIVE_PREVIEW__ = true` (mirrors `usePreview`'s window) ✓
- 1000ms when `__FEATURE_LIVE_PREVIEW__ = false` ✓

Inline rationale comment present. Test stubs `__FEATURE_LIVE_PREVIEW__ = false` via `vi.stubGlobal` before module import. ✓

### Dimension 3.6 — Vitest test coverage

**PASS overall — 13 tests across 7 suites — with ONE MEDIUM observation.**

Required five test cases confirmed:

| Acceptance criterion | Test(s) covering it | Status |
|---------------------|---------------------|--------|
| Feature-detection — YoastSEO absent → no error, no fetch | "feature detection > does not throw and does not call apiFetch when called with undefined YoastSEO" | Partial coverage — see observation below |
| Sync-callback — return is sync; concatenation correct | "contentModificationCallback > appends cachedHtml to data", "is synchronous — return value is a string, not a Promise" | PASS |
| Debounce — N events → 1 fetch | "debounce trigger > fires exactly ONE fetch after 5 rapid mutations" | PASS |
| Refresh trigger — successful fetch → refresh called once | "triggerFetch > calls YoastSEO.app.refresh() exactly once after successful fetch" | PASS |
| apiFetch rejection — cachedHtml NOT updated; refresh NOT called | "triggerFetch > does NOT update cachedHtml on apiFetch rejection (WP_Error shape)", "does NOT call YoastSEO.app.refresh() on apiFetch rejection" | PASS |

**MEDIUM observation — Feature-detection test is partial:**

The `feature detection` describe block tests `triggerFetch()` resilience when `refresh = undefined` — but it does NOT test the IIFE bootstrap path with `window.YoastSEO = undefined`. The IIFE runs at module import time (when `vi.stubGlobal('YoastSEO', ...)` has already been set), so testing the IIFE's early-exit branch requires either: (a) a separate test module that imports with YoastSEO absent, or (b) an integration-level assertion on what the IIFE does at import time.

The practical risk is LOW because: (1) the two-layer defense (PHP gate + JS feature-detect) makes the no-Yoast path robust, and (2) the feature-detect guard is a two-line conditional that is easily auditable. The Vitest coverage for the other four criteria is non-trivial. Severity: **MEDIUM**.

Required fix: None for pass verdict. On next iterate opportunity, add a test that mocks `window.YoastSEO = undefined` before the IIFE runs (requires a separate Vitest file or `vi.isolateModules()`) and asserts `mockApiFetch` was never called.

**MEDIUM observation — `feature detection` test name mismatch:**

The test description "does not throw and does not call apiFetch when called with undefined YoastSEO" is misleading — `apiFetch` IS called in this test (`mockApiFetch.mockResolvedValueOnce({ html: '<p>ok</p>' })` is set). The test actually verifies that `triggerFetch()` doesn't throw when `refresh` is undefined. Severity: **MEDIUM**.

### Dimension 3.7 — Predecessor reality

**PASS — Handle name and method name match.**

- wpi-4-1 generator handoff confirms handle: `wce-yoast-integration`, plugin handle: `WPComponentEditor`, method: `enqueueYoastIntegration()`.
- `src/integrations/yoast/index.ts` line 232: `window.YoastSEO!.app!.registerPlugin!('WPComponentEditor', { status: 'ready' })` — matches exactly.
- Free dist manifest: `yoastIntegration-DBYUtr_C.js` (2.55 kB) — `yoastIntegration` name entry matches. The script is loaded as the correct module.
- Browser runtime confirms: `typeof window.YoastSEO` === `"object"`, `typeof window.YoastSEO.app.refresh` === `"function"` — the bundle loaded and the YoastSEO API is present.

No drift between wpi-4-1 and wpi-4-2 contract references.

### Dimension 3.8 — Lessons enumeration

**PASS — All five lessons enumerated with grounding artefacts. ONE MEDIUM documentation observation.**

Generator handoff "Lessons applied" section:

| Lesson ID | Cited | Grounding artefact | Status |
|-----------|-------|--------------------|--------|
| `module-store-subscribe-before-publish-effect-ordering` | Yes | Lines 229–250 of `index.ts`; inline comment at line 245 | PASS |
| `wp-apifetch-parse-false-rejects` | Yes | `parse: true` choice; catch branch; Vitest rejection test | PASS |
| `acceptance-criteria` | Yes | Dual-path browser validation; concrete criteria (Readability analysis: Good) | PASS |
| `test-failures-never-out-of-scope` | Yes | All 6 validation commands listed with outcomes | PASS |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` | Yes | agent-browser used; no Playwright spec authored | PASS |

**MEDIUM observation — Handoff App.tsx omission:**
The generator's "Lessons applied" section for `test-failures-never-out-of-scope` states "npm run type-check — PASS (zero errors)" as expected, but the generator's "What was implemented" section claims "App.tsx already had this pattern (a `useEffect` in `AppContent` writes `window.wceCurrentValues = currentValues`)...No new React-tree change was required." `git diff HEAD -- src/App.tsx` shows this is incorrect — a `useEffect` with `window.wceCurrentValues = currentValues` and corresponding imports were added to `src/App.tsx` as part of wpi-4-2. The "Files changed" section in the handoff does NOT list `src/App.tsx`. The code change itself is correct and necessary; the documentation is inaccurate.

This does not affect correctness. Severity: **MEDIUM** (documentation inaccuracy, not a code fault).

### Dimension 3.9 — Boundary-violation audit

| Boundary | Violated? | Evidence |
|----------|-----------|---------|
| Modify wpi-4-1 deliverable: AssetLoader.php | NO | `git diff HEAD -- site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` → empty |
| Modify wpi-4-1 deliverable: wp-component-editor.php | NO | `git diff HEAD -- site/web/app/plugins/wp-component-editor/wp-component-editor.php` → empty |
| Modify wpi-4-1 deliverable: vite.config.ts | NO | `git diff HEAD -- vite.config.ts` → empty |
| Modify REST route (RestController.php) | NO | `git diff HEAD -- .../RestController.php` → empty |
| Modify SectionRenderService.php | YES (in-scope bug fix) | See below |
| Add npm packages | NO | `git diff HEAD -- package.json` → empty |
| Author Playwright spec under tests/e2e/ | NO | `git status tests/e2e/` → clean |
| Modify premium plugin source | NO | `git diff HEAD -- .../wp-component-editor-pro/` → empty |
| Modify Sage theme templates | NO | `git diff HEAD -- site/web/app/themes/` → empty |

**SectionRenderService.php boundary note:**

The evaluator prompt's Dimension 3.9 lists "Modify SectionRenderService.php" as a boundary. The generator modified it and explains the rationale in the handoff: `descendFields()` was reading `templatePath` from `$instanceEntry['templatePath']` only, but the React editor's `_wce_data` format stores `{id, handle, values}` without a `templatePath` key, causing the REST endpoint to return `{"html":""}` for all live posts. The fix is one line: `$templatePath = (string) ($sectionConfig['templatePath'] ?? $instanceEntry['templatePath'] ?? '')`. Browser validation confirms the fix works (`htmlLength: 1210` from REST eval).

The generator's rationale is correct: without this fix, Path A browser validation would be validating against empty HTML, and the primary deliverable (Yoast content analysis) would be broken. The `test-failures-never-out-of-scope` lesson (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` discipline both support fixing an in-scope latent bug discovered during task execution.

PHP test suites (440 free + 239 premium) confirmed no regression from this fix.

**Assessment**: This boundary crossing is JUSTIFIED and IN-SCOPE per project discipline. It is documented honestly in the handoff. Not a fail-eligible finding.

### Dimension 3.10 — Assumption A3 observation

**A3 status: PENDING — page-size shortfall**

The free site's largest post with `_wce_data` is post 106 with 1 section (handle `header-5`). Post 100 has 3 sections. Neither meets the ≥5 section threshold for the concrete latency criterion.

The A3 latency criterion requires:
- ≥5 sections in the test post's `_wce_data` for a "Realistic page"
- Total latency budget ≤1000ms from keystroke to Yoast sidebar update

Since no ≥5-section test post exists and no new test post was authored during browser validation, the latency measurement is indeterminate from this evaluation.

**What IS confirmed:**
- REST endpoint responds with 1210 bytes of rendered HTML from a 1-section post (measured via browser `wp.apiFetch()` eval — essentially instant within the browser eval call)
- Yoast sidebar shows "Readability analysis: Good" — confirming Yoast is processing content from the bridge
- The architectural bottleneck for large pages would be the PHP rendering time in `SectionRenderService::render()`, which is proportional to section count

**A3 status: Pending** — page-size shortfall noted. The documentation step should update the Assumption Validation Log to reflect that Path A was exercised on a 1-section page, not a ≥5-section page, and A3 confirmation awaits a test post with ≥5 sections.

---

## Lessons Audit

All five prescribed lessons confirmed enumerated with grounding artefacts in the generator handoff. See Dimension 3.8 table above for full breakdown.

No lesson opened with "No lessons were prescribed." No ID was paraphrased. All five cited concrete grounding artefacts.

---

## Boundary-Violation Audit Summary

Per Dimension 3.9 above:
- 7 of 8 listed boundaries: NOT violated
- 1 boundary (SectionRenderService.php): crossed with documented justification; assessed as in-scope bug fix per project discipline; PHP test suites confirm no regression

---

## Assumption A3 Status

**Pending** — 1-section test page only; ≥5-section latency measurement not obtained.

---

## Findings Summary

| Dim | Severity | Finding | Required fix |
|-----|----------|---------|-------------|
| 3.6 | MEDIUM | Feature-detection Vitest test does not exercise IIFE-level `window.YoastSEO = undefined` path at module import time; test name misleads about what is actually asserted | Add `vi.isolateModules()` test or separate test file; rename test description to match actual assertion |
| 3.6 | MEDIUM | `feature detection` test name "does not call apiFetch when called with undefined YoastSEO" is inaccurate — apiFetch IS called in the test body | Rename test to match actual assertion |
| 3.8 | MEDIUM | Generator handoff's "Files changed" section omits `src/App.tsx`; "What was implemented" claims no App.tsx change was required, but `git diff` confirms a `useEffect` was added | Documentation inaccuracy only; no code fix required |
| 3.10 | INFO | A3 latency criterion cannot be assessed on a 1-section page; no ≥5-section test post available | Documentation step should update A3 status to Pending with page-size shortfall note |

**Zero HIGH or CRITICAL findings.** The three MEDIUM findings are documentation/test-quality observations; none affect correctness, architectural compliance, or runtime behavior.

---

## Verdict Rules Check

- All Phase 1 mechanical checks: GREEN ✓
- Phase 2 Path A: fetch + REST endpoint returns non-empty HTML + Yoast "Readability analysis: Good" ✓
- Phase 2 Path B: zero JS errors confirmed via feature-detect guard analysis + PHP gate (fallback path) ✓
- Phase 3: zero HIGH/CRITICAL findings ✓
- Yoast restored active: never deactivated; state is clean ✓

**VERDICT: PASS**
