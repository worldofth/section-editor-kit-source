---
title: "Live Preview: Update Cycle Sequence"
type: sequence
status: implemented
created: 2026-03-09
updated: 2026-11-25
spec: live-preview
changelog:
  - date: 2026-03-09
    reason: Created during planning to communicate the debounce → dirty detection → postMessage → fragment replacement pipeline before Phase 5 implementation
  - date: 2026-03-12
    reason: "Add triggersPreviewRefresh branch (sf-7-3): after dirty detection, the hook now checks if any dirty field has triggersPreviewRefresh: true and takes a full-reload path via PreviewPanel.reload() instead of the fragment postMessage path"
  - date: 2026-05-07
    reason: "Full-spec review (pa-review-full L4): verified currency post-spec. The premium architecture work did not change the live-preview update cycle (debounce → dirty detection → postMessage / full-reload). Global-section refs render through the same sections-partial contract on the public side (renamed `sek-sections.blade.php` in the later brand rename); live-preview fragment swaps and full reloads continue to call the existing /preview endpoint regardless of whether a section is regular or a __global_wrapper__ host. No structural changes were required."
  - date: 2026-07-16
    reason: "Code changed in tasks lpl-2-1 (fragment wrapper removed, detection-with-fallback + warnings payload) and lpl-3-1 (set-based mutations, tracked-id removal, sekInit/sekDestroy lifecycle batches); refresh scheduled in lpl-5-1"
  - date: 2026-07-17
    reason: "lpl-5-1 refresh: (a) rename sweep — every pre-SEK-brand message-type prefix, rewrite-path segment, and partial name updated to its current sek: form, and the stale render-accessor narrative replaced by the actual $section include-variable threading the partials use today; (b) structural refresh — replaced the fragment-swap outerHTML loop and the controller's wrap-in-div note with the shipped $sekAttr threading + per-id detection/fallback + set-based batch-ordered client mutations (destroys → inserts → inits → reorder) + the sekInit/sekDestroy/sek:init/sek:destroy lifecycle contract + the post-load rider"
  - date: 2026-11-25
    reason: "psl-2-5 renamed the preview route and query vars: /sek-preview/{id}/{mode} is now /sekeditor-preview/{id}/{mode} (query vars sekeditor_preview_post_id and sekeditor_preview_mode), and window.__sekPreviewCleanup is now __sekeditorPreviewCleanup. This diagram still names the old forms (sek-preview in the PreviewController participant and POST paths). Marked outdated; psl-2-6 owns the rewrite. Render not run."
  - date: 2026-11-25
    reason: "Phase 2 prefix rename: identifiers renamed (psl-2-6). The body now names /sekeditor-preview/... and the other renamed identifiers (3 body spans); structure and node ids unchanged, so the psl-2-5 outdated marker is cleared and the status returns to implemented. The psl-2-5 entry above keeps the old names as written. Mermaid render not run (render left to the main thread)."
---

# Live Preview: Update Cycle Sequence

This diagram shows the update cycle that fires after the initial preview load. When the user edits a field, a debounce timer gates the update. When it fires, bidirectional watermark comparison identifies dirty fields. The hook then chooses one of two paths: if any dirty field has `triggersPreviewRefresh: true` in its YAML config, PreviewPanel performs a full iframe reload (POST to `/full` endpoint with all current section data, writing complete HTML to `contentDocument`). Otherwise, dirty section data flows via `postMessage` (`sek:update`) to the preview iframe, which POSTs to the controller's `/fragments` endpoint; the controller threads `$sekAttr` into each section's own template and runs per-id detection (wrapping only the sections whose template doesn't yet self-emit its marker, with a `warnings[]` entry for each), and the client applies the returned fragments as a set-based, batch-ordered DOM mutation — never a blind `outerHTML` swap. On success, the watermark advances; on failure, it stays put so the next cycle catches all missed changes.

## Update Cycle Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Field as FieldComponent
    participant ESCtx as EditorStateContext
    participant History as HistoryContext
    participant Hook as usePreview hook
    participant HM as historyManager<br/>getDirtySectionsSince
    participant Panel as PreviewPanel<br/>(React component)
    participant IFrame as Preview Iframe<br/>(postMessage)
    participant PJS as preview.ts<br/>(in iframe)
    participant Ctrl as PreviewController<br/>/sekeditor-preview/{id}

    User->>Field: Edit field value

    Field->>ESCtx: updateField(path, value)
    Note over ESCtx: Immer produce → new state<br/>React re-render cycle

    ESCtx->>History: onMutation(patches, inversePatches)
    Note over History: Push entry with<br/>affectedSectionIndices<br/>Advance pointer

    History-->>Hook: values changed<br/>(useEffect dependency)

    Note over Hook: Clear existing debounce timer<br/>Start new timer (config.previewDebounce ms)

    rect rgba(255, 243, 224, 0.4)
        Note right of Hook: Debounce window — user may<br/>keep editing, timer resets each time
    end

    Hook->>Hook: Debounce timer fires

    Hook->>HM: getDirtySectionsSince(lastPreviewPointer)

    alt pointer > lastPreviewPointer (forward: new edits / redo)
        Note over HM: Scan entries from<br/>lastPreviewPointer + 1 to pointer<br/>Collect dirty field handles + indices
    else pointer < lastPreviewPointer (backward: undo)
        Note over HM: Scan entries from<br/>pointer to lastPreviewPointer<br/>(no +1 offset — pointer state not yet rendered)
    else pointer === lastPreviewPointer
        Note over HM: No changes — return empty map
        HM-->>Hook: empty map
    end

    HM-->>Hook: Map of dirty field handles → indices

    Hook->>Hook: Check dirty handles against<br/>refreshFieldHandles set

    alt triggersPreviewRefresh field is dirty (full reload)

        Hook->>Hook: lastPreviewPointer = current pointer
        Note over Hook: Watermark advances immediately —<br/>full reload captures all current state

        Hook->>Panel: previewRef.reload()
        Note over Panel: setReloadCounter(c + 1)<br/>triggers loadPreview effect

        Panel->>Panel: Gather all current sections<br/>from sectionsRef

        Panel->>+Ctrl: POST /sekeditor-preview/{postId}/full<br/>{sections: [{id, templatePath, handle, values}]}

        Note over Ctrl: Render full page with<br/>all section data

        Ctrl-->>-Panel: Full HTML document

        Panel->>IFrame: contentDocument.write(html)
        Note over IFrame: Entire page replaced —<br/>preview.ts re-initializes

        IFrame->>PJS: Script execution on load
        PJS->>IFrame: postMessage({type: 'sek:status', status: 'ready'})
        IFrame-->>Hook: Status: ready

    else No triggersPreviewRefresh field dirty (fragment update)

        Hook->>Hook: Diff each known section's values<br/>against its id-keyed baseline<br/>(content-equality, not array index)

        Hook->>IFrame: postMessage({type: 'sek:update',<br/>sections: [changed sections only],<br/>allSectionIds: [every current section id]})
        Note over IFrame: Origin-validated,<br/>sek: prefix filtered

        IFrame->>PJS: message event

        PJS->>PJS: Set rendering = true
        PJS->>IFrame: postMessage({type: 'sek:status', status: 'rendering'})
        IFrame-->>Hook: Status: rendering

        PJS->>+Ctrl: POST /sekeditor-preview/{postId}/fragments<br/>{sections: [{id, templatePath, handle, values}]}

        Note over Ctrl: Authenticate user (edit_post cap)<br/>renderFragments(): for each section,<br/>thread $sekAttr into its own template<br/>via SectionRenderService::renderSection()<br/>Per-id detection: if the rendered HTML<br/>doesn't contain its data-section-id marker,<br/>wrap that fragment in a legacy<br/><div data-section-id> and record a warning<br/>naming the template and the fix

        Ctrl-->>-PJS: {fragments: {"uuid-1": "<section ...>...</section>"},<br/>warnings?: [{sectionId, templatePath, message}]}

        PJS->>PJS: console.warn each warnings[] entry<br/>(template + fix, [SEK Preview]-prefixed)

        Note over PJS: Set-based mutation, keyed on tracked ids only<br/>(seeded at load + grown by every allSectionIds/<br/>fragments key — untracked/unknown anchors survive)

        PJS->>PJS: Phase 1 — ALL destroys:<br/>move each outgoing section's element set<br/>into a temp wrapper (still attached),<br/>fire sekDestroy(wrapper) + sek:destroy

        PJS->>PJS: Phase 2 — ALL inserts:<br/>temp wrapper per section,<br/>wrapper.innerHTML = fragment<br/>(no hooks fire yet)

        PJS->>PJS: Phase 3 — ALL inits:<br/>fire sekInit(wrapper) + sek:init<br/>on each still-attached wrapper,<br/>then unwrap via replaceWith(...childNodes)

        PJS->>PJS: Phase 4 — reorder element groups<br/>to match allSectionIds order<br/>(no hooks — reorder never re-inits)

        opt Batch performed ≥1 destroy/insert/update
            PJS->>PJS: jQuery(document.body).trigger('post-load')<br/>only if window.jQuery is defined<br/>(feature-detected legacy-compat rider)
        end

        PJS->>PJS: Set rendering = false
        PJS->>IFrame: postMessage({type: 'sek:status', status: 'ready'})
        IFrame-->>Hook: Status: ready

        alt Success
            Hook->>Hook: lastPreviewPointer = current pointer
            Note over Hook: Watermark advances —<br/>next cycle only picks up new changes
        else Failure (network/server error)
            Hook->>Hook: lastPreviewPointer unchanged
            Note over Hook: Watermark stays —<br/>next cycle catches all missed changes
        end

    end
```

### Key Points

- **Two update modes** — The hook supports targeted fragment updates (default) and full iframe reloads. The mode is chosen per-cycle based on whether any dirty field has `triggersPreviewRefresh: true` in the YAML field config. Fields like theme selectors or layout toggles that affect the entire page use this flag.

- **Debounce gates all updates** — Rapid edits reset the timer. Only the latest state renders. The debounce interval comes from `config.previewDebounce` (default 500ms). Both update modes share the same debounce pipeline.

- **Bidirectional watermark handles undo/redo** — Forward case scans `lastPreviewPointer + 1` to `pointer` (the +1 skips the already-rendered entry). Backward case scans `pointer` to `lastPreviewPointer` (no +1 because the pointer's state hasn't been rendered yet). This asymmetry is intentional.

- **No wrapper divs — templates self-mark via `$sekAttr`** — `renderFragments` threads `$sekAttr` into each section's own template (`SectionRenderService::renderSection`) instead of wrapping plugin-owned output around it. Per-id detection then verifies the rendered HTML actually contains its `data-section-id` marker; only a template that hasn't been migrated yet gets the legacy `<div data-section-id>` fallback wrap, plus a `warnings[]` entry the client `console.warn`s (naming the template and the fix).

- **Set-based, batch-ordered client mutations replace the old `outerHTML` swap loop** — the client treats each section as the ordered set of top-level elements carrying its id (direct children of `[data-sek-sections]`), not a single element. One `sek:update` message is one batch, processed in four phases, always in this order: **all destroys** (outgoing sections moved into an attached temp wrapper, `sekDestroy`/`sek:destroy` fire) → **all inserts** (new/updated fragments land via `innerHTML` into fresh temp wrappers; no hooks yet) → **all inits** (`sekInit`/`sek:init` fire on each still-attached wrapper, then it unwraps via `replaceWith(...childNodes)`) → **reorder** (element groups repositioned to match `allSectionIds`; no hooks — reorder never re-inits, so node identity and any live widget state survive a pure reorder). Removal only ever targets ids the client tracks (seeded at load, grown by every `allSectionIds`/fragment key) — an untracked or nested anchor is never a removal candidate.

- **The `sekInit`/`sekDestroy` lifecycle contract plus the `post-load` rider** — both hooks are optional (silent no-op if undefined); the `sek:init`/`sek:destroy` CustomEvents dispatch unconditionally, bubbling, on the same temp-wrapper `container`. When `window.jQuery` is defined, `jQuery(document.body).trigger('post-load')` fires once after a batch that performed at least one destroy/insert/update (never for a reorder-only batch) — a feature-detected legacy-compatibility path, inert when jQuery is absent (the expected normal case for this project).

- **Full reload for triggersPreviewRefresh fields** — The watermark advances immediately (before the reload) because the full reload will POST all current section data to the `/full` endpoint, which renders the entire page. PreviewPanel writes the returned HTML directly to `contentDocument`. The iframe's `preview.ts` script re-initializes and sends a `sek:status: ready` message.

- **Failure is safe** — For fragment updates, if the POST fails, the watermark doesn't advance. The next debounce cycle will recompute dirty sections from the unchanged watermark. For full reloads, the watermark is advanced before the reload because the reload always uses the latest state via `sectionsRef`.

- **Origin validation** — The preview JS only accepts messages from the editor's origin. The `sek:` type prefix prevents collision with other postMessage users on the page.
