---
title: "Overall Architecture: Context Providers & Data Flow"
type: flowchart
status: outdated
created: 2026-02-06
updated: 2026-11-25
spec:
changelog:
  - date: 2026-02-06
    reason: Initial creation from codebase analysis
  - date: 2026-02-06
    reason: Separated init-time and runtime paths to avoid implying reconciliation runs more than once
  - date: 2026-02-16
    reason: "Added subscribe/getFieldValue methods to EditorStateProvider node (task lf-3-1: subscription registry)"
  - date: 2026-03-09
    reason: "Added preview layout decision to AppContent: conditional split panel (40% editor / 60% iframe) when config.preview is enabled (task lp-2-1)"
  - date: 2026-03-10
    reason: "Wired live preview update pipeline: usePreview hook manages debounce, dirty section detection, postMessage to iframe, and watermark advancement. Preview iframe is now active with full-page POST load and fragment updates (task lp-5-4)"
  - date: 2026-03-12
    reason: "Replaced RootComponentList with TopLevelFields: top-level rendering now iterates config.fields via FieldRenderer, with SectionsField handling section-type fields (task sf-5-1)"
  - date: 2026-03-12
    reason: "Updated initialization and provider nodes: reconcileValues replaces reconcileSections, state is values record not Section[] (task sf-5-2)"
  - date: 2026-04-09
    reason: "Added AdminPages parallel mount path for config editor screens alongside MetaBox path (task ce-2-1: render edit/create pages)"
  - date: 2026-04-13
    reason: "Added field-type loader to AdminPages: loadFieldTypes() discovers field-type YAMLs from configs/field-types/, wraps them in PageTypeConfig shape for React editor (task cev2-2-1)"
  - date: 2026-05-05
    reason: "Added template-side global-section render branch (pa-8.5-7): wce-sections.blade.php @foreach now switches on __global_wrapper__ handle and fires do_action_ref_array('wpce/render_global_section', ...) — premium plugin's Bootstrap.php registers the listener that resolves the unique_id via GlobalSectionsRepository::find() and writes section_data back into $resolvedSections. Orphan path returns silently. Hook is registered unconditionally (NOT gated on global.yaml) so existing published references keep rendering even if global.yaml is later removed."
  - date: 2026-05-06
    reason: "Phase 9 closure (pa-9-review L1): added admin-list React island mount path. The Global Sections list admin page is rendered server-side as a PHP table; AdminPages.php emits per-row data attributes (data-wce-global-sections-row, data-row-name, data-edit-url) and a hidden .cf-section-editor portal container. The premium plugin enqueues a second Vite entry (wcepro-global-sections-list, built from src/admin/global-sections-list/index.tsx) that mountIslands() per-row to render RowActions (Delete + Usage buttons), which open Radix Dialogs (DeleteWithUsageDialogue, UsageListPopup) calling the wpce/v1 REST routes (DELETE /global-sections/{id}, GET /global-sections/{id}/usage). The shared script_loader_tag filter ($applyEsmTag) injects type=\"module\" on both wcepro-editor-script and wcepro-global-sections-list handles so the bundles parse as ES modules under WordPress's enqueue pipeline. The 409 'blocked' response carries an affected_pages list which DeleteWithUsageDialogue surfaces; UsageListPopup is lazy-on-open. Editor-side orphan detection (pa-9-5) added: useGlobalSectionOrphanReconciliation runs as a post-mount async effect from App.tsx (gated on __FEATURE_FIELD_GLOBAL_SECTION__), walks values + section configs to collect global-section unique_ids, calls POST /wce/v1/global-sections/resolve once with deduplicated ids, and dispatches updateField({...leafValue, orphaned: true}) per missing id — mutation flows through the data layer so immer/undo/live-preview/unsaved-changes observe it. Reconcile functions in sectionsDataLayer.ts remain synchronous (no async branch added)."
  - date: 2026-05-07
    reason: "Phase 9.5 closure (pa-9.5-review L1): added the third premium React island — sectionUsageList — and a third Vite entry / third script_loader_tag ESM filter handle (wcepro-section-usage-list). The Section Usage admin page (wce-pro-section-usage) is now rendered as the existing PHP Rebuild button + a React island mounted into #wce-section-usage-list. The island fetches GET /wce/v1/usage/sections-ranked (UNION of regular and global usage queries, ordered by usage_count DESC) and renders a ranked table; per-row 'View Pages' action opens UsageListPopup against either /wce/v1/sections/{handle}/usage (regulars) or /wce/v1/global-sections/{id}/usage (globals) by section.kind. UsageListPopup itself was generalised in pa-9.5-4 from (uniqueId, rowName) to (endpoint, title) so the same component now backs THREE call sites: RowActions on the global-sections list, ComponentCard's BarChart button (regular sections, gated on isPremiumActive && handle !== '__global_wrapper__'), and SectionUsageList's per-row action — plus, post-pa-9.5-fix-H1, the sections list on the wce-config admin page (third call site for the regular-section endpoint). The shared $applyEsmTag closure now injects type=\"module\" on three handles: wcepro-editor-script, wcepro-global-sections-list, wcepro-section-usage-list. UsageIndexer::extractSections() (pa-9.5-1) was extended to walk Tabs ValuesRecord / flat-content / children / repeater shapes and now also filters out the synthetic __global_wrapper__ handle so it never produces tuples in wp_wce_section_usage (pa-9.5-fix-H2)."
  - date: 2026-05-07
    reason: "Full-spec review (pa-review-full L4): verified currency post-Phase-9.5. Confirmed coverage of the free + premium plugin split, two-site Docker (free uses tmpfs to mask the premium plugin tree), three premium React islands (globalSectionsList, sectionUsageList, sectionsListUsageButton), three Vite entries gated on !isFreeBuild(), and four script_loader_tag ESM filters (wcepro-editor-script, wcepro-global-sections-list, wcepro-section-usage-list, wcepro-sections-list-usage-button). Diagram already reflected the production state; no node changes were required by the review-fix step."
  - date: 2026-05-14
    reason: "ifm-2-1: added InactiveFieldsPanel component (top-level in TopLevelFields, per-section in ComponentBody); added removeSectionLostValue to EditorStateContext mutation methods (backed by removeSectionLostValueWithPatches data-layer recipe for patch-flow undo/redo observability)"
  - date: 2026-05-25
    reason: "wpi-6-6: added ShortcodeField to LAZY_FIELD_COMPONENTS in FieldRenderer (premium-only, gated by __FEATURE_FIELD_SHORTCODE__). Component consumes useRegisteredShortcodes hook (TanStack Query against GET /wce/v1/shortcodes/registered), renders a Select tag picker (Combobox absent; Select fallback per Primitive-Availability-Check), dynamic key/value attribute editor, and optional content textarea. Value shape: {tag, atts, content?}. Tree-shaken from free build; present in premium build as ShortcodeField-*.js lazy chunk. Added LAZY_FIELD_COMPONENTS note to component tree in diagram."
  - date: 2026-11-24
    reason: "psl-1-4: editor entry split into a free entry (src/main.tsx) plus src/editor/bootstrap.tsx (initSectionEditors); added the four editor registries (src/editor/registries.ts: field components, selector tabs, section lists, editor effects). Reconcile and the providers read section lists through getSectionLists(); the global-section field, the Global Sections tab, the wrapper section list and the orphan reconciliation hook now register through the registries instead of being named in FieldRenderer, the selector modal and App.tsx. Global sections still live in src/ (src/globalSections/register.ts, temporary) until psl-1-5. Mermaid parse check: fence diff read by the documentation step, render not run (maker runs it)."
  - date: 2026-11-24
    reason: "psl-1-5: Pro's TypeScript moved to pro/src/ and Pro builds from pro/vite.config.ts as its own entry set. Pro's entry pro/src/main.tsx imports its CSS, then globalSections/register (registerFieldComponent, selector tab, wrapper section list and orphan effect, unconditional: the __FEATURE_FIELD_GLOBAL_SECTION__ and __FEATURE_GROUP_GLOBAL_SECTIONS__ flags are deleted), then calls initSectionEditors() from @/editor/bootstrap; free's src/main.tsx registers nothing. The four admin islands are now built from pro/src/admin/** (Vite entry paths in the island nodes updated); UsageListPopup moved to pro/src/admin/usage/. The orphan hook lives in pro/src/globalSections/. Node ids unchanged; labels and key points reworded. Mermaid parse check: fence diff read by the documentation step, render not run (maker runs it)."
  - date: 2026-11-24
    reason: "psl-1-review review-fix (L2) plus the main thread's render fix. Removed the stale ComponentCard Usage button: the CC_USAGE_BTN node, its edge to USAGE_DLG and its entry in the island class list (ComponentCard's button went in 05f88dae, ifm-7.5-5, and was gated on the deleted isPremiumActive); the UsageListPopup key point now names the three live call sites, all Pro admin islands (RowActions, SectionUsageList, the config-page SectionsListUsageButton). Deleted the FeatureFlagsProvider TODO comment. The main thread's render of this file failed on a parse error that predates Phase 1 (the ESM_FILTER label carried an escaped quote pair around module, from pa-9/pa-9.5): fixed in place by writing the quotes as the entity form #quot;module#quot;, a one-token label change with no node or edge change. Render: npx --yes @mermaid-js/mermaid-cli exit 0 after the fix (psl-1-review orchestrator addendum). This closes the earlier entries' 'render not run' remark for this file."
  - date: 2026-11-25
    reason: "Names pre-brand wce identifiers; current names after Phase 2: sekeditor/v1 and sekeditorp/v1 REST, sekeditor-* and sekeditorp-* handles, window.sekeditorCurrentValues (psl-2-5). Marked outdated, not rewritten, in this phase (maker decision at task creation, 2026-11-25). Render not run."
---

# Overall Architecture: Context Providers & Data Flow

This diagram captures the full data flow of the WordPress Component Editor, from WordPress DOM initialization through the React context provider hierarchy, down to the component tree and back out to the hidden input. It shows how config and state flow through the system, how mutations route through the data layer, how the source view toggle bypasses the component tree entirely, and how the optional live preview mode splits the layout and maintains a debounced update cycle with the preview iframe.

## Architecture Overview

```mermaid
flowchart TD
    %% ── WordPress Mount Paths ──
    WP_POST["WordPress Post Edit Page"]
    WP_ADMIN["WordPress Admin Pages<br/>(Config Editor)"]
    WP_PRO_LIST["WordPress Admin Page<br/>(Global Sections List — Pro)"]
    WP_PRO_USAGE["WordPress Admin Page<br/>(Section Usage — Pro)"]

    %% ── Post Editor Path ──
    WP_POST --> METABOX["MetaBox::render()"]
    METABOX --> SCRIPT["&lt;script data-config&gt;<br/>PageTypeConfig JSON"]
    METABOX --> INPUT_READ["&lt;input type=hidden&gt;<br/>Initial Section[] JSON"]
    METABOX --> ROOT[".cf-section-editor__root"]
    
    %% ── Field-Type Config Discovery ──
    FIELD_TYPES["Field-Type YAML Files<br/>configs/field-types/*.yaml"]
    
    %% ── Config Editor Path ──
    WP_ADMIN --> ADMINPAGES["AdminPages::renderEditPage()<br/>or renderCreatePage()"]
    FIELD_TYPES --> LOADER["loadFieldTypes()<br/>Glob + parse field-type YAMLs"]
    LOADER --> ADMINPAGES
    ADMINPAGES --> SCRIPT
    ADMINPAGES --> INPUT_READ
    ADMINPAGES --> ROOT

    %% ── Pro Plugin Admin-List Island Path (pa-9-2 / pa-9-3 / pa-9.5-5) ──
    WP_PRO_LIST --> PRO_ADMINPAGES["AdminPages::renderGlobalSectionsList()<br/><em>PHP-rendered table</em><br/><em>per-row data attributes:<br/>data-wce-global-sections-row<br/>data-row-name / data-edit-url</em>"]
    WP_PRO_USAGE --> PRO_USAGEPAGE["AdminPages::renderUsagePage()<br/><em>PHP Rebuild button + progress div<br/>+ &lt;div id=wce-section-usage-list&gt;<br/>(React mount target)</em>"]
    PRO_ADMINPAGES --> PRO_PORTAL[".cf-section-editor<br/><em>scoped CSS portal container</em>"]
    PRO_USAGEPAGE --> PRO_PORTAL
    PRO_BOOTSTRAP["Pro Bootstrap.php<br/><em>enqueueGlobalSectionsListScript<br/>+ enqueueSectionUsageListScript<br/>on admin_enqueue_scripts</em>"]
    ESM_FILTER["script_loader_tag filter<br/><em>$applyEsmTag closure</em><br/>injects type=#quot;module#quot;<br/>+ strips ?ver= cache-buster<br/>on wcepro-editor-script<br/>+ wcepro-global-sections-list<br/>+ wcepro-section-usage-list"]
    PRO_BOOTSTRAP --> ESM_FILTER
    ESM_FILTER --> ISLAND_ENTRY["Vite entry:<br/>globalSectionsList<br/><em>pro/src/admin/global-sections-list/<br/>index.tsx</em>"]
    ESM_FILTER --> ISLAND_ENTRY_2["Vite entry:<br/>sectionUsageList<br/><em>pro/src/admin/section-usage-list/<br/>main.tsx</em>"]
    ISLAND_ENTRY --> MOUNT_ISLANDS["mountIslands()<br/><em>queries data-wce-global-sections-row<br/>creates one .cf-section-editor portal,<br/>mounts RowActions per row</em>"]
    ISLAND_ENTRY_2 --> MOUNT_USAGE["SectionUsageList mount<br/><em>creates .cf-section-editor portal,<br/>mounts into #wce-section-usage-list</em>"]
    PRO_PORTAL --> MOUNT_ISLANDS
    PRO_PORTAL --> MOUNT_USAGE
    MOUNT_ISLANDS --> ROW_ACTIONS["RowActions<br/><em>state: idle&#124;deleting&#124;blocked</em><br/>Delete + Usage buttons"]
    MOUNT_USAGE --> SECTION_USAGE_LIST["SectionUsageList<br/><em>useReducer: idle&#124;loading&#124;success&#124;error</em><br/>fetch on mount → ranked table<br/>per-row 'View Pages' button"]
    ROW_ACTIONS --> DELETE_DLG["DeleteWithUsageDialogue<br/><em>Radix Dialog<br/>409 blocked → affected_pages list</em>"]
    ROW_ACTIONS --> USAGE_DLG["UsageListPopup<br/><em>Radix Dialog<br/>lazy-on-open useEffect<br/>props: { endpoint, title }</em><br/>useReducer: idle&#124;loading&#124;success&#124;error"]
    SECTION_USAGE_LIST --> USAGE_DLG
    DELETE_DLG -.->|"DELETE /wce/v1/global-sections/{id}<br/>(wp.apiFetch parse:false<br/>rejects on non-2xx)"| PRO_REST["RestController.php<br/><em>handleDeleteGlobalSection<br/>handleGetGlobalSectionUsage<br/>handleGetSectionUsage (regular)<br/>handleGetSectionsRanked (UNION ALL)</em>"]
    USAGE_DLG -.->|"GET /wce/v1/global-sections/{id}/usage (globals)<br/>or /wce/v1/sections/{handle}/usage (regulars)<br/>{ affected_pages }"| PRO_REST
    SECTION_USAGE_LIST -.->|"GET /wce/v1/usage/sections-ranked<br/>{ sections: [{kind, handle, label, usage_count}] }"| PRO_REST
    PRO_REST -.->|"findAffectedPages(unique_id) /<br/>findAffectedPagesByHandle(handle)<br/>centralised SELECT"| REPO["GlobalSectionsRepository.php"]
    PRO_REST -.->|"SELECT FROM wp_wce_section_usage<br/>(UNION regular + global, COUNT DISTINCT post_id)"| USAGE_TABLE[("wp_wce_section_usage<br/><em>populated by UsageIndexer<br/>on save_post + Rebuild;<br/>__global_wrapper__ filtered out</em>")]

    %% ── Initialization (src/main.tsx or Pro's pro/src/main.tsx calls initSectionEditors in src/editor/bootstrap.tsx) ── runs ONCE before React mounts ──
    subgraph init ["Initialization (runs once before React mounts)"]
        direction TB
        REGISTRIES["Editor registries<br/><em>src/editor/registries.ts<br/>registerFieldComponent / registerSelectorTab<br/>registerSectionList / registerEditorEffect<br/>filled by side-effect imports in pro/src/main.tsx<br/>(free's main.tsx imports none) BEFORE initSectionEditors()</em>"]
        PARSE_CFG["Parse config JSON"]
        PARSE_DATA["Parse initial values JSON"]
        RECONCILE["reconcileValues()<br/>Align stored data with config<br/><em>section lists = getSectionLists(base)</em>"]
        PARSE_CFG --> RECONCILE
        PARSE_DATA --> RECONCILE
        REGISTRIES -->|"getSectionLists(base)"| RECONCILE
    end

    SCRIPT --> PARSE_CFG
    INPUT_READ --> PARSE_DATA

    %% ── React Mount ──
    RECONCILE --> APP["App Component<br/><em>config + reconciled values record</em>"]

    %% ── Context Provider Hierarchy ──
    subgraph providers ["Context Provider Hierarchy"]
        direction TB
        CONFIG_CTX["ConfigProvider<br/><em>Read-only PageTypeConfig</em><br/>getSectionConfig() / getFieldConfig()"]
        EDITOR_CTX["EditorStateProvider<br/><em>Mutable values record state + subscription registry</em><br/>add / remove / duplicate / move / updateField / removeSectionLostValue<br/>subscribe / getFieldValue"]
        VALID_CTX["ValidationProvider<br/><em>ValidationError[] tracking</em><br/>validateAll / validateSingleField / getErrorsForPath"]
        CONFIG_CTX --> EDITOR_CTX --> VALID_CTX
    end

    APP --> CONFIG_CTX

    %% ── Data Layer (runtime CRUD only, NOT reconciliation) ──
    DATA_LAYER["sectionsDataLayer.ts<br/><em>Pure functions + Immer produce</em><br/>addSection / removeSection / duplicateSection<br/>moveSection / updateField"]
    EDITOR_CTX -.->|"CRUD calls via<br/>setState(current => op(current))"| DATA_LAYER
    DATA_LAYER -.->|"New values record via<br/>immutable update"| EDITOR_CTX

    %% ── Post-Mount Orphan Detection (pa-9-5, Pro-only; registered editor effect since psl-1-4, lives in pro/src since psl-1-5) ──
    ORPHAN_HOOK["useGlobalSectionOrphanReconciliation<br/><em>pro/src/globalSections/; post-mount async effect, run by a registered<br/>null-rendering component (registerEditorEffect)</em><br/><em>rendered by EditorEffects in App.tsx,<br/>after AppContent and Toaster</em><br/><em>registered by Pro's entry only (no flag);<br/>walk values + section configs<br/>collect global-section unique_ids</em>"]
    RESOLVE_API["POST /wce/v1/global-sections/resolve<br/><em>single bulk call<br/>deduplicated ids</em>"]
    VALID_CTX -.->|"EditorEffects slot<br/>(registered effects)"| ORPHAN_HOOK
    ORPHAN_HOOK -.->|"globalSectionsApi.resolve()"| RESOLVE_API
    RESOLVE_API -.->|"per missing id:<br/>updateField({...leafValue, orphaned: true})"| EDITOR_CTX

    %% ── App Content with Layout Decision ──
    VALID_CTX --> APP_CONTENT["AppContent"]

    APP_CONTENT --> LAYOUT_DECISION{"Preview<br/>Enabled?"}
    LAYOUT_DECISION -->|"No: Centered layout<br/>(max-w-4xl)"| TOOLBAR["EditorToolbar<br/><em>Source view toggle, expand/collapse</em>"]
    LAYOUT_DECISION -->|"Yes: Split panel<br/>(40% / 60%)"| SPLIT_EDITOR["Editor Panel<br/><em>40% width, scrollable</em>"]
    SPLIT_EDITOR --> TOOLBAR
    LAYOUT_DECISION -->|"Yes"| PREVIEW_IFRAME["PreviewPanel<br/><em>60% width, sticky</em><br/>Initial full-page POST load<br/>Status: progress bar / error banner"]

    TOOLBAR -->|"isSourceView toggle"| VIEW_DECISION{Source View?}
    VIEW_DECISION -->|Yes| SOURCE_VIEW["SourceView<br/><em>Read-only JSON textarea</em><br/>Shows serialized Section[]"]
    VIEW_DECISION -->|No| COMPONENT_TREE["TopLevelFields<br/><em>Iterates config.fields via FieldRenderer</em><br/>SectionsField handles section-type fields<br/>InactiveFieldsPanel (top-level lostValues)"]
    
    COMPONENT_TREE --> SECTION_COMPONENT["SectionsField / ComponentBody<br/><em>Per-section rendering</em><br/>InactiveFieldsPanel (per-section lostValues)"]

    %% ── Premium Lazy Field Registry (FieldRenderer LAZY_FIELD_COMPONENTS) ──
    LAZY_FIELDS["LAZY_FIELD_COMPONENTS + field-component registry<br/><em>Lazy-loaded field types: static map in FieldRenderer,<br/>then getRegisteredFieldComponent(type) from the registry</em><br/>registerFieldComponent('global-section') → GlobalSectionField<br/><em>(registered by pro/src/globalSections/register.ts)</em><br/>__FEATURE_FIELD_SHORTCODE__ → ShortcodeField<br/><em>(wpi-6-6: tag picker + attr editor + content textarea)</em><br/>ShortcodeField value: &#123;tag, atts, content?&#125;<br/>useRegisteredShortcodes → GET /wce/v1/shortcodes/registered"]
    SECTION_COMPONENT -.->|"FieldRenderer dispatch<br/>(premium gates)"| LAZY_FIELDS

    %% ── Hidden Input Sync (one-way write, no feedback loop) ──
    APP_CONTENT --> HIDDEN_INPUT["HiddenInput Component<br/><em>Syncs on every state change</em><br/>JSON.stringify(sections)"]
    HIDDEN_INPUT -->|"Write value<br/>(one-way, no re-read)"| INPUT_WRITE["&lt;input type=hidden&gt;<br/>WordPress reads on form submit"]

    %% ── Live Preview Update Cycle ──
    subgraph preview_cycle ["Live Preview Update Cycle (when preview enabled)"]
        direction TB
        USE_PREVIEW["usePreview hook<br/><em>Subscribes to sections + history pointer</em><br/>Debounce timer (configurable ms)"]
        DIRTY_DETECT["getDirtySectionsSince(watermark)<br/><em>Identifies changed sections<br/>via HistoryContext</em>"]
        POST_MSG["postMessage wce:update<br/><em>Send dirty section data<br/>to preview iframe</em>"]
        USE_PREVIEW -->|"Timer fires"| DIRTY_DETECT
        DIRTY_DETECT -->|"dirty sections found"| POST_MSG
    end

    APP_CONTENT --> USE_PREVIEW
    POST_MSG -->|"sendMessage via ref"| PREVIEW_IFRAME
    PREVIEW_IFRAME -.->|"wce:ready / wce:status<br/>Advance watermark on success"| USE_PREVIEW

    %% ── Validation Feedback Loop ──
    EDITOR_CTX -. "sections change" .-> VALID_CTX
    VALID_CTX -. "debounced validateAll<br/>(100ms)" .-> VALID_CTX

    %% ── Public-Side Template Render (separate request — published pages) ──
    subgraph public_render ["Public-Side Template Render (separate WP request)"]
        direction TB
        PUBLIC_PAGE["Published Page Request<br/><em>WP front-end</em>"]
        WCE_SECTIONS["wce-sections.blade.php<br/><em>@foreach over sections</em>"]
        BRANCH_DECISION{"section.handle ==<br/>__global_wrapper__?"}
        GLOBAL_BRANCH["Global Branch<br/><em>do_action_ref_array<br/>'wpce/render_global_section'<br/>passes resolvedSections by-ref<br/>+ uniqueId</em>"]
        REGULAR_BRANCH["Regular Branch<br/><em>@include section.templatePath<br/>with section.values</em>"]
        BOOTSTRAP_HOOK["WCEPro Bootstrap.php listener<br/><em>GlobalSectionsRepository::find(uniqueId)</em><br/><em>writes section_data back<br/>into resolvedSections by-ref</em><br/>Hook registered UNCONDITIONALLY<br/>not gated on global.yaml"]
        ORPHAN_PATH["Orphan Path<br/><em>row not found</em><br/>resolvedSections stays empty<br/>silent skip — no error"]
        RECURSE_INCLUDE["@include partials.wce-sections<br/>with sections=resolvedSections<br/><em>recursive render</em>"]

        PUBLIC_PAGE --> WCE_SECTIONS
        WCE_SECTIONS --> BRANCH_DECISION
        BRANCH_DECISION -->|"Yes"| GLOBAL_BRANCH
        BRANCH_DECISION -->|"No"| REGULAR_BRANCH
        GLOBAL_BRANCH -->|"action fires"| BOOTSTRAP_HOOK
        BOOTSTRAP_HOOK -->|"row found"| RECURSE_INCLUDE
        BOOTSTRAP_HOOK -->|"row missing"| ORPHAN_PATH
    end

    %% ── Styling ──
    classDef wp fill:#f0f4ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a5f
    classDef init fill:#fef9c3,stroke:#ca8a04,stroke-width:1px,color:#713f12
    classDef ctx fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#064e3b
    classDef data fill:#fdf2f8,stroke:#db2777,stroke-width:2px,color:#831843
    classDef ui fill:#f8fafc,stroke:#64748b,stroke-width:1px,color:#334155
    classDef decision fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef preview fill:#eff6ff,stroke:#2563eb,stroke-width:2px,color:#1e40af,stroke-dasharray: 5 5
    classDef public fill:#f5f3ff,stroke:#7c3aed,stroke-width:2px,color:#4c1d95
    classDef island fill:#fff1f2,stroke:#e11d48,stroke-width:2px,color:#881337
    classDef orphan fill:#fefce8,stroke:#a16207,stroke-width:2px,color:#713f12,stroke-dasharray: 5 5

    class WP_POST,WP_ADMIN,METABOX,ADMINPAGES,SCRIPT,INPUT_READ,ROOT,FIELD_TYPES,LOADER,WP_PRO_LIST,WP_PRO_USAGE,PRO_ADMINPAGES,PRO_USAGEPAGE,PRO_PORTAL,PRO_BOOTSTRAP wp
    class REGISTRIES,PARSE_CFG,PARSE_DATA,RECONCILE init
    class CONFIG_CTX,EDITOR_CTX,VALID_CTX ctx
    class DATA_LAYER,REPO,USAGE_TABLE data
    class APP,APP_CONTENT,TOOLBAR,SOURCE_VIEW,COMPONENT_TREE,SECTION_COMPONENT,HIDDEN_INPUT,INPUT_WRITE,SPLIT_EDITOR,LAZY_FIELDS ui
    class VIEW_DECISION,LAYOUT_DECISION,BRANCH_DECISION decision
    class PREVIEW_IFRAME,USE_PREVIEW,DIRTY_DETECT,POST_MSG preview
    class PUBLIC_PAGE,WCE_SECTIONS,GLOBAL_BRANCH,REGULAR_BRANCH,BOOTSTRAP_HOOK,ORPHAN_PATH,RECURSE_INCLUDE public
    class ESM_FILTER,ISLAND_ENTRY,ISLAND_ENTRY_2,MOUNT_ISLANDS,MOUNT_USAGE,ROW_ACTIONS,SECTION_USAGE_LIST,DELETE_DLG,USAGE_DLG,PRO_REST island
    class ORPHAN_HOOK,RESOLVE_API orphan
```

### Key Points

- **Dual mount paths feed the same React editor** -- Both WordPress post editor (via MetaBox::render) and WordPress admin pages (via AdminPages::renderEditPage/renderCreatePage) produce identical DOM: `data-config` script tag, hidden `wce_config_data` input, `.cf-section-editor__root` container. Both enqueue the same React assets and mount to the same target. Post editor uses `data-cms` script tag to enable CMS mode; config editor omits it to run in config-editor mode. The config editor path additionally loads field-type YAML files from the `configs/field-types/` directory via the `loadFieldTypes()` method and wraps them in a `PageTypeConfig`-compatible structure for the React editor.

- **The editor entry is a free bootstrap plus registries (psl-1-4), and Pro has its own entry (psl-1-5)** -- `src/main.tsx` is the free entry: it imports `./index.css` and calls `initSectionEditors()` from `src/editor/bootstrap.tsx`, registering nothing. Pro's entry `pro/src/main.tsx` imports `./index.css`, then `./globalSections/register` (which fills the registries in `src/editor/registries.ts`), then calls the same `initSectionEditors()` through `@/editor/bootstrap`. Pro builds from `pro/vite.config.ts` as one module graph over `pro/src` and free's `src` (aliases `@pro` and `@`), so there is one React instance and one `vendor-react` chunk shared by Pro's main entry and its four islands. Registration MUST precede that call: the stores are not observable, so an editor that has already mounted does not pick up a later registration. Four registries exist: field components (`registerFieldComponent`, read by `FieldRenderer` after its static maps), selector tabs (`registerSelectorTab`, rendered by `ComponentSelectorModal` between Sections and Clipboard when the tab's `isVisible({ cms, mode })` is true), section lists (`registerSectionList`, merged by `getSectionLists(base)` for reconcile, `FieldTypesProvider` and `ConfigProvider`; `isRegisteredSectionConfig` decides the synthetic config in `AddComponentButton` and `InsertionPoint`), and editor effects (`registerEditorEffect`, rendered by `<EditorEffects />` after `AppContent` and the `Toaster`). Global sections register from `pro/src/globalSections/register.ts`, unconditionally (the flag gate and the temporary `src/` import are gone). With nothing registered (the free build) a saved `__global_wrapper__` section reconciles to a preserved lost-value stub and round-trips through the hidden input unchanged.

- **Reconciliation runs exactly once, before React mounts** -- `initSectionEditors()` (in `src/editor/bootstrap.tsx`, called from `main.tsx`) calls `reconcileValues()` on the raw parsed values record so the initial state passed to `EditorStateProvider` is already aligned with the config. It never runs again. The hidden input is a one-way write: React writes to it, WordPress reads it on form submit, but the editor never re-reads it.

- **Context hierarchy is strict** -- Config is outermost (read-only), EditorState is middle (mutable), Validation is innermost (derived). Each layer can access layers above it.

- **All mutations route through sectionsDataLayer** -- EditorStateProvider wraps each data layer function in a `useCallback` that calls `setState(current => op(current))`. The data layer uses Immer `produce` for immutable updates.

- **Subscription registry enables field-level reactivity** -- EditorStateProvider maintains a `useRef`-based Map of path-specific subscriber callbacks. `subscribe(path, callback)` registers a listener; `getFieldValue(path)` reads the current value. When `updateField` runs, it dispatches the new value to all subscribers registered for that path. This powers conditional field visibility (showWhen) without requiring full re-renders.

- **Preview layout mode conditionally splits the UI** -- AppContent reads `config.preview` to determine layout. When preview is disabled, it renders a centered single-column layout (`max-w-4xl`). When preview is enabled, it renders a split panel: 40% scrollable editor on the left and a 60% sticky preview iframe on the right. The editor content (toolbar, source/component view, hidden input) is identical in both modes -- only the outer layout wrapper changes.

- **Live preview update cycle maintains iframe content** -- When preview is enabled, the `usePreview` hook in AppContent subscribes to sections state and the history pointer. On each sections change, a debounce timer starts (configurable via `config.previewDebounce`, default 500ms). When the timer fires, `getDirtySectionsSince(watermark)` queries HistoryContext to identify which sections changed since the last successful preview update. The dirty section data is sent to the iframe via `postMessage` with a `wce:update` message. The iframe's preview JS fetches fresh HTML fragments from the server, replaces the corresponding DOM nodes, and responds with `wce:ready`. On success, the watermark advances to the current history pointer. On error, the watermark stays put so the next cycle retries the dirty sections. PreviewPanel displays a progress bar during debouncing/rendering states and an error banner when an update fails.

- **Source view bypasses the component tree** -- The `isSourceView` toggle in AppContent switches between the full component editor (TopLevelFields rendering each field through FieldRenderer, with SectionsField handling section-type fields including DnD and accordions) and a read-only JSON textarea (SourceView). Both read from the same EditorState context.

- **Hidden input syncs on every change** -- HiddenInput subscribes to sections state and writes `JSON.stringify(sections)` to the external DOM input element. WordPress autosave detects changes to this input automatically.

- **Validation is non-blocking** -- ValidationProvider runs a debounced `validateAll()` on every sections change. Errors display inline but never prevent editing or saving.

- **Public-side template render handles global-section references via a cross-plugin action contract** -- On front-end requests, `wce-sections.blade.php` (free, theme-side) loops `$sections` and switches per item: when the handle is `__global_wrapper__`, it fires `do_action_ref_array('wpce/render_global_section', [&$resolvedSections, $uniqueId])` and the premium plugin's `Bootstrap.php` listener calls `GlobalSectionsRepository::find($uniqueId)` and writes `section_data` into `$resolvedSections` by reference. The blade then recursively `@include`s `partials.wce-sections` with the resolved sections. Two important properties: (a) the orphan path returns silently — when the unique_id no longer resolves, `$resolvedSections` stays empty and the fragment is skipped without error or warning, so a deleted global never breaks page render; (b) the listener is registered UNCONDITIONALLY in `Bootstrap.php::register()` — it is NOT gated on `global.yaml`, because existing published pages must continue to render correctly even if the theme-author later removes `global.yaml`. The free site receives no listener registration and therefore silently skips all `__global_wrapper__` fragments by the same mechanism — no separate code path is needed for the no-premium case.

- **Admin-list React island hydrates a PHP-rendered list page** -- The premium plugin's Global Sections list page is rendered server-side by `AdminPages.php` as a regular WordPress table. For each row, AdminPages emits a `data-wce-global-sections-row` attribute (plus `data-row-name` and `data-edit-url`) and a hidden `.cf-section-editor` CSS-scope container. A second Vite multi-entry — `globalSectionsList` (built from `pro/src/admin/global-sections-list/index.tsx`, Pro's own build since psl-1-5) — is enqueued via `wcepro-global-sections-list`. Its `mountIslands()` queries the data attributes and mounts a `RowActions` component into each row, threading a single shared `.cf-section-editor` portal container via `PortalContainerProvider` so both Radix Dialogs (`DeleteWithUsageDialogue`, `UsageListPopup`) inherit the scoped Tailwind CSS. The PHP DOM is preserved — the island augments rather than displaces.

- **Section Usage admin page is the third premium React island** -- The Section Usage admin page (`wce-pro-section-usage`) emits the existing PHP Rebuild button + progress div above a single React mount target `<div id="wce-section-usage-list"></div>`. A third Vite entry (`sectionUsageList`, built from `pro/src/admin/section-usage-list/main.tsx`) is enqueued via the handle `wcepro-section-usage-list` and mounts a `SectionUsageList` component that fetches `GET /wce/v1/usage/sections-ranked` on mount and renders a ranked table (most-used desc). Per-row "View Pages" routes to `UsageListPopup` against `/wce/v1/global-sections/{id}/usage` (globals) or `/wce/v1/sections/{handle}/usage` (regulars) by `section.kind`. The Rebuild button preserves its pa-6-5 behaviour (server-side reload after progress completes), and the React island re-fetches naturally on reload.

- **`UsageListPopup` is the shared three-call-site Usage UX** -- After the pa-9.5-4 refactor (props from `(uniqueId, rowName)` to `(endpoint: string, title: string)`), the popup is endpoint-agnostic and is invoked from three places, all Pro admin islands: (1) RowActions on the global-sections list page (global-section endpoint); (2) SectionUsageList per-row "View Pages" (routes by `section.kind`); (3) the Usage buttons Pro injects into the sections list on the Config admin page (regular-section endpoint). The editor's ComponentCard no longer has a Usage button (removed in ifm-7.5-5), so no call site lives in the post editor. All three pass the same prop shape; the popup just runs `wp.apiFetch({ path: endpoint })`.

- **`UsageIndexer` filters out `__global_wrapper__`** -- The synthetic wrapper handle is a render-only construct (it hosts global-section refs in editor data); its "usage" count is meaningless because every page using a global section has the wrapper while the actual semantic usage is the underlying global. `UsageIndexer::extractSections()` filters out any section whose handle is `__global_wrapper__` so it never produces tuples in `wp_wce_section_usage`. The ranked list and per-section usage queries therefore never surface the wrapper — only real regular sections and global-section references do.

- **Two WordPress-host gotchas codified by the ESM filter and apiFetch handling** -- (a) WordPress's enqueue pipeline emits `<script src=...>` without `type="module"`, which causes Vite ESM bundles to fail silently as classic scripts. The premium plugin registers a shared `script_loader_tag` filter (`$applyEsmTag` closure in `wp-component-editor-pro.php`) that injects `type="module"` and strips the `?ver=` cache-buster query (browsers don't cache modules with query strings the same way) on three handles: `wcepro-editor-script`, `wcepro-global-sections-list`, `wcepro-section-usage-list`. (b) `wp.apiFetch({ parse: false })` REJECTS with the Response object on non-2xx status — it does not resolve. `RowActions.tsx` catches the rejection and inspects `err instanceof Response`, then reads `body.affected_pages` from the parsed 409 body to drive `DeleteWithUsageDialogue`. Tests must mock the rejection branch with `mockRejectedValueOnce(new Response(body, { status }))`, not `mockResolvedValueOnce({ status: ... })`.

- **Extension field types register through `registerFieldComponent`; the rest stay in `LAZY_FIELD_COMPONENTS` inside `FieldRenderer.tsx`** -- Since psl-1-4 `GlobalSectionField` is no longer named in `FieldRenderer.tsx` (not in the lazy map, `COMPOUND_FIELD_TYPES` or `ALL_KNOWN_FIELD_TYPES`): `pro/src/globalSections/register.ts` (moved from `src/` in psl-1-5) registers it with `registerFieldComponent('global-section', { load, compound: true })` unconditionally, and `FieldRenderer` consults the registry after its static maps (a built-in type wins over a registration of the same type; an unregistered unknown type renders "Unknown field type"). The remaining text applies to `ShortcodeField`, which stays in the static lazy map: two premium field types were originally registered at module initialisation time behind compile-time flags: `GlobalSectionField` (gated on `__FEATURE_FIELD_GLOBAL_SECTION__`) and `ShortcodeField` (gated on `__FEATURE_FIELD_SHORTCODE__`, added in wpi-6-6). Each is registered as a `lazy(() => import('./FieldName').then(m => ({ default: m.FieldName })))` call so the chunk is only fetched on first render. Tree-shake: both chunks are absent from the free build dist and present in the premium build dist. `ShortcodeField` stores `{tag, atts, content?}` as a compound value (entry in `COMPOUND_FIELD_TYPES` ensures the value is passed as-is, not coerced to string). The tag picker is populated from `useRegisteredShortcodes` (TanStack Query against `GET /wce/v1/shortcodes/registered`); the attribute editor is a dynamic add/remove key/value list with stable row keys via `crypto.randomUUID()`.

- **Editor-side orphan detection is a post-mount async effect, not part of synchronous reconciliation** -- The data layer's `reconcileFields` / `reconcileSections` functions in `src/lib/sectionsDataLayer.ts` remain synchronous (no `async`, no `await`). Orphan detection — checking whether a `global-section` field's `unique_id` still resolves on the server — requires a network call, so it lives in a separate post-mount hook (`useGlobalSectionOrphanReconciliation`) run by a null-rendering component registered with `registerEditorEffect` (since psl-1-4; `App.tsx` renders the registered effects as `<EditorEffects />`, not the hook directly) from Pro's entry only; the hook lives in `pro/src/globalSections/` since psl-1-5, so the free build never contains it and the flag that once gated it is deleted. It raises no toast: it marks the field `orphaned: true` and `GlobalSectionField` renders the deleted notice. The hook walks values + section configs to collect every `global-section` `unique_id`, fires a single deduplicated bulk call to `POST /wce/v1/global-sections/resolve`, and dispatches `updateField({...leafValue, orphaned: true})` for each id the server reports as missing. The mutation flows through the data layer's existing dispatch — not direct context mutation — so immer / undo / live-preview / unsaved-changes all observe the orphan marker.
