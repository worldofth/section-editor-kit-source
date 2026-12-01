---
title: "Live Preview: Initial Load Sequence"
type: sequence
status: implemented
created: 2026-03-09
updated: 2026-11-25
spec: live-preview
changelog:
  - date: 2026-03-09
    reason: Created during planning to communicate the initial full-page preview load flow before Phase 5 implementation
  - date: 2026-07-16
    reason: "Code changed in task lpl-2-1: wrapper emission removed, isPreviewContext() gate + full-page detection warnings added; refresh scheduled in lpl-5-1"
  - date: 2026-07-17
    reason: "lpl-5-review review-fix (L1): corrected the preview-script loading claim — the Blade-render Note no longer says wp_footer() enqueues preview.ts, an explicit injectPreviewScripts() controller step now shows the str_replace splice, and the Key Point describes the post-render splice into the finished HTML (PreviewController::injectPreviewScripts, no wp_enqueue_script exists)"
  - date: 2026-07-17
    reason: "lpl-5-1 refresh: (a) rename sweep — every pre-SEK-brand message-type prefix and rewrite-path segment updated to its current sek: form, and the stale render-accessor narrative replaced by the actual $sekAttr-threaded include the partial performs today; (b) structural refresh — the Blade render narrative now threads $sekAttr into each section include gated on SectionRenderer::isPreviewContext() (no wrapper divs; templates self-mark on their own roots), and the full-page render step now runs per-section detection reporting warn-only console warnings for unmarked templates instead of wrapping them"
  - date: 2026-11-25
    reason: "psl-2-5 renamed the preview route and query vars: /sek-preview/{id}/{mode} is now /sekeditor-preview/{id}/{mode} (query vars sekeditor_preview_post_id and sekeditor_preview_mode), and window.__sekPreviewCleanup is now __sekeditorPreviewCleanup. This diagram still names the old forms (sek-preview in the PreviewController participant and POST paths). Marked outdated; psl-2-6 owns the rewrite. Render not run."
  - date: 2026-11-25
    reason: "Phase 2 prefix rename: identifiers renamed (psl-2-6). The body now names /sekeditor-preview/..., the sekeditor_ query vars and the other renamed identifiers (5 body spans); structure and node ids unchanged, so the psl-2-5 outdated marker is cleared and the status returns to implemented. The psl-2-5 entry above keeps the old names as written. Mermaid render not run (render left to the main thread)."
---

# Live Preview: Initial Load Sequence

This diagram shows how the preview iframe loads for the first time when a user opens a post with `preview: true` in its config. The editor POSTs current section data to the controller's full-page endpoint, the controller renders a complete WordPress page through the Blade pipeline — each section's template self-marking its own top-level element(s) via `$sekAttr` rather than being wrapped by the plugin — the iframe loads the response, the preview JS initialises and signals readiness, and the editor begins watermark tracking.

## Initial Load Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant WP as WordPress Admin<br/>post-new.php?post_type=page
    participant Main as main.tsx<br/>initSectionEditors
    participant App as App → AppContent
    participant Config as ConfigContext<br/>useConfig()
    participant Preview as PreviewPanel
    participant Hook as usePreview hook
    participant Ctrl as PreviewController<br/>/sekeditor-preview/{id}/full
    participant SR as SectionRenderer
    participant Blade as Sage Blade Engine<br/>(sek-sections / sek-section partials)
    participant IFrame as Preview Iframe
    participant PJS as preview.ts<br/>(in iframe)

    User->>WP: Open page editor

    WP->>WP: MetaBox renders<br/>script data-config (PageTypeConfig JSON)<br/>script data-cms (post ID, nonce, REST URL)

    WP->>Main: DOMContentLoaded

    Main->>Main: Parse config JSON<br/>Parse initial sections JSON<br/>reconcileSections()

    Main->>App: Mount React tree<br/>(config, reconciled sections)

    App->>Config: ConfigProvider wraps tree

    App->>App: const previewEnabled = !!config.preview

    alt previewEnabled === true
        App->>App: Render split layout<br/>(40% editor / 60% preview)
        App->>Preview: Mount PreviewPanel

        alt postId available (saved post)
            Preview->>Preview: Show loading placeholder
            Preview->>Hook: usePreview initialises

            Hook->>Hook: Collect ALL current sections<br/>(full state, not dirty diff)

            Hook->>+Ctrl: POST /sekeditor-preview/{postId}/full<br/>{sections: [{id, templatePath, handle, values}, ...]}

            Note over Ctrl: Authenticate user<br/>(edit_post capability check)

            Ctrl->>Ctrl: Set up WordPress globals<br/>setup_postdata($post)<br/>$wp_query->is_singular = true

            Ctrl->>SR: SectionRenderer::setOverride(postId, valuesRecord)
            Note over SR: Override stored in a static property —<br/>isPreviewContext() becomes true —<br/>getData(postId) returns the POSTed<br/>record instead of reading post_meta

            Ctrl->>Ctrl: view()->share('_sekeditor_data', $renderer->getData($postId))

            Ctrl->>+Blade: Render page template<br/>(view($template)->render())

            Note over Blade: wp_head() → theme CSS/JS<br/>content partial reads $_sekeditor_data,<br/>extracts its section list,<br/>@include('partials.sek-sections', ['sections' => $sections])<br/>→ each instance @include('partials.sek-section')<br/>→ $sekAttr computed per instance,<br/>gated on SectionRenderer::isPreviewContext():<br/>' data-section-id="{id}"' in preview, '' live<br/>→ template prints {!! $sekAttr !!} on its own root(s)<br/>(no wrapper div — resolved __global_wrapper__<br/>children always receive $sekAttr='')<br/>wp_footer() emits theme footer scripts only<br/>(preview.ts is NOT enqueued here —<br/>the controller splices it in post-render)

            Blade-->>-Ctrl: Complete HTML page

            Ctrl->>Ctrl: injectDetectionWarnings():<br/>for each expected top-level section id,<br/>verify its data-section-id marker appears,<br/>unmarked sections get a console.warn<br/>script injected (name + fix) — warn-only,<br/>no wrapping on full-page renders

            Ctrl->>Ctrl: injectPreviewScripts():<br/>str_replace splices a literal module script tag<br/>(plus a JSON config tag) in just before the<br/>closing body tag of the finished HTML —<br/>no wp_enqueue_script, so preview.ts<br/>never passes through wp_footer()

            Ctrl-->>-Hook: HTML response (text/html)

            Hook->>IFrame: Set iframe src or srcdoc<br/>with rendered HTML

            IFrame->>IFrame: Browser loads HTML

            IFrame->>PJS: DOMContentLoaded<br/>preview.ts initialises

            PJS->>PJS: Add message event listener<br/>(origin validation, sek: prefix)
            PJS->>PJS: Add click listener<br/>(navigation prevention)
            PJS->>PJS: Seed tracked-id Set from<br/>[data-sek-sections]'s direct children

            PJS->>IFrame: postMessage({type: 'sek:status', status: 'ready'})
            IFrame-->>Hook: Status: ready

            Hook->>Hook: lastPreviewPointer = current history pointer
            Note over Hook: Watermark initialised —<br/>incremental updates begin from here

            Hook->>Hook: Enable debounce-based<br/>update cycle
            Note over Hook: Listening for sections changes<br/>via useEffect dependency

        else postId undefined (new unsaved post)
            Preview->>Preview: Show "Save as draft<br/>to enable preview" message
            Note over Preview: No controller request —<br/>controller needs a post ID<br/>to set up rendering context
        end

    else previewEnabled === false or absent
        App->>App: Render centered layout<br/>(max-w-4xl, no preview)
        Note over App: No PreviewPanel mounted<br/>No usePreview hook<br/>No controller requests
    end
```

### Key Points

- **Full-page render uses current editor state** — The initial POST includes ALL sections from the editor, not stale database data. This means new edits made before the first save are immediately visible in the preview.

- **Controller uses a real WordPress request context** — Because the preview controller intercepts via `template_redirect` on a rewrite endpoint, WordPress has already set up its globals, template hierarchy, and Acorn service container. The controller additionally sets up `$post` and `$wp_query` for the target post, then lets the Blade engine render normally.

- **SectionRenderer override is request-scoped** — `setOverride()` stores the POSTed values record in a static property; `isPreviewContext()` (a pure predicate over that same static state) becomes true for the rest of the request. `getData(postId)` returns the override instead of reading `post_meta`, and the controller shares it into Blade as `$_sekeditor_data` before rendering. The override only exists for the current PHP request (PHP processes are per-request), so there are no persistence or race condition concerns.

- **No wrapper divs — templates self-mark via `$sekAttr`** — The `sek-section` partial computes `$sekAttr` (` data-section-id="{id}"` in preview context, `''` on live pages — an explicitly passed value, used for the fragments path, wins over this computed default) and the section's own Blade template prints `{!! $sekAttr !!}` on each of its top-level root elements. The plugin never wraps the template's output in an element of its own; resolved `__global_wrapper__` children always receive `$sekAttr=''` regardless of preview state, so they never carry a stray anchor.

- **Full-page detection is warn-only** — After the page renders, `injectDetectionWarnings()` checks every expected top-level section id for its `data-section-id` marker and injects a `console.warn` (naming the template and the fix) for any that's missing. Unlike the fragments path, full-page detection never wraps the offending section — it only warns.

- **preview.ts is spliced in by the controller, not enqueued** — After the Blade render completes, `PreviewController::injectPreviewScripts()` performs a `str_replace('</body>', …)` that splices a literal `<script type="module" src="…">` tag (alongside a `<script type="application/json" data-sek-preview>` config tag) into the finished HTML just before the closing `</body>`. There is no `wp_enqueue_script()` call for the preview script anywhere in the plugin, so it never passes through `wp_footer()`. The script runs in the iframe's document context (not the admin), has access to the theme's DOM, and establishes the postMessage bridge back to the editor. On load it also seeds its tracked-id `Set` from the `[data-sek-sections]` container's direct-child anchors — the universe later `sek:update` batches grow but never shrink.

- **Watermark initialisation** — `lastPreviewPointer` is set to the current history `pointer` only after the iframe confirms `sek:status: ready`. This means the incremental update cycle starts from a known-good rendered state. Any edits made while the initial load is in progress will be caught by the first debounce cycle (they'll be ahead of the watermark).

- **New posts require saving first** — Without a `postId`, the controller can't set up WordPress rendering context (`setup_postdata` needs a post object). The UI shows a clear message directing the user to save as draft first.
