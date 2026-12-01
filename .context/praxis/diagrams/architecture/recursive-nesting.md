---
title: "Recursive Nesting Model: Component Tree and Path Growth"
type: flowchart
status: outdated
created: 2026-02-06
updated: 2026-11-25
spec:
changelog:
  - date: 2026-02-06
    reason: Initial creation from codebase analysis
  - date: 2026-02-10
    reason: "Status changed to outdated: New field types added (phases 2-13) not reflected in diagram. Defer update until bft-16."
  - date: 2026-03-12
    reason: "Replaced RootComponentList with TopLevelFields -> FieldRenderer -> SectionsField -> ComponentList rendering chain. Root level now iterates config.fields generically (task sf-5-1)"
  - date: 2026-04-17
    reason: "Evaluated for config-editor-fixes Phase 5 (cef-5-2 child-section field-type + pickerFieldTypes split + user-facing childrenSections control): no structural change to the recursive cycle — child-section participates as a new node in availableSectionConfigs at the same depth as tab, and the pickerFieldTypes split is purely a data-layer filter (no component tree change). Diagram remains accurate for this phase."
  - date: 2026-05-05
    reason: "Added public-side recursive render path (pa-8.5-7): wce-sections.blade.php branches on the __global_wrapper__ handle and fires the wpce/render_global_section action handled by the premium plugin's Bootstrap.php — the resolved sections feed back into the same partial recursively, so global-section references nest the same way as regular sections. Editor-side recursion (TopLevelFields → SectionsField → ComponentList → ComponentCard → ComponentBody → FieldRenderer) is structurally unchanged."
  - date: 2026-05-06
    reason: "Phase 9 closure (pa-9-review L1): documented two non-recursive admin-list React island additions that augment the recursive editor without entering its tree. (1) The premium Global Sections admin list page is a flat PHP-rendered table; a second Vite entry (globalSectionsList, built from src/admin/global-sections-list/index.tsx) per-row mounts a RowActions component via mountIslands(), wired through the shared script_loader_tag ESM filter. The list-page island is structurally NOT recursive — each RowActions instance mounts independently into its row's data-wce-global-sections-row anchor and never nests another ComponentList. (2) Editor-side, GlobalSectionField now reads value.orphaned (set by useGlobalSectionOrphanReconciliation, a post-mount async effect outside the recursive tree) and renders a destructive-style warning branch in place of the success card when value.orphaned === true; the orphan branch is a leaf — recursion still terminates at GlobalSectionField as before."
  - date: 2026-05-07
    reason: "Phase 9.5 closure (pa-9.5-review L1): documented a third non-recursive admin-list island addition. The Section Usage admin page (wce-pro-section-usage) emits the existing PHP Rebuild button + a single React mount target #wce-section-usage-list. A third Vite entry (sectionUsageList, built from src/admin/section-usage-list/main.tsx) is enqueued via wcepro-section-usage-list and mounts a SectionUsageList component that fetches GET /wce/v1/usage/sections-ranked once and renders a flat ranked table. Like the global-sections-list island, it is structurally NOT recursive — there is no nesting; per-row 'View Pages' opens UsageListPopup as a sibling Radix dialog, never another ComponentList. Editor-side recursion (TopLevelFields → SectionsField → ComponentList → ComponentCard → ComponentBody → FieldRenderer) is structurally unchanged in Phase 9.5; ComponentCard's new BarChart Usage button is a Radix dialog leaf that fires inside an existing ComponentCard instance and does not affect the recursive cycle."
  - date: 2026-05-07
    reason: "Full-spec review (pa-review-full L4): verified currency at the spec exit gate. The recursive cycle (TopLevelFields → SectionsField → ComponentList → ComponentCard → ComponentBody → FieldRenderer) survived eleven phases unchanged. The fourth premium island handle (wcepro-sections-list-usage-button) added in pa-9.5-review-fix-H1 is a sibling — also non-recursive, independently mounted into the WCE Config sections list page — and does not introduce a new recursion node."
  - date: 2026-11-25
    reason: "Status changed to outdated (psl-2-review finding L6). The body names pre-brand `wce` files and hooks (e.g. `wce-sections.blade.php`, `wpce/render_global_section`, the `WCEPro` Bootstrap.php listener, `data-wce-global-sections-row`); the current names are `sek-sections.blade.php`, `sekeditor/render_global_section`, `SEKEditorPro\\Bootstrap` and `data-sek-global-sections-row`. Front matter only, no fence change; the rewrite is deferred to the backlog through psl-6-4 (follow-up.md) (psl-2-review sign-off, 2026-11-25)."
---

# Recursive Nesting Model: Component Tree and Path Growth

The editor supports arbitrary-depth nesting through a recursive component cycle: `ChildrenField` renders either a `ComponentBody` (single mode) or a `ComponentList` (multiple mode), which renders `ComponentCard`s, which render `ComponentBody`, which renders `FieldRenderer`, which may render another `ChildrenField`. Each level creates an independent DnD context and extends the path by its own segments.

## Component Recursion Cycle

```mermaid
flowchart TD
    subgraph root ["Root Level (iterates config.fields)"]
        direction TB
        TLF["TopLevelFields<br/><em>Iterates config.fields via FieldRenderer</em><br/><em>path=[handle] per field</em>"]
        TLF --> FR_TOP{"FieldRenderer<br/><em>Dispatches by field.type</em>"}
        FR_TOP -->|"type: sections"| SF["SectionsField<br/><em>path=[handle]</em><br/><em>value=values[handle]</em>"]
        SF --> CL_ROOT
    end

    subgraph list_root ["ComponentList (DndContext A)"]
        direction TB
        CL_ROOT["ComponentList<br/><em>Creates DndContext + SortableContext</em><br/><em>Items can only reorder within this list</em>"]
        CL_ROOT --> CC_ROOT["ComponentCard<br/><em>section=sections[i]</em><br/><em>basePath=[handle, i]</em>"]
        CC_ROOT --> CB_ROOT["ComponentBody<br/><em>Maps config.fields to FieldRenderer</em><br/><em>fieldPath=[handle, i, fieldHandle]</em>"]
    end

    CB_ROOT --> FR_ROOT{"FieldRenderer<br/><em>Switch on field.type</em>"}

    FR_ROOT -->|"type: text"| TF["TextField<br/><em>path=[i, 'heading']</em><br/>Renders input, calls updateField on change"]
    FR_ROOT -->|"type: email"| EF["EmailField<br/><em>path=[i, 'email']</em><br/>Renders input with email validation"]
    FR_ROOT -->|"type: children"| CF{"ChildrenField<br/><em>path=[i, 'tabs']</em><br/><em>Check multiple prop</em>"}

    CF -->|"multiple: false"| SINGLE
    CF -->|"multiple: true"| MULTI

    subgraph single_mode ["Single Mode"]
        direction TB
        SINGLE["SingleChildrenField<br/><em>Auto-creates empty section if missing</em><br/><em>No accordion header, always expanded</em>"]
        SINGLE --> CB_SINGLE["ComponentBody<br/><em>basePath=[i, 'tabs', 0]</em><br/>Renders fields directly"]
    end

    subgraph multi_mode ["Multiple Mode (DndContext B)"]
        direction TB
        MULTI["MultipleChildrenField<br/><em>Delegates to ComponentList</em>"]
        MULTI --> CL_NESTED["ComponentList<br/><em>Independent DndContext</em><br/><em>path=[i, 'tabs']</em>"]
        CL_NESTED --> CC_NESTED["ComponentCard<br/><em>basePath=[i, 'tabs', j]</em>"]
        CC_NESTED --> CB_NESTED["ComponentBody<br/><em>fieldPath=[i, 'tabs', j, handle]</em>"]
    end

    CB_SINGLE --> FR_DEEPER{"FieldRenderer<br/><em>Recursion continues...</em>"}
    CB_NESTED --> FR_DEEPER

    FR_DEEPER -->|"type: children"| DEEPER_CF["ChildrenField<br/><em>path=[i, 'tabs', j, 'buttons']</em><br/>Another level of nesting"]
    FR_DEEPER -->|"type: text/email"| LEAF["Leaf field<br/><em>Recursion terminates</em>"]

    DEEPER_CF -.->|"Cycle repeats"| MULTI

    classDef root_style fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef list_style fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef card_style fill:#f8fafc,stroke:#64748b,stroke-width:1px,color:#334155
    classDef field_style fill:#fdf2f8,stroke:#db2777,stroke-width:1px,color:#831843
    classDef decision_style fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef leaf_style fill:#fefce8,stroke:#ca8a04,stroke-width:1px,color:#713f12

    class TLF,SF root_style
    class FR_TOP decision_style
    class CL_ROOT,CL_NESTED list_style
    class CC_ROOT,CC_NESTED,CB_ROOT,CB_NESTED,CB_SINGLE card_style
    class TF,EF,SINGLE,MULTI field_style
    class FR_ROOT,CF,FR_DEEPER decision_style
    class LEAF,DEEPER_CF leaf_style
```

## Path Growth at Each Level

```mermaid
flowchart LR
    subgraph path_example ["Concrete Path Example: content[0] (Hero) > Tabs > Tab 1 > Title"]
        direction LR
        P1["['content']<br/><em>Sections field handle</em>"]
        P2["['content', 0]<br/><em>First section (Hero)</em>"]
        P3["['content', 0, 'tabs']<br/><em>Tabs children field</em>"]
        P4["['content', 0, 'tabs', 0]<br/><em>First tab section</em>"]
        P5["['content', 0, 'tabs', 0, 'title']<br/><em>Title field in tab</em>"]

        P1 -->|"SectionsField/ComponentList<br/>appends index"| P2
        P2 -->|"ComponentBody<br/>appends handle"| P3
        P3 -->|"ComponentList<br/>appends index"| P4
        P4 -->|"ComponentBody<br/>appends handle"| P5
    end

    classDef path_node fill:#f0f4ff,stroke:#3b82f6,stroke-width:1px,color:#1e3a5f
    class P1,P2,P3,P4,P5 path_node
```

## DnD Context Isolation

```mermaid
flowchart TD
    subgraph dnd_root ["DndContext A: Root Level"]
        direction TB
        H["Hero Section"]
        T["Tabs Section"]
        C["CTA Section"]
        H ~~~ T ~~~ C
    end

    subgraph dnd_tabs ["DndContext B: Tabs Children"]
        direction TB
        T1["Tab 1"]
        T2["Tab 2"]
        T3["Tab 3"]
        T1 ~~~ T2 ~~~ T3
    end

    subgraph dnd_buttons ["DndContext C: Buttons Children"]
        direction TB
        B1["Button 1"]
        B2["Button 2"]
        B1 ~~~ B2
    end

    T --> dnd_tabs
    T2 --> dnd_buttons

    RULE["Each ComponentList creates<br/>its own DndContext.<br/>Items can ONLY reorder<br/>within their own context.<br/>Cross-layer dragging<br/>is not possible."]

    classDef dnd_style fill:#f0fdf4,stroke:#16a34a,stroke-width:2px,color:#14532d
    classDef item_style fill:#f8fafc,stroke:#64748b,stroke-width:1px,color:#334155
    classDef rule_style fill:#fefce8,stroke:#ca8a04,stroke-width:1px,color:#713f12

    class dnd_root,dnd_tabs,dnd_buttons dnd_style
    class H,T,C,T1,T2,T3,B1,B2 item_style
    class RULE rule_style
```

## Public-Side Template Render Recursion (Global-Section Branch)

```mermaid
flowchart TD
    SECTIONS_PARTIAL["wce-sections.blade.php<br/><em>@foreach over sections</em>"]
    HANDLE_DECISION{"section.handle ==<br/>__global_wrapper__?"}
    REGULAR_PATH["Regular Branch<br/><em>@include section.templatePath<br/>with section.values</em>"]
    GLOBAL_PATH["Global Branch<br/><em>do_action_ref_array<br/>'wpce/render_global_section'<br/>passes resolvedSections by-ref<br/>+ uniqueId</em>"]
    PRO_LISTENER["WCEPro Bootstrap.php listener<br/><em>GlobalSectionsRepository::find(uniqueId)</em><br/><em>writes section_data into<br/>resolvedSections by reference</em>"]
    NONEMPTY{"resolvedSections<br/>non-empty?"}
    RECURSE["@include partials.wce-sections<br/><em>sections=resolvedSections</em>"]
    SILENT_SKIP["Silent skip<br/><em>orphan / no-premium path</em>"]

    SECTIONS_PARTIAL --> HANDLE_DECISION
    HANDLE_DECISION -->|"No"| REGULAR_PATH
    HANDLE_DECISION -->|"Yes"| GLOBAL_PATH
    GLOBAL_PATH --> PRO_LISTENER
    PRO_LISTENER --> NONEMPTY
    NONEMPTY -->|"Yes"| RECURSE
    NONEMPTY -->|"No"| SILENT_SKIP
    RECURSE -.->|"recurses on each<br/>nested __global_wrapper__"| SECTIONS_PARTIAL

    classDef partial_style fill:#f5f3ff,stroke:#7c3aed,stroke-width:2px,color:#4c1d95
    classDef decision_style fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef branch_style fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef listener_style fill:#fdf2f8,stroke:#db2777,stroke-width:1px,color:#831843
    classDef terminal_style fill:#fefce8,stroke:#ca8a04,stroke-width:1px,color:#713f12

    class SECTIONS_PARTIAL,RECURSE partial_style
    class HANDLE_DECISION,NONEMPTY decision_style
    class REGULAR_PATH,GLOBAL_PATH branch_style
    class PRO_LISTENER listener_style
    class SILENT_SKIP terminal_style
```

## Admin-List Island (Non-Recursive Mount, Pro Plugin)

```mermaid
flowchart TD
    PHP_LIST["AdminPages.php<br/><em>renderGlobalSectionsList</em><br/>flat PHP table"]
    PHP_ROW["&lt;tr data-wce-global-sections-row<br/>data-row-name<br/>data-edit-url&gt;"]
    PORTAL[".cf-section-editor<br/><em>shared scoped-CSS container</em>"]
    ESM["script_loader_tag filter<br/><em>$applyEsmTag closure</em><br/>injects type=\"module\"<br/>+ strips ?ver= cache-buster"]
    ENTRY["Vite entry: globalSectionsList<br/><em>src/admin/global-sections-list/<br/>index.tsx</em>"]
    MOUNT["mountIslands()<br/><em>queryAll(data-wce-global-sections-row)<br/>per-row independent React root</em>"]
    ROW_ACTIONS["RowActions<br/><em>flat component, no children list</em><br/>state: idle&#124;deleting&#124;blocked"]
    DELETE_DLG["DeleteWithUsageDialogue<br/><em>Radix Dialog</em>"]
    USAGE_DLG["UsageListPopup<br/><em>Radix Dialog<br/>lazy-on-open</em>"]

    PHP_LIST --> PHP_ROW
    PHP_LIST --> PORTAL
    ESM --> ENTRY
    ENTRY --> MOUNT
    PHP_ROW --> MOUNT
    PORTAL -.->|"PortalContainerProvider<br/>threads container"| ROW_ACTIONS
    MOUNT --> ROW_ACTIONS
    ROW_ACTIONS --> DELETE_DLG
    ROW_ACTIONS --> USAGE_DLG

    NO_RECURSE["Structurally non-recursive:<br/>each RowActions is a leaf;<br/>does NOT mount a ComponentList<br/>and does NOT call FieldRenderer.<br/>The PHP DOM is augmented,<br/>not displaced."]

    classDef php_style fill:#f0f4ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a5f
    classDef island_style fill:#fff1f2,stroke:#e11d48,stroke-width:2px,color:#881337
    classDef rule_style fill:#fefce8,stroke:#ca8a04,stroke-width:1px,color:#713f12

    class PHP_LIST,PHP_ROW,PORTAL,ESM php_style
    class ENTRY,MOUNT,ROW_ACTIONS,DELETE_DLG,USAGE_DLG island_style
    class NO_RECURSE rule_style
```

## Orphan Branch (Editor Recursion Termination, Pro Plugin)

```mermaid
flowchart TD
    FR["FieldRenderer<br/><em>switch on field.type</em>"]
    GSF{"global-section field<br/>value.orphaned === true?"}
    GSF_OK["GlobalSectionField<br/>(happy path)<br/><em>summary card<br/>+ Edit-in-new-tab button<br/>+ Refresh button</em>"]
    GSF_ORPHAN["GlobalSectionField<br/>(orphan branch)<br/><em>destructive-style warning<br/>+ AlertTriangle icon<br/>+ 'This global section was deleted.'<br/>buttons hidden,<br/>save NOT blocked</em>"]
    LEAF_NOTE["Both branches are leaves —<br/>recursion terminates here.<br/>The orphan flag is set by a<br/>post-mount async effect<br/>(useGlobalSectionOrphanReconciliation),<br/>not by reconcileFields."]

    FR -->|"type: global-section"| GSF
    GSF -->|"No"| GSF_OK
    GSF -->|"Yes"| GSF_ORPHAN

    classDef decision_style fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef leaf_style fill:#fefce8,stroke:#ca8a04,stroke-width:1px,color:#713f12
    classDef orphan_style fill:#fee2e2,stroke:#dc2626,stroke-width:2px,color:#7f1d1d

    class FR,GSF decision_style
    class GSF_OK leaf_style
    class GSF_ORPHAN orphan_style
    class LEAF_NOTE leaf_style
```

### Key Points

- **Component recursion cycle** -- `TopLevelFields` → `FieldRenderer` → `SectionsField` → `ComponentList` → `ComponentCard` → `ComponentBody` → `FieldRenderer` → (leaf field or `ChildrenField` → `ComponentList` → ...). The root level iterates `config.fields` generically; `SectionsField` bridges to `ComponentList` for section-type fields. The cycle repeats at each nesting level until a section has no children fields.

- **Path construction is incremental** -- Each component appends its own segment. `ComponentList` appends the section index, `ComponentBody` appends the field handle. A component only needs its `basePath` and local key to compute its children's paths.

- **Same path format everywhere** -- The alternating `[index, handle, index, handle, ...]` pattern is used for state mutation (`updateField`), validation error matching (`fieldPath`), config lookup (`getFieldConfig`), and component rendering (`basePath` prop). No translation needed.

- **Independent DnD contexts per level** -- Each `ComponentList` creates its own `DndContext` + `SortableContext`. This naturally prevents cross-layer dragging without any explicit restriction logic.

- **Two children modes** -- `multiple: false` renders a single `ComponentBody` inline (auto-creates the section if missing, no accordion, no drag handle). `multiple: true` renders a full `ComponentList` with accordion, drag-and-drop, add/remove buttons. Both store `Section[]` at runtime; the constraint is UI-only.

- **Recursion terminates naturally** -- When a section config has no children fields, `FieldRenderer` only renders leaf components (TextField, EmailField). No explicit depth limit is needed.

- **Public-side recursion uses the same partial for global-section references** -- On front-end render, `wce-sections.blade.php` checks `section.handle === '__global_wrapper__'`. If true, it fires `do_action_ref_array('wpce/render_global_section', [&$resolvedSections, $uniqueId])`; the premium `Bootstrap.php` listener calls `GlobalSectionsRepository::find($uniqueId)` and writes `section_data` back into `$resolvedSections`. The blade then `@include`s `partials.wce-sections` again with the resolved sections — so a global-section reference is structurally a recursive call to the same partial, and global-sections-containing-globals (if ever permitted) would compose naturally. The orphan path (find returns null) leaves `$resolvedSections` empty and the fragment is silently skipped — no error, no warning. The free site has no listener, so the same silent-skip path naturally covers the no-premium case. Editor-side recursion is unchanged: globals show up in the editor as a `global-section` field rendered via `GlobalSectionField`, not as a nested `ComponentList` — the public-side render is the only place the global's `section_data` is materialised into a recursive partial include.

- **Admin-list React island is structurally non-recursive** -- The premium plugin's Global Sections list page is a flat PHP table; a second Vite entry (`globalSectionsList`, built from `src/admin/global-sections-list/index.tsx`) hydrates each row with a `RowActions` component via `mountIslands()`, gated through the shared `script_loader_tag` ESM filter (`$applyEsmTag` injects `type="module"` and strips `?ver=`). Each `RowActions` is a leaf — it does not enter the recursive `ComponentList` → `ComponentCard` → `ComponentBody` cycle, does not call `FieldRenderer`, and does not nest another React island inside itself. The two Radix Dialogs it spawns (`DeleteWithUsageDialogue`, `UsageListPopup`) share a single scoped `.cf-section-editor` portal container threaded via `PortalContainerProvider`. The PHP DOM is augmented, not displaced.

- **Editor-side orphan branch is a leaf-level termination** -- `GlobalSectionField` is already a leaf in the recursive tree. `pa-9-5` adds an `orphaned` flag (set by `useGlobalSectionOrphanReconciliation`, a post-mount async effect outside the recursive tree) that switches the field to a destructive-style warning render in place of the success card. Both happy-path and orphan-path branches are leaves; the orphan branch does not extend recursion. The orphan flag is dispatched through the data layer's `updateField` so immer / undo / live-preview / unsaved-changes observe it like any other field mutation.
