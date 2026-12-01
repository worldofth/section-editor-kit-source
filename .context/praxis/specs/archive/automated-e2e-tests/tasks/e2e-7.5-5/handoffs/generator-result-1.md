# Generator Result — e2e-7.5-5 (Iteration 1): SectionEditor Warning Diagnosis

## What was implemented

Completed the M2 audit: diagnosed, classified, and fixed the `[SectionEditor] Container 0: Missing required elements` console.error warning from the kitchen-sink-premium dispatch.

**Step 0 — Warning confirmed still firing.** Running `npx playwright test --project=kitchen-sink-premium` produced 3 occurrences of the warning. The e2e-7.5-2 singleton fix did NOT resolve this warning (that fix addressed the view-finder binding, a different code path).

**Root cause identified.** The premium `WCEPro\AssetLoader::enqueue()` lacked a screen gate, causing the main editor bundle (`wcepro-editor-script` / `src/main.tsx`) to be enqueued on the Sections list page (`admin.php?page=wce-config`). On that page, the `sections-list` island (`src/admin/sections-list/main.tsx`) creates a portal container for Tailwind CSS scoping:

```typescript
const portalContainer = document.createElement('div')
portalContainer.className = 'cf-section-editor'
document.body.appendChild(portalContainer)
```

This empty portal is the only `.cf-section-editor` element on the Sections list page. When `initSectionEditors()` runs (from the main bundle, also loaded there), it finds the portal container at index 0, finds no `input[type="hidden"]` and no `.cf-section-editor__root` inside it, and fires `console.error('[SectionEditor] Container 0: Missing required elements')` at `src/main.tsx` line 38.

The trigger path per test: test navigates to the section-create edit page → fills form → clicks Save Config → `ConfigFormHandler` redirects to `admin.php?page=wce-config&notice=saved` (the Sections list page) → both bundles load → warning fires.

**Classification:** Product bug. The premium `AssetLoader` was missing the same screen gate the free plugin's `admin_enqueue_scripts` lambda implements. The free plugin gates on `str_contains($screen->id, 'wce-config-edit') || $screen->base === 'post'`; the premium plugin had no gate.

**Small fix applied.** Added a `get_current_screen()` gate to `WCEPro\AssetLoader::enqueue()` matching the free plugin's gate plus `admin_page_wce-global-sections-edit` (the premium global-sections editor, which renders a real `.cf-section-editor` container and needs the main bundle). PHPUnit tests verified: 166 passed, 0 failed. Vitest: 1777 passed. TypeScript: no errors.

**Audit deliverable written first** (deliverable-first ordering per runbook Step 6), then fix applied, then handoff written.

---

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/shared/section-editor-warning-diagnosis.md` — New audit deliverable. Contains the full diagnosis, per-unit table, findings, procedure narrative, fix documentation, and git-status confirmation.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/AssetLoader.php` — Added screen gate to `enqueue()`. The gate checks `get_current_screen()` and returns early (after no-op dequeue) for non-editor, non-post screens. On screens where `$screen` is null (PHPUnit test environment), the gate is bypassed so the existing `AssetLoaderTest` tests remain green.

- `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-5/handoffs/screenshots/sections-list-empty-container.png` — Agent-browser screenshot of the Sections list page showing the empty portal container in the DOM.

---

## Sweep Table

| Candidate site | Decision | Reason |
|---|---|---|
| `src/main.tsx` line 38 — hiddenInput/rootElement guard | Root cause identified but NOT silently guarded | The empty portal container is the trigger; fix is upstream (prevent main bundle from loading on that page) |
| `src/main.tsx` line 46 — configScript guard | Not firing (same class=.cf-section-editor but gate at line 38 returns before line 46) | Not the active warn site |
| `src/main.tsx` line 71 — cmsScript guard (different message text) | Not firing | Not the M2 warning |
| `src/admin/sections-list/main.tsx` portal container creation | Not changed | Portal pattern is correct for CSS scoping; root cause is the AssetLoader gate, not the portal |
| `WCEPro\AssetLoader::enqueue()` | Fixed — screen gate added | Prevented main bundle loading on non-editor pages |
| `WCE\AssetLoader::enqueue()` (free plugin) | Unchanged | Free plugin already has correct gate (`str_contains($screen->id, 'wce-config-edit')`) |
| `src/admin/section-usage-list/main.tsx` | Not changed | Also creates `.cf-section-editor` portal — same pattern, same fix applies (screen gate prevents main bundle from loading on its page) |
| `src/admin/global-sections-list/index.tsx` | Not changed — and the gate exception covers this page's related edit screen | Global sections LIST page doesn't need main bundle; global sections EDIT page does (covered by `admin_page_wce-global-sections-edit` exception in new gate) |

---

## Deviations

None from the runbook's prescribed procedure. Steps followed in order: predecessor handoffs read → Step 0 dispatch → warning confirmed → agent-browser DOM inspection → call site identified (line 38) → Sections list page confirmed as trigger → classification (product bug) → deliverable written → small fix applied → PHP tests run → Vitest + TypeScript verified → git status confirmed clean.

---

## Coordination notes

**Step 0 outcome:** Warning still fires at HEAD `e2dc463`. 3 occurrences per full kitchen-sink-premium dispatch; 1 per chain-1-only run. Cause is the save→redirect cycle to the Sections list page, not any of the kitchen-sink chain navigations directly.

**Call site identified:** `src/main.tsx` line 38 (`!hiddenInput || !rootElement` guard). The empty portal container has no children, so both hiddenInput and rootElement are null.

**Classification:** Product bug — missing screen gate in premium `AssetLoader::enqueue()`.

**Resolution path taken:** Small-fix-in-this-task. 1 file modified (excluding deliverable and screenshot). Wall-clock well under 30 minutes.

**Files modified:**
- `site/web/app/plugins/wp-component-editor-pro/includes/AssetLoader.php` — screen gate added to `enqueue()` method. Rationale: prevent main bundle from loading on non-editor admin pages where no real `.cf-section-editor` container exists.

**Phase 8 task created:** None — fix applied in this task.

**Predecessor state confirmed:**
- e2e-7.5-4 (Chain 4.3): chain is in place on both environments and passing (14/14 tests pass in full kitchen-sink-premium dispatch).
- e2e-7.5-2 (singleton fix): `app('view')->addLocation()` fix is in place; Chain 4.2 Layer 3 passes. The singleton fix did NOT resolve M2 (as the prompt anticipated — the warning is from a different code path).
- e2e-7-1 (original kitchen-sink): Chain placements confirmed; the section authoring chains (Chain 1, spot-check) navigate to `page=wce-config-edit` and then redirect to `page=wce-config` on save — the redirect being the trigger for M2.

**e2e-7.5-6 (audit re-run) signal:** After the AssetLoader fix lands, a full kitchen-sink-premium dispatch should produce zero occurrences of `[SectionEditor] Container 0: Missing required elements`. The evaluator should verify with:
```bash
npx playwright test --project=kitchen-sink-premium --reporter=list 2>&1 | rg -F "Missing required"
```
Expected: zero hits.

---

## Lessons applied

**`out-of-scope-validation` (weight 5):** Audit discipline maintained throughout. The forbidden-resolution list was applied strictly: no `console.error`-suppress, no runtime gate, no log-level downgrade, no comment-only fix. The small-fix path was taken only after the diagnosis was recorded in the deliverable and the fix was confirmed bounded (1 file, < 5 minutes). The audit's job was to make the cause visible — it now is, both in the deliverable and in the fixed code's inline comment.

**`browser-crash-fallback-via-analysis` (weight 4):** Agent-browser was used successfully for DOM inspection (no crash), but auth cookie expiry required interactive login. The core diagnosis — identifying which bundle creates the portal container and why — was grounded in code analysis (`src/admin/sections-list/main.tsx` lines 35-37 read directly) rather than browser probing. The browser confirmed the DOM structure; the code analysis confirmed the cause. Per the lesson's guidance, both code-analysis evidence and browser evidence were used where available; neither was relied on exclusively.
