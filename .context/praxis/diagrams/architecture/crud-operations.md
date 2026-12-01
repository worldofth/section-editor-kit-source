---
title: "CRUD Operations: Add Section Sequence"
type: sequence
status: outdated
created: 2026-02-06
updated: 2026-11-25
spec:
changelog:
  - date: 2026-02-06
    reason: Initial creation from codebase analysis
  - date: 2026-03-12
    reason: "Code changed in sf-2-2: New values-based CRUD functions (addSectionToValues, removeSectionFromValues, duplicateSectionFromValues, moveSectionFromValues, updateFieldFromValues) with navigateFromValues() entry point. Diagram only shows Section[]-rooted operations."
  - date: 2026-04-08
    reason: "Code changed in task ce-1-1: ConfigFileManager implements parallel CRUD path through PHP file operations. Diagram currently shows only React data layer CRUD; needs assessment whether to show parallel PHP path or clarify scope."
  - date: 2026-04-08
    reason: "Code changed in task ce-1-3: ConfigFormHandler implements server-side form submission path (POST → nonce/capability check → JSON decode → ConfigFileManager::writeFile). Diagram currently shows React-only CRUD; needs assessment whether to add parallel server-side path or clarify scope to React layer only."
  - date: 2026-05-01
    reason: "Code changed in task pa-5-3: Added clipboard CRUD operations (list GET, remove DELETE, copy POST introduced in pa-5-2). ClipboardTab and ClipboardCard components interact with REST endpoints via clipboardApi.ts, backed by ClipboardRepository. Diagram now shows the full clipboard read/remove flow alongside section CRUD operations."
  - date: 2026-05-07
    reason: "Full-spec review (pa-review-full L4): added the global-sections CRUD sequence — wce/v1/global-sections (free-fronted clipboard's sister REST surface lives in the premium plugin's RestController). Covers list / find / create / update / delete / resolve / per-id usage, the 409 'blocked by usage' affected_pages payload (consumed by DeleteWithUsageDialogue), and the bulk-resolve call used by editor-side orphan reconciliation."
  - date: 2026-11-25
    reason: "Names pre-brand wce identifiers; current names after Phase 2: sekeditor/v1 and sekeditorp/v1 REST, sekeditor-* and sekeditorp-* handles, window.sekeditorCurrentValues (psl-2-5). Marked outdated, not rewritten, in this phase (maker decision at task creation, 2026-11-25). Render not run."
---

# CRUD Operations: Add Section Sequence

This diagram traces the full lifecycle of adding a section, from user click through state mutation, validation, re-render, and hidden input sync. The other CRUD operations (remove, duplicate, move, updateField) follow the same pattern with different data layer functions, so this sequence is representative of all mutations.

## Add Section Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant ACB as AddComponentButton
    participant Modal as ComponentSelectorModal
    participant ESCtx as EditorStateContext
    participant SDL as sectionsDataLayer
    participant Immer as Immer produce
    participant React as React setState
    participant VCtx as ValidationProvider
    participant CList as ComponentList
    participant HI as HiddenInput
    participant DOM as Hidden Input DOM

    User->>ACB: Click "Add Component"

    alt Single section type available
        ACB->>ESCtx: addSection(path, handle)
    else Multiple section types available
        ACB->>Modal: Open selector modal
        User->>Modal: Select section type
        Modal->>ESCtx: addSection(path, handle)
    end

    Note over ESCtx: useCallback wraps data layer call<br/>in functional setState

    ESCtx->>+SDL: addSectionOp(current, path, configs, handle)
    SDL->>SDL: findSectionConfigByPath()<br/>Navigate config tree to find matching config
    SDL->>SDL: createEmptySection() or createEmptyNestedSection()<br/>Generate UUID, build empty values

    alt path is empty (root level)
        SDL->>SDL: Push to root draft array
    else path is nested
        SDL->>SDL: navigateToPath() to find target Section[]
        SDL->>SDL: Push/splice into target array
    end

    SDL->>+Immer: produce(currentSections, draftMutation)
    Immer-->>-SDL: New immutable Section[]
    SDL-->>-ESCtx: New Section[]

    ESCtx->>React: setSectionsInternal(newSections)

    par Re-render component tree
        React->>CList: Re-render with new sections
        Note over CList: useEffect detects new section ID<br/>Auto-expands the new accordion item
        CList->>CList: setExpandedValues([...prev, newId])
    and Validation re-runs
        React->>VCtx: sections changed
        Note over VCtx: Debounced 100ms timer starts
        VCtx->>VCtx: validateAll()<br/>Walk all sections recursively
        VCtx->>VCtx: setErrors(allErrors)
    and Hidden input syncs
        React->>HI: Re-render with new sections
        HI->>HI: JSON.stringify(sections)
        HI->>DOM: inputElement.value = json
    end
```

## Other CRUD Operations

The remaining operations follow the same setState → dataLayer → Immer → re-render pattern. The key differences are:

```mermaid
sequenceDiagram
    participant UI as UI Component
    participant ESCtx as EditorStateContext
    participant SDL as sectionsDataLayer

    rect rgba(200, 230, 255, 0.3)
        Note over UI,SDL: Remove Section
        UI->>ESCtx: removeSection(path, index)
        ESCtx->>SDL: removeSectionOp(current, path, index)
        Note over SDL: navigateToPath() then splice(index, 1)
    end

    rect rgba(200, 255, 200, 0.3)
        Note over UI,SDL: Duplicate Section
        UI->>ESCtx: duplicateSection(path, index)
        ESCtx->>SDL: duplicateSectionOp(current, path, index)
        Note over SDL: JSON.parse(JSON.stringify(original))<br/>Assign new UUID, insert after original
    end

    rect rgba(255, 230, 200, 0.3)
        Note over UI,SDL: Move Section (Drag and Drop)
        UI->>ESCtx: moveSection(path, fromIndex, toIndex)
        ESCtx->>SDL: moveSectionOp(current, path, from, to)
        Note over SDL: splice(from, 1) then splice(to, 0, item)<br/>Update order on all items
    end

    rect rgba(255, 200, 255, 0.3)
        Note over UI,SDL: Update Field Value
        UI->>ESCtx: updateField(path, value)
        ESCtx->>SDL: updateFieldOp(current, path, value)
        Note over SDL: Navigate path segments<br/>Set value at final key in values object
    end
```

## Clipboard CRUD Operations (Copy, List, Remove)

The clipboard subsystem introduced in pa-4 (backend) and pa-5 (frontend) adds three CRUD operations:

```mermaid
sequenceDiagram
    actor User
    participant CT as ClipboardTab<br/>/Card
    participant CA as clipboardApi
    participant REST as wce/v1/clipboard<br/>REST endpoint
    participant DB as ClipboardRepository

    rect rgba(230, 200, 255, 0.3)
        Note over CT,DB: List Clipboard Entries (GET)
        CT->>CA: list(apiFetch)
        CA->>REST: GET /wce/v1/clipboard
        REST->>DB: getAll()
        DB-->>REST: [entry1, entry2, ...]
        REST-->>CA: [{ config, section_data }, ...]
        CA-->>CT: entries array
        CT->>CT: Render ClipboardCards for each entry
    end

    rect rgba(200, 230, 255, 0.3)
        Note over CT,DB: Remove Clipboard Entry (DELETE)
        CT->>CA: remove(apiFetch, entryId)
        CA->>REST: DELETE /wce/v1/clipboard/{entryId}
        REST->>DB: remove(entryId)
        REST-->>CA: success
        CA-->>CT: void
        CT->>CT: Update local entries state,<br/>surface errors via toast.error()
    end

    rect rgba(255, 200, 200, 0.3)
        Note over CT,DB: Copy Section to Clipboard (POST)
        Note over CT,DB: [Implemented in pa-5-2]
        CT->>CA: add(apiFetch, config, section_data)
        CA->>REST: POST /wce/v1/clipboard
        REST->>DB: add(entry) with FIFO eviction at 50
        REST-->>CA: { id, ... }
        CA-->>CT: success
        CT->>CT: toast.success('Copied')<br/>or toast.error(reason)
    end
```

## Global Sections CRUD Operations (premium)

The premium plugin owns the `wp_wce_global_sections` table and exposes CRUD via `wce/v1/global-sections` (gated on `global.yaml`). The same RestController also serves the `/usage/sections-ranked` and `/sections/{handle}/usage` endpoints used by the regular-section Usage popups.

```mermaid
sequenceDiagram
    actor User
    participant UI as Global Sections UI<br/>(Admin list / Edit page / Modal)
    participant API as globalSectionsApi
    participant REST as wce/v1/global-sections<br/>REST endpoint (premium)
    participant Repo as GlobalSectionsRepository
    participant DB as wp_wce_global_sections<br/>+ wp_wce_section_usage

    rect rgba(230, 200, 255, 0.3)
        Note over UI,DB: List + filter (GET)
        UI->>API: list(apiFetch, { category?, search? })
        API->>REST: GET /wce/v1/global-sections
        REST->>Repo: list(category?, search?)
        Repo-->>REST: [{ unique_id, section_data, name, ... }]
        REST-->>UI: row array
    end

    rect rgba(255, 200, 200, 0.3)
        Note over UI,DB: Create (POST)
        UI->>API: create({ unique_id, section_data, name, ... })
        API->>REST: POST /wce/v1/global-sections
        REST->>REST: validateSectionsAgainstGlobalAllowed(section_data)
        REST->>Repo: create({ unique_id, section_data, name, ... })
        Repo->>DB: INSERT (transactional)
        REST-->>API: 201 + persisted row
        API-->>UI: GlobalSectionRow
    end

    rect rgba(200, 230, 255, 0.3)
        Note over UI,DB: Update (PATCH)
        UI->>REST: PATCH /wce/v1/global-sections/{id}
        REST->>REST: validateSectionsAgainstGlobalAllowed(section_data)
        REST->>Repo: update(id, { section_data?, name?, ... })
        Repo->>DB: UPDATE (refresh updated_at)
        REST-->>UI: 200 + refreshed row
    end

    rect rgba(255, 230, 200, 0.3)
        Note over UI,DB: Delete (DELETE) — usage-blocked branch
        UI->>REST: DELETE /wce/v1/global-sections/{id}
        REST->>Repo: delete(id, confirm)
        Repo->>DB: SELECT affected_pages FROM wp_wce_section_usage<br/>WHERE section_identifier = id AND is_global = 1
        alt Usage rows exist + confirm=false
            DB-->>Repo: affected_pages list
            Repo-->>REST: { blocked: true, affected_pages }
            REST-->>UI: 409 Conflict (DeleteWithUsageDialogue surfaces list)
        else No usage OR confirm=true
            Repo->>DB: DELETE FROM wp_wce_global_sections
            REST-->>UI: 204 No Content
        end
    end

    rect rgba(220, 255, 220, 0.3)
        Note over UI,DB: Bulk resolve (POST) — editor-side orphan check
        UI->>API: resolve(apiFetch, [id1, id2, ...])
        API->>REST: POST /wce/v1/global-sections/resolve
        REST->>Repo: find(id) for each id (in PHP loop)
        Repo->>DB: SELECT per id
        REST-->>API: map of { id: { exists, name, category? } | { exists: false } }
        API-->>UI: ResolveResponse
    end

    rect rgba(255, 220, 230, 0.3)
        Note over UI,DB: Per-row Usage popup (GET)
        UI->>REST: GET /wce/v1/global-sections/{id}/usage<br/>(or /sections/{handle}/usage for regulars)
        REST->>Repo: findAffectedPages(id)<br/>or findAffectedPagesByHandle(handle)
        Repo->>DB: SELECT DISTINCT post_id FROM wp_wce_section_usage<br/>+ get_posts() title/edit_url
        Repo-->>REST: list<{id, title, edit_url}>
        REST-->>UI: { affected_pages }
    end
```

### Key Points

- **Functional setState prevents stale closures** -- Every CRUD wrapper uses `setSectionsInternal(current => op(current))` so rapid-fire operations always work against the latest state.

- **Immer produce ensures immutability** -- All data layer functions wrap their mutations in `produce()`, returning new objects only for paths that changed. React's identity comparison detects the update.

- **Auto-expand on add** -- ComponentList tracks section IDs in a ref. On each render, it compares new IDs against the ref and auto-expands any newly added sections via `setExpandedValues`.

- **Four parallel effects after state change** -- When sections update, the component tree re-renders, validation re-runs (debounced), HiddenInput syncs the JSON to the DOM, and (when preview is enabled) the usePreview hook debounces and sends dirty sections to the preview iframe. These happen independently.
