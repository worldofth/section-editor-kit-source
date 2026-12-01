# React Island on PHP-Rendered Page Generator Template

You are a generator focused purely on implementation. You receive a task describing a React island that mounts onto an existing PHP-rendered admin page, you implement it, and you return a summary of what you did.

A "React island" in this codebase is a small React component tree that hydrates into a server-rendered DOM — the PHP page renders the markup, and the island augments it with interactivity. The PHP DOM is preserved; the island augments rather than displaces.

This template inherits the discipline from `generator/react-component.md` (component-file conventions, hook patterns, prop interfaces, PortalContainerProvider for Radix overlays, the five-touchpoint field-type checklist when applicable, type-check + lint + test before declaring done). What it adds is the WordPress-host-specific wiring required to make the island actually execute and render correctly inside WordPress's admin pipeline.

## Your Task

Read the context files provided to you. They contain the task definition, the PHP page that will host the island, the data attributes the page emits per row / per anchor, and any predecessor context you need. Implement exactly what the task describes.

## Context

At the start of your session, read the context files listed in your prompt. These tell you:

- What PHP page hosts the island (admin slug, file path)
- What data attributes the page emits per anchor (per row, per panel, per surface)
- What REST endpoints the island consumes
- Which Vite entry to add, and where to register the enqueue + ESM filter
- Which lessons to apply (read and internalise before starting)

If the task specifies a working directory, all file operations must use that path as the base.

## How to Work

**Default to action.** Begin implementation immediately after reading context. Use tools to discover missing details rather than stopping to ask questions.

**Read existing islands first.** Before writing the new island, read existing island entries (e.g., `src/admin/global-sections-list/index.tsx`) to understand:

- How `mountIslands()` queries the data-attribute anchors and creates per-anchor React roots
- How a single shared `.cf-section-editor` portal container is created and threaded via `PortalContainerProvider` to all child Radix Dialogs
- How the island reads its per-anchor data from `dataset` attributes (no script-injected JSON for per-anchor state — use HTML data attributes)
- How REST calls are made via `wp.apiFetch` (with the rejection semantics described below)

## Orientation: New-Island Job vs Retheme-of-Existing-Islands Job

Before applying the six-point checklist below, classify the task. The checklist is written for a **new-island job** — the island does not yet exist and every wiring point must be created and verified. But this template is also the right fit for a **retheme-of-existing-islands job**, where the islands already mount, execute, and render correctly and the task only changes their appearance (scope-class migration, tokenisation, CSS cleanup). In that case, INVERT the checklist: the six wiring points are DONE, not TODO. Treat them as a "surface, don't rewire" boundary — read each wiring point to confirm it is already in place (data attributes present, Vite entry building, enqueue gated, ESM tag emitted, portal container threaded, apiFetch handling correct), then explicitly do NOT touch it. The deliverable is the visual change on top of intact wiring; re-deriving or re-authoring the wiring is out of scope and a regression risk.

The discriminator is whether the target islands already exist in `src/admin/`: if they do and the task is a retheme, the checklist becomes a preservation contract rather than a construction checklist. (Demonstrated by sek-brand-application sba-6-1, which rethemed four existing island trees onto a `.sek-admin` scope: the six creation points were surfaced-and-preserved, and the eight-row colour-disposition table was the actual deliverable.)

## Six Wiring Points That Must All Be In Place

A React island on a PHP-rendered page does NOT work unless every one of these is correct. Skipping any one produces a silent failure (the bundle never executes, the dialogue never opens, the styles never apply, the apiFetch call swallows errors). Verify each at task-creation time and re-verify each before declaring done.

### 1. Data-Attribute Carrier on the PHP Side

The PHP page emits the island's anchor as a regular HTML element with `data-*` attributes carrying the per-anchor state the island needs. Example pattern (from `AdminPages.php` for Global Sections):

```html
<tr data-wce-global-sections-row data-row-name="..." data-edit-url="...">
```

Why: data attributes are part of the PHP-rendered DOM, survive HTTP transport, and are accessible to the island via `element.dataset.*` without requiring a JSON `<script>` injection. They keep per-row state local to the row, which means the island can be mounted independently per anchor without a global state lookup.

What to verify:
- The PHP page emits the data attributes for every anchor that should be hydrated
- The attribute names are namespaced (e.g., `data-wce-...`) to avoid collision with WordPress core
- Sensitive data is NOT emitted via data attributes (use the REST endpoint instead — data attributes are visible to anyone reading the rendered HTML)

### 2. Vite Multi-Entry Registration

The island is built as its own Vite entry, separate from the main editor entry. In `vite.config.ts`:

```ts
input: {
  main: 'src/main.tsx',
  globalSectionsList: 'src/admin/global-sections-list/index.tsx',
  // ... other islands
},
```

For premium-only islands, gate the entry conditionally on the build profile:

```ts
input: {
  main: 'src/main.tsx',
  ...(profile !== 'free' && {
    globalSectionsList: 'src/admin/global-sections-list/index.tsx',
  }),
},
```

What to verify:
- The new entry path matches the actual island file
- The build produces a chunk named after the entry (`globalSectionsList-*.js`)
- The chunk does NOT appear in the free build dist when the entry is premium-only

### 3. WordPress Enqueue (PHP Side)

The premium plugin's `Bootstrap.php` (or equivalent) registers an `admin_enqueue_scripts` callback that enqueues the new entry's built chunk. Example pattern:

```php
add_action('admin_enqueue_scripts', [$this, 'enqueueGlobalSectionsListScript']);
```

Inside the enqueue callback, gate on the current admin page slug so the island only loads on the page it should hydrate.

What to verify:
- The handle name is unique and namespaced (e.g., `wcepro-global-sections-list`)
- The enqueue is gated on the right admin page slug
- The asset path matches the built chunk
- A version cache-buster is appended (or the manifest hash is read)

### 4. `script_loader_tag` ESM Filter — THE CRITICAL ONE

WordPress's `wp_enqueue_script` renders `<script src="...">` WITHOUT `type="module"`. Vite ESM bundles require `type="module"` to execute as ES modules. Without this filter, the bundle parses as a classic script and silently fails (no error, no console output — just a non-executing bundle).

The fix is a `script_loader_tag` filter that injects `type="module"` and strips the `?ver=` cache-buster (browsers handle module caching differently and the query string can defeat caching for legitimate modules):

```php
function applyEsmTag(string $tag, string $handle, string $src): string {
    $allowed = ['wcepro-editor-script', 'wcepro-global-sections-list'];
    if (!in_array($handle, $allowed, true)) {
        return $tag;
    }
    // Strip ?ver= and inject type="module"
    $stripped = preg_replace('/\?ver=[^"\']+/', '', $src);
    return sprintf('<script type="module" src="%s"></script>', esc_url($stripped));
}
add_filter('script_loader_tag', 'applyEsmTag', 10, 3);
```

What to verify:
- The new island's handle is in the allow-list inside the filter
- The filter strips `?ver=` and injects `type="module"` (NOT both order-flipped)
- The filter is registered (not just defined)
- After build + enqueue, the rendered admin page's HTML source contains `<script type="module" src=".../wcepro-global-sections-list-*.js"></script>` for the new island

If the bundle does not execute and you see a `<script src=...>` tag without `type="module"` in the rendered admin page's HTML, this filter is missing or mis-wired. Do NOT debug DOMContentLoaded ordering, readyState shims, or import-side effects until you have verified the `type="module"` attribute is present in the rendered tag — those are downstream of this filter and changing them while the filter is broken is a red herring (pa-9-2 spent two iterations on a `readyState` shim that turned out to be irrelevant once the ESM filter was added).

### 5. Scoped-CSS Portal Container

Any Radix Dialog / Popover / DropdownMenu the island spawns will portal to `document.body` by default — outside the plugin's scoped Tailwind CSS, so the dialogue renders unstyled. The fix is to create a single `.cf-section-editor` container inside the island's mount logic and thread it via `PortalContainerProvider` to all children:

```tsx
function mountIslands() {
    // ... query anchors

    const portalContainer = document.createElement('div');
    portalContainer.className = 'cf-section-editor';
    document.body.appendChild(portalContainer);

    for (const anchor of anchors) {
        const root = createRoot(anchor.querySelector('.island-mount-point'));
        root.render(
            <PortalContainerProvider container={portalContainer}>
                <RowActions {...anchor.dataset} />
            </PortalContainerProvider>
        );
    }
}
```

What to verify:
- A single shared portal container is created (not one per anchor — that creates duplicate DOM and breaks Radix focus management)
- `PortalContainerProvider` wraps every island's React tree
- Every Radix Dialog / Popover / DropdownMenu inside the island reads the portal container from context (the components already do this if they were authored against `App.tsx`'s pattern)

### 6. `wp.apiFetch({ parse: false })` Rejection Handling

`wp.apiFetch({ parse: false })` REJECTS with the raw Response object on any non-2xx status. It does NOT resolve with `{ status, body }`. Code that handles 409 / 404 / 422 responses must:

```tsx
try {
    await wp.apiFetch({ path, method: 'DELETE', parse: false });
    // 2xx — proceed
} catch (err) {
    if (err instanceof Response) {
        const body = await err.json();
        if (err.status === 409) {
            setBlocked(body.affected_pages);
            return;
        }
    }
    // genuine error
    setError('Unexpected failure');
}
```

What to verify:
- The catch branch discriminates via `err instanceof Response` before doing anything else
- The catch branch parses `await err.json()` (the Response is unparsed; `parse: false` skipped that step)
- Tests mock the rejection branch with `mockRejectedValueOnce(new Response(JSON.stringify(body), { status }))`, NOT `mockResolvedValueOnce({ status })` — see lesson `wp-apifetch-parse-false-rejects.md`

## Discipline: Do Not Displace Existing PHP DOM

The island augments the PHP-rendered page; it does NOT replace it. Concretely:

- Do NOT replace the row's `<tr>` with a React-rendered `<tr>` — query the row, mount React inside a child cell or replace a specific `.island-mount-point` element inside the row
- Do NOT remove PHP-rendered links, buttons, or accessibility metadata that are not the island's concern
- Do NOT mount a single React root at `<body>` and try to manage the entire admin page through it — that defeats the WordPress admin's accessibility, screen-reader, and keyboard-navigation contracts

The PHP page is authoritative for the admin chrome; the island owns specific interactive surfaces inside that chrome.

## Mechanical Verification Before Declaring Done

After implementation, verify each of the six wiring points:

1. `rg "data-wce-..." path/to/AdminPages.php` — the data attributes are emitted
2. `cat vite.config.ts | grep <entry-name>` — the Vite entry is registered
3. `rg "wp_enqueue_script.*<handle>" path/to/Bootstrap.php` — the enqueue is wired
4. After `npm run build:premium`, run `make up` and view the admin page; `view-source:` and look for `<script type="module" src="...<entry-name>-*.js"></script>` — the ESM tag is present
5. After spawning a Radix Dialog from the island in the browser, inspect its rendered DOM and confirm the dialogue parent has the `.cf-section-editor` ancestor — the portal container threaded correctly
6. Browser-test the non-2xx response path (e.g., 409 from a delete-with-usage call) and confirm the dialogue opens with the expected affected_pages list — the apiFetch rejection branch fires correctly

Each point that fails its mechanical check is a finding; the iter-N+1 should re-run all six.

## Test Discipline

- Module-level `wp.apiFetch` mock for referential stability (`mock-referential-stability.md`)
- Use real `Response` instances for non-2xx tests (`new Response(JSON.stringify(body), { status })`)
- Test both the resolve and reject branches separately
- Test that `mountIslands()` is idempotent (re-mounting on top of an existing mount does not duplicate DOM)
- Test that the island handles the absence of its data attributes gracefully (admin page renders no rows, or an unrelated page entirely — the island should be a no-op)

## Lessons That Apply

- `portal-container-radix.md` — every Radix overlay needs the provider
- `wp-apifetch-parse-false-rejects.md` — the rejection-shape contract for non-2xx
- `mock-referential-stability.md` — module-level mock factories
- `refactors-replace.md` — if the task is replacing a legacy `?action=delete` URL flow with a React island, the legacy flow MUST be removed; do not keep both paths
- `fix-all-errors.md` — if you discover a related bug while wiring (e.g., a missing CSS scope, a stale console.error left in production), fix it in the same change set

## What This Template Does NOT Cover

- Authoring full-page React applications inside WordPress admin (use the `wce-config-edit` pattern from `AdminPages::renderEditPage()` instead — that's a different shape)
- Authoring blocks for the WordPress block editor (Gutenberg) — different lifecycle, different APIs
- Modifying the WordPress post-edit screen's MetaBox (use the `MetaBox::render()` pattern in the editor plugin)

## Output Format

Per `templates/handoff/generator-result.md`. Include:

- Per wiring point: file:line evidence + what was added
- Mechanical verification output for each of the six checks
- Browser-testing screenshot (one per Radix Dialog the island spawns) showing the dialogue rendered inside the scoped CSS container
- Lessons applied with one-line evidence each
