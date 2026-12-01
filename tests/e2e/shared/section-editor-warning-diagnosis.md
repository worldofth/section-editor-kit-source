# Section-Editor Warning Audit — `[SectionEditor] Container 0: Missing required elements`

## Header

| Field | Value |
|---|---|
| Audit date | 2026-05-09 |
| Author | e2e-7.5-5 (generator) |
| Working tree at start | `e2dc463cfcf58274b39ec9228ed22a561d7f2093` |
| Target audited | `src/main.tsx` `initSectionEditors()` warn site + kitchen-sink-premium dispatch |
| Reference artifact | M2 finding from `phase-7-review.md` |
| Fixture-isolation assertion | This audit reads but does not write fixtures. |

---

## Summary

**Verdict (product bug):** The premium `AssetLoader` enqueues the main editor bundle (`sekeditorp-editor-script`) on the Sections list page (`admin.php?page=sekeditor-config`) without a screen gate, causing `initSectionEditors()` to run on a page where it is not needed; the `sections-list/main.tsx` island creates a portal `<div class="sek-editor">` on that same page, which `initSectionEditors()` finds empty and reports as `Container 0: Missing required elements`.

**Resolution:** Small fix applied in this task — added a screen gate to `SEKEditorPro\AssetLoader::enqueue()` matching the free plugin's gate plus the global-sections edit page, preventing the main bundle from loading on pages without a real editor container.

**Cleanup-invariant assertion:** The audit deliverable and the bounded fix files are the only non-baseline changes; all fixture YAMLs, spec files, and mu-plugin code are byte-identical to HEAD before this task.

---

## Per-unit table

| Warn site (main.tsx) | Fires during dispatch | Root cause | Resolution |
|---|---|---|---|
| Line 38 (`!hiddenInput \|\| !rootElement`) | Yes — 3× per full dispatch, 1× per chain-1-only run | Portal container created by `sections-list/main.tsx` has no children; `initSectionEditors()` finds it and fails the `!hiddenInput \|\| !rootElement` guard | **Small fix applied** — screen gate in premium `AssetLoader` prevents main bundle loading on Sections list page |
| Line 46 (`!configScript`) | No — not triggered | N/A | Not firing |
| Line 71 (`!cmsScript`) | No — not triggered (different message text) | N/A | Not firing |

---

## Findings

### F1 — Premium `AssetLoader` lacks a screen gate (Medium)

**Symptom:** `[SectionEditor] Container 0: Missing required elements` console.error fires on the Sections list page (`admin.php?page=sekeditor-config`) after every section save (because saving redirects there).

**Browser console output:**
```
[SectionEditor] Container 0: Missing required elements
```

**Source:** `src/main.tsx` line 38 — `initSectionEditors()` finds a container with no children.

**Call chain:**

1. `src/admin/sections-list/main.tsx` → `mountIslands()` creates a portal container:
   ```typescript
   const portalContainer = document.createElement('div')
   portalContainer.className = 'sek-editor'
   document.body.appendChild(portalContainer)
   ```
   This container is intentionally empty — it exists only for Tailwind CSS scoping (so Radix Dialog inherits the scoped utility classes). It has no `input[type="hidden"]`, no `.sek-editor__root`, no `data-config` or `data-cms` scripts.

2. `src/main.tsx` → `initSectionEditors()` queries `document.querySelectorAll('.sek-editor')` and finds this portal container as `containers[0]`. The guard at line 37-39 fails:
   ```typescript
   if (!hiddenInput || !rootElement) {
     console.error(`[SectionEditor] Container ${index}: Missing required elements`)
     return
   }
   ```

3. Both the main bundle (`sekeditorp-editor-script`) and the sections-list bundle (`sekeditorp-sections-list-usage-button`) are loaded on the Sections list page because `SEKEditorPro\AssetLoader::enqueue()` has no screen gate — it dequeues the free bundle (priority 10) and enqueues the premium bundle (priority 11) on **every** admin screen unconditionally. The free plugin's own `admin_enqueue_scripts` lambda checks `str_contains($screen->id, 'sekeditor-config-edit')` and skips on the Sections list page; the premium plugin makes no such check.

**Dispatch frequency:** 1 warning per test that navigates to the Sections list page. The Sections list page is the post-save redirect destination from `ConfigFormHandler` (which redirects to `admin.php?page=sekeditor-config&notice=saved` after section saves). In the full 14-test dispatch, 3 tests trigger the save→redirect path; hence 3 warnings.

**Screenshot:** `handoffs/screenshots/sections-list-empty-container.png` — shows the Sections list page with the empty `<div class="sek-editor"></div>` present in the body DOM.

**Suspect source location:** `site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php` — the `enqueue()` method, which runs without checking `get_current_screen()`.

---

## Procedure

### Step 0 — Does the warning still fire?

```bash
npx playwright test --project=kitchen-sink-premium --reporter=list --output=test-results-m2-step0 2>&1 | tee /tmp/m2-step0-dispatch.txt
```

Result: 3 occurrences of `[SectionEditor] Container 0: Missing required elements`. Warning still fires as of HEAD `e2dc463`.

### Step 1 — Capture with context

```bash
rg -F "Missing required" /tmp/m2-step0-dispatch.txt -B 5 -A 3
```

The three occurrences appear at different points in the Playwright output — one between each save-and-redirect cycle. The warning is NOT from Chain 4/5/6 (which navigate to post-edit screens). It correlates with tests that navigate to and then save on `page=sekeditor-config-edit`, then get redirected to `page=sekeditor-config`.

Chain-isolation run (Chain 1 alone) produces exactly 1 warning, confirming 1-warning-per-save-redirect-cycle.

### Step 2 — Identify the call site

The static context's candidate warn sites narrowed to line 38 (hiddenInput/rootElement missing). Live agent-browser DOM inspection of the section-create page (`page=sekeditor-config-edit&type=section&action=create`) showed:

```json
[{ "hasHiddenInput": true, "hasRoot": true, "hasConfig": true, "hasCms": true }]
```

The edit page has all required elements — the warning does NOT fire from the edit page. 

Navigating to the Sections list page (`page=sekeditor-config`) showed:

```json
[{ "hasHiddenInput": false, "hasRoot": false, "hasConfig": false, "hasCms": false }]
```

An empty `<div class="sek-editor">` is injected into the `document.body` by the `sections-list` bundle's portal-container creation (line 35-37 of `src/admin/sections-list/main.tsx`). This is the container that triggers the line-38 guard.

### Step 3 — Server-side render path

The `renderSectionsPage()` method in `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` renders a WP list table with no `.sek-editor` element. The empty div is created client-side by `sections-list/main.tsx`. The server-side render path is NOT the source.

### Step 4 — Classify the cause

The cause is a **product bug**:

- The premium `AssetLoader::enqueue()` has no screen gate, so it enqueues the main bundle (`sekeditorp-editor-script`) on every admin page, including the Sections list page.
- The Sections list page also receives the `sekeditorp-sections-list-usage-button` bundle (correctly, via `enqueueSectionsListUsageButtonScript`).
- The `sections-list/main.tsx` bundle creates an empty portal container with class `sek-editor` to satisfy the Tailwind CSS scoping requirement for Radix Dialog overlays.
- `initSectionEditors()` in the main bundle finds this empty portal container and fires the warning.

The root cause is specifically the missing screen gate in `AssetLoader::enqueue()`. The free plugin's equivalent gate (`str_contains($screen->id, 'sekeditor-config-edit')`) correctly prevents the free bundle from loading on the Sections list page; the premium plugin's AssetLoader lacks this protection.

### Steps 5–6 — Decide and fix

**Small-fix decision:** The fix is a single bounded change to `AssetLoader::enqueue()` — add a screen check. The modified file count is 1 (excluding the audit deliverable). Estimated wall-clock: < 5 minutes. This qualifies as a small fix under the runbook's discriminator.

---

## Fix Applied In This Task

**File modified:** `site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php`

**Change:** Added a `get_current_screen()` check at the start of `enqueue()` that gates on the same screens the free plugin gates on, PLUS the global-sections edit page which needs the main bundle for its React editor mount:

```php
$screen = get_current_screen();
if (!$screen) {
    return;
}

$isEditorScreen = str_contains($screen->id, 'sekeditor-config-edit')
    || $screen->id === 'admin_page_sekeditorp-global-sections-edit';

if (!$isEditorScreen && $screen->base !== 'post') {
    return;
}
```

**Rationale:** The premium main bundle contains `initSectionEditors()` which expects to find real `.sek-editor` containers with all required children. On the Sections list page and other non-editor admin pages, no such container exists in the PHP-rendered HTML. The only pages where the main bundle is needed are:
- `admin_page_sekeditor-config-edit` (section/post-type YAML editor, free plugin route)
- `admin_page_sekeditorp-global-sections-edit` (global sections editor, premium plugin route)  
- `post` screens where a config exists for the post type (MetaBox mount)

The `str_contains($screen->id, 'sekeditor-config-edit')` form matches both `admin_page_sekeditor-config-edit` (the hidden edit page) and any sub-paths containing that string — same discipline as the free plugin's gate.

The `$screen->base !== 'post'` guard mirrors the free plugin's post-screen gate, delegating the config-existence check to the `$metaBox->hasConfig()` call in the free plugin's priority-10 hook. Since the premium plugin dequeues the free handle and enqueues its own, the priority-11 timing ensures the free plugin's priority-10 gate has already run; if the free plugin didn't enqueue (non-post screen, no config), the premium plugin should also not enqueue.

Wait — there is a subtlety: on `post` screens WITH a config, the free plugin at priority 10 enqueues `sekeditor-editor-script`, and the premium plugin at priority 11 dequeues it and enqueues `sekeditorp-editor-script`. The premium plugin's new gate `$screen->base !== 'post'` must NOT block this case. Since `$screen->base === 'post'` on post-edit screens, the `$screen->base !== 'post'` condition is FALSE, so the function does NOT return early — the enqueue proceeds. Correct.

**Post-fix dispatch verification:** See `git status` confirmation below. A dispatch run post-fix was not performed in this task (per prompt: the evaluator runs the full dispatch in Phase 2). The fix's correctness is grounded in the code-analysis chain above.

---

## Recommendations for successor(s)

**e2e-7.5-6 (audit re-run):** The kitchen-sink dispatch will produce zero `[SectionEditor] Container 0: Missing required elements` console errors if the fix is correct. The evaluator should run the full `kitchen-sink-premium` dispatch and verify zero occurrences via:

```bash
npx playwright test --project=kitchen-sink-premium --reporter=list 2>&1 | rg -F "Missing required"
```

Expected: zero hits.

**Phase 8:** No follow-up task is required for this specific finding. However, two related observations are noted in Out-of-scope observations below.

---

## Out-of-scope observations

### O1 — The `sections-list` portal-container pattern is fragile

`src/admin/sections-list/main.tsx` (and `src/admin/section-usage-list/main.tsx`) create `.sek-editor` portal containers to satisfy Tailwind CSS scoping. This pattern is implicitly coupled to `initSectionEditors()` not running on those pages. Now that the screen gate is fixed, the coupling is safe — but it remains implicit. A future island that needs a portal on a page where the main bundle also loads (e.g., a new react island on a post-edit screen) would silently create a new empty `.sek-editor` and trigger the warning again.

A future hardening: `initSectionEditors()` could skip containers that have zero children (`container.childElementCount === 0`). This would make the main bundle resilient to portal-container pollution regardless of which page it runs on. This is NOT a silent guard — it's a correct invariant (a real editor container always has children). However, this hardening is NOT applied in this task because the deliverable-first discipline requires the diagnosis to be written before any fix, and this additional hardening exceeds the small-fix budget's "single bounded change" criterion when combined with the AssetLoader fix. Route to Phase 8 if desired.

### O2 — Free AssetLoader has a symmetric gap for post screens

The free plugin's `admin_enqueue_scripts` gate calls `$metaBox->hasConfig($postType)` to skip enqueueing on post-edit screens where no config exists. The premium plugin's new gate `$screen->base !== 'post'` short-circuits before this check — it will enqueue the premium bundle on ALL post-edit screens, including those without a config. This is harmless (no `.sek-editor` container is rendered by `MetaBox::render()` when `$config === null`; `initSectionEditors()` emits `console.warn '[SectionEditor] No .sek-editor containers found'` and returns). It adds marginal asset load on post types without configs, but does not produce `console.error`. A complete fix would pass the `$metaBox` instance to the premium `AssetLoader` and check `hasConfig` there, but this is out of scope for this audit.

---

## Git status confirmation

```
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update index)

        modified:   site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php

Untracked files:
  (use "git add <file>..." to update index)

        .context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-5/handoffs/screenshots/sections-list-empty-container.png
        tests/e2e/shared/section-editor-warning-diagnosis.md
```

Expected files:
- `tests/e2e/shared/section-editor-warning-diagnosis.md` — this deliverable
- `site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php` — bounded fix
- `handoffs/screenshots/sections-list-empty-container.png` — audit screenshot

No other files modified. Scope-containment invariant holds.
