verdict: pass
yoast_version: 27.6
registered_on_load: yes; after_reload: yes
render_request: 200; /wp-json/sekeditor/v1/render-content/4 (2 requests on load, 200 each, fetch initiator)
plugin_state_restored: yes; wordpress-seo inactive → activated for the check → inactive (confirmed by `wp plugin list`)

# Evaluator Result: psl-3-4a (iteration 1)

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed
browser_checkpoints:
  - description: "Normal load, Yoast active, no manual trigger: WPComponentEditor registered, render-content 200"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-3-4a/handoffs/screenshots/eval-01-first-load.png"
  - description: "Reload: registered again, render-content 200"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-3-4a/handoffs/screenshots/eval-02-reload.png"
  - description: "Edit Hero Eyebrow: exactly one new render request after debounce (4 → 5, stable at 5)"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-3-4a/handoffs/screenshots/eval-03-after-edit.png"
  - description: "Yoast inactive: no bridge script, no render requests, editor mounts"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-3-4a/handoffs/screenshots/eval-04-no-yoast.png"
feedback:
  - issue: "Stray duplicate section banner in index.ts: `// ─── Bootstrap IIFE ───` appears twice (once above the new `Registration (exactly once)` banner, once above the IIFE)."
    why: "Cosmetic only; the first banner labels nothing."
    suggestion: "Delete the first of the two banners at the top of the new block."
    files: ["src/integrations/yoast/index.ts"]
verdict: pass
iteration: 1
```

## Phase 1: Mechanical checks

- `make up SITE=free` exit 0; `make isAccessible SITE=free`: HTTP 200.
- `npm run type-check` exit 0.
- `npm run lint` exit 0.
- `npm run test -- --run` exit 0: 136 files, 3447 tests passed (includes `src/integrations/yoast/index.test.ts`, all new cases; the full-suite pass, and the 8-case block `bootstrap registers when Yoast becomes available` read in source, lines 563-704).
- `npm run build:free` exit 0; `npm run build:premium` exit 0.
- Freshness: manifest key `src/integrations/yoast/index.ts` → `assets/yoastIntegration-B_P2_rdm.js`. Source edit 13:59:20, test edit 14:00:10, chunk 14:05:00 (newer). Chunk holds the fix: `registerWithYoast` x4 occurrences, `YoastSEO:ready` x1 (`rg -o -F ... | wc -l`).

## Phase 2: The tests bite

- Event target confirmed first in the installed bundle (`ready.txt`): `...).then(()=>{jQuery(window).trigger("YoastSEO:ready")}).catch(tt)`. jQuery path (`jquery.js:8605-8613`): window is added to the event path only when the path reached `document`, so a window trigger reaches window handlers only.
- Test stub (`installJqueryStub`, test file lines 545-561): `triggerOnWindow` runs window handlers only; `triggerOnDocument` runs document then window handlers. That matches the installed jQuery. No document-only stop. The window-trigger case (line 633) never advances fake timers, so a poll tick cannot rescue it (R4-L2 satisfied).
- Mutants, on a scratch copy `src/integrations/yoast-mut/` (created and removed; `git status --short src` afterwards shows only the two intended files):
  - M2 (document binding): `jq(window).on('YoastSEO:ready', registerWithYoast)` → `jq(document).on('YoastSEO:ready', registerWithYoast)`. exit 1; failed: `does not register at evaluation when Yoast is not ready, then registers once when YoastSEO:ready fires on window`. Does not survive.
  - M1 (early return restored): `// Yoast already up when this deferred module evaluates...` line replaced by `return`. exit 1; 7 cases failed, including the not-ready-at-evaluation window case, the poll case, and the immediate-registration case.
  - M3 (once-guard removed): `if (registered || !yoastAppAvailable()) return` → `if (!yoastAppAvailable()) return`. exit 1; failed: `registers once when YoastSEO:ready fires twice and the poll then ticks`.
  - X1 (mine, poll never stops): `if (elapsedMs >= READY_POLL_MAX_MS) stopReadyPoll()` removed. exit 1; failed: `does nothing and leaves no timer running when Yoast never arrives within the bound`.
  - X2 (mine, registerPlugin dropped): `window.YoastSEO!.app!.registerPlugin!(...)` → `void 0`. exit 1; failed `calls registerModification after registerPlugin` plus the registration-count cases.
- Restore: scratch dir removed; the committed files were never edited by me; `git diff -- src/integrations/yoast/` is the generator's diff (status shows only `index.ts` and `index.test.ts` modified).

## Phase 3: Browser (free site, Yoast active)

- Precondition: `wp plugin list`: contact-form-7 6.1.6 active, plugin-check 2.1.0 active, section-editor-kit 1.0.0 active, wordpress-seo 27.6 inactive. I activated wordpress-seo; Yoast version 27.6.
- Fixture: page 4 "Fieldwork" (found via `wp post list --meta_key=_sekeditor_data`; type `page`, Hero section present). Original `_sekeditor_data` md5 `ff90d6c9859fa2ba5fbd05b028862bea`.
- Normal load (`agent-browser close`, login with `--ignore-https-errors` on the first open, then the edit URL, 10 s wait, no manual trigger):
  - `agent-browser eval 'JSON.stringify(Object.keys(YoastSEO.app.pluggable.plugins))'` → `["replaceVariablePlugin","addFeaturedImagePlugin","WPComponentEditor"]`.
  - Resource timing (fallback; the network log lists only admin-ajax): `yoastIntegration-B_P2_rdm.js` 200 (script); `/wp-json/sekeditor/v1/render-content/4` 200 x2 (fetch).
- Reload: same plugin list including `WPComponentEditor`; render-content 200 x2 on the fresh load.
- Edit: opened Hero (`@e100`), `fill @e104 "Web studio EVAL"`; render-content count 4 → 5 after the debounce, still 5 three seconds later: exactly one new request. Not saved. Stored `_sekeditor_data` md5 after the check: `ff90d6c9859fa2ba5fbd05b028862bea`, identical to the original.
- No Yoast: `wp plugin deactivate wordpress-seo`, edit screen reloaded: `{"yoast":"undefined","scripts":0,"res":0,"editor":true}`: no bridge script, no bridge or render resources, `.sek-editor` mounted. Console errors are only React "Support for defaultProps will be removed" deprecation warnings (React DOM), none from the bridge.
- Restore: `wp plugin list` at the end: wordpress-seo 27.6 inactive (as found).

## Phase 4: Qualitative

- Readiness logic matches the installed source: event name `YoastSEO:ready`, triggered on `window`, bound on `window`; app shape check requires both `registerPlugin` and `registerModification` functions. Poll is 250 ms, stops on success (`registerWithYoast` calls `stopReadyPoll`) and at 30 s; `registered` flag set before the try block, so registration is exactly once, and a throw cannot trigger a retry.
- Order unchanged: `registerPlugin`, `registerModification`, `attachDebouncedSubscriber`; the comment citing `module-store-subscribe-before-publish-effect-ordering` stays true; tests pin both orders.
- Absent Yoast and no event: the poll ends at 30 s with no timer left (`vi.getTimerCount() === 0` asserted); no throw.
- Test isolation: each case sets stubs, calls `vi.resetModules()` in `beforeEach` and dynamically imports; `afterEach` clears timers, restores real timers and the `YoastSEO` stub, deletes the `jQuery` global. The older early-exit block got fake timers so no real-timer poll leaks. No order dependence seen.
- Scope: only `src/integrations/yoast/index.ts` and `index.test.ts` changed outside the task folder; the handle string `'WPComponentEditor'` is unchanged (now `YOAST_PLUGIN_HANDLE`).
- One cosmetic finding (the duplicate banner above); it does not block.

## Verdict

pass (iteration 1). Every mechanical check is green, the mutants are caught (including the document-binding one by the window-trigger case alone), and the live Yoast-active check shows registration and a 200 render request on a plain load and after reload with no manual trigger.
