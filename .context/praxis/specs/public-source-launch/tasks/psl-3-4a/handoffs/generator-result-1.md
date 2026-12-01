# psl-3-4a generator result 1

## What was implemented

The Yoast bridge (`src/integrations/yoast/index.ts`) now registers on a normal page load. It registers at once if Yoast's app is already available when the deferred module evaluates. Otherwise it waits for Yoast by two paths: the `YoastSEO:ready` jQuery event bound on `window`, and a bounded poll for the app. Whichever arrives first registers, and a module-level `registered` flag makes registration happen exactly once.

### Yoast readiness facts (installed source, wordpress-seo 27.6)

Version: `site/web/app/plugins/wordpress-seo/wp-seo.php` header `Version: 27.6`. File: `js/dist/post-edit.js` (minified). Extracts: `<scratchpad>/yoast-ready.txt`, `yoast-app.txt`, `y3.txt`.

| Fact | Pattern in post-edit.js | Consequence |
|---|---|---|
| Yoast fires the event on `window` | `...).then(()=>{jQuery(window).trigger("YoastSEO:ready")}).catch(tt)` (after the analysis worker initialises) | A jQuery event triggered on `window` runs window handlers only, so the old `jq(document).on('YoastSEO:ready', ...)` could never fire. Confirmed against jQuery 3.7.1 `trigger` (`site/web/wp/wp-includes/js/jquery/jquery.js` around :8590-8613: the window is appended to the path only once the path reaches `document`; a window trigger has no path). |
| The app is created later, in a DOM-ready callback | `a=new N.App(u),window.YoastSEO=window.YoastSEO\|\|{},window.YoastSEO.app=a,window.YoastSEO.store=s,window.YoastSEO.analysis={}` inside `o()(()=>{...` (jQuery ready); also `window.YoastSEO=window.YoastSEO\|\|{}` at module level | A deferred ESM module evaluates before the DOM-ready callbacks, so `YoastSEO.app.registerPlugin` is absent at evaluation: the old step-1 early `return` bailed on every normal load. This is O1's mechanism. |
| A late subscriber cannot tell the event already fired | The event is a one-shot trigger with no flag set | A poll for `YoastSEO.app.registerPlugin` + `registerModification` covers a missed event and a missing jQuery. |

So O1 had two independent causes: the early return (app not yet present), and the listener bound on `document` (the event goes to `window`). The fix addresses both.

### Why that signal

The event bound on `window` is the signal Yoast's source shows. The poll (250 ms, up to 30 s) is the fallback for an event that fired before binding or for no jQuery; 30 s is far past a slow admin screen's DOM-ready plus worker start, and the bound only keeps a page where Yoast never arrives from polling for the life of the tab. The poll stops on success, and also at the bound. In the live run the poll or event registered `WPComponentEditor` and the first render-content request followed with no manual trigger. Plugin handle `'WPComponentEditor'` is unchanged (now the `YOAST_PLUGIN_HANDLE` constant). Note for the review: the handle still carries the pre-rename name; D5 does not cover it and it was left alone.

Registration order is kept: `registerPlugin`, then `registerModification('content', contentModificationCallback, handle, 10)`, then `attachDebouncedSubscriber()`. `registered` is set before registering, so a throw cannot make a later signal retry. Everything stays inside try/catch. The header comment's bootstrap description is updated, and `JQueryStatic` now accepts `Window | Document`.

## Files changed

- `/data/projects/wp-component-editor/src/integrations/yoast/index.ts` - new `registerWithYoast`/`yoastAppAvailable`/poll helpers, rewritten bootstrap IIFE, header comment.
- `/data/projects/wp-component-editor/src/integrations/yoast/index.test.ts` - 8 new cases in `bootstrap registers when Yoast becomes available`; the existing `bootstrap feature-detect early exit` block now uses fake timers (so the bootstrap poll cannot outlive a case and register against the restored stub).
- `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-3-4a/handoffs/` - this file, the reflection, `screenshots/`.

## Tests

`index.test.ts`: 25 cases (17 existing + 8 new), all pass. New cases, one behaviour each:

1. registers immediately, once, when Yoast is already ready at evaluation
2. calls `registerModification` after `registerPlugin` (invocation order, plus the `('content', fn, handle, 10)` arguments)
3. attaches the subscriber (initial fetch) only after the modification is registered
4. not ready at evaluation: no registration, then once when `YoastSEO:ready` fires on `window` (jQuery stub models window vs document targets; fake timers NOT advanced, per R4-L2)
5. poll path (no jQuery): nothing at 250 ms, registers once after the app appears, no timer left
6. ready at evaluation, then the event fires: still one registration
7. event fires twice, then the poll ticks: one registration
8. Yoast never arrives: no registration, no fetch, no throw after 31 s of timers and a stray event, `vi.getTimerCount() === 0`

There is no document-only case, as the prompt directs: the window-trigger case plus the document-binding mutant pin it.

### Mutants (scratch copy `src/integrations/yoast-mut/`, since removed; committed test file unchanged)

| Mutant | Line changed (quoted) | Cases that failed |
|---|---|---|
| M1 early return restored | inserted `return` before `// Normal page load: this module...` | case 4 (window event), case 5 (poll), case 7 |
| M2 bind on document | `jq(window).on('YoastSEO:ready', registerWithYoast)` -> `jq(document).on(...)` | case 4 only |
| M3 once-guard removed | `if (registered \|\| !yoastAppAvailable()) return` -> `if (!yoastAppAvailable()) return` | case 7 |
| M4 order swapped | `registerModification!(...)` block moved above `registerPlugin!(...)` | case 2 |
| M5 poll not stopped on success | removed `stopReadyPoll()` after `registered = true` | case 5 (timer count) |
| M6 poll bound removed | removed `if (elapsedMs >= READY_POLL_MAX_MS) stopReadyPoll()` | case 8 (timer count) |
| M7 subscriber before modification | `attachDebouncedSubscriber()` moved above `registerModification` | case 3 |

Each mutant exited 1 on its named case(s); source restored (the mutants never touched the real file). `git status --porcelain` shows only the two intended files plus `handoffs/`.

## Rebuild proof

`npm run build:free` exit 0, `npm run build:premium` exit 0. Yoast chunk from `FREE/dist/.vite/manifest.json` -> `src/integrations/yoast/index.ts`: `assets/yoastIntegration-B_P2_rdm.js`.

- `src/integrations/yoast/index.ts` 2026-11-26 13:59:20
- `dist/.vite/manifest.json` and the chunk 2026-11-26 14:01:27 (newer than the edit)
- chunk contains `registerWithYoast`/`YoastSEO:ready` (4 occurrences)

## Live check (free site, Yoast active)

- **Precondition read:** `wp plugin list`: `wordpress-seo 27.6 inactive`, `section-editor-kit 1.0.0 active`. I activated `wordpress-seo` and record that.
- **Fixture:** page 4 "Fieldwork" (`_sekeditor_data` with hero, feature highlights and more; discovered via `wp post meta list 4`, no hard-coded id in the task), post type `page`.
- **First load** (agent-browser, `--ignore-https-errors`, logged in as admin; no manual trigger; after 8 s): `Object.keys(YoastSEO.app.pluggable.plugins)` = `["replaceVariablePlugin","addFeaturedImagePlugin","WPComponentEditor"]`. Resource timing shows `.../app/plugins/section-editor-kit/dist/assets/yoastIntegration-B_P2_rdm.js` loaded and `POST`-path `.../wp-json/sekeditor/v1/render-content/4?_locale=user` requested twice (initial fetch plus one debounced from the editor mount). `agent-browser network requests` returned only the `admin-ajax.php` row, so I used the `performance.getEntriesByType('resource')` fallback from the prompt. Screenshot `01-first-load-registered.png`.
- **Edit:** opened the Hero section, filled Eyebrow (`Web studio PSL`); `window.sekeditorCurrentValues` contained `PSL`; render-content entries went 4 -> 5 within 3 s (one more request after the debounce). Screenshot `02-after-edit.png`. The page was not saved; the unsaved edit is discarded by the reload below.
- **Reload:** after reopening the edit URL, `WPComponentEditor` registered again, 2 render-content requests on load, edit not present. Screenshot `03-reload-registered.png`.
- **No-Yoast path:** `wordpress-seo` deactivated, edit screen loaded: `typeof YoastSEO` = `undefined`, 0 `yoastIntegration`/render-content resources, no `<script src*=yoastIntegration>`, `.sek-editor` present (editor loads). Console: 10 React "defaultProps will be removed" deprecation warnings (React DOM, not the bridge, which was not loaded) and no uncaught errors. Screenshot `04-no-yoast.png`.
- **Restore:** `wordpress-seo` was inactive at the start and is inactive at the end (`wp plugin list` confirms 27.6 inactive); the free stack stays up as I found it was brought up by `make up SITE=free`.

Screenshots: `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-3-4a/handoffs/screenshots/` (01 to 04).

## Gates

- `npm run type-check`: exit 0 (run right after the test edit)
- `npm run lint`: exit 0
- `npm run test -- --run`: 136 files, 3447 tests passed
- `npm run build:free`, `npm run build:premium`: exit 0
- `git status --porcelain`: `src/integrations/yoast/index.ts`, `src/integrations/yoast/index.test.ts`, and this task's `handoffs/` only

For psl-3-5: Fixed the Yoast SEO integration so the plugin now registers with Yoast on a normal page load, which means Yoast's analysis sees the sections' rendered content instead of ignoring it.

## Deviations

None.

In-scope fixes: the existing `bootstrap feature-detect early exit` block got fake timers (`vi.useFakeTimers()` in `beforeEach`, `vi.clearAllTimers()`/`vi.useRealTimers()` in `afterEach`), because the new bootstrap polls while Yoast is absent and a real-timer poll could register against the stub its `afterEach` restores.

## Coordination notes

COORDINATION-NOTE (closed: fix landed, psl-3-4a): [psl-2-review -> psl-3 task creation] src/integrations/yoast/index.ts - the Yoast bridge now registers when `YoastSEO.app` becomes available (`YoastSEO:ready` on `window` plus a bounded poll), with eight new Vitest cases and a live Yoast-active check on Yoast 27.6; the note at `progress/session-015.md:91` is already `(closed: superseded by session-016)`. Residual: the plugin handle `WPComponentEditor` keeps its pre-rename name (not covered by D5; a review decision).

## Lessons applied

- `bundle-rebuild-precondition-for-typescript-regressions`: ran `build:free` then `build:premium` before the browser and compared mtimes of the source edit, manifest and the `yoastIntegration-B_P2_rdm.js` chunk (the browser ran the bundle).
- `module-store-subscribe-before-publish-effect-ordering`: kept `registerPlugin` -> `registerModification` -> `attachDebouncedSubscriber`; cases 2 and 3 pin both orders by invocation order, mutants M4 and M7 prove them.
- `one-mutant-per-asserted-attribute`: seven scratch mutants, each quoting the changed line and naming the case it broke; the committed tests were never edited for a mutant.
- `verify-framework-specifics-against-installed-source`: Yoast's readiness signal and event target came from the installed `post-edit.js` (extracts to the scratchpad), and the jQuery stub's window/document semantics from the installed jQuery 3.7.1.
